"""
SkillBridge AI - Skill Gap Analysis Schemas

Schemas for comparing user skills against career skill requirements with
proficiency-aware scoring, transferable credit, and gap explanations.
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
    UnitScore,
)


class SkillGapRequest(StrictRequestModel):
    """Request to compute a skill gap analysis for a target career."""

    career_id: ObjectIdStr


class SkillGapItem(ResponseModel):
    """Individual missing, transferable, or under-qualified skill detail."""

    skill_id: ObjectIdStr
    skill_name: str | None = None
    importance: str | None = None
    required_proficiency: SkillProficiency | None = None
    current_proficiency: SkillProficiency | None = None
    status: str = "missing"
    coverage: UnitScore = 0.0
    gap_fraction: UnitScore = 1.0
    effective_weight: float = Field(default=1.0, ge=0.0)
    priority: SkillGapPriority = SkillGapPriority.MEDIUM
    transfer_source_skill_id: str | None = None
    transfer_source_skill_name: str | None = None
    transfer_relationship_type: str | None = None
    explanation: str | None = None


class SkillGapResponse(ResponseModel, TimestampMixin):
    """Skill gap analysis response payload."""

    id: ObjectIdStr | None = None
    user_id: ObjectIdStr
    career_id: ObjectIdStr
    career_title: str | None = None
    existing_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    missing_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    transferable_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    insufficient_proficiency_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    gap_score: Percentage = 0.0
    weighted_match_score: Percentage = 0.0
    mandatory_coverage_score: Percentage = 0.0
    preferred_coverage_score: Percentage = 0.0
    methodology: str | None = None
    items: list[SkillGapItem] = Field(default_factory=list)
