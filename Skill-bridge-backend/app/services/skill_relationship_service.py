"""
SkillBridge AI - Skill Relationship Service

Manages validated relationships between canonical skills and computes
explainable transferable-skill matches for a user's skill profile.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo.database import Database

from app.core.constants import SkillRelationshipType
from app.core.exceptions import (
    BusinessValidationException,
    ResourceAlreadyExistsException,
    ResourceNotFoundException,
)
from app.repositories.skill_relationship_repository import SkillRelationshipRepository
from app.repositories.skill_repository import SkillRepository
from app.utils.id_utils import serialize_document_ids, to_object_id


class SkillRelationshipService:
    """Service managing typed skill relationships and transferability analysis."""

    def __init__(self, database: Database) -> None:
        self.repo = SkillRelationshipRepository(database)
        self.skills = SkillRepository(database)

    def _enrich(
        self,
        rel_doc: dict[str, Any],
        skill_map: dict[str, dict[str, Any]],
    ) -> dict[str, Any]:
        serialized = serialize_document_ids(rel_doc) or {}
        src_doc = skill_map.get(str(rel_doc["source_skill_id"]))
        tgt_doc = skill_map.get(str(rel_doc["target_skill_id"]))
        serialized["source_skill_name"] = src_doc.get("name") if src_doc else None
        serialized["target_skill_name"] = tgt_doc.get("name") if tgt_doc else None
        return serialized

    def create_relationship(
        self,
        *,
        source_skill_id: str,
        target_skill_id: str,
        relationship_type: SkillRelationshipType,
        strength: float = 0.5,
        bidirectional: bool = False,
        rationale: str | None = None,
        source: str | None = "manual",
    ) -> dict[str, Any]:
        """Create a validated directional or symmetric relationship edge."""
        if source_skill_id == target_skill_id:
            raise BusinessValidationException(
                "A skill cannot have a relationship with itself."
            )

        src_doc = self.skills.find_by_id(source_skill_id)
        if src_doc is None:
            raise ResourceNotFoundException("Source skill")

        tgt_doc = self.skills.find_by_id(target_skill_id)
        if tgt_doc is None:
            raise ResourceNotFoundException("Target skill")

        existing = self.repo.find_relationship(
            source_skill_id,
            target_skill_id,
            relationship_type.value,
        )
        if existing is not None:
            raise ResourceAlreadyExistsException(
                "Skill relationship",
                message="This skill relationship already exists.",
            )

        doc = self.repo.insert_one(
            {
                "source_skill_id": to_object_id(source_skill_id, field_name="source_skill_id"),
                "target_skill_id": to_object_id(target_skill_id, field_name="target_skill_id"),
                "relationship_type": relationship_type.value,
                "strength": max(0.0, min(1.0, float(strength))),
                "bidirectional": bool(bidirectional),
                "rationale": rationale,
                "source": source or "manual",
            }
        )
        skill_map = {
            str(src_doc["_id"]): src_doc,
            str(tgt_doc["_id"]): tgt_doc,
        }
        return self._enrich(doc, skill_map)

    def list_for_skill(
        self,
        skill_id: str,
        *,
        relationship_type: SkillRelationshipType | None = None,
    ) -> list[dict[str, Any]]:
        if self.skills.find_by_id(skill_id) is None:
            raise ResourceNotFoundException("Skill")

        docs = self.repo.list_for_skill(
            skill_id,
            relationship_type=(
                relationship_type.value if relationship_type else None
            ),
        )
        skill_ids: list[ObjectId] = []
        for doc in docs:
            skill_ids.append(doc["source_skill_id"])
            skill_ids.append(doc["target_skill_id"])
        skill_map = {
            str(s["_id"]): s for s in self.skills.find_by_ids(list(set(skill_ids)))
        }
        return [self._enrich(doc, skill_map) for doc in docs]

    def delete_relationship(self, relationship_id: str) -> None:
        if not self.repo.delete_by_id(relationship_id):
            raise ResourceNotFoundException("Skill relationship")

    def find_transferable_skills_for_user(
        self,
        user_id: str | ObjectId,
    ) -> list[dict[str, Any]]:
        """
        Return validated transferable/equivalent/prerequisite skill links
        originating from the user's current skills that expand into new skills.
        """
        user_skill_docs, _ = self.skills.list_user_skills(user_id)
        if not user_skill_docs:
            return []

        owned_ids = [doc["skill_id"] for doc in user_skill_docs]
        owned_id_strs = {str(oid) for oid in owned_ids}

        rel_docs = self.repo.find_outgoing_from_skills(
            owned_ids,
            relationship_types=[
                SkillRelationshipType.EQUIVALENT.value,
                SkillRelationshipType.TRANSFERABLE.value,
                SkillRelationshipType.PREREQUISITE.value,
                SkillRelationshipType.COMPLEMENTARY.value,
            ],
        )
        if not rel_docs:
            return []

        all_ids: set[ObjectId] = set(owned_ids)
        for rel in rel_docs:
            all_ids.add(rel["source_skill_id"])
            all_ids.add(rel["target_skill_id"])
        skill_map = {
            str(s["_id"]): s for s in self.skills.find_by_ids(list(all_ids))
        }

        results: list[dict[str, Any]] = []
        seen_pairs: set[tuple[str, str, str]] = set()

        for rel in rel_docs:
            src_str = str(rel["source_skill_id"])
            tgt_str = str(rel["target_skill_id"])
            rel_type = str(rel["relationship_type"])

            # Handle bidirectional edges when the user owns target_skill_id
            if src_str in owned_id_strs and tgt_str not in owned_id_strs:
                out_src, out_tgt = src_str, tgt_str
            elif (
                rel.get("bidirectional")
                and tgt_str in owned_id_strs
                and src_str not in owned_id_strs
            ):
                out_src, out_tgt = tgt_str, src_str
            else:
                continue

            key = (out_src, out_tgt, rel_type)
            if key in seen_pairs:
                continue
            seen_pairs.add(key)

            src_skill = skill_map.get(out_src)
            tgt_skill = skill_map.get(out_tgt)
            results.append(
                {
                    "source_skill_id": out_src,
                    "source_skill_name": src_skill["name"] if src_skill else out_src,
                    "target_skill_id": out_tgt,
                    "target_skill_name": tgt_skill["name"] if tgt_skill else out_tgt,
                    "relationship_type": rel_type,
                    "strength": float(rel.get("strength", 0.0)),
                    "rationale": rel.get("rationale"),
                }
            )

        results.sort(key=lambda item: -item["strength"])
        return results
