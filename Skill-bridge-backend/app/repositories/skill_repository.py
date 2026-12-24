"""
SkillBridge AI - Skill Repository

Data access operations for `skills` and `user_skills` collections.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from pymongo import ASCENDING, ReturnDocument
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.core.exceptions import DatabaseException
from app.database.collections import CollectionName, get_collection
from app.repositories.base import BaseRepository
from app.utils.datetime_utils import utc_now
from app.utils.id_utils import to_object_id
from app.utils.validators import escape_regex_literal

logger = logging.getLogger(__name__)


class SkillRepository(BaseRepository):
    """Repository managing canonical skills and user skill profiles."""

    def __init__(self, database: Database) -> None:
        super().__init__(database, CollectionName.SKILLS, resource_label="Skill")
        self.user_skills = get_collection(database, CollectionName.USER_SKILLS)

    def find_by_normalized_name(self, normalized_name: str) -> dict[str, Any] | None:
        """Find a canonical skill by its normalized key."""
        return self.find_one({"normalized_name": normalized_name.strip().lower()})

    def find_by_alias(self, normalized_alias: str) -> dict[str, Any] | None:
        """Find a canonical skill matching a normalized alias."""
        return self.find_one({"aliases": normalized_alias.strip().lower()})

    def find_by_ids(self, skill_ids: list[ObjectId]) -> list[dict[str, Any]]:
        """Retrieve multiple skills by their ObjectIds."""
        if not skill_ids:
            return []
        return self.find_many({"_id": {"$in": skill_ids}}, limit=0)

    def list_skills(
        self,
        *,
        category: str | None = None,
        search: str | None = None,
        active_only: bool = True,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        """Search and paginate canonical skills."""
        query: dict[str, Any] = {}
        if category:
            query["category"] = category
        if active_only:
            query["is_active"] = {"$ne": False}
        if search:
            escaped = escape_regex_literal(search)
            query["$or"] = [
                {"name": {"$regex": escaped, "$options": "i"}},
                {"normalized_name": {"$regex": escaped, "$options": "i"}},
                {"aliases": {"$regex": escaped, "$options": "i"}},
            ]

        total = self.count(query)
        items = self.find_many(
            query,
            sort=[("name", ASCENDING)],
            skip=skip,
            limit=limit,
        )
        return items, total

    def get_all_active(self) -> list[dict[str, Any]]:
        """Return all active canonical skills for matching and normalization."""
        return self.find_many(
            {"is_active": {"$ne": False}},
            sort=[("name", ASCENDING)],
            limit=0,
        )

    # ------------------------------------------------------------------
    # User skills
    # ------------------------------------------------------------------

    def upsert_user_skill(
        self,
        *,
        user_id: str | ObjectId,
        skill_id: str | ObjectId,
        proficiency: str,
        years_of_experience: float = 0.0,
        source: str = "manual",
        confidence: float = 1.0,
        is_verified: bool = False,
    ) -> dict[str, Any]:
        """
        Insert or update a user-skill association without creating duplicates.
        """
        uid = to_object_id(user_id, field_name="user_id")
        sid = to_object_id(skill_id, field_name="skill_id")
        now = utc_now()

        try:
            doc = self.user_skills.find_one_and_update(
                {"user_id": uid, "skill_id": sid},
                {
                    "$set": {
                        "proficiency": proficiency,
                        "years_of_experience": float(years_of_experience),
                        "source": source,
                        "confidence": float(confidence),
                        "is_verified": bool(is_verified),
                        "updated_at": now,
                    },
                    "$setOnInsert": {
                        "user_id": uid,
                        "skill_id": sid,
                        "created_at": now,
                    },
                },
                upsert=True,
                return_document=ReturnDocument.AFTER,
            )
            return doc  # type: ignore[return-value]
        except PyMongoError as exc:
            logger.exception("Failed to upsert user skill.")
            raise DatabaseException("Failed to save user skill.") from exc

    def find_user_skill(
        self,
        user_id: str | ObjectId,
        skill_id: str | ObjectId,
    ) -> dict[str, Any] | None:
        """Retrieve a specific skill belonging to a user."""
        uid = to_object_id(user_id, field_name="user_id")
        sid = to_object_id(skill_id, field_name="skill_id")
        try:
            return self.user_skills.find_one({"user_id": uid, "skill_id": sid})
        except PyMongoError as exc:
            logger.exception("Failed to retrieve user skill.")
            raise DatabaseException("Failed to retrieve user skill.") from exc

    def list_user_skills(
        self,
        user_id: str | ObjectId,
        *,
        skip: int = 0,
        limit: int = 0,
    ) -> tuple[list[dict[str, Any]], int]:
        """List all skills associated with a user."""
        uid = to_object_id(user_id, field_name="user_id")
        try:
            total = int(self.user_skills.count_documents({"user_id": uid}))
            cursor = self.user_skills.find({"user_id": uid}).sort(
                [("updated_at", -1)]
            )
            if skip > 0:
                cursor = cursor.skip(skip)
            if limit > 0:
                cursor = cursor.limit(limit)
            return list(cursor), total
        except PyMongoError as exc:
            logger.exception("Failed to list user skills.")
            raise DatabaseException("Failed to retrieve user skills.") from exc

    def delete_user_skill(
        self,
        user_id: str | ObjectId,
        skill_id: str | ObjectId,
    ) -> bool:
        """Remove a skill from a user's profile."""
        uid = to_object_id(user_id, field_name="user_id")
        sid = to_object_id(skill_id, field_name="skill_id")
        try:
            result = self.user_skills.delete_one({"user_id": uid, "skill_id": sid})
            return result.deleted_count > 0
        except PyMongoError as exc:
            logger.exception("Failed to delete user skill.")
            raise DatabaseException("Failed to remove user skill.") from exc
