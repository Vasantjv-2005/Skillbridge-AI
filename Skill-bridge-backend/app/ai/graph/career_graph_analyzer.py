"""
SkillBridge AI - Career Graph Analyzer

Summarizes topology, connectivity, nodes, and validated edges
for the constructed NetworkX career transition graph.
"""

from __future__ import annotations

from typing import Any

import networkx as nx


def analyze_career_graph(
    graph: nx.DiGraph,
    *,
    min_edge_feasibility: float,
) -> dict[str, Any]:
    """Return structural metrics and serialized nodes/edges for a career graph."""
    node_count = graph.number_of_nodes()
    edge_count = graph.number_of_edges()

    if node_count == 0:
        components = 0
        is_connected = False
    else:
        components = nx.number_weakly_connected_components(graph)
        is_connected = components == 1

    nodes = [dict(data) for _, data in graph.nodes(data=True)]
    edges = sorted(
        (dict(data) for _, _, data in graph.edges(data=True)),
        key=lambda item: -float(item.get("feasibility_score", 0.0)),
    )

    return {
        "node_count": node_count,
        "edge_count": edge_count,
        "is_connected": is_connected,
        "weakly_connected_components": components,
        "min_edge_feasibility": min_edge_feasibility,
        "nodes": nodes,
        "edges": edges,
    }
