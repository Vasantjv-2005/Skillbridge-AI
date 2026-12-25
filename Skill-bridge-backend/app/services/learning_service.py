"""
SkillBridge AI - Learning Resources & Personalized Roadmaps Service

Manages validated learning resources (no invented URLs; resources start
unverified unless explicitly marked), matches resources to missing/weak
skills by difficulty, generates ordered roadmaps from skill gap analysis,
and accurately tracks step-level and overall roadmap completion progress.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo.database import Database

from app.core.constants import (
    AuditAction,
    LearningProgressStatus,
    LearningResourceType,
    SkillProficiency,
)
from app.core.exceptions import (
    AuthorizationException,
    BusinessValidationException,
    ResourceAlreadyExistsException,
    ResourceNotFoundException,
)
from app.repositories.career_repository import CareerRepository
from app.repositories.learning_repository import LearningRepository
from app.repositories.skill_repository import SkillRepository
from app.services.audit_service import AuditService
from app.services.skill_gap_service import SkillGapService
from app.services.transition_service import BASE_HOURS_BY_PROFICIENCY
from app.utils.id_utils import serialize_document_ids, to_object_id


def _calculate_progress(steps: list[dict[str, Any]]) -> tuple[float, str]:
    """Compute exact completion percentage and derived overall roadmap status."""
    if not steps:
        return 0.0, LearningProgressStatus.NOT_STARTED.value

    completed = sum(
        1 for s in steps if s.get("status") == LearningProgressStatus.COMPLETED.value
    )
    in_progress = sum(
        1 for s in steps if s.get("status") == LearningProgressStatus.IN_PROGRESS.value
    )
    pct = round((completed / len(steps)) * 100.0, 2)

    if completed == len(steps):
        status = LearningProgressStatus.COMPLETED.value
    elif completed > 0 or in_progress > 0:
        status = LearningProgressStatus.IN_PROGRESS.value
    else:
        status = LearningProgressStatus.NOT_STARTED.value
    return pct, status


class LearningService:
    """Service managing learning resources and personalized learning roadmaps."""

    def __init__(self, database: Database) -> None:
        self.repo = LearningRepository(database)
        self.careers = CareerRepository(database)
        self.skills = SkillRepository(database)
        self.gap_service = SkillGapService(database)
        self.audit = AuditService(database)

    # ------------------------------------------------------------------
    # Learning Resources
    # ------------------------------------------------------------------

    def create_resource(
        self,
        *,
        title: str,
        url: str,
        resource_type: LearningResourceType,
        difficulty: SkillProficiency,
        skill_ids: list[str] | None = None,
        description: str | None = None,
        provider: str | None = None,
        is_verified: bool = False,
        actor_id: str | ObjectId | None = None,
    ) -> dict[str, Any]:
        """Register a validated learning resource without duplicating URLs."""
        clean_url = url.strip()
        if self.repo.find_resource_by_url(clean_url) is not None:
            raise ResourceAlreadyExistsException(
                "Learning resource",
                message="A learning resource with this URL already exists.",
            )

        resolved_skill_oids: list[ObjectId] = []
        for sid in skill_ids or []:
            skill_doc = self.skills.find_by_id(sid)
            if skill_doc is None:
                raise ResourceNotFoundException("Skill")
            if skill_doc["_id"] not in resolved_skill_oids:
                resolved_skill_oids.append(skill_doc["_id"])

        payload: dict[str, Any] = {
            "title": title.strip(),
            "url": clean_url,
            "resource_type": resource_type.value,
            "difficulty": difficulty.value,
            "skill_ids": resolved_skill_oids,
            "is_verified": bool(is_verified),
        }
        if description is not None:
            payload["description"] = description.strip()
        if provider is not None:
            payload["provider"] = provider.strip()

        doc = self.repo.insert_one(payload)
        self.audit.record(
            AuditAction.LEARNING_RESOURCE_CREATED,
            resource_type="learning_resource",
            actor_id=actor_id,
            resource_id=str(doc["_id"]),
            details={"url": clean_url, "skill_count": len(resolved_skill_oids)},
        )
        return serialize_document_ids(doc)  # type: ignore[return-value]

    def list_resources(
        self,
        *,
        resource_type: LearningResourceType | None = None,
        difficulty: SkillProficiency | None = None,
        skill_id: str | None = None,
        search: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        docs, total = self.repo.list_resources(
            resource_type=resource_type.value if resource_type else None,
            difficulty=difficulty.value if difficulty else None,
            skill_id=skill_id,
            search=search,
            skip=skip,
            limit=limit,
        )
        return [serialize_document_ids(doc) for doc in docs if doc], total

    def recommend_resources_for_career(
        self,
        *,
        user_id: str | ObjectId,
        career_id: str,
        limit: int = 20,
    ) -> list[dict[str, Any]]:
        """Recommend registered learning resources matched to the user's skill gaps."""
        gap = self.gap_service.analyze_for_career(
            user_id=user_id,
            career_id=career_id,
            persist=False,
        )
        gap_items = gap.get("items", [])
        if not gap_items:
            return []

        gap_skill_oids = [ObjectId(item["skill_id"]) for item in gap_items]
        resources = self.repo.find_resources_for_skills(
            gap_skill_oids,
            limit=max(1, min(100, limit)),
        )
        return [serialize_document_ids(r) for r in resources if r]

    # ------------------------------------------------------------------
    # Learning Roadmaps
    # ------------------------------------------------------------------

    def generate_roadmap(
        self,
        *,
        user_id: str | ObjectId,
        target_career_id: str,
        title: str | None = None,
        description: str | None = None,
    ) -> dict[str, Any]:
        """Generate an ordered learning roadmap from proficiency-aware skill gaps."""
        career = self.careers.find_by_id(target_career_id)
        if career is None:
            raise ResourceNotFoundException("Career")

        uid = to_object_id(user_id, field_name="user_id")
        gap = self.gap_service.analyze_for_career(
            user_id=uid,
            career_id=target_career_id,
            persist=True,
        )

        gap_items = gap.get("items", [])
        gap_skill_oids = [ObjectId(item["skill_id"]) for item in gap_items]
        matched_resources = self.repo.find_resources_for_skills(gap_skill_oids, limit=200)

        resources_by_skill: dict[str, list[str]] = {}
        for res in matched_resources:
            rid = str(res["_id"])
            for sid in res.get("skill_ids", []):
                resources_by_skill.setdefault(str(sid), []).append(rid)

        steps: list[dict[str, Any]] = []
        for idx, item in enumerate(gap_items, start=1):
            req_prof = item.get("required_proficiency") or SkillProficiency.INTERMEDIATE.value
            base_hours = BASE_HOURS_BY_PROFICIENCY.get(req_prof, 40.0)
            est_hours = round(base_hours * float(item.get("gap_fraction", 1.0)), 1)
            skill_id_str = item["skill_id"]
            skill_name = item.get("skill_name") or skill_id_str
            action_verb = (
                "Strengthen"
                if item.get("status") == "insufficient_proficiency"
                else "Learn"
            )
            steps.append(
                {
                    "step_order": idx,
                    "title": f"{action_verb} {skill_name} ({req_prof})",
                    "description": item.get("explanation"),
                    "skill_id": skill_id_str,
                    "skill_name": skill_name,
                    "priority": item.get("priority"),
                    "target_proficiency": req_prof,
                    "resource_ids": resources_by_skill.get(skill_id_str, [])[:5],
                    "estimated_hours": est_hours,
                    "status": LearningProgressStatus.NOT_STARTED.value,
                }
            )

        progress_pct, derived_status = _calculate_progress(steps)
        roadmap_title = title.strip() if title else f"Roadmap to {career['title']}"
        roadmap_desc = (
            description.strip()
            if description
            else (
                f"Ordered learning plan covering {len(steps)} prioritized skill gap(s) "
                f"for {career['title']}. Resource links include only verified/registered "
                f"catalogue entries; estimated hours are planning heuristics."
            )
        )

        doc = self.repo.create_roadmap(
            {
                "user_id": uid,
                "target_career_id": career["_id"],
                "title": roadmap_title,
                "description": roadmap_desc,
                "steps": steps,
                "status": derived_status,
                "progress_percentage": progress_pct,
            }
        )

        self.audit.record(
            AuditAction.LEARNING_ROADMAP_CREATED,
            resource_type="learning_roadmap",
            actor_id=uid,
            resource_id=str(doc["_id"]),
            details={"target_career_id": target_career_id, "step_count": len(steps)},
        )
        return serialize_document_ids(doc)  # type: ignore[return-value]

    def list_user_roadmaps(
        self,
        *,
        user_id: str | ObjectId,
        status: LearningProgressStatus | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        docs, total = self.repo.list_roadmaps_by_user(
            user_id,
            status=status.value if status else None,
            skip=skip,
            limit=limit,
        )
        return [serialize_document_ids(doc) for doc in docs if doc], total

    def get_roadmap_by_id(
        self,
        *,
        roadmap_id: str,
        requester_id: str | ObjectId,
        is_admin: bool = False,
    ) -> dict[str, Any]:
        doc = self.repo.find_roadmap_by_id(roadmap_id)
        if doc is None:
            raise ResourceNotFoundException("Learning roadmap")
        if not is_admin and str(doc["user_id"]) != str(requester_id):
            raise AuthorizationException(
                "You do not have permission to access this learning roadmap."
            )
        return serialize_document_ids(doc)  # type: ignore[return-value]

    def update_roadmap_status(
        self,
        *,
        roadmap_id: str,
        requester_id: str | ObjectId,
        status: LearningProgressStatus,
        is_admin: bool = False,
    ) -> dict[str, Any]:
        doc = self.repo.find_roadmap_by_id(roadmap_id)
        if doc is None:
            raise ResourceNotFoundException("Learning roadmap")
        if not is_admin and str(doc["user_id"]) != str(requester_id):
            raise AuthorizationException(
                "You do not have permission to modify this learning roadmap."
            )

        steps = list(doc.get("steps", []))
        if status == LearningProgressStatus.COMPLETED:
            for step in steps:
                step["status"] = LearningProgressStatus.COMPLETED.value
            progress_pct = 100.0
        else:
            progress_pct, _ = _calculate_progress(steps)

        updated = self.repo.update_roadmap(
            roadmap_id,
            {
                "status": status.value,
                "steps": steps,
                "progress_percentage": progress_pct,
            },
        )
        if updated is None:
            raise ResourceNotFoundException("Learning roadmap")

        self.audit.record(
            AuditAction.LEARNING_PROGRESS_UPDATED,
            resource_type="learning_roadmap",
            actor_id=requester_id,
            resource_id=roadmap_id,
            details={"status": status.value, "progress_percentage": progress_pct},
        )
        return serialize_document_ids(updated)  # type: ignore[return-value]

    def update_roadmap_step(
        self,
        *,
        roadmap_id: str,
        step_order: int,
        status: LearningProgressStatus,
        requester_id: str | ObjectId,
        is_admin: bool = False,
    ) -> dict[str, Any]:
        doc = self.repo.find_roadmap_by_id(roadmap_id)
        if doc is None:
            raise ResourceNotFoundException("Learning roadmap")
        if not is_admin and str(doc["user_id"]) != str(requester_id):
            raise AuthorizationException(
                "You do not have permission to modify this learning roadmap."
            )

        steps = list(doc.get("steps", []))
        found = False
        for step in steps:
            if int(step.get("step_order", -1)) == step_order:
                step["status"] = status.value
                found = True
                break
        if not found:
            raise BusinessValidationException(
                f"Roadmap step {step_order} was not found."
            )

        progress_pct, derived_status = _calculate_progress(steps)
        updated = self.repo.update_roadmap(
            roadmap_id,
            {
                "steps": steps,
                "progress_percentage": progress_pct,
                "status": derived_status,
            },
        )
        if updated is None:
            raise ResourceNotFoundException("Learning roadmap")

        self.audit.record(
            AuditAction.LEARNING_PROGRESS_UPDATED,
            resource_type="learning_roadmap",
            actor_id=requester_id,
            resource_id=roadmap_id,
            details={
                "step_order": step_order,
                "step_status": status.value,
                "progress_percentage": progress_pct,
            },
        )
        return serialize_document_ids(updated)  # type: ignore[return-value]
