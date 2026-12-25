"""
SkillBridge AI - Career Matcher

Computes a transparent, deterministic composite match score for one career
combining overall weighted skill coverage and mandatory requirement coverage.

Formula (bounded in [0, 100]):
    match_score = 0.70 * weighted_match_score + 0.30 * mandatory_coverage_score
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Final

from app.ai.matching.requirement_matcher import (
    RequirementEvaluation,
    evaluate_career_requirements,
)

OVERALL_COVERAGE_WEIGHT: Final[float] = 0.70
MANDATORY_COVERAGE_WEIGHT: Final[float] = 0.30


@dataclass(slots=True)
class CareerMatchEvaluation:
    """Scored evaluation of a single candidate career for a user."""

    career_id: str
    career_title: str
    industry: str | None
    seniority_level: str | None
    match_score: float
    requirement_eval: RequirementEvaluation


def match_user_to_career(
    *,
    career: dict[str, Any],
    requirements: list[dict[str, Any]],
    user_skill_map: dict[str, dict[str, Any]],
    skill_names: dict[str, str],
    relationship_lookup: dict[str, list[dict[str, Any]]],
) -> CareerMatchEvaluation | None:
    """Score a single active career against the user's skill profile."""
    if not career.get("is_active", True):
        return None
    if not requirements:
        return None

    req_eval = evaluate_career_requirements(
        requirements=requirements,
        user_skill_map=user_skill_map,
        skill_names=skill_names,
        relationship_lookup=relationship_lookup,
    )
    if not req_eval.has_requirements:
        return None

    composite = round(
        max(
            0.0,
            min(
                100.0,
                OVERALL_COVERAGE_WEIGHT * req_eval.weighted_match_score
                + MANDATORY_COVERAGE_WEIGHT * req_eval.mandatory_coverage_score,
            ),
        ),
        2,
    )

    return CareerMatchEvaluation(
        career_id=str(career["_id"]),
        career_title=str(career["title"]),
        industry=career.get("industry"),
        seniority_level=career.get("seniority_level"),
        match_score=composite,
        requirement_eval=req_eval,
    )
