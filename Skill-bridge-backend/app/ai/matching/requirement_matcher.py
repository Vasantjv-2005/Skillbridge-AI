"""
SkillBridge AI - Career Requirement Matcher

Aggregates individual SkillMatchResult items into mandatory, preferred,
optional, and overall weighted requirement-coverage metrics.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from app.ai.matching.skill_matcher import SkillMatchResult, match_single_skill
from app.core.constants import SkillGapPriority, SkillRequirementType

_PRIORITY_RANK: dict[SkillGapPriority, int] = {
    SkillGapPriority.CRITICAL: 0,
    SkillGapPriority.HIGH: 1,
    SkillGapPriority.MEDIUM: 2,
    SkillGapPriority.LOW: 3,
}


@dataclass(slots=True)
class RequirementEvaluation:
    """Aggregated match & gap evaluation for one career's requirements."""

    has_requirements: bool
    weighted_match_score: float
    gap_score: float
    mandatory_coverage_score: float
    preferred_coverage_score: float
    direct_match_count: int
    insufficient_proficiency_count: int
    transferable_count: int
    missing_count: int
    matched_skill_ids: list[str] = field(default_factory=list)
    existing_skill_ids: list[str] = field(default_factory=list)
    transferable_skill_ids: list[str] = field(default_factory=list)
    missing_skill_ids: list[str] = field(default_factory=list)
    insufficient_proficiency_skill_ids: list[str] = field(default_factory=list)
    all_matches: list[SkillMatchResult] = field(default_factory=list)
    ranked_gaps: list[SkillMatchResult] = field(default_factory=list)


def evaluate_career_requirements(
    *,
    requirements: list[dict[str, Any]],
    user_skill_map: dict[str, dict[str, Any]],
    skill_names: dict[str, str],
    relationship_lookup: dict[str, list[dict[str, Any]]],
) -> RequirementEvaluation:
    """Evaluate all requirements of a target career against a user's skill profile."""
    if not requirements:
        return RequirementEvaluation(
            has_requirements=False,
            weighted_match_score=0.0,
            gap_score=0.0,
            mandatory_coverage_score=0.0,
            preferred_coverage_score=0.0,
            direct_match_count=0,
            insufficient_proficiency_count=0,
            transferable_count=0,
            missing_count=0,
        )

    matches: list[SkillMatchResult] = []
    total_eff_weight = 0.0
    covered_eff_weight = 0.0
    mandatory_weight = 0.0
    mandatory_covered = 0.0
    preferred_weight = 0.0
    preferred_covered = 0.0

    matched_ids: list[str] = []
    existing_ids: list[str] = []
    transferable_ids: list[str] = []
    missing_ids: list[str] = []
    insufficient_ids: list[str] = []
    gaps: list[SkillMatchResult] = []

    for req in requirements:
        res = match_single_skill(
            requirement=req,
            user_skill_map=user_skill_map,
            skill_names=skill_names,
            relationship_lookup=relationship_lookup,
        )
        matches.append(res)

        total_eff_weight += res.effective_weight
        covered_eff_weight += res.effective_weight * res.coverage

        if res.importance == SkillRequirementType.MANDATORY.value:
            mandatory_weight += res.effective_weight
            mandatory_covered += res.effective_weight * res.coverage
        elif res.importance == SkillRequirementType.PREFERRED.value:
            preferred_weight += res.effective_weight
            preferred_covered += res.effective_weight * res.coverage

        if res.status == "matched":
            matched_ids.append(res.skill_id)
            existing_ids.append(res.skill_id)
        elif res.status == "insufficient_proficiency":
            existing_ids.append(res.skill_id)
            insufficient_ids.append(res.skill_id)
            gaps.append(res)
        elif res.status == "transferable":
            transferable_ids.append(res.skill_id)
            gaps.append(res)
        else:
            missing_ids.append(res.skill_id)
            gaps.append(res)

    if total_eff_weight > 0.0:
        weighted_match = round(
            max(0.0, min(100.0, (covered_eff_weight / total_eff_weight) * 100.0)),
            2,
        )
        gap_score = round(max(0.0, min(100.0, 100.0 - weighted_match)), 2)
    else:
        weighted_match = 0.0
        gap_score = 0.0

    mandatory_cov = (
        round((mandatory_covered / mandatory_weight) * 100.0, 2)
        if mandatory_weight > 0.0
        else weighted_match
    )
    preferred_cov = (
        round((preferred_covered / preferred_weight) * 100.0, 2)
        if preferred_weight > 0.0
        else weighted_match
    )

    gaps.sort(
        key=lambda item: (
            _PRIORITY_RANK.get(item.priority, 9) if item.priority else 9,
            -(item.effective_weight * item.gap_fraction),
            item.skill_name.lower(),
        )
    )

    return RequirementEvaluation(
        has_requirements=True,
        weighted_match_score=weighted_match,
        gap_score=gap_score,
        mandatory_coverage_score=mandatory_cov,
        preferred_coverage_score=preferred_cov,
        direct_match_count=len(matched_ids),
        insufficient_proficiency_count=len(insufficient_ids),
        transferable_count=len(transferable_ids),
        missing_count=len(missing_ids),
        matched_skill_ids=matched_ids,
        existing_skill_ids=existing_ids,
        transferable_skill_ids=transferable_ids,
        missing_skill_ids=missing_ids,
        insufficient_proficiency_skill_ids=insufficient_ids,
        all_matches=matches,
        ranked_gaps=gaps,
    )
