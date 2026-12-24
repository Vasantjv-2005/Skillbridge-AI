"""
SkillBridge AI - User Repository

Data access operations for the `users` collection.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from pymongo import DESCENDING, ReturnDocument
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.core.exceptions import DatabaseException
from app.database.collections import CollectionName
from app.repositories.base import BaseRepository
from app.utils.datetime_utils import utc_now
from app.utils.validators import escape_regex_literal

logger = logging.getLogger(__name__)

SAFE_USER_PROJECTION: dict[str, int] = {"password_hash": 0}


class UserRepository(BaseRepository):
    """Repository managing user account documents."""

    def __init__(self, database: Database) -> None:
        super().__init__(database, CollectionName.USERS, resource_label="User")

    def find_by_email(
        self,
        email: str,
        *,
        include_password_hash: bool = False,
    ) -> dict[str, Any] | None:
        """Find a user by normalized email address."""
        projection = None if include_password_hash else SAFE_USER_PROJECTION
        return self.find_one(
            {"email": email.strip().lower()},
            projection=projection,
        )

    def find_safe_by_id(self, user_id: str | ObjectId) -> dict[str, Any] | None:
        """Find a user by ID excluding password_hash."""
        return self.find_by_id(user_id, projection=SAFE_USER_PROJECTION)

    def create_user(
        self,
        *,
        email: str,
        password_hash: str,
        role: str,
        status: str,
        is_email_verified: bool = False,
    ) -> dict[str, Any]:
        """Insert a new user document and return it without password_hash."""
        now = utc_now()
        doc = self.insert_one(
            {
                "email": email.strip().lower(),
                "password_hash": password_hash,
                "role": role,
                "status": status,
                "is_email_verified": is_email_verified,
                "token_version": 0,
                "created_at": now,
                "updated_at": now,
            }
        )
        doc.pop("password_hash", None)
        return doc

    def record_login(self, user_id: str | ObjectId) -> dict[str, Any] | None:
        """Update last_login_at timestamp for a user."""
        now = utc_now()
        return self.update_by_id(
            user_id,
            {"last_login_at": now},
            projection=SAFE_USER_PROJECTION,
        )

    def increment_token_version(self, user_id: str | ObjectId) -> dict[str, Any] | None:
        """
        Increment token_version to invalidate all previously issued JWTs
        for this user (logout-all and password change flows).
        """
        oid = self._to_oid(user_id, field_name="user_id")
        try:
            return self.collection.find_one_and_update(
                {"_id": oid},
                {
                    "$inc": {"token_version": 1},
                    "$set": {"updated_at": utc_now()},
                },
                projection=SAFE_USER_PROJECTION,
                return_document=ReturnDocument.AFTER,
            )
        except PyMongoError as exc:
            logger.exception("Failed to increment user token_version.")
            raise DatabaseException("Failed to invalidate user sessions.") from exc

    def update_password_hash(
        self,
        user_id: str | ObjectId,
        new_password_hash: str,
    ) -> dict[str, Any] | None:
        """Replace password hash and rotate token_version atomically."""
        oid = self._to_oid(user_id, field_name="user_id")
        try:
            return self.collection.find_one_and_update(
                {"_id": oid},
                {
                    "$set": {
                        "password_hash": new_password_hash,
                        "updated_at": utc_now(),
                    },
                    "$inc": {"token_version": 1},
                },
                projection=SAFE_USER_PROJECTION,
                return_document=ReturnDocument.AFTER,
            )
        except PyMongoError as exc:
            logger.exception("Failed to update user password hash.")
            raise DatabaseException("Failed to update password.") from exc

    def list_users(
        self,
        *,
        role: str | None = None,
        status: str | None = None,
        search: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        """List users safely with optional filtering and pagination."""
        query: dict[str, Any] = {}
        if role:
            query["role"] = role
        if status:
            query["status"] = status
        if search:
            escaped = escape_regex_literal(search)
            query["email"] = {"$regex": escaped, "$options": "i"}

        total = self.count(query)
        items = self.find_many(
            query,
            projection=SAFE_USER_PROJECTION,
            sort=[("created_at", DESCENDING)],
            skip=skip,
            limit=limit,
        )
        return items, total
