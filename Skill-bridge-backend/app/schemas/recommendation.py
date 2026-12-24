"""
SkillBridge AI - Career Recommendation Schemas

Reusable schemas for career recommendations (Phase 2 scoring engine boundary).
"""

from __future__ import annotations

from datetime import datetime

from pydantic import Field

from app.schemas.common import (
    ObjectIdStr,
    Percentage,
    ResponseModel,
    StrictRequestModel,
)


class RecommendationRequest(StrictRequestModel):
    """Parameters to request career recommendations."""

    limit: int = Field(default=10, ge=1, le=50)
    industry: str | None = Field(default=None, max_length=150)
    min_match_score: Percentage = 0.0


class RecommendationResponse(ResponseModel):
    """Persisted or generated career recommendation entry."""

    id: ObjectIdStr | None = None
    user_id: ObjectIdStr
    career_id: ObjectIdStr
    career_title: str | None = None
    match_score: Percentage
    explanation: str | None = None
    matched_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    missing_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    created_at: datetime | None = None
