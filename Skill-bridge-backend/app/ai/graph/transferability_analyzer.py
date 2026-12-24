"""
SkillBridge AI - Transferability Analyzer

Computes explainable transferable-skill credit strictly from validated
`skill_relationships` records. Never fabricates similarity or equivalence.

Relationship strength calculation:
    effective_credit = relationship.strength * RELATIONSHIP_TYPE_WEIGHT[relationship_type]

Documented type multipliers:
    - equivalent:    1.00  (explicitly verified synonym/interchangeable skill)
    - transferable:  0.85  (directly carries over across roles)
    - prerequisite:  0.60  (foundational skill accelerating acquisition)
    - complementary: 0.50  (commonly paired supporting skill)
    - related:       0.40  (conceptually adjacent skill)
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Final

from app.core.constants import SkillRelationshipType

RELATIONSHIP_TYPE_WEIGHTS: Final[dict[str, float]] = {
    SkillRelationshipType.EQUIVALENT.value: 1.00,
    SkillRelationshipType.TRANSFERABLE.value: 0.85,
    SkillRelationshipType.PREREQUISITE.value: 0.60,
    SkillRelationshipType.COMPLEMENTARY.value: 0.50,
    SkillRelationshipType.RELATED.value: 0.40,
}


@dataclass(frozen=True, slots=True)
class TransferMatch:
    """Best validated transfer match from a source skill set to a target skill."""

    source_skill_id: str
    target_skill_id: str
    relationship_type: str
    raw_strength: float
    effective_credit: float
    rationale: str | None = None


def build_relationship_lookup(
    relationships: list[dict[str, Any]],
) -> dict[str, list[dict[str, Any]]]:
    """
    Build an adjacency index keyed by source_skill_id string.

    Respects `bidirectional=True` flags by indexing the reverse edge too.
    """
    lookup: dict[str, list[dict[str, Any]]] = {}

    for rel in relationships:
        src = str(rel["source_skill_id"])
        tgt = str(rel["target_skill_id"])
        rel_type = str(rel.get("relationship_type", "related"))
        raw_strength = max(0.0, min(1.0, float(rel.get("strength", 0.0))))
        rationale = rel.get("rationale")

        lookup.setdefault(src, []).append(
            {
                "source_skill_id": src,
                "target_skill_id": tgt,
                "relationship_type": rel_type,
                "strength": raw_strength,
                "rationale": rationale,
            }
        )

        if rel.get("bidirectional"):
            lookup.setdefault(tgt, []).append(
                {
                    "source_skill_id": tgt,
                    "target_skill_id": src,
                    "relationship_type": rel_type,
                    "strength": raw_strength,
                    "rationale": rationale,
                }
            )

    return lookup


def calculate_effective_credit(relationship_type: str, strength: float) -> float:
    """Calculate bounded [0.0, 1.0] transfer credit for a relationship edge."""
    clamped = max(0.0, min(1.0, float(strength)))
    multiplier = RELATIONSHIP_TYPE_WEIGHTS.get(relationship_type, 0.0)
    return round(clamped * multiplier, 4)


def find_best_transfer_match(
    source_skill_ids: set[str],
    target_skill_id: str,
    relationship_lookup: dict[str, list[dict[str, Any]]],
) -> TransferMatch | None:
    """Find the strongest validated transfer edge from source skills to target skill."""
    best: TransferMatch | None = None

    for src_id in source_skill_ids:
        for edge in relationship_lookup.get(src_id, ()):
            if edge["target_skill_id"] != target_skill_id:
                continue
            credit = calculate_effective_credit(
                edge["relationship_type"],
                edge["strength"],
            )
            if credit <= 0.0:
                continue
            if best is None or credit > best.effective_credit:
                best = TransferMatch(
                    source_skill_id=src_id,
                    target_skill_id=target_skill_id,
                    relationship_type=edge["relationship_type"],
                    raw_strength=edge["strength"],
                    effective_credit=credit,
                    rationale=edge.get("rationale"),
                )

    return best
