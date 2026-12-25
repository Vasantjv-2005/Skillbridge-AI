"""
SkillBridge AI - Career Transition Simulator Service

Uses the existing NetworkX career pathway graph to simulate feasible
multi-hop transitions between source and target careers, identify required
additional skills, calculate planning effort estimates using documented
assumptions, persist plans, and enforce per-user access isolation.
"""

from __future__ import annotations

from typing import Any, Final

from bson import ObjectId
from pymongo.database import Database

from app.ai.graph.graph_builder import DEFAULT_MIN_EDGE_FEASIBILITY
from app.core.constants import (
    SKILL_PROFICIENCY_LEVELS,
    AuditAction,
    CareerTransitionStatus,
    SkillProficiency,
)
from app.core.exceptions import (
    AuthorizationException,
    BusinessValidationException,
    ResourceNotFoundException,
)
from app.repositories.career_repository import CareerRepository
from app.repositories.skill_repository import SkillRepository
from app.repositories.transition_repository import TransitionRepository
from app.services.audit_service import AuditService
from app.services.career_graph_service import CareerGraphService
from app.utils.id_utils import serialize_document_ids, to_object_id

# Transparent heuristic planning assumptions (NOT guaranteed learning durations):
BASE_HOURS_BY_PROFICIENCY: Final[dict[str, float]] = {
    SkillProficiency.BEGINNER.value: 20.0,
    SkillProficiency.INTERMEDIATE.value: 40.0,
    SkillProficiency.ADVANCED.value: 70.0,
    SkillProficiency.EXPERT.value: 100.0,
}

EFFORT_ASSUMPTIONS: Final[str] = (
    "Planning heuristic only (not guaranteed learning duration or employment outcome): "
    "missing target skill adds base hours by minimum proficiency "
    "(beginner=20h, intermediate=40h, advanced=70h, expert=100h). "
    "Under-qualified skills add proportional hours for the remaining level gap."
)


class TransitionService:
    """Service simulating and managing career transition plans."""

    def __init__(self, database: Database) -> None:
        self.transitions = TransitionRepository(database)
        self.careers = CareerRepository(database)
        self.skills = SkillRepository(database)
        self.graph_service = CareerGraphService(database)
        self.audit = AuditService(database)

    def _serialize(self, doc: dict[str, Any]) -> dict[str, Any]:
        serialized = serialize_document_ids(doc) or {}
        serialized.setdefault("path_career_ids", [])
        serialized.setdefault("path_career_titles", [])
        serialized.setdefault("required_skill_ids", [])
        serialized.setdefault("required_skill_names", [])
        serialized.setdefault("routes", [])
        serialized.setdefault("progress_percentage", 0.0)
        return serialized

    def _estimate_target_skill_gaps(
        self,
        *,
        user_id: ObjectId,
        target_career_id: ObjectId,
    ) -> tuple[list[ObjectId], list[str], float]:
        user_skill_docs, _ = self.skills.list_user_skills(user_id)
        user_level_by_skill: dict[str, int] = {}
        for doc in user_skill_docs:
            prof = str(doc.get("proficiency", SkillProficiency.INTERMEDIATE.value))
            try:
                level = SKILL_PROFICIENCY_LEVELS[SkillProficiency(prof)]
            except (ValueError, KeyError):
                level = 2
            user_level_by_skill[str(doc["skill_id"])] = level

        target_reqs = self.careers.list_career_skills(target_career_id)
        skill_docs = self.skills.find_by_ids([r["skill_id"] for r in target_reqs])
        name_by_id = {str(s["_id"]): str(s["name"]) for s in skill_docs}

        required_ids: list[ObjectId] = []
        required_names: list[str] = []
        total_hours = 0.0

        for req in target_reqs:
            sid = req["skill_id"]
            sid_str = str(sid)
            min_prof = str(
                req.get("minimum_proficiency", SkillProficiency.INTERMEDIATE.value)
            )
            try:
                req_level = SKILL_PROFICIENCY_LEVELS[SkillProficiency(min_prof)]
            except (ValueError, KeyError):
                req_level = 2

            base_hours = BASE_HOURS_BY_PROFICIENCY.get(min_prof, 40.0)
            cur_level = user_level_by_skill.get(sid_str, 0)
            if cur_level >= req_level:
                continue

            ratio = (req_level - cur_level) / req_level
            total_hours += base_hours * ratio
            required_ids.append(sid)
            required_names.append(name_by_id.get(sid_str, sid_str))

        return required_ids, required_names, round(total_hours, 1)

    def simulate_and_save(
        self,
        *,
        user_id: str | ObjectId,
        source_career_id: str,
        target_career_id: str,
        max_hops: int = 4,
        max_paths: int = 5,
        min_edge_feasibility: float = DEFAULT_MIN_EDGE_FEASIBILITY,
    ) -> dict[str, Any]:
        """Validate careers, run NetworkX pathway exploration, estimate effort, and persist."""
        if source_career_id == target_career_id:
            raise BusinessValidationException(
                "Source and target careers must be different."
            )

        src_career = self.careers.find_by_id(source_career_id)
        if src_career is None:
            raise ResourceNotFoundException("Source career")

        tgt_career = self.careers.find_by_id(target_career_id)
        if tgt_career is None:
            raise ResourceNotFoundException("Target career")

        uid = to_object_id(user_id, field_name="user_id")

        pathway_result = self.graph_service.explore_pathways(
            source_career_id=source_career_id,
            target_career_id=target_career_id,
            max_hops=max_hops,
            max_paths=max_paths,
            min_edge_feasibility=min_edge_feasibility,
        )

        routes = pathway_result["routes"]
        best_route = routes[0]
        path_oids = [ObjectId(cid) for cid in best_route["career_ids"]]
        req_skill_oids, req_skill_names, effort_hours = self._estimate_target_skill_gaps(
            user_id=uid,
            target_career_id=tgt_career["_id"],
        )

        doc = self.transitions.insert_one(
            {
                "user_id": uid,
                "source_career_id": src_career["_id"],
                "source_career_title": str(src_career["title"]),
                "target_career_id": tgt_career["_id"],
                "target_career_title": str(tgt_career["title"]),
                "path_career_ids": path_oids,
                "path_career_titles": best_route["career_titles"],
                "required_skill_ids": req_skill_oids,
                "required_skill_names": req_skill_names,
                "estimated_effort_hours": float(effort_hours),
                "effort_assumptions": EFFORT_ASSUMPTIONS,
                "feasibility_score": float(best_route["overall_feasibility_score"]),
                "progress_percentage": 0.0,
                "routes_found": len(routes),
                "routes": routes,
                "status": CareerTransitionStatus.ANALYZED.value,
            }
        )

        self.audit.record(
            AuditAction.CAREER_TRANSITION_CREATED,
            resource_type="career_transition",
            actor_id=uid,
            resource_id=str(doc["_id"]),
            details={
                "source_career_id": source_career_id,
                "target_career_id": target_career_id,
                "routes_found": len(routes),
                "feasibility_score": float(best_route["overall_feasibility_score"]),
            },
        )
        return self._serialize(doc)

    def list_user_transitions(
        self,
        *,
        user_id: str | ObjectId,
        status: CareerTransitionStatus | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        docs, total = self.transitions.list_by_user(
            user_id,
            status=status.value if status else None,
            skip=skip,
            limit=limit,
        )
        return [self._serialize(doc) for doc in docs], total

    def get_transition_by_id(
        self,
        *,
        transition_id: str,
        requester_id: str | ObjectId,
        is_admin: bool = False,
    ) -> dict[str, Any]:
        doc = self.transitions.find_by_id(transition_id)
        if doc is None:
            raise ResourceNotFoundException("Career transition")
        if not is_admin and str(doc["user_id"]) != str(requester_id):
            raise AuthorizationException(
                "You do not have permission to access this career transition."
            )
        return self._serialize(doc)

    def update_transition(
        self,
        *,
        transition_id: str,
        requester_id: str | ObjectId,
        is_admin: bool = False,
        status: CareerTransitionStatus | None = None,
        progress_percentage: float | None = None,
        estimated_effort_hours: float | None = None,
    ) -> dict[str, Any]:
        existing = self.transitions.find_by_id(transition_id)
        if existing is None:
            raise ResourceNotFoundException("Career transition")
        if not is_admin and str(existing["user_id"]) != str(requester_id):
            raise AuthorizationException(
                "You do not have permission to modify this career transition."
            )

        updates: dict[str, Any] = {}
        if status is not None:
            updates["status"] = status.value
            if status == CareerTransitionStatus.COMPLETED and progress_percentage is None:
                updates["progress_percentage"] = 100.0
        if progress_percentage is not None:
            if not 0.0 <= progress_percentage <= 100.0:
                raise BusinessValidationException(
                    "progress_percentage must be between 0 and 100."
                )
            updates["progress_percentage"] = round(float(progress_percentage), 2)
        if estimated_effort_hours is not None:
            updates["estimated_effort_hours"] = round(float(estimated_effort_hours), 2)

        if not updates:
            return self._serialize(existing)

        updated = self.transitions.update_by_id(transition_id, updates)
        if updated is None:
            raise ResourceNotFoundException("Career transition")

        self.audit.record(
            AuditAction.CAREER_TRANSITION_UPDATED,
            resource_type="career_transition",
            actor_id=requester_id,
            resource_id=transition_id,
            details=updates,
        )
        return self._serialize(updated)
