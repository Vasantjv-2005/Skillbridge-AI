"""
SkillBridge AI - Learning Resources & Roadmaps Repository

Data access operations for `learning_resources` and `learning_roadmaps`.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from pymongo import ASCENDING, DESCENDING, ReturnDocument
from pymongo.database import Database
from pymongo.errors import DuplicateKeyError, PyMongoError

from app.core.exceptions import DatabaseException, ResourceAlreadyExistsException
from app.database.collections import CollectionName, get_collection
from app.repositories.base import BaseRepository
from app.utils.datetime_utils import utc_now
from app.utils.id_utils import to_object_id
from app.utils.validators import escape_regex_literal

logger = logging.getLogger(__name__)


class LearningRepository(BaseRepository):
    """Repository managing learning resources and user learning roadmaps."""

    def __init__(self, database: Database) -> None:
        super().__init__(
            database,
            CollectionName.LEARNING_RESOURCES,
            resource_label="Learning resource",
        )
        self.roadmaps = get_collection(database, CollectionName.LEARNING_ROADMAPS)

    # ------------------------------------------------------------------
    # Learning resources
    # ------------------------------------------------------------------

    def find_resource_by_url(self, url: str) -> dict[str, Any] | None:
        return self.find_one({"url": url.strip()})

    def list_resources(
        self,
        *,
        resource_type: str | None = None,
        difficulty: str | None = None,
        skill_id: str | ObjectId | None = None,
        search: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        query: dict[str, Any] = {}
        if resource_type:
            query["resource_type"] = resource_type
        if difficulty:
            query["difficulty"] = difficulty
        if skill_id is not None:
            query["skill_ids"] = to_object_id(skill_id, field_name="skill_id")
        if search:
            escaped = escape_regex_literal(search)
            query["$or"] = [
                {"title": {"$regex": escaped, "$options": "i"}},
                {"description": {"$regex": escaped, "$options": "i"}},
                {"provider": {"$regex": escaped, "$options": "i"}},
            ]
        total = self.count(query)
        items = self.find_many(
            query,
            sort=[("title", ASCENDING)],
            skip=skip,
            limit=limit,
        )
        return items, total

    def find_resources_for_skills(
        self,
        skill_ids: list[ObjectId],
        *,
        limit: int = 50,
    ) -> list[dict[str, Any]]:
        if not skill_ids:
            return []
        return self.find_many(
            {"skill_ids": {"$in": skill_ids}},
            sort=[("title", ASCENDING)],
            limit=limit,
        )

    # ------------------------------------------------------------------
    # Learning roadmaps
    # ------------------------------------------------------------------

    def create_roadmap(self, document: dict[str, Any]) -> dict[str, Any]:
        now = utc_now()
        payload = dict(document)
        payload.setdefault("created_at", now)
        payload.setdefault("updated_at", now)
        try:
            res = self.roadmaps.insert_one(payload)
            payload["_id"] = res.inserted_id
            return payload
        except DuplicateKeyError as exc:
            raise ResourceAlreadyExistsException("Learning roadmap") from exc
        except PyMongoError as exc:
            logger.exception("Failed to create learning roadmap.")
            raise DatabaseException("Failed to create learning roadmap.") from exc

    def find_roadmap_by_id(self, roadmap_id: str | ObjectId) -> dict[str, Any] | None:
        oid = to_object_id(roadmap_id, field_name="roadmap_id")
        try:
            return self.roadmaps.find_one({"_id": oid})
        except PyMongoError as exc:
            logger.exception("Failed to read learning roadmap.")
            raise DatabaseException("Failed to retrieve learning roadmap.") from exc

    def list_roadmaps_by_user(
        self,
        user_id: str | ObjectId,
        *,
        status: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        uid = to_object_id(user_id, field_name="user_id")
        query: dict[str, Any] = {"user_id": uid}
        if status:
            query["status"] = status
        try:
            total = int(self.roadmaps.count_documents(query))
            cursor = (
                self.roadmaps.find(query)
                .sort([("created_at", DESCENDING)])
                .skip(skip)
                .limit(limit)
            )
            return list(cursor), total
        except PyMongoError as exc:
            logger.exception("Failed to list user learning roadmaps.")
            raise DatabaseException("Failed to list learning roadmaps.") from exc

    def update_roadmap(
        self,
        roadmap_id: str | ObjectId,
        updates: dict[str, Any],
    ) -> dict[str, Any] | None:
        oid = to_object_id(roadmap_id, field_name="roadmap_id")
        fields = dict(updates)
        fields["updated_at"] = utc_now()
        try:
            return self.roadmaps.find_one_and_update(
                {"_id": oid},
                {"$set": fields},
                return_document=ReturnDocument.AFTER,
            )
        except PyMongoError as exc:
            logger.exception("Failed to update learning roadmap.")
            raise DatabaseException("Failed to update learning roadmap.") from exc
