"""
SkillBridge AI - Career Recommendation Schemas

Reusable schemas for weighted, explainable career recommendations.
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
    industry: str | None = None
    seniority_level: str | None = None
    match_score: Percentage
    weighted_coverage_score: Percentage | None = None
    mandatory_coverage_score: Percentage | None = None
    explanation: str | None = None
    matched_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    transferable_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    missing_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    insufficient_proficiency_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    methodology: str | None = None
    created_at: datetime | None = None
