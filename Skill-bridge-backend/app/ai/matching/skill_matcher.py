"""
SkillBridge AI - Proficiency-Aware Skill Matcher

Evaluates how a user's skill profile satisfies a single skill requirement
using exact identity matching, proficiency comparison, and validated
`skill_relationships` transferability credit.

Never counts an indirectly related skill as fully equivalent to a required skill.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Final

from app.ai.graph.transferability_analyzer import find_best_transfer_match
from app.core.constants import (
    SKILL_PROFICIENCY_LEVELS,
    SkillGapPriority,
    SkillProficiency,
    SkillRelationshipType,
    SkillRequirementType,
)

IMPORTANCE_MULTIPLIERS: Final[dict[str, float]] = {
    SkillRequirementType.MANDATORY.value: 1.5,
    SkillRequirementType.PREFERRED.value: 1.0,
    SkillRequirementType.OPTIONAL.value: 0.5,
}

# Non-equivalent relationships cannot award 100% full credit for a required skill.
NON_EQUIVALENT_TRANSFER_CAP: Final[float] = 0.85


@dataclass(frozen=True, slots=True)
class SkillMatchResult:
    """Detailed evaluation of one required skill against a user's skillset."""

    skill_id: str
    skill_name: str
    importance: str
    base_weight: float
    effective_weight: float
    required_proficiency: str
    required_level: int
    current_proficiency: str | None
    current_level: int
    status: str  # matched | insufficient_proficiency | transferable | missing
    coverage: float  # [0.0, 1.0]
    gap_fraction: float  # [0.0, 1.0]
    priority: SkillGapPriority | None
    transfer_source_skill_id: str | None = None
    transfer_source_skill_name: str | None = None
    transfer_relationship_type: str | None = None
    transfer_credit: float = 0.0
    explanation: str = ""


def _proficiency_level(value: str | None, default: int = 2) -> int:
    if not value:
        return default
    try:
        return SKILL_PROFICIENCY_LEVELS[SkillProficiency(value.strip().lower())]
    except (ValueError, KeyError):
        return default


def _assign_priority(importance: str, status: str, coverage: float) -> SkillGapPriority | None:
    if status == "matched":
        return None
    if importance == SkillRequirementType.MANDATORY.value:
        if status == "missing":
            return SkillGapPriority.CRITICAL
        if status == "insufficient_proficiency":
            return SkillGapPriority.HIGH
        return SkillGapPriority.HIGH if coverage < 0.60 else SkillGapPriority.MEDIUM
    if importance == SkillRequirementType.PREFERRED.value:
        if status == "missing":
            return SkillGapPriority.HIGH
        return SkillGapPriority.MEDIUM
    return SkillGapPriority.LOW


def match_single_skill(
    *,
    requirement: dict[str, Any],
    user_skill_map: dict[str, dict[str, Any]],
    skill_names: dict[str, str],
    relationship_lookup: dict[str, list[dict[str, Any]]],
) -> SkillMatchResult:
    """Evaluate one career skill requirement against the user's current skills."""
    skill_id = str(requirement["skill_id"])
    skill_name = skill_names.get(skill_id, skill_id)
    importance = str(requirement.get("importance", SkillRequirementType.PREFERRED.value))
    base_weight = max(0.0, float(requirement.get("weight", 1.0)))
    multiplier = IMPORTANCE_MULTIPLIERS.get(importance, 1.0)
    effective_weight = round(base_weight * multiplier, 4)

    req_prof = str(requirement.get("minimum_proficiency", SkillProficiency.INTERMEDIATE.value))
    req_level = _proficiency_level(req_prof, default=2)

    direct = user_skill_map.get(skill_id)
    if direct is not None:
        cur_prof = str(direct.get("proficiency", SkillProficiency.INTERMEDIATE.value))
        cur_level = _proficiency_level(cur_prof, default=2)
        if cur_level >= req_level:
            return SkillMatchResult(
                skill_id=skill_id,
                skill_name=skill_name,
                importance=importance,
                base_weight=base_weight,
                effective_weight=effective_weight,
                required_proficiency=req_prof,
                required_level=req_level,
                current_proficiency=cur_prof,
                current_level=cur_level,
                status="matched",
                coverage=1.0,
                gap_fraction=0.0,
                priority=None,
                explanation=(
                    f"Exact match: {skill_name} at {cur_prof} meets required {req_prof}."
                ),
            )

        coverage = round(cur_level / req_level, 4)
        priority = _assign_priority(importance, "insufficient_proficiency", coverage)
        return SkillMatchResult(
            skill_id=skill_id,
            skill_name=skill_name,
            importance=importance,
            base_weight=base_weight,
            effective_weight=effective_weight,
            required_proficiency=req_prof,
            required_level=req_level,
            current_proficiency=cur_prof,
            current_level=cur_level,
            status="insufficient_proficiency",
            coverage=coverage,
            gap_fraction=round(1.0 - coverage, 4),
            priority=priority,
            explanation=(
                f"Insufficient proficiency: {skill_name} is {cur_prof} "
                f"(level {cur_level}/{req_level}); {req_prof} is required ({coverage * 100:.0f}% credit)."
            ),
        )

    # Check validated transferable relationships from skills the user owns.
    transfer = find_best_transfer_match(
        set(user_skill_map.keys()),
        skill_id,
        relationship_lookup,
    )
    if transfer is not None:
        src_doc = user_skill_map[transfer.source_skill_id]
        src_prof = str(src_doc.get("proficiency", SkillProficiency.INTERMEDIATE.value))
        src_level = _proficiency_level(src_prof, default=2)
        src_name = skill_names.get(transfer.source_skill_id, transfer.source_skill_id)
        prof_ratio = min(1.0, src_level / req_level)

        credit = transfer.effective_credit
        if transfer.relationship_type != SkillRelationshipType.EQUIVALENT.value:
            credit = min(credit, NON_EQUIVALENT_TRANSFER_CAP)
        coverage = round(max(0.0, min(1.0, credit * prof_ratio)), 4)
        priority = _assign_priority(importance, "transferable", coverage)

        return SkillMatchResult(
            skill_id=skill_id,
            skill_name=skill_name,
            importance=importance,
            base_weight=base_weight,
            effective_weight=effective_weight,
            required_proficiency=req_prof,
            required_level=req_level,
            current_proficiency=None,
            current_level=0,
            status="transferable",
            coverage=coverage,
            gap_fraction=round(1.0 - coverage, 4),
            priority=priority,
            transfer_source_skill_id=transfer.source_skill_id,
            transfer_source_skill_name=src_name,
            transfer_relationship_type=transfer.relationship_type,
            transfer_credit=coverage,
            explanation=(
                f"Partial transferable credit via {src_name} ({transfer.relationship_type}, "
                f"source proficiency {src_prof}): {coverage * 100:.0f}% coverage toward {skill_name} ({req_prof}). "
                f"Direct acquisition of {skill_name} is still recommended."
            ),
        )

    priority = _assign_priority(importance, "missing", 0.0)
    return SkillMatchResult(
        skill_id=skill_id,
        skill_name=skill_name,
        importance=importance,
        base_weight=base_weight,
        effective_weight=effective_weight,
        required_proficiency=req_prof,
        required_level=req_level,
        current_proficiency=None,
        current_level=0,
        status="missing",
        coverage=0.0,
        gap_fraction=1.0,
        priority=priority,
        explanation=(
            f"Missing {importance} skill: {skill_name} (minimum proficiency: {req_prof})."
        ),
    )
