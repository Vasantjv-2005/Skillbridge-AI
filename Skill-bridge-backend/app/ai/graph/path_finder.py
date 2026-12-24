"""
SkillBridge AI - Career Pathway Finder

Finds ranked, explainable career transition routes in the NetworkX DiGraph.
Handles missing career nodes, identical source/target validation,
hop bounds, and disconnected graph components safely.
"""

from __future__ import annotations

from itertools import islice
from typing import Any

import networkx as nx

from app.core.exceptions import (
    BusinessValidationException,
    CareerPathNotFoundException,
    ResourceNotFoundException,
)


def _summarize_route(
    graph: nx.DiGraph,
    node_path: list[str],
    rank: int,
) -> dict[str, Any]:
    """Aggregate step feasibility metrics, enabling skills, and missing skills."""
    steps: list[dict[str, Any]] = []
    titles = [str(graph.nodes[nid]["title"]) for nid in node_path]

    enabling_skills: set[str] = set()
    missing_skills: set[str] = set()
    total_cost = 0.0
    product_feasibility = 1.0

    for idx in range(len(node_path) - 1):
        edge = dict(graph.edges[node_path[idx], node_path[idx + 1]])
        steps.append(edge)
        total_cost += float(edge["transition_cost"])
        product_feasibility *= float(edge["feasibility_score"]) / 100.0
        enabling_skills.update(edge.get("shared_skills", []))
        enabling_skills.update(edge.get("transferable_skills", []))
        missing_skills.update(edge.get("missing_mandatory_skills", []))

    overall_feasibility = round(product_feasibility * 100.0, 2)
    route_label = " -> ".join(titles)
    explanation = (
        f"Route {route_label} spans {len(steps)} step(s) with "
        f"{overall_feasibility:.1f}% compounded feasibility "
        f"and transition cost {total_cost:.2f}."
    )

    return {
        "rank": rank,
        "career_ids": node_path,
        "career_titles": titles,
        "hops": len(steps),
        "overall_feasibility_score": overall_feasibility,
        "total_transition_cost": round(total_cost, 4),
        "steps": steps,
        "enabling_skills": sorted(enabling_skills),
        "missing_skills_along_path": sorted(missing_skills),
        "explanation": explanation,
    }


def find_career_paths(
    graph: nx.DiGraph,
    *,
    source_career_id: str,
    target_career_id: str,
    max_hops: int = 4,
    max_paths: int = 5,
) -> list[dict[str, Any]]:
    """
    Return top-k explainable simple paths ordered by lowest transition cost.

    Raises:
        BusinessValidationException: When source and target career IDs match.
        ResourceNotFoundException: When either career node is absent from graph.
        CareerPathNotFoundException: When no valid path connects the two roles.
    """
    if source_career_id == target_career_id:
        raise BusinessValidationException(
            "Source and target careers must be different."
        )

    if source_career_id not in graph:
        raise ResourceNotFoundException("Source career")

    if target_career_id not in graph:
        raise ResourceNotFoundException("Target career")

    try:
        raw_paths_iter = nx.shortest_simple_paths(
            graph,
            source=source_career_id,
            target=target_career_id,
            weight="transition_cost",
        )
        candidate_paths: list[list[str]] = []
        # Inspect bounded window to collect up to max_paths within max_hops.
        for path in islice(raw_paths_iter, max_paths * 4):
            hops = len(path) - 1
            if hops <= max_hops:
                candidate_paths.append(list(path))
                if len(candidate_paths) >= max_paths:
                    break
    except nx.NetworkXNoPath as exc:
        raise CareerPathNotFoundException(
            "No validated career transition path connects the selected careers."
        ) from exc

    if not candidate_paths:
        raise CareerPathNotFoundException(
            f"No validated career transition path found within {max_hops} hop(s)."
        )

    return [
        _summarize_route(graph, path, rank=index)
        for index, path in enumerate(candidate_paths, start=1)
    ]
