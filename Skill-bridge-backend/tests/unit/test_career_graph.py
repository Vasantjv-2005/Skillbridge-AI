"""Unit tests for the NetworkX career pathway graph foundation."""

from __future__ import annotations

import pytest

from app.ai.graph.career_graph_analyzer import analyze_career_graph
from app.ai.graph.graph_builder import build_career_graph
from app.ai.graph.path_finder import find_career_paths
from app.core.exceptions import (
    BusinessValidationException,
    CareerPathNotFoundException,
    ResourceNotFoundException,
)


def _sample_graph_data():
    skills = [
        {"_id": "s_py", "name": "Python"},
        {"_id": "s_sql", "name": "SQL"},
        {"_id": "s_stats", "name": "Statistics"},
        {"_id": "s_ml", "name": "Machine Learning"},
        {"_id": "s_dl", "name": "Deep Learning"},
        {"_id": "s_docker", "name": "Docker"},
        {"_id": "s_k8s", "name": "Kubernetes"},
        {"_id": "s_paint", "name": "Oil Painting"},
    ]
    careers = [
        {"_id": "c_pydev", "title": "Python Developer", "industry": "Software"},
        {"_id": "c_da", "title": "Data Analyst", "industry": "Data"},
        {"_id": "c_ds", "title": "Data Scientist", "industry": "Data"},
        {"_id": "c_ml", "title": "ML Engineer", "industry": "AI"},
        {"_id": "c_art", "title": "Fine Artist", "industry": "Arts"},
    ]
    career_skills = [
        {"career_id": "c_pydev", "skill_id": "s_py", "importance": "mandatory", "weight": 2.0},
        {"career_id": "c_pydev", "skill_id": "s_sql", "importance": "preferred", "weight": 1.0},
        {"career_id": "c_da", "skill_id": "s_py", "importance": "mandatory", "weight": 2.0},
        {"career_id": "c_da", "skill_id": "s_sql", "importance": "mandatory", "weight": 2.0},
        {"career_id": "c_da", "skill_id": "s_stats", "importance": "preferred", "weight": 1.0},
        {"career_id": "c_ds", "skill_id": "s_py", "importance": "mandatory", "weight": 2.0},
        {"career_id": "c_ds", "skill_id": "s_sql", "importance": "preferred", "weight": 1.0},
        {"career_id": "c_ds", "skill_id": "s_stats", "importance": "mandatory", "weight": 2.0},
        {"career_id": "c_ds", "skill_id": "s_ml", "importance": "mandatory", "weight": 2.0},
        {"career_id": "c_ml", "skill_id": "s_py", "importance": "mandatory", "weight": 2.0},
        {"career_id": "c_ml", "skill_id": "s_ml", "importance": "mandatory", "weight": 2.0},
        {"career_id": "c_ml", "skill_id": "s_dl", "importance": "preferred", "weight": 1.0},
        {"career_id": "c_ml", "skill_id": "s_docker", "importance": "preferred", "weight": 1.0},
        {"career_id": "c_art", "skill_id": "s_paint", "importance": "mandatory", "weight": 3.0},
    ]
    relationships = [
        {
            "source_skill_id": "s_stats",
            "target_skill_id": "s_ml",
            "relationship_type": "prerequisite",
            "strength": 0.7,
            "bidirectional": False,
        },
        {
            "source_skill_id": "s_ml",
            "target_skill_id": "s_dl",
            "relationship_type": "transferable",
            "strength": 0.8,
            "bidirectional": False,
        },
    ]
    return careers, career_skills, skills, relationships


@pytest.mark.unit
def test_career_graph_finds_explainable_multi_hop_routes() -> None:
    careers, career_skills, skills, relationships = _sample_graph_data()
    graph = build_career_graph(
        careers=careers,
        career_skills=career_skills,
        skills=skills,
        skill_relationships=relationships,
        min_edge_feasibility=25.0,
    )
    overview = analyze_career_graph(graph, min_edge_feasibility=25.0)
    assert overview["node_count"] == 5
    assert overview["edge_count"] > 0
    assert overview["is_connected"] is False  # Fine Artist is isolated

    routes = find_career_paths(
        graph,
        source_career_id="c_pydev",
        target_career_id="c_ml",
        max_hops=4,
        max_paths=5,
    )
    assert len(routes) >= 1
    first = routes[0]
    assert first["career_ids"][0] == "c_pydev"
    assert first["career_ids"][-1] == "c_ml"
    assert 0.0 <= first["overall_feasibility_score"] <= 100.0
    assert "Python" in first["enabling_skills"]


@pytest.mark.unit
def test_career_graph_edge_error_cases() -> None:
    careers, career_skills, skills, relationships = _sample_graph_data()
    graph = build_career_graph(
        careers=careers,
        career_skills=career_skills,
        skills=skills,
        skill_relationships=relationships,
        min_edge_feasibility=25.0,
    )

    # Disconnected node -> CareerPathNotFoundException
    with pytest.raises(CareerPathNotFoundException):
        find_career_paths(graph, source_career_id="c_pydev", target_career_id="c_art")

    # Missing career node
    with pytest.raises(ResourceNotFoundException):
        find_career_paths(graph, source_career_id="missing_id", target_career_id="c_ml")

    # Same source and target
    with pytest.raises(BusinessValidationException):
        find_career_paths(graph, source_career_id="c_pydev", target_career_id="c_pydev")

    # Empty graph
    empty_graph = build_career_graph(
        careers=[], career_skills=[], skills=[], skill_relationships=[]
    )
    empty_overview = analyze_career_graph(empty_graph, min_edge_feasibility=25.0)
    assert empty_overview["node_count"] == 0
    assert empty_overview["edge_count"] == 0
    assert empty_overview["is_connected"] is False
