"""
SkillBridge AI - Skill Gap Analysis Repository

Data access operations for the `skill_gap_analyses` collection.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.database import Database

from app.database.collections import CollectionName
from app.repositories.base import BaseRepository
from app.utils.id_utils import to_object_id


class SkillGapRepository(BaseRepository):
    """Repository managing persisted proficiency-aware skill gap analyses."""

    def __init__(self, database: Database) -> None:
        super().__init__(
            database,
            CollectionName.SKILL_GAP_ANALYSES,
            resource_label="Skill gap analysis",
        )

    def find_latest_for_user_career(
        self,
        user_id: str | ObjectId,
        career_id: str | ObjectId,
    ) -> dict[str, Any] | None:
        """Retrieve the most recent gap analysis for a user and career pair."""
        uid = to_object_id(user_id, field_name="user_id")
        cid = to_object_id(career_id, field_name="career_id")
        results = self.find_many(
            {"user_id": uid, "career_id": cid},
            sort=[("updated_at", DESCENDING)],
            limit=1,
        )
        return results[0] if results else None

    def upsert_analysis(
        self,
        *,
        user_id: str | ObjectId,
        career_id: str | ObjectId,
        document: dict[str, Any],
    ) -> dict[str, Any]:
        """
        Update the existing gap analysis for (user_id, career_id) when present
        to prevent uncontrolled duplicate records, otherwise insert a new record.
        """
        existing = self.find_latest_for_user_career(user_id, career_id)
        if existing is not None:
            updated = self.update_by_id(existing["_id"], document)
            return updated or {**existing, **document}
        return self.insert_one(document)

    def list_by_user(
        self,
        user_id: str | ObjectId,
        *,
        career_id: str | ObjectId | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        """List skill gap analyses owned by a specific user."""
        uid = to_object_id(user_id, field_name="user_id")
        query: dict[str, Any] = {"user_id": uid}
        if career_id is not None:
            query["career_id"] = to_object_id(career_id, field_name="career_id")
        total = self.count(query)
        items = self.find_many(
            query,
            sort=[("updated_at", DESCENDING)],
            skip=skip,
            limit=limit,
        )
        return items, total
