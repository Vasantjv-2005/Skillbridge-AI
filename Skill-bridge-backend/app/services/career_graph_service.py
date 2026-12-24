"""
SkillBridge AI - Career Pathway Graph Service

Builds the directed NetworkX career graph from live MongoDB catalogue
data and serves explainable topology summaries and ranked transition routes.
"""

from __future__ import annotations

from typing import Any

from pymongo.database import Database

from app.ai.graph.career_graph_analyzer import analyze_career_graph
from app.ai.graph.graph_builder import (
    CRITERIA_SUMMARY,
    DEFAULT_MIN_EDGE_FEASIBILITY,
    build_career_graph,
)
from app.ai.graph.path_finder import find_career_paths
from app.core.exceptions import ResourceNotFoundException
from app.repositories.career_repository import CareerRepository
from app.repositories.skill_relationship_repository import SkillRelationshipRepository
from app.repositories.skill_repository import SkillRepository


class CareerGraphService:
    """Service layer wrapping NetworkX career graph construction and pathfinding."""

    def __init__(self, database: Database) -> None:
        self.careers = CareerRepository(database)
        self.skills = SkillRepository(database)
        self.relationships = SkillRelationshipRepository(database)

    def _build_live_graph(self, *, min_edge_feasibility: float):
        active_careers = self.careers.get_all_active()
        all_career_skills = self.careers.list_all_career_skills()
        all_skills = self.skills.get_all_active()
        all_relationships = self.relationships.list_all()

        return build_career_graph(
            careers=active_careers,
            career_skills=all_career_skills,
            skills=all_skills,
            skill_relationships=all_relationships,
            min_edge_feasibility=min_edge_feasibility,
        )

    def get_graph_overview(
        self,
        *,
        min_edge_feasibility: float = DEFAULT_MIN_EDGE_FEASIBILITY,
    ) -> dict[str, Any]:
        """Return nodes, validated edges, and connectivity metrics."""
        graph = self._build_live_graph(min_edge_feasibility=min_edge_feasibility)
        return analyze_career_graph(
            graph,
            min_edge_feasibility=min_edge_feasibility,
        )

    def explore_pathways(
        self,
        *,
        source_career_id: str,
        target_career_id: str,
        max_hops: int = 4,
        max_paths: int = 5,
        min_edge_feasibility: float = DEFAULT_MIN_EDGE_FEASIBILITY,
    ) -> dict[str, Any]:
        """Find ranked, explainable career transition pathways between two roles."""
        graph = self._build_live_graph(min_edge_feasibility=min_edge_feasibility)
        routes = find_career_paths(
            graph,
            source_career_id=source_career_id,
            target_career_id=target_career_id,
            max_hops=max_hops,
            max_paths=max_paths,
        )

        return {
            "source_career_id": source_career_id,
            "source_title": str(graph.nodes[source_career_id]["title"]),
            "target_career_id": target_career_id,
            "target_title": str(graph.nodes[target_career_id]["title"]),
            "routes_found": len(routes),
            "routes": routes,
            "criteria_summary": CRITERIA_SUMMARY,
        }

    def get_outgoing_transitions(
        self,
        *,
        career_id: str,
        min_edge_feasibility: float = DEFAULT_MIN_EDGE_FEASIBILITY,
    ) -> list[dict[str, Any]]:
        """List direct validated outgoing transitions from a given career."""
        graph = self._build_live_graph(min_edge_feasibility=min_edge_feasibility)
        if career_id not in graph:
            raise ResourceNotFoundException("Career")

        edges = [
            dict(data) for _, _, data in graph.out_edges(career_id, data=True)
        ]
        edges.sort(key=lambda item: -float(item.get("feasibility_score", 0.0)))
        return edges
