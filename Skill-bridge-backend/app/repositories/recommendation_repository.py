"""
SkillBridge AI - Career Recommendation Repository

Data access operations for the `career_recommendations` collection.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.database import Database

from app.database.collections import CollectionName
from app.repositories.base import BaseRepository
from app.utils.datetime_utils import utc_now
from app.utils.id_utils import to_object_id


class RecommendationRepository(BaseRepository):
    """Repository managing persisted career recommendations."""

    def __init__(self, database: Database) -> None:
        super().__init__(
            database,
            CollectionName.CAREER_RECOMMENDATIONS,
            resource_label="Career recommendation",
        )

    def save_recommendation(self, document: dict[str, Any]) -> dict[str, Any]:
        """Insert a recommendation snapshot adhering to MongoDB schema rules."""
        payload = dict(document)
        payload.setdefault("created_at", utc_now())
        # Validator does not require updated_at for career_recommendations.
        result = self.collection.insert_one(payload)
        payload["_id"] = result.inserted_id
        return payload

    def list_by_user(
        self,
        user_id: str | ObjectId,
        *,
        min_match_score: float | None = None,
        career_id: str | ObjectId | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        """List saved recommendations for a user, newest and highest-scored first."""
        uid = to_object_id(user_id, field_name="user_id")
        query: dict[str, Any] = {"user_id": uid}
        if career_id is not None:
            query["career_id"] = to_object_id(career_id, field_name="career_id")
        if min_match_score is not None:
            query["match_score"] = {"$gte": float(min_match_score)}

        total = self.count(query)
        items = self.find_many(
            query,
            sort=[("created_at", DESCENDING), ("match_score", DESCENDING)],
            skip=skip,
            limit=limit,
        )
        return items, total
