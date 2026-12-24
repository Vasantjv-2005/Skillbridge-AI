"""
SkillBridge AI - Industry Insights Schemas

Schemas for external labor market / demand insight summaries.
Actual live industry statistics require external datasets (ESCO/O*NET/labor feeds).
"""

from __future__ import annotations

from datetime import datetime

from pydantic import Field

from app.core.constants import CareerDemandLevel
from app.schemas.common import ResponseModel


class IndustryInsightItem(ResponseModel):
    """Structured industry insight entry grounded in configured data."""

    industry: str
    career_count: int = Field(ge=0)
    demand_level: CareerDemandLevel | None = None
    source: str | None = None
    source_version: str | None = None
    geography: str | None = None
    note: str | None = None


class IndustryInsightsResponse(ResponseModel):
    """Response summarizing industry catalogue coverage and external data status."""

    insights: list[IndustryInsightItem] = Field(default_factory=list)
    external_data_available: bool = False
    disclaimer: str
    generated_at: datetime
