"""
SkillBridge AI - Career Catalogue Service

Manages structured career definitions and their weighted mandatory,
preferred, and optional skill requirements.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo.database import Database

from app.core.constants import (
    AuditAction,
    CareerDemandLevel,
    SkillProficiency,
    SkillRequirementType,
)
from app.core.exceptions import (
    BusinessValidationException,
    ResourceAlreadyExistsException,
    ResourceNotFoundException,
)
from app.repositories.career_repository import CareerRepository
from app.repositories.skill_repository import SkillRepository
from app.services.audit_service import AuditService
from app.utils.id_utils import serialize_document_ids
from app.utils.validators import normalize_key, normalize_whitespace


class CareerService:
    """Service managing career catalogue entries and skill requirements."""

    def __init__(self, database: Database) -> None:
        self.repo = CareerRepository(database)
        self.skills = SkillRepository(database)
        self.audit = AuditService(database)

    def create_career(
        self,
        *,
        title: str,
        description: str,
        industry: str | None = None,
        seniority_level: str | None = None,
        demand_level: CareerDemandLevel | None = None,
        career_code: str | None = None,
        alternative_titles: list[str] | None = None,
        typical_experience_years: float | None = None,
        source: str | None = "manual",
        source_version: str | None = None,
        is_active: bool = True,
        actor_id: str | ObjectId | None = None,
    ) -> dict[str, Any]:
        """Create a career profile preventing duplicate normalized titles."""
        clean_title = normalize_whitespace(title)
        normalized_title = normalize_key(clean_title)
        if not normalized_title:
            raise BusinessValidationException("Career title must contain valid text.")

        if self.repo.find_by_normalized_title(normalized_title) is not None:
            raise ResourceAlreadyExistsException(
                "Career",
                message=f"Career '{clean_title}' already exists.",
            )

        payload: dict[str, Any] = {
            "title": clean_title,
            "normalized_title": normalized_title,
            "description": description.strip(),
            "alternative_titles": list(
                dict.fromkeys(
                    normalize_whitespace(t)
                    for t in (alternative_titles or [])
                    if normalize_whitespace(t)
                )
            ),
            "is_active": bool(is_active),
            "source": source or "manual",
        }
        if industry is not None:
            payload["industry"] = industry.strip()
        if seniority_level is not None:
            payload["seniority_level"] = seniority_level.strip()
        if demand_level is not None:
            payload["demand_level"] = demand_level.value
        if career_code is not None:
            payload["career_code"] = career_code.strip()
        if typical_experience_years is not None:
            payload["typical_experience_years"] = float(typical_experience_years)
        if source_version is not None:
            payload["source_version"] = source_version.strip()

        doc = self.repo.insert_one(payload)
        self.audit.record(
            AuditAction.CAREER_CREATED,
            resource_type="career",
            actor_id=actor_id,
            resource_id=str(doc["_id"]),
            details={"normalized_title": normalized_title},
        )
        return serialize_document_ids(doc)  # type: ignore[return-value]

    def list_careers(
        self,
        *,
        industry: str | None = None,
        seniority_level: str | None = None,
        demand_level: str | None = None,
        search: str | None = None,
        active_only: bool = True,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        docs, total = self.repo.list_careers(
            industry=industry,
            seniority_level=seniority_level,
            demand_level=demand_level,
            search=search,
            active_only=active_only,
            skip=skip,
            limit=limit,
        )
        return [serialize_document_ids(doc) for doc in docs if doc], total

    def get_career_detail(self, career_id: str) -> dict[str, Any]:
        """Return a career with its structured, enriched skill requirements."""
        career_doc = self.repo.find_by_id(career_id)
        if career_doc is None:
            raise ResourceNotFoundException("Career")

        links = self.repo.list_career_skills(career_doc["_id"])
        skill_ids = [link["skill_id"] for link in links]
        skill_map = {
            str(s["_id"]): s for s in self.skills.find_by_ids(skill_ids)
        }

        enriched_skills: list[dict[str, Any]] = []
        mandatory_count = 0
        preferred_count = 0
        optional_count = 0

        for link in links:
            skill_doc = skill_map.get(str(link["skill_id"]))
            importance = link.get("importance", SkillRequirementType.PREFERRED.value)
            if importance == SkillRequirementType.MANDATORY.value:
                mandatory_count += 1
            elif importance == SkillRequirementType.PREFERRED.value:
                preferred_count += 1
            else:
                optional_count += 1

            enriched_skills.append(
                {
                    "id": str(link["_id"]),
                    "career_id": str(link["career_id"]),
                    "skill_id": str(link["skill_id"]),
                    "skill_name": skill_doc.get("name") if skill_doc else None,
                    "normalized_name": skill_doc.get("normalized_name") if skill_doc else None,
                    "category": skill_doc.get("category") if skill_doc else None,
                    "importance": importance,
                    "minimum_proficiency": link.get(
                        "minimum_proficiency",
                        SkillProficiency.INTERMEDIATE.value,
                    ),
                    "weight": float(link.get("weight", 1.0)),
                    "created_at": link.get("created_at"),
                    "updated_at": link.get("updated_at"),
                }
            )

        result = serialize_document_ids(career_doc) or {}
        result["skills"] = enriched_skills
        result["mandatory_skill_count"] = mandatory_count
        result["preferred_skill_count"] = preferred_count
        result["optional_skill_count"] = optional_count
        return result

    def update_career(
        self,
        *,
        career_id: str,
        updates: dict[str, Any],
        actor_id: str | ObjectId | None = None,
    ) -> dict[str, Any]:
        existing = self.repo.find_by_id(career_id)
        if existing is None:
            raise ResourceNotFoundException("Career")

        payload: dict[str, Any] = {}
        if updates.get("title") is not None:
            clean_title = normalize_whitespace(updates["title"])
            norm_title = normalize_key(clean_title)
            conflict = self.repo.find_by_normalized_title(norm_title)
            if conflict and str(conflict["_id"]) != str(existing["_id"]):
                raise ResourceAlreadyExistsException("Career")
            payload["title"] = clean_title
            payload["normalized_title"] = norm_title

        for field in (
            "description",
            "industry",
            "seniority_level",
            "career_code",
            "source",
            "source_version",
        ):
            if updates.get(field) is not None:
                payload[field] = str(updates[field]).strip()

        if updates.get("demand_level") is not None:
            dl = updates["demand_level"]
            payload["demand_level"] = dl.value if isinstance(dl, CareerDemandLevel) else str(dl)
        if updates.get("alternative_titles") is not None:
            payload["alternative_titles"] = list(
                dict.fromkeys(
                    normalize_whitespace(t)
                    for t in updates["alternative_titles"]
                    if normalize_whitespace(t)
                )
            )
        if updates.get("typical_experience_years") is not None:
            payload["typical_experience_years"] = float(updates["typical_experience_years"])
        if updates.get("is_active") is not None:
            payload["is_active"] = bool(updates["is_active"])

        updated = self.repo.update_by_id(career_id, payload)
        if updated is None:
            raise ResourceNotFoundException("Career")

        self.audit.record(
            AuditAction.CAREER_UPDATED,
            resource_type="career",
            actor_id=actor_id,
            resource_id=career_id,
        )
        return serialize_document_ids(updated)  # type: ignore[return-value]

    def set_career_skill(
        self,
        *,
        career_id: str,
        skill_id: str,
        importance: SkillRequirementType = SkillRequirementType.MANDATORY,
        minimum_proficiency: SkillProficiency = SkillProficiency.INTERMEDIATE,
        weight: float = 1.0,
    ) -> dict[str, Any]:
        """Attach or update a structured skill requirement on a career."""
        if self.repo.find_by_id(career_id) is None:
            raise ResourceNotFoundException("Career")

        skill_doc = self.skills.find_by_id(skill_id)
        if skill_doc is None:
            raise ResourceNotFoundException("Skill")

        link = self.repo.upsert_career_skill(
            career_id=career_id,
            skill_id=skill_id,
            importance=importance.value,
            minimum_proficiency=minimum_proficiency.value,
            weight=weight,
        )
        return {
            "id": str(link["_id"]),
            "career_id": str(link["career_id"]),
            "skill_id": str(link["skill_id"]),
            "skill_name": skill_doc.get("name"),
            "normalized_name": skill_doc.get("normalized_name"),
            "category": skill_doc.get("category"),
            "importance": link["importance"],
            "minimum_proficiency": link["minimum_proficiency"],
            "weight": float(link["weight"]),
            "created_at": link.get("created_at"),
            "updated_at": link.get("updated_at"),
        }

    def remove_career_skill(self, *, career_id: str, skill_id: str) -> None:
        if not self.repo.delete_career_skill(career_id, skill_id):
            raise ResourceNotFoundException("Career skill requirement")
