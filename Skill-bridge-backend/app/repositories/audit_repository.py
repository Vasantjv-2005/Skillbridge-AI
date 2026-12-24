"""
SkillBridge AI - Audit Log Repository

Append-only audit logging backed by the `audit_logs` collection.
Never persist passwords, tokens, or raw resume contents in audit details.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.database.collections import CollectionName, get_collection
from app.utils.datetime_utils import utc_now
from app.utils.id_utils import to_object_id

logger = logging.getLogger(__name__)


class AuditRepository:
    """Repository for writing and querying audit log records."""

    def __init__(self, database: Database) -> None:
        self.collection = get_collection(database, CollectionName.AUDIT_LOGS)

    def create_log(
        self,
        *,
        action: str,
        resource_type: str,
        actor_id: str | ObjectId | None = None,
        resource_id: str | None = None,
        details: dict[str, Any] | None = None,
        ip_address: str | None = None,
    ) -> dict[str, Any] | None:
        """Record an auditable event safely without breaking primary flows."""
        document: dict[str, Any] = {
            "action": action,
            "resource_type": resource_type,
            "created_at": utc_now(),
        }
        if actor_id is not None:
            document["actor_id"] = to_object_id(actor_id, field_name="actor_id")
        if resource_id is not None:
            document["resource_id"] = str(resource_id)
        if details is not None:
            document["details"] = details
        if ip_address is not None:
            document["ip_address"] = ip_address[:45]

        try:
            result = self.collection.insert_one(document)
            document["_id"] = result.inserted_id
            return document
        except PyMongoError:
            logger.exception("Failed to write audit log entry for action=%s", action)
            return None

    def list_logs(
        self,
        *,
        actor_id: str | ObjectId | None = None,
        action: str | None = None,
        skip: int = 0,
        limit: int = 50,
    ) -> tuple[list[dict[str, Any]], int]:
        """List audit log records newest first."""
        query: dict[str, Any] = {}
        if actor_id is not None:
            query["actor_id"] = to_object_id(actor_id, field_name="actor_id")
        if action:
            query["action"] = action

        total = int(self.collection.count_documents(query))
        items = list(
            self.collection.find(query)
            .sort([("created_at", DESCENDING)])
            .skip(skip)
            .limit(limit)
        )
        return items, total
