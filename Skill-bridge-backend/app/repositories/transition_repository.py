"""
SkillBridge AI - Career Transition Repository

Data access operations for the `career_transitions` collection.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.database import Database

from app.database.collections import CollectionName
from app.repositories.base import BaseRepository
from app.utils.id_utils import to_object_id


class TransitionRepository(BaseRepository):
    """Repository managing persisted career transition plans."""

    def __init__(self, database: Database) -> None:
        super().__init__(
            database,
            CollectionName.CAREER_TRANSITIONS,
            resource_label="Career transition",
        )

    def list_by_user(
        self,
        user_id: str | ObjectId,
        *,
        status: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        """List transition records owned by a user."""
        uid = to_object_id(user_id, field_name="user_id")
        query: dict[str, Any] = {"user_id": uid}
        if status:
            query["status"] = status
        total = self.count(query)
        items = self.find_many(
            query,
            sort=[("created_at", DESCENDING)],
            skip=skip,
            limit=limit,
        )
        return items, total
