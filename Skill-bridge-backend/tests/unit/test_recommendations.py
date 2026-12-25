"""Unit tests for career matching, ranking, inactive exclusion, and explainability."""

from __future__ import annotations

import pytest

from app.ai.matching.career_matcher import match_user_to_career
from app.ai.recommendations.ranking_engine import rank_career_matches
from app.ai.recommendations.recommendation_explainer import explain_career_recommendation


@pytest.mark.unit
def test_ranking_and_inactive_career_exclusion() -> None:
    skills = {"s_py": "Python", "s_sql": "SQL", "s_rust": "Rust"}
    user_skills = {"s_py": {"skill_id": "s_py", "proficiency": "advanced"}}

    active_high = match_user_to_career(
        career={"_id": "c1", "title": "Python Dev", "is_active": True},
        requirements=[
            {"skill_id": "s_py", "importance": "mandatory", "minimum_proficiency": "intermediate", "weight": 3.0}
        ],
        user_skill_map=user_skills,
        skill_names=skills,
        relationship_lookup={},
    )
    active_low = match_user_to_career(
        career={"_id": "c2", "title": "Systems Engineer", "is_active": True},
        requirements=[
            {"skill_id": "s_rust", "importance": "mandatory", "minimum_proficiency": "advanced", "weight": 3.0},
            {"skill_id": "s_py", "importance": "optional", "minimum_proficiency": "beginner", "weight": 1.0},
        ],
        user_skill_map=user_skills,
        skill_names=skills,
        relationship_lookup={},
    )
    inactive = match_user_to_career(
        career={"_id": "c3", "title": "Legacy Role", "is_active": False},
        requirements=[
            {"skill_id": "s_py", "importance": "mandatory", "minimum_proficiency": "beginner", "weight": 1.0}
        ],
        user_skill_map=user_skills,
        skill_names=skills,
        relationship_lookup={},
    )

    assert inactive is None
    assert active_high is not None and active_low is not None
    ranked = rank_career_matches([active_low, active_high], min_match_score=5.0, limit=5)
    assert [r.career_title for r in ranked] == ["Python Dev", "Systems Engineer"]

    explanation = explain_career_recommendation(ranked[0])
    assert "Python Dev" in explanation
    assert "Matched: Python" in explanation
