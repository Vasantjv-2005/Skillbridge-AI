"""
SkillBridge AI - Audit Service

Provides a safe interface for recording auditable security and domain events.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo.database import Database

from app.core.constants import AuditAction
from app.repositories.audit_repository import AuditRepository


class AuditService:
    """Service wrapper around AuditRepository."""

    def __init__(self, database: Database) -> None:
        self.repo = AuditRepository(database)

    def record(
        self,
        action: AuditAction | str,
        *,
        resource_type: str,
        actor_id: str | ObjectId | None = None,
        resource_id: str | None = None,
        details: dict[str, Any] | None = None,
        ip_address: str | None = None,
    ) -> None:
        action_value = action.value if isinstance(action, AuditAction) else str(action)
        self.repo.create_log(
            action=action_value,
            resource_type=resource_type,
            actor_id=actor_id,
            resource_id=resource_id,
            details=details,
            ip_address=ip_address,
        )
