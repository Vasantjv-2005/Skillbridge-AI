"""
SkillBridge AI - Skill Gap Analysis Schemas

Schemas for comparing user skills against career skill requirements.
"""

from __future__ import annotations

from pydantic import Field

from app.core.constants import SkillGapPriority, SkillProficiency
from app.schemas.common import (
    ObjectIdStr,
    Percentage,
    ResponseModel,
    StrictRequestModel,
    TimestampMixin,
)


class SkillGapRequest(StrictRequestModel):
    """Request to compute a skill gap analysis for a target career."""

    career_id: ObjectIdStr


class SkillGapItem(ResponseModel):
    """Individual missing or under-qualified skill detail."""

    skill_id: ObjectIdStr
    skill_name: str | None = None
    importance: str | None = None
    required_proficiency: SkillProficiency | None = None
    current_proficiency: SkillProficiency | None = None
    priority: SkillGapPriority = SkillGapPriority.MEDIUM


class SkillGapResponse(ResponseModel, TimestampMixin):
    """Skill gap analysis response payload."""

    id: ObjectIdStr | None = None
    user_id: ObjectIdStr
    career_id: ObjectIdStr
    existing_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    missing_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    transferable_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    gap_score: Percentage = 0.0
    items: list[SkillGapItem] = Field(default_factory=list)
