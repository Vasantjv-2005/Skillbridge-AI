"""API tests for career graph overview, transitions, and pathway exploration."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


@pytest.mark.api
def test_career_graph_api_end_to_end(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    def _skill(name: str) -> str:
        return client.post(
            "/api/v1/skills",
            headers=admin_headers,
            json={"name": name, "category": "technical"},
        ).json()["data"]["id"]

    def _career(title: str, desc: str) -> str:
        return client.post(
            "/api/v1/careers",
            headers=admin_headers,
            json={"title": title, "description": desc},
        ).json()["data"]["id"]

    def _req(cid: str, sid: str, importance: str = "mandatory", weight: float = 2.0) -> None:
        client.put(
            f"/api/v1/careers/{cid}/skills",
            headers=admin_headers,
            json={
                "skill_id": sid,
                "importance": importance,
                "minimum_proficiency": "intermediate",
                "weight": weight,
            },
        )

    py = _skill("Python")
    sql = _skill("SQL")
    ml = _skill("Machine Learning")
    paint = _skill("Oil Painting")

    c_dev = _career("Python Developer", "Builds Python applications and services.")
    c_da = _career("Data Analyst", "Analyzes structured data with Python and SQL.")
    c_ml = _career("ML Engineer", "Productionizes machine learning models in Python.")
    c_art = _career("Fine Artist", "Creates oil paintings and visual art.")

    _req(c_dev, py)
    _req(c_dev, sql, "preferred", 1.0)
    _req(c_da, py)
    _req(c_da, sql)
    _req(c_ml, py)
    _req(c_ml, ml)
    _req(c_art, paint)

    overview = client.get("/api/v1/career-graph/overview?min_edge_feasibility=25")
    assert overview.status_code == 200
    assert overview.json()["data"]["node_count"] == 4
    assert overview.json()["data"]["is_connected"] is False

    pathways = client.post(
        "/api/v1/career-graph/pathways",
        json={"source_career_id": c_dev, "target_career_id": c_ml, "max_hops": 3},
    )
    assert pathways.status_code == 200
    assert pathways.json()["data"]["routes_found"] >= 1

    # Unreachable role returns 404
    no_path = client.post(
        "/api/v1/career-graph/pathways",
        json={"source_career_id": c_dev, "target_career_id": c_art},
    )
    assert no_path.status_code == 404

    # Outgoing transitions
    out = client.get(f"/api/v1/career-graph/{c_dev}/transitions")
    assert out.status_code == 200
    assert len(out.json()["data"]) >= 1
