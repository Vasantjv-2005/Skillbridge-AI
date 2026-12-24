"""
SkillBridge AI - Career Pathway Graph Schemas

Schemas for graph nodes, directed career transition edges, pathway
routes, feasibility breakdowns, and graph overview metrics.
"""

from __future__ import annotations

from pydantic import Field

from app.schemas.common import (
    ObjectIdStr,
    Percentage,
    ResponseModel,
    StrictRequestModel,
)


class CareerGraphNode(ResponseModel):
    """Career node in the directed transition graph."""

    career_id: str
    title: str
    industry: str | None = None
    seniority_level: str | None = None
    skill_count: int = Field(default=0, ge=0)


class CareerGraphEdge(ResponseModel):
    """Directed career transition edge derived from skill overlap and transferability."""

    source_career_id: str
    source_title: str
    target_career_id: str
    target_title: str
    feasibility_score: Percentage
    direct_skill_overlap_score: Percentage
    transferable_skill_score: Percentage
    mandatory_coverage_score: Percentage
    transition_cost: float = Field(ge=0.0)
    shared_skills: list[str] = Field(default_factory=list)
    transferable_skills: list[str] = Field(default_factory=list)
    missing_mandatory_skills: list[str] = Field(default_factory=list)
    missing_preferred_skills: list[str] = Field(default_factory=list)
    rationale: str


class CareerPathRequest(StrictRequestModel):
    """Query payload for exploring pathways between two careers."""

    source_career_id: ObjectIdStr
    target_career_id: ObjectIdStr
    max_hops: int = Field(default=4, ge=1, le=6)
    max_paths: int = Field(default=5, ge=1, le=20)
    min_edge_feasibility: Percentage = 25.0


class CareerPathRoute(ResponseModel):
    """Explainable career transition route across graph nodes."""

    rank: int = Field(ge=1)
    career_ids: list[str]
    career_titles: list[str]
    hops: int = Field(ge=1)
    overall_feasibility_score: Percentage
    total_transition_cost: float = Field(ge=0.0)
    steps: list[CareerGraphEdge]
    enabling_skills: list[str] = Field(default_factory=list)
    missing_skills_along_path: list[str] = Field(default_factory=list)
    explanation: str


class CareerPathResponse(ResponseModel):
    """Response containing ranked transition routes between two careers."""

    source_career_id: str
    source_title: str
    target_career_id: str
    target_title: str
    routes_found: int = Field(ge=0)
    routes: list[CareerPathRoute] = Field(default_factory=list)
    criteria_summary: str


class CareerGraphOverviewResponse(ResponseModel):
    """Summary topology metrics for the constructed career graph."""

    node_count: int = Field(ge=0)
    edge_count: int = Field(ge=0)
    is_connected: bool
    weakly_connected_components: int = Field(ge=0)
    min_edge_feasibility: Percentage
    nodes: list[CareerGraphNode] = Field(default_factory=list)
    edges: list[CareerGraphEdge] = Field(default_factory=list)
