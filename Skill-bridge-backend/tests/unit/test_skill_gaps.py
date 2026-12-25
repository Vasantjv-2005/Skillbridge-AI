"""Unit tests for proficiency-aware skill gap analysis."""

from __future__ import annotations

import pytest

from app.ai.graph.transferability_analyzer import build_relationship_lookup
from app.ai.matching.requirement_matcher import evaluate_career_requirements
from app.core.constants import SkillGapPriority


@pytest.mark.unit
def test_skill_gap_exact_insufficient_transferable_and_missing() -> None:
    skill_names = {
        "s_py": "Python",
        "s_sql": "SQL",
        "s_flask": "Flask",
        "s_fastapi": "FastAPI",
        "s_docker": "Docker",
    }
    requirements = [
        {"skill_id": "s_py", "importance": "mandatory", "minimum_proficiency": "advanced", "weight": 3.0},
        {"skill_id": "s_sql", "importance": "mandatory", "minimum_proficiency": "advanced", "weight": 2.0},
        {"skill_id": "s_fastapi", "importance": "preferred", "minimum_proficiency": "intermediate", "weight": 2.0},
        {"skill_id": "s_docker", "importance": "mandatory", "minimum_proficiency": "intermediate", "weight": 2.0},
    ]
    user_skill_map = {
        "s_py": {"skill_id": "s_py", "proficiency": "advanced"},       # exact match
        "s_sql": {"skill_id": "s_sql", "proficiency": "beginner"},      # 1/3 proficiency
        "s_flask": {"skill_id": "s_flask", "proficiency": "advanced"},  # transferable -> FastAPI (capped <= 0.85)
    }
    rels = [
        {
            "source_skill_id": "s_flask",
            "target_skill_id": "s_fastapi",
            "relationship_type": "transferable",
            "strength": 1.0,
            "bidirectional": True,
        }
    ]
    ev = evaluate_career_requirements(
        requirements=requirements,
        user_skill_map=user_skill_map,
        skill_names=skill_names,
        relationship_lookup=build_relationship_lookup(rels),
    )

    assert ev.direct_match_count == 1
    assert ev.insufficient_proficiency_count == 1
    assert ev.transferable_count == 1
    assert ev.missing_count == 1
    assert 0.0 < ev.gap_score < 100.0
    assert ev.ranked_gaps[0].skill_id == "s_docker"
    assert ev.ranked_gaps[0].priority == SkillGapPriority.CRITICAL

    # Verify non-equivalent transferable skill never gets 100% credit
    transfer_gap = next(g for g in ev.ranked_gaps if g.skill_id == "s_fastapi")
    assert transfer_gap.coverage <= 0.85
    assert transfer_gap.coverage > 0.0


@pytest.mark.unit
def test_skill_gap_empty_user_and_empty_requirements() -> None:
    reqs = [
        {"skill_id": "s_py", "importance": "mandatory", "minimum_proficiency": "intermediate", "weight": 2.0}
    ]
    no_user = evaluate_career_requirements(
        requirements=reqs,
        user_skill_map={},
        skill_names={"s_py": "Python"},
        relationship_lookup={},
    )
    assert no_user.gap_score == 100.0
    assert no_user.missing_count == 1

    no_reqs = evaluate_career_requirements(
        requirements=[],
        user_skill_map={"s_py": {"skill_id": "s_py", "proficiency": "expert"}},
        skill_names={"s_py": "Python"},
        relationship_lookup={},
    )
    assert no_reqs.has_requirements is False
    assert no_reqs.gap_score == 0.0
