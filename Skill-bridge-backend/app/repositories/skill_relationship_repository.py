"""
SkillBridge AI - Skill Relationship Repository

Data access operations for the `skill_relationships` collection.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.database import Database

from app.database.collections import CollectionName
from app.repositories.base import BaseRepository
from app.utils.id_utils import to_object_id


class SkillRelationshipRepository(BaseRepository):
    """Repository managing directed/symmetric skill relationships."""

    def __init__(self, database: Database) -> None:
        super().__init__(
            database,
            CollectionName.SKILL_RELATIONSHIPS,
            resource_label="Skill relationship",
        )

    def find_relationship(
        self,
        source_skill_id: str | ObjectId,
        target_skill_id: str | ObjectId,
        relationship_type: str,
    ) -> dict[str, Any] | None:
        """Lookup a specific relationship triple."""
        return self.find_one(
            {
                "source_skill_id": to_object_id(source_skill_id, field_name="source_skill_id"),
                "target_skill_id": to_object_id(target_skill_id, field_name="target_skill_id"),
                "relationship_type": relationship_type,
            }
        )

    def list_for_skill(
        self,
        skill_id: str | ObjectId,
        *,
        relationship_type: str | None = None,
    ) -> list[dict[str, Any]]:
        """List outgoing and bidirectional incoming relationships for a skill."""
        sid = to_object_id(skill_id, field_name="skill_id")
        query: dict[str, Any] = {
            "$or": [
                {"source_skill_id": sid},
                {"target_skill_id": sid, "bidirectional": True},
            ]
        }
        if relationship_type:
            query["relationship_type"] = relationship_type
        return self.find_many(query, sort=[("strength", DESCENDING)], limit=0)

    def list_all(
        self,
        *,
        relationship_type: str | None = None,
    ) -> list[dict[str, Any]]:
        """Return all configured skill relationships."""
        query: dict[str, Any] = {}
        if relationship_type:
            query["relationship_type"] = relationship_type
        return self.find_many(query, sort=[("strength", DESCENDING)], limit=0)

    def find_outgoing_from_skills(
        self,
        skill_ids: list[ObjectId],
        *,
        relationship_types: list[str] | None = None,
    ) -> list[dict[str, Any]]:
        """Find relationships originating from (or symmetric to) any supplied skill."""
        if not skill_ids:
            return []
        query: dict[str, Any] = {
            "$or": [
                {"source_skill_id": {"$in": skill_ids}},
                {"target_skill_id": {"$in": skill_ids}, "bidirectional": True},
            ]
        }
        if relationship_types:
            query["relationship_type"] = {"$in": relationship_types}
        return self.find_many(query, sort=[("strength", DESCENDING)], limit=0)
