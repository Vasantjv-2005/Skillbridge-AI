"""
SkillBridge AI - Career Recommendation Service

Generates deterministic, weighted, explainable career recommendations
grounded in actual user skills, proficiencies, active careers, and
validated skill relationships. Persists history and isolates user data.
"""

from __future__ import annotations

from typing import Any, Final

from bson import ObjectId
from pymongo.database import Database

from app.ai.graph.transferability_analyzer import build_relationship_lookup
from app.ai.matching.career_matcher import match_user_to_career
from app.ai.recommendations.ranking_engine import rank_career_matches
from app.ai.recommendations.recommendation_explainer import (
    explain_career_recommendation,
)
from app.core.constants import AuditAction
from app.core.exceptions import AuthorizationException, ResourceNotFoundException
from app.repositories.career_repository import CareerRepository
from app.repositories.recommendation_repository import RecommendationRepository
from app.repositories.skill_relationship_repository import SkillRelationshipRepository
from app.repositories.skill_repository import SkillRepository
from app.services.audit_service import AuditService
from app.utils.id_utils import serialize_document_ids, to_object_id

RECOMMENDATION_METHODOLOGY: Final[str] = (
    "Deterministic weighted matching: match_score = 0.70 * weighted_skill_coverage "
    "+ 0.30 * mandatory_coverage. Uses proficiency ratios and validated skill_relationships "
    "(non-equivalent transfer credit capped at 0.85). Inactive careers excluded."
)


class RecommendationService:
    """Service generating, persisting, and retrieving career recommendations."""

    def __init__(self, database: Database) -> None:
        self.recommendations = RecommendationRepository(database)
        self.careers = CareerRepository(database)
        self.skills = SkillRepository(database)
        self.relationships = SkillRelationshipRepository(database)
        self.audit = AuditService(database)

    def _serialize(self, doc: dict[str, Any]) -> dict[str, Any]:
        serialized = serialize_document_ids(doc) or {}
        serialized.setdefault("matched_skill_ids", [])
        serialized.setdefault("transferable_skill_ids", [])
        serialized.setdefault("missing_skill_ids", [])
        serialized.setdefault("insufficient_proficiency_skill_ids", [])
        return serialized

    def generate_recommendations(
        self,
        *,
        user_id: str | ObjectId,
        limit: int = 10,
        industry: str | None = None,
        min_match_score: float = 0.0,
    ) -> list[dict[str, Any]]:
        """Score active careers against user's profile, rank, persist, and return."""
        uid = to_object_id(user_id, field_name="user_id")

        active_careers = self.careers.get_all_active()
        if industry:
            target_industry = industry.strip().lower()
            active_careers = [
                c
                for c in active_careers
                if str(c.get("industry") or "").strip().lower() == target_industry
            ]
        if not active_careers:
            return []

        user_skill_docs, _ = self.skills.list_user_skills(uid)
        user_skill_map = {str(doc["skill_id"]): doc for doc in user_skill_docs}

        all_skills = self.skills.get_all_active()
        skill_names = {str(s["_id"]): str(s["name"]) for s in all_skills}
        all_rels = self.relationships.list_all()
        rel_lookup = build_relationship_lookup(all_rels)

        all_links = self.careers.list_all_career_skills()
        reqs_by_career: dict[str, list[dict[str, Any]]] = {}
        for link in all_links:
            reqs_by_career.setdefault(str(link["career_id"]), []).append(link)

        evaluations = []
        for career in active_careers:
            cid_str = str(career["_id"])
            ev = match_user_to_career(
                career=career,
                requirements=reqs_by_career.get(cid_str, []),
                user_skill_map=user_skill_map,
                skill_names=skill_names,
                relationship_lookup=rel_lookup,
            )
            if ev is not None:
                evaluations.append(ev)

        ranked = rank_career_matches(
            evaluations,
            min_match_score=min_match_score,
            limit=limit,
        )

        saved_results: list[dict[str, Any]] = []
        for ev in ranked:
            req = ev.requirement_eval
            explanation = explain_career_recommendation(ev)
            doc = self.recommendations.save_recommendation(
                {
                    "user_id": uid,
                    "career_id": ObjectId(ev.career_id),
                    "career_title": ev.career_title,
                    "industry": ev.industry,
                    "seniority_level": ev.seniority_level,
                    "match_score": float(ev.match_score),
                    "weighted_coverage_score": float(req.weighted_match_score),
                    "mandatory_coverage_score": float(req.mandatory_coverage_score),
                    "explanation": explanation,
                    "matched_skill_ids": [ObjectId(x) for x in req.matched_skill_ids],
                    "transferable_skill_ids": [ObjectId(x) for x in req.transferable_skill_ids],
                    "missing_skill_ids": [ObjectId(x) for x in req.missing_skill_ids],
                    "insufficient_proficiency_skill_ids": [
                        ObjectId(x) for x in req.insufficient_proficiency_skill_ids
                    ],
                    "methodology": RECOMMENDATION_METHODOLOGY,
                }
            )
            saved_results.append(self._serialize(doc))

        self.audit.record(
            AuditAction.CAREER_RECOMMENDED,
            resource_type="career_recommendation",
            actor_id=uid,
            details={
                "generated_count": len(saved_results),
                "min_match_score": min_match_score,
                "industry_filter": industry,
            },
        )
        return saved_results

    def list_user_recommendations(
        self,
        *,
        user_id: str | ObjectId,
        min_match_score: float | None = None,
        career_id: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        docs, total = self.recommendations.list_by_user(
            user_id,
            min_match_score=min_match_score,
            career_id=career_id,
            skip=skip,
            limit=limit,
        )
        return [self._serialize(doc) for doc in docs], total

    def get_recommendation_by_id(
        self,
        *,
        recommendation_id: str,
        requester_id: str | ObjectId,
        is_admin: bool = False,
    ) -> dict[str, Any]:
        doc = self.recommendations.find_by_id(recommendation_id)
        if doc is None:
            raise ResourceNotFoundException("Career recommendation")
        if not is_admin and str(doc["user_id"]) != str(requester_id):
            raise AuthorizationException(
                "You do not have permission to access this recommendation."
            )
        return self._serialize(doc)
