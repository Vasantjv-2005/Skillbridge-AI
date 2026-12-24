"""
SkillBridge AI - Analytics Schemas

Schemas for platform summary metrics grounded in actual database counts.
"""

from __future__ import annotations

from datetime import datetime

from pydantic import Field

from app.schemas.common import ResponseModel


class CategoryCount(ResponseModel):
    """Count breakdown item for a category or industry."""

    label: str
    count: int = Field(ge=0)


class PlatformAnalyticsResponse(ResponseModel):
    """Real database-backed platform overview counts."""

    total_users: int = Field(ge=0)
    total_skills: int = Field(ge=0)
    total_skill_relationships: int = Field(ge=0)
    total_careers: int = Field(ge=0)
    total_career_skill_links: int = Field(ge=0)
    skills_by_category: list[CategoryCount] = Field(default_factory=list)
    careers_by_industry: list[CategoryCount] = Field(default_factory=list)
    generated_at: datetime
