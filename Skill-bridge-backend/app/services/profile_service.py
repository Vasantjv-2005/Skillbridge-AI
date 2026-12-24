"""
SkillBridge AI - Profile Service

Manages personal user profile retrieval and updates.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo.database import Database

from app.core.constants import AuditAction
from app.repositories.profile_repository import ProfileRepository
from app.services.audit_service import AuditService


def _format_profile(user_id: str | ObjectId, doc: dict[str, Any] | None) -> dict[str, Any]:
    if doc is None:
        return {
            "id": None,
            "user_id": str(user_id),
            "full_name": None,
            "headline": None,
            "summary": None,
            "location": None,
            "education": [],
            "experience": [],
            "resume_count": 0,
            "created_at": None,
            "updated_at": None,
        }

    return {
        "id": str(doc["_id"]),
        "user_id": str(doc["user_id"]),
        "full_name": doc.get("full_name"),
        "headline": doc.get("headline"),
        "summary": doc.get("summary"),
        "location": doc.get("location"),
        "education": doc.get("education", []),
        "experience": doc.get("experience", []),
        "resume_count": len(doc.get("resumes", [])),
        "created_at": doc.get("created_at"),
        "updated_at": doc.get("updated_at"),
    }


class ProfileService:
    """Service managing user profiles."""

    def __init__(self, database: Database) -> None:
        self.profiles = ProfileRepository(database)
        self.audit = AuditService(database)

    def get_my_profile(self, user_id: str | ObjectId) -> dict[str, Any]:
        doc = self.profiles.find_by_user_id(user_id)
        return _format_profile(user_id, doc)

    def upsert_my_profile(
        self,
        user_id: str | ObjectId,
        updates: dict[str, Any],
    ) -> dict[str, Any]:
        doc = self.profiles.upsert_by_user_id(user_id, updates)
        self.audit.record(
            AuditAction.USER_PROFILE_UPDATED,
            resource_type="user_profile",
            actor_id=user_id,
            resource_id=str(doc["_id"]),
        )
        return _format_profile(user_id, doc)
