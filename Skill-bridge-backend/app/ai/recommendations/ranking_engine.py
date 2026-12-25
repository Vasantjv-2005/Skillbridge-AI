"""
SkillBridge AI - Recommendation Ranking Engine

Ranks evaluated careers deterministically using weighted requirement matching
as the authoritative baseline. Never allows an LLM to override matching math.
"""

from __future__ import annotations

from app.ai.matching.career_matcher import CareerMatchEvaluation


def rank_career_matches(
    evaluations: list[CareerMatchEvaluation],
    *,
    min_match_score: float = 0.0,
    limit: int = 10,
) -> list[CareerMatchEvaluation]:
    """
    Filter and deterministically rank career match evaluations.

    Sort order:
    1. Highest composite `match_score`.
    2. Highest `mandatory_coverage_score`.
    3. Most exact matched skills.
    4. Fewest missing mandatory/critical gaps.
    5. Alphabetical career title (stable tie-breaker).
    """
    filtered = [ev for ev in evaluations if ev.match_score >= min_match_score]
    filtered.sort(
        key=lambda ev: (
            -ev.match_score,
            -ev.requirement_eval.mandatory_coverage_score,
            -ev.requirement_eval.direct_match_count,
            ev.requirement_eval.missing_count,
            ev.career_title.lower(),
        )
    )
    return filtered[: max(1, limit)]
