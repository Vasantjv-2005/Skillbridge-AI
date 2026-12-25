"""
SkillBridge AI - Proficiency-Aware Skill Gap Analysis Service

Compares a user's current skills and proficiencies against a target career's
weighted requirements, applies validated transferable-skill credit (never
treating indirect relations as fully equivalent), persists deduplicated
results, and enforces per-user data isolation.
"""

from __future__ import annotations

from typing import Any, Final

from bson import ObjectId
from pymongo.database import Database

from app.ai.graph.transferability_analyzer import build_relationship_lookup
from app.ai.matching.requirement_matcher import evaluate_career_requirements
from app.core.constants import AuditAction, SkillGapPriority
from app.core.exceptions import AuthorizationException, ResourceNotFoundException
from app.repositories.career_repository import CareerRepository
from app.repositories.skill_gap_repository import SkillGapRepository
from app.repositories.skill_relationship_repository import SkillRelationshipRepository
from app.repositories.skill_repository import SkillRepository
from app.services.audit_service import AuditService
from app.utils.id_utils import serialize_document_ids, to_object_id

GAP_METHODOLOGY: Final[str] = (
    "Effective weight = base_weight * importance_multiplier "
    "(mandatory=1.5, preferred=1.0, optional=0.5). "
    "Exact match awards 1.0 if user_proficiency >= required, else user_level/required_level. "
    "Transferable match uses validated skill_relationships credit capped at 0.85 for non-equivalent edges "
    "scaled by source proficiency ratio. gap_score = 100 - weighted_match_score."
)


class SkillGapService:
    """Service computing and persisting proficiency-aware skill gap analyses."""

    def __init__(self, database: Database) -> None:
        self.gaps = SkillGapRepository(database)
        self.careers = CareerRepository(database)
        self.skills = SkillRepository(database)
        self.relationships = SkillRelationshipRepository(database)
        self.audit = AuditService(database)

    def _serialize_gap(self, doc: dict[str, Any]) -> dict[str, Any]:
        serialized = serialize_document_ids(doc) or {}
        serialized.setdefault("existing_skill_ids", [])
        serialized.setdefault("missing_skill_ids", [])
        serialized.setdefault("transferable_skill_ids", [])
        serialized.setdefault("insufficient_proficiency_skill_ids", [])
        serialized.setdefault("items", [])
        return serialized

    def analyze_for_career(
        self,
        *,
        user_id: str | ObjectId,
        career_id: str,
        persist: bool = True,
    ) -> dict[str, Any]:
        """Compute and upsert a skill gap analysis for (user_id, career_id)."""
        career = self.careers.find_by_id(career_id)
        if career is None:
            raise ResourceNotFoundException("Career")

        uid = to_object_id(user_id, field_name="user_id")
        cid = career["_id"]

        user_skill_docs, _ = self.skills.list_user_skills(uid)
        user_skill_map = {str(doc["skill_id"]): doc for doc in user_skill_docs}

        requirements = self.careers.list_career_skills(cid)
        all_skills = self.skills.get_all_active()
        skill_names = {str(s["_id"]): str(s["name"]) for s in all_skills}
        all_rels = self.relationships.list_all()
        rel_lookup = build_relationship_lookup(all_rels)

        evaluation = evaluate_career_requirements(
            requirements=requirements,
            user_skill_map=user_skill_map,
            skill_names=skill_names,
            relationship_lookup=rel_lookup,
        )

        items = [
            {
                "skill_id": gap.skill_id,
                "skill_name": gap.skill_name,
                "importance": gap.importance,
                "required_proficiency": gap.required_proficiency,
                "current_proficiency": gap.current_proficiency,
                "status": gap.status,
                "coverage": gap.coverage,
                "gap_fraction": gap.gap_fraction,
                "effective_weight": gap.effective_weight,
                "priority": (gap.priority or SkillGapPriority.MEDIUM).value,
                "transfer_source_skill_id": gap.transfer_source_skill_id,
                "transfer_source_skill_name": gap.transfer_source_skill_name,
                "transfer_relationship_type": gap.transfer_relationship_type,
                "explanation": gap.explanation,
            }
            for gap in evaluation.ranked_gaps
        ]

        # Store ObjectId arrays for schema compliance with MongoDB validator.
        document: dict[str, Any] = {
            "user_id": uid,
            "career_id": cid,
            "career_title": str(career["title"]),
            "existing_skill_ids": [ObjectId(x) for x in evaluation.existing_skill_ids],
            "missing_skill_ids": [ObjectId(x) for x in evaluation.missing_skill_ids],
            "transferable_skill_ids": [ObjectId(x) for x in evaluation.transferable_skill_ids],
            "insufficient_proficiency_skill_ids": [
                ObjectId(x) for x in evaluation.insufficient_proficiency_skill_ids
            ],
            "gap_score": float(evaluation.gap_score),
            "weighted_match_score": float(evaluation.weighted_match_score),
            "mandatory_coverage_score": float(evaluation.mandatory_coverage_score),
            "preferred_coverage_score": float(evaluation.preferred_coverage_score),
            "methodology": GAP_METHODOLOGY,
            "items": items,
        }

        if persist:
            saved = self.gaps.upsert_analysis(
                user_id=uid,
                career_id=cid,
                document=document,
            )
            self.audit.record(
                AuditAction.SKILL_GAP_ANALYZED,
                resource_type="skill_gap_analysis",
                actor_id=uid,
                resource_id=str(saved["_id"]),
                details={
                    "career_id": str(cid),
                    "gap_score": float(evaluation.gap_score),
                    "missing_count": evaluation.missing_count,
                },
            )
            return self._serialize_gap(saved)

        return self._serialize_gap(document)

    def list_user_analyses(
        self,
        *,
        user_id: str | ObjectId,
        career_id: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        docs, total = self.gaps.list_by_user(
            user_id,
            career_id=career_id,
            skip=skip,
            limit=limit,
        )
        return [self._serialize_gap(doc) for doc in docs], total

    def get_analysis_by_id(
        self,
        *,
        analysis_id: str,
        requester_id: str | ObjectId,
        is_admin: bool = False,
    ) -> dict[str, Any]:
        doc = self.gaps.find_by_id(analysis_id)
        if doc is None:
            raise ResourceNotFoundException("Skill gap analysis")
        if not is_admin and str(doc["user_id"]) != str(requester_id):
            raise AuthorizationException(
                "You do not have permission to access this skill gap analysis."
            )
        return self._serialize_gap(doc)
