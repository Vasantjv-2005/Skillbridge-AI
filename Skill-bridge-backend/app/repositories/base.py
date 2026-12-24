"""
SkillBridge AI - Base MongoDB Repository

Provides common synchronous PyMongo CRUD utilities, safe error handling,
pagination, and consistent ObjectId validation across repositories.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from pymongo import ReturnDocument
from pymongo.collection import Collection
from pymongo.database import Database
from pymongo.errors import DuplicateKeyError, PyMongoError

from app.core.exceptions import (
    DatabaseException,
    ResourceAlreadyExistsException,
)
from app.database.collections import CollectionName, get_collection
from app.utils.datetime_utils import utc_now
from app.utils.id_utils import to_object_id

logger = logging.getLogger(__name__)


class BaseRepository:
    """Reusable synchronous PyMongo repository base class."""

    def __init__(
        self,
        database: Database,
        collection_name: CollectionName,
        *,
        resource_label: str = "Resource",
    ) -> None:
        self.database = database
        self.collection_name = collection_name
        self.resource_label = resource_label
        self.collection: Collection = get_collection(database, collection_name)

    def _to_oid(self, identifier: str | ObjectId, field_name: str = "id") -> ObjectId:
        return to_object_id(identifier, field_name=field_name)

    def find_by_id(
        self,
        identifier: str | ObjectId,
        *,
        projection: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:
        """Retrieve a single document by its MongoDB _id."""
        oid = self._to_oid(identifier)
        try:
            return self.collection.find_one({"_id": oid}, projection)
        except PyMongoError as exc:
            logger.exception(
                "Database read failed on collection=%s", self.collection_name.value
            )
            raise DatabaseException(
                f"Failed to retrieve {self.resource_label.lower()}."
            ) from exc

    def find_one(
        self,
        query: dict[str, Any],
        *,
        projection: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:
        """Retrieve a single document matching query."""
        try:
            return self.collection.find_one(query, projection)
        except PyMongoError as exc:
            logger.exception(
                "Database find_one failed on collection=%s",
                self.collection_name.value,
            )
            raise DatabaseException(
                f"Failed to query {self.resource_label.lower()}."
            ) from exc

    def find_many(
        self,
        query: dict[str, Any] | None = None,
        *,
        projection: dict[str, Any] | None = None,
        sort: list[tuple[str, int]] | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> list[dict[str, Any]]:
        """Retrieve multiple documents with pagination and optional sorting."""
        filter_query = query or {}
        try:
            cursor = self.collection.find(filter_query, projection)
            if sort:
                cursor = cursor.sort(sort)
            if skip > 0:
                cursor = cursor.skip(skip)
            if limit > 0:
                cursor = cursor.limit(limit)
            return list(cursor)
        except PyMongoError as exc:
            logger.exception(
                "Database find_many failed on collection=%s",
                self.collection_name.value,
            )
            raise DatabaseException(
                f"Failed to list {self.resource_label.lower()} records."
            ) from exc

    def count(self, query: dict[str, Any] | None = None) -> int:
        """Count documents matching query."""
        try:
            return int(self.collection.count_documents(query or {}))
        except PyMongoError as exc:
            logger.exception(
                "Database count failed on collection=%s",
                self.collection_name.value,
            )
            raise DatabaseException(
                f"Failed to count {self.resource_label.lower()} records."
            ) from exc

    def insert_one(self, document: dict[str, Any]) -> dict[str, Any]:
        """Insert a document and return the stored document with _id."""
        now = utc_now()
        payload = dict(document)
        payload.setdefault("created_at", now)
        payload.setdefault("updated_at", now)

        try:
            result = self.collection.insert_one(payload)
            payload["_id"] = result.inserted_id
            return payload
        except DuplicateKeyError as exc:
            raise ResourceAlreadyExistsException(self.resource_label) from exc
        except PyMongoError as exc:
            logger.exception(
                "Database insert failed on collection=%s",
                self.collection_name.value,
            )
            raise DatabaseException(
                f"Failed to create {self.resource_label.lower()}."
            ) from exc

    def update_by_id(
        self,
        identifier: str | ObjectId,
        updates: dict[str, Any],
        *,
        projection: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:
        """Apply $set updates to a document and return the updated record."""
        oid = self._to_oid(identifier)
        fields = dict(updates)
        fields["updated_at"] = utc_now()

        try:
            return self.collection.find_one_and_update(
                {"_id": oid},
                {"$set": fields},
                projection=projection,
                return_document=ReturnDocument.AFTER,
            )
        except DuplicateKeyError as exc:
            raise ResourceAlreadyExistsException(self.resource_label) from exc
        except PyMongoError as exc:
            logger.exception(
                "Database update failed on collection=%s",
                self.collection_name.value,
            )
            raise DatabaseException(
                f"Failed to update {self.resource_label.lower()}."
            ) from exc

    def delete_by_id(self, identifier: str | ObjectId) -> bool:
        """Delete a document by its _id. Returns True if a document was deleted."""
        oid = self._to_oid(identifier)
        try:
            result = self.collection.delete_one({"_id": oid})
            return result.deleted_count > 0
        except PyMongoError as exc:
            logger.exception(
                "Database delete failed on collection=%s",
                self.collection_name.value,
            )
            raise DatabaseException(
                f"Failed to delete {self.resource_label.lower()}."
            ) from exc
