"""
SkillBridge AI - Skill Service

Manages canonical skills and authenticated user skill profiles with
normalization, alias deduplication, and consistent error mapping.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo.database import Database

from app.ai.classification.skill_classifier import SkillClassifier
from app.ai.preprocessing.skill_normalizer import SkillNormalizer
from app.core.constants import (
    AuditAction,
    SkillCategory,
    SkillProficiency,
    SkillSource,
)
from app.core.exceptions import (
    BusinessValidationException,
    ResourceAlreadyExistsException,
    ResourceNotFoundException,
)
from app.repositories.skill_repository import SkillRepository
from app.services.audit_service import AuditService
from app.utils.id_utils import serialize_document_ids
from app.utils.validators import normalize_key, normalize_whitespace


class SkillService:
    """Service managing canonical skills and user skill profiles."""

    def __init__(self, database: Database) -> None:
        self.repo = SkillRepository(database)
        self.audit = AuditService(database)
        self.normalizer = SkillNormalizer()
        self.classifier = SkillClassifier()

    def _normalize_aliases(self, aliases: list[str], canonical_key: str) -> list[str]:
        seen: set[str] = {canonical_key}
        result: list[str] = []
        for raw in aliases:
            key = normalize_key(raw)
            if key and key not in seen:
                seen.add(key)
                result.append(key)
        return result

    def create_skill(
        self,
        *,
        name: str,
        category: SkillCategory | None = None,
        subcategory: str | None = None,
        description: str | None = None,
        aliases: list[str] | None = None,
        source: str | None = "manual",
        actor_id: str | ObjectId | None = None,
    ) -> dict[str, Any]:
        """Create a canonical skill while preventing duplicate normalized names."""
        clean_name = normalize_whitespace(name)
        normalized_name = normalize_key(clean_name)
        if not normalized_name:
            raise BusinessValidationException("Skill name must contain valid characters.")

        if self.repo.find_by_normalized_name(normalized_name) is not None:
            raise ResourceAlreadyExistsException(
                "Skill",
                message=f"Skill '{clean_name}' already exists.",
            )

        resolved_category = (
            category.value
            if category is not None
            else self.classifier.classify(clean_name).category.value
        )

        doc = self.repo.insert_one(
            {
                "name": clean_name,
                "normalized_name": normalized_name,
                "category": resolved_category,
                "subcategory": subcategory,
                "description": description,
                "aliases": self._normalize_aliases(aliases or [], normalized_name),
                "source": source or "manual",
                "is_active": True,
            }
        )
        self.audit.record(
            AuditAction.SKILL_CREATED,
            resource_type="skill",
            actor_id=actor_id,
            resource_id=str(doc["_id"]),
            details={"normalized_name": normalized_name},
        )
        return serialize_document_ids(doc)  # type: ignore[return-value]

    def get_skill(self, skill_id: str) -> dict[str, Any]:
        doc = self.repo.find_by_id(skill_id)
        if doc is None:
            raise ResourceNotFoundException("Skill")
        return serialize_document_ids(doc)  # type: ignore[return-value]

    def list_skills(
        self,
        *,
        category: str | None = None,
        search: str | None = None,
        active_only: bool = True,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        docs, total = self.repo.list_skills(
            category=category,
            search=search,
            active_only=active_only,
            skip=skip,
            limit=limit,
        )
        return [serialize_document_ids(doc) for doc in docs if doc], total

    def update_skill(
        self,
        *,
        skill_id: str,
        updates: dict[str, Any],
        actor_id: str | ObjectId | None = None,
    ) -> dict[str, Any]:
        existing = self.repo.find_by_id(skill_id)
        if existing is None:
            raise ResourceNotFoundException("Skill")

        payload: dict[str, Any] = {}
        target_norm = existing["normalized_name"]

        if updates.get("name") is not None:
            clean_name = normalize_whitespace(updates["name"])
            target_norm = normalize_key(clean_name)
            conflict = self.repo.find_by_normalized_name(target_norm)
            if conflict and str(conflict["_id"]) != str(existing["_id"]):
                raise ResourceAlreadyExistsException("Skill")
            payload["name"] = clean_name
            payload["normalized_name"] = target_norm

        if updates.get("category") is not None:
            cat = updates["category"]
            payload["category"] = cat.value if isinstance(cat, SkillCategory) else str(cat)
        if "subcategory" in updates and updates["subcategory"] is not None:
            payload["subcategory"] = updates["subcategory"]
        if "description" in updates and updates["description"] is not None:
            payload["description"] = updates["description"]
        if updates.get("aliases") is not None:
            payload["aliases"] = self._normalize_aliases(updates["aliases"], target_norm)
        if updates.get("is_active") is not None:
            payload["is_active"] = bool(updates["is_active"])

        updated = self.repo.update_by_id(skill_id, payload)
        if updated is None:
            raise ResourceNotFoundException("Skill")

        self.audit.record(
            AuditAction.SKILL_UPDATED,
            resource_type="skill",
            actor_id=actor_id,
            resource_id=skill_id,
        )
        return serialize_document_ids(updated)  # type: ignore[return-value]

    def resolve_or_create_skill_by_name(
        self,
        raw_name: str,
        *,
        source: str = "resume",
    ) -> dict[str, Any]:
        """
        Resolve a skill by exact normalized name or registered alias.
        Creates a canonical entry only if no matching record exists.
        """
        norm = self.normalizer.normalize(raw_name)
        if not norm.normalized_name:
            raise BusinessValidationException("Skill name cannot be empty.")

        existing = self.repo.find_by_normalized_name(norm.normalized_name)
        if existing is not None:
            return existing

        by_alias = self.repo.find_by_alias(normalize_key(raw_name))
        if by_alias is not None:
            return by_alias

        classification = self.classifier.classify(norm.canonical_name)
        aliases = []
        raw_key = normalize_key(raw_name)
        if raw_key and raw_key != norm.normalized_name:
            aliases.append(raw_key)

        return self.repo.insert_one(
            {
                "name": norm.canonical_name,
                "normalized_name": norm.normalized_name,
                "category": classification.category.value,
                "aliases": aliases,
                "source": source,
                "is_active": True,
            }
        )

    # ------------------------------------------------------------------
    # User skill profiles
    # ------------------------------------------------------------------

    def _enrich_user_skill(
        self,
        user_skill: dict[str, Any],
        skill_doc: dict[str, Any] | None,
    ) -> dict[str, Any]:
        return {
            "id": str(user_skill["_id"]),
            "user_id": str(user_skill["user_id"]),
            "skill_id": str(user_skill["skill_id"]),
            "skill_name": skill_doc.get("name") if skill_doc else None,
            "normalized_name": skill_doc.get("normalized_name") if skill_doc else None,
            "category": skill_doc.get("category") if skill_doc else None,
            "proficiency": user_skill["proficiency"],
            "years_of_experience": float(user_skill.get("years_of_experience", 0.0)),
            "confidence": float(user_skill.get("confidence", 1.0)),
            "is_verified": bool(user_skill.get("is_verified", False)),
            "source": user_skill.get("source", SkillSource.MANUAL.value),
            "created_at": user_skill.get("created_at"),
            "updated_at": user_skill.get("updated_at"),
        }

    def upsert_user_skill(
        self,
        *,
        user_id: str | ObjectId,
        skill_id: str | None = None,
        skill_name: str | None = None,
        proficiency: SkillProficiency = SkillProficiency.INTERMEDIATE,
        years_of_experience: float = 0.0,
        source: SkillSource = SkillSource.MANUAL,
        confidence: float = 1.0,
    ) -> dict[str, Any]:
        """Add or update a user's skill record without duplicating entries."""
        if not skill_id and not skill_name:
            raise BusinessValidationException(
                "Either skill_id or skill_name must be provided."
            )

        if skill_id:
            skill_doc = self.repo.find_by_id(skill_id)
            if skill_doc is None:
                raise ResourceNotFoundException("Skill")
        else:
            skill_doc = self.resolve_or_create_skill_by_name(
                skill_name or "",
                source=source.value,
            )

        upserted = self.repo.upsert_user_skill(
            user_id=user_id,
            skill_id=skill_doc["_id"],
            proficiency=proficiency.value,
            years_of_experience=years_of_experience,
            source=source.value,
            confidence=confidence,
            is_verified=(source == SkillSource.ASSESSMENT),
        )

        self.audit.record(
            AuditAction.USER_SKILL_UPDATED,
            resource_type="user_skill",
            actor_id=user_id,
            resource_id=str(upserted["_id"]),
            details={"skill_id": str(skill_doc["_id"])},
        )
        return self._enrich_user_skill(upserted, skill_doc)

    def list_user_skills(
        self,
        user_id: str | ObjectId,
        *,
        skip: int = 0,
        limit: int = 50,
    ) -> tuple[list[dict[str, Any]], int]:
        docs, total = self.repo.list_user_skills(user_id, skip=skip, limit=limit)
        skill_ids = [doc["skill_id"] for doc in docs]
        skill_map = {
            str(s["_id"]): s for s in self.repo.find_by_ids(skill_ids)
        }
        enriched = [
            self._enrich_user_skill(doc, skill_map.get(str(doc["skill_id"])))
            for doc in docs
        ]
        return enriched, total

    def update_user_skill(
        self,
        *,
        user_id: str | ObjectId,
        skill_id: str,
        proficiency: SkillProficiency | None = None,
        years_of_experience: float | None = None,
        is_verified: bool | None = None,
    ) -> dict[str, Any]:
        existing = self.repo.find_user_skill(user_id, skill_id)
        if existing is None:
            raise ResourceNotFoundException("User skill")

        skill_doc = self.repo.find_by_id(skill_id)
        updated = self.repo.upsert_user_skill(
            user_id=user_id,
            skill_id=skill_id,
            proficiency=(
                proficiency.value if proficiency is not None else existing["proficiency"]
            ),
            years_of_experience=(
                years_of_experience
                if years_of_experience is not None
                else float(existing.get("years_of_experience", 0.0))
            ),
            source=existing.get("source", SkillSource.MANUAL.value),
            confidence=float(existing.get("confidence", 1.0)),
            is_verified=(
                is_verified
                if is_verified is not None
                else bool(existing.get("is_verified", False))
            ),
        )
        return self._enrich_user_skill(updated, skill_doc)

    def delete_user_skill(self, *, user_id: str | ObjectId, skill_id: str) -> None:
        deleted = self.repo.delete_user_skill(user_id, skill_id)
        if not deleted:
            raise ResourceNotFoundException("User skill")
