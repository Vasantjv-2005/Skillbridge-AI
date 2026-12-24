"""
SkillBridge AI - Resume Metadata Repository

Persists resume processing metadata and extraction results inside
the `user_profiles.resumes` embedded array to strictly preserve the
13-collection MongoDB design without storing raw binary files or
unnecessary sensitive full-text content.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from pymongo import ReturnDocument
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.core.exceptions import DatabaseException
from app.database.collections import CollectionName, get_collection
from app.utils.datetime_utils import utc_now
from app.utils.id_utils import to_object_id

logger = logging.getLogger(__name__)


class ResumeRepository:
    """Repository for managing embedded resume processing records."""

    def __init__(self, database: Database) -> None:
        self.collection = get_collection(database, CollectionName.USER_PROFILES)

    def _ensure_profile_and_push(
        self,
        user_id: ObjectId,
        resume_record: dict[str, Any],
    ) -> dict[str, Any]:
        now = utc_now()
        try:
            doc = self.collection.find_one_and_update(
                {"user_id": user_id},
                {
                    "$push": {"resumes": resume_record},
                    "$set": {"updated_at": now},
                    "$setOnInsert": {
                        "user_id": user_id,
                        "education": [],
                        "experience": [],
                        "created_at": now,
                    },
                },
                upsert=True,
                return_document=ReturnDocument.AFTER,
            )
            return doc  # type: ignore[return-value]
        except PyMongoError as exc:
            logger.exception("Failed to persist resume metadata.")
            raise DatabaseException("Failed to save resume processing record.") from exc

    def add_resume_record(
        self,
        user_id: str | ObjectId,
        record: dict[str, Any],
    ) -> dict[str, Any]:
        """Append a resume processing record to the user's profile."""
        oid = to_object_id(user_id, field_name="user_id")
        self._ensure_profile_and_push(oid, record)
        return record

    def update_resume_record(
        self,
        user_id: str | ObjectId,
        resume_id: str,
        updates: dict[str, Any],
    ) -> dict[str, Any] | None:
        """Update fields inside a specific embedded resume record."""
        oid = to_object_id(user_id, field_name="user_id")
        set_doc = {f"resumes.$.{k}": v for k, v in updates.items()}
        set_doc["updated_at"] = utc_now()
        try:
            profile = self.collection.find_one_and_update(
                {"user_id": oid, "resumes.resume_id": resume_id},
                {"$set": set_doc},
                return_document=ReturnDocument.AFTER,
            )
        except PyMongoError as exc:
            logger.exception("Failed to update resume record.")
            raise DatabaseException("Failed to update resume processing status.") from exc

        if not profile:
            return None
        for item in profile.get("resumes", []):
            if item.get("resume_id") == resume_id:
                return item
        return None

    def list_by_user(self, user_id: str | ObjectId) -> list[dict[str, Any]]:
        """List all resume processing records for a user, newest first."""
        oid = to_object_id(user_id, field_name="user_id")
        try:
            profile = self.collection.find_one(
                {"user_id": oid},
                {"resumes": 1, "_id": 0},
            )
        except PyMongoError as exc:
            logger.exception("Failed to list user resumes.")
            raise DatabaseException("Failed to retrieve user resumes.") from exc

        resumes = list((profile or {}).get("resumes", []))
        resumes.sort(
            key=lambda item: item.get("uploaded_at") or utc_now(),
            reverse=True,
        )
        return resumes

    def find_by_resume_id(
        self,
        user_id: str | ObjectId,
        resume_id: str,
    ) -> dict[str, Any] | None:
        """Find a single resume record owned by user_id."""
        for item in self.list_by_user(user_id):
            if item.get("resume_id") == resume_id:
                return item
        return None

    def delete_resume_record(
        self,
        user_id: str | ObjectId,
        resume_id: str,
    ) -> bool:
        """Remove a resume metadata record from the user's profile."""
        oid = to_object_id(user_id, field_name="user_id")
        try:
            result = self.collection.update_one(
                {"user_id": oid},
                {
                    "$pull": {"resumes": {"resume_id": resume_id}},
                    "$set": {"updated_at": utc_now()},
                },
            )
            return result.modified_count > 0
        except PyMongoError as exc:
            logger.exception("Failed to delete resume record.")
            raise DatabaseException("Failed to delete resume record.") from exc
