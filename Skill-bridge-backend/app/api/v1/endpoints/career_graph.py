"""
SkillBridge AI - Career Pathway Graph Endpoints

Exposes NetworkX career graph topology, direct validated transitions,
and ranked multi-hop pathway discovery.
"""

from __future__ import annotations

from fastapi import APIRouter, Query

from app.ai.graph.graph_builder import DEFAULT_MIN_EDGE_FEASIBILITY
from app.database.mongodb import get_database
from app.schemas.career_graph import (
    CareerGraphEdge,
    CareerGraphOverviewResponse,
    CareerPathRequest,
    CareerPathResponse,
)
from app.schemas.common import APIResponse
from app.services.career_graph_service import CareerGraphService

router = APIRouter(prefix="/career-graph", tags=["Career Graph"])


@router.get(
    "/overview",
    response_model=APIResponse[CareerGraphOverviewResponse],
    summary="Inspect career graph nodes, edges, and connectivity",
)
def get_graph_overview(
    min_edge_feasibility: float = Query(
        default=DEFAULT_MIN_EDGE_FEASIBILITY,
        ge=0.0,
        le=100.0,
    ),
) -> dict:
    service = CareerGraphService(get_database())
    overview = service.get_graph_overview(
        min_edge_feasibility=min_edge_feasibility
    )
    return {
        "success": True,
        "message": "Career graph overview computed.",
        "data": overview,
    }


@router.post(
    "/pathways",
    response_model=APIResponse[CareerPathResponse],
    summary="Discover ranked career transition pathways between two careers",
)
def find_pathways(payload: CareerPathRequest) -> dict:
    service = CareerGraphService(get_database())
    result = service.explore_pathways(
        source_career_id=payload.source_career_id,
        target_career_id=payload.target_career_id,
        max_hops=payload.max_hops,
        max_paths=payload.max_paths,
        min_edge_feasibility=payload.min_edge_feasibility,
    )
    return {
        "success": True,
        "message": "Career pathways computed.",
        "data": result,
    }


@router.get(
    "/{career_id}/transitions",
    response_model=APIResponse[list[CareerGraphEdge]],
    summary="List direct validated transitions from a career",
)
def get_outgoing_transitions(
    career_id: str,
    min_edge_feasibility: float = Query(
        default=DEFAULT_MIN_EDGE_FEASIBILITY,
        ge=0.0,
        le=100.0,
    ),
) -> dict:
    service = CareerGraphService(get_database())
    edges = service.get_outgoing_transitions(
        career_id=career_id,
        min_edge_feasibility=min_edge_feasibility,
    )
    return {
        "success": True,
        "message": "Direct career transitions retrieved.",
        "data": edges,
    }
