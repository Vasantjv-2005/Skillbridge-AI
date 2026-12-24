"""
SkillBridge AI - User Service

Manages safe user retrieval and administrative account operations.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo.database import Database

from app.core.constants import AuditAction, UserRole, UserStatus
from app.core.exceptions import ResourceNotFoundException
from app.repositories.user_repository import UserRepository
from app.services.audit_service import AuditService
from app.utils.id_utils import serialize_document_ids


class UserService:
    """Service for user account queries and admin lifecycle updates."""

    def __init__(self, database: Database) -> None:
        self.users = UserRepository(database)
        self.audit = AuditService(database)

    def get_user_by_id(self, user_id: str | ObjectId) -> dict[str, Any]:
        user = self.users.find_safe_by_id(user_id)
        if user is None:
            raise ResourceNotFoundException("User")
        return serialize_document_ids(user)  # type: ignore[return-value]

    def list_users(
        self,
        *,
        role: str | None = None,
        status: str | None = None,
        search: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        docs, total = self.users.list_users(
            role=role,
            status=status,
            search=search,
            skip=skip,
            limit=limit,
        )
        return [serialize_document_ids(doc) for doc in docs if doc], total

    def update_user_status(
        self,
        *,
        target_user_id: str,
        status: UserStatus,
        actor_id: str | ObjectId,
    ) -> dict[str, Any]:
        updated = self.users.update_by_id(
            target_user_id,
            {"status": status.value},
            projection={"password_hash": 0},
        )
        if updated is None:
            raise ResourceNotFoundException("User")

        self.audit.record(
            AuditAction.ADMIN_ACTION,
            resource_type="user",
            actor_id=actor_id,
            resource_id=target_user_id,
            details={"operation": "update_status", "new_status": status.value},
        )
        return serialize_document_ids(updated)  # type: ignore[return-value]

    def update_user_role(
        self,
        *,
        target_user_id: str,
        role: UserRole,
        actor_id: str | ObjectId,
    ) -> dict[str, Any]:
        updated = self.users.update_by_id(
            target_user_id,
            {"role": role.value},
            projection={"password_hash": 0},
        )
        if updated is None:
            raise ResourceNotFoundException("User")

        self.audit.record(
            AuditAction.ADMIN_ACTION,
            resource_type="user",
            actor_id=actor_id,
            resource_id=target_user_id,
            details={"operation": "update_role", "new_role": role.value},
        )
        return serialize_document_ids(updated)  # type: ignore[return-value]
