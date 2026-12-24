"""
SkillBridge AI - User Profile Repository

Data access operations for the `user_profiles` collection.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from pymongo import ReturnDocument
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.core.exceptions import DatabaseException
from app.database.collections import CollectionName
from app.repositories.base import BaseRepository
from app.utils.datetime_utils import utc_now

logger = logging.getLogger(__name__)


class ProfileRepository(BaseRepository):
    """Repository managing user profiles."""

    def __init__(self, database: Database) -> None:
        super().__init__(
            database,
            CollectionName.USER_PROFILES,
            resource_label="User profile",
        )

    def find_by_user_id(self, user_id: str | ObjectId) -> dict[str, Any] | None:
        """Retrieve a profile by its owning user ObjectId."""
        oid = self._to_oid(user_id, field_name="user_id")
        return self.find_one({"user_id": oid})

    def upsert_by_user_id(
        self,
        user_id: str | ObjectId,
        fields: dict[str, Any],
    ) -> dict[str, Any]:
        """Create or update the profile belonging to user_id."""
        oid = self._to_oid(user_id, field_name="user_id")
        now = utc_now()
        set_fields = {k: v for k, v in fields.items() if v is not None}
        set_fields["updated_at"] = now

        try:
            doc = self.collection.find_one_and_update(
                {"user_id": oid},
                {
                    "$set": set_fields,
                    "$setOnInsert": {
                        "user_id": oid,
                        "education": [],
                        "experience": [],
                        "resumes": [],
                        "created_at": now,
                    },
                },
                upsert=True,
                return_document=ReturnDocument.AFTER,
            )
            return doc  # type: ignore[return-value]
        except PyMongoError as exc:
            logger.exception("Failed to upsert user profile.")
            raise DatabaseException("Failed to save user profile.") from exc
