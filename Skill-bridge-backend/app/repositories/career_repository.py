"""
SkillBridge AI - Career Repository

Data access operations for `careers` and `career_skills` collections.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from pymongo import ASCENDING, DESCENDING, ReturnDocument
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.core.exceptions import DatabaseException
from app.database.collections import CollectionName, get_collection
from app.repositories.base import BaseRepository
from app.utils.datetime_utils import utc_now
from app.utils.id_utils import to_object_id
from app.utils.validators import escape_regex_literal

logger = logging.getLogger(__name__)


class CareerRepository(BaseRepository):
    """Repository managing career catalogue profiles and skill requirements."""

    def __init__(self, database: Database) -> None:
        super().__init__(database, CollectionName.CAREERS, resource_label="Career")
        self.career_skills = get_collection(database, CollectionName.CAREER_SKILLS)

    def find_by_normalized_title(self, normalized_title: str) -> dict[str, Any] | None:
        """Find a career by normalized title."""
        return self.find_one({"normalized_title": normalized_title.strip().lower()})

    def list_careers(
        self,
        *,
        industry: str | None = None,
        seniority_level: str | None = None,
        demand_level: str | None = None,
        search: str | None = None,
        active_only: bool = True,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        """Search and filter careers with pagination."""
        query: dict[str, Any] = {}
        if industry:
            query["industry"] = {"$regex": f"^{escape_regex_literal(industry)}$", "$options": "i"}
        if seniority_level:
            query["seniority_level"] = {
                "$regex": f"^{escape_regex_literal(seniority_level)}$",
                "$options": "i",
            }
        if demand_level:
            query["demand_level"] = demand_level
        if active_only:
            query["is_active"] = {"$ne": False}
        if search:
            escaped = escape_regex_literal(search)
            query["$or"] = [
                {"title": {"$regex": escaped, "$options": "i"}},
                {"description": {"$regex": escaped, "$options": "i"}},
                {"alternative_titles": {"$regex": escaped, "$options": "i"}},
            ]

        total = self.count(query)
        items = self.find_many(
            query,
            sort=[("title", ASCENDING)],
            skip=skip,
            limit=limit,
        )
        return items, total

    def get_all_active(self) -> list[dict[str, Any]]:
        """Retrieve all active careers for graph construction."""
        return self.find_many(
            {"is_active": {"$ne": False}},
            sort=[("title", ASCENDING)],
            limit=0,
        )

    # ------------------------------------------------------------------
    # Career skill requirements
    # ------------------------------------------------------------------

    def upsert_career_skill(
        self,
        *,
        career_id: str | ObjectId,
        skill_id: str | ObjectId,
        importance: str,
        minimum_proficiency: str,
        weight: float = 1.0,
    ) -> dict[str, Any]:
        """Create or update a career skill requirement link."""
        cid = to_object_id(career_id, field_name="career_id")
        sid = to_object_id(skill_id, field_name="skill_id")
        now = utc_now()

        try:
            doc = self.career_skills.find_one_and_update(
                {"career_id": cid, "skill_id": sid},
                {
                    "$set": {
                        "importance": importance,
                        "minimum_proficiency": minimum_proficiency,
                        "weight": float(weight),
                        "updated_at": now,
                    },
                    "$setOnInsert": {
                        "career_id": cid,
                        "skill_id": sid,
                        "created_at": now,
                    },
                },
                upsert=True,
                return_document=ReturnDocument.AFTER,
            )
            return doc  # type: ignore[return-value]
        except PyMongoError as exc:
            logger.exception("Failed to upsert career skill requirement.")
            raise DatabaseException(
                "Failed to save career skill requirement."
            ) from exc

    def list_career_skills(
        self,
        career_id: str | ObjectId,
    ) -> list[dict[str, Any]]:
        """List all structured skill requirements for a career."""
        cid = to_object_id(career_id, field_name="career_id")
        try:
            return list(
                self.career_skills.find({"career_id": cid}).sort(
                    [("weight", DESCENDING)]
                )
            )
        except PyMongoError as exc:
            logger.exception("Failed to list career skill requirements.")
            raise DatabaseException(
                "Failed to retrieve career skill requirements."
            ) from exc

    def list_all_career_skills(self) -> list[dict[str, Any]]:
        """Return all career-to-skill requirement links."""
        try:
            return list(self.career_skills.find({}))
        except PyMongoError as exc:
            logger.exception("Failed to list all career skills.")
            raise DatabaseException("Failed to load career skill links.") from exc

    def count_career_skills(self) -> int:
        """Count total career-skill link records."""
        try:
            return int(self.career_skills.count_documents({}))
        except PyMongoError as exc:
            logger.exception("Failed to count career skills.")
            raise DatabaseException("Failed to count career skill links.") from exc

    def delete_career_skill(
        self,
        career_id: str | ObjectId,
        skill_id: str | ObjectId,
    ) -> bool:
        """Delete a skill requirement link from a career."""
        cid = to_object_id(career_id, field_name="career_id")
        sid = to_object_id(skill_id, field_name="skill_id")
        try:
            result = self.career_skills.delete_one(
                {"career_id": cid, "skill_id": sid}
            )
            return result.deleted_count > 0
        except PyMongoError as exc:
            logger.exception("Failed to delete career skill requirement.")
            raise DatabaseException(
                "Failed to delete career skill requirement."
            ) from exc
