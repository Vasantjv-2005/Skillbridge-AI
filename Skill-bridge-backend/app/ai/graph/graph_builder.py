"""
SkillBridge AI - NetworkX Career Graph Builder

Constructs a directed career transition graph where:
- Nodes represent active careers with configured metadata.
- Directed edges (source -> target) represent feasible transitions supported
  by shared skills and validated `skill_relationships`.

Feasibility formula (documented and bounded in [0, 100]):
    skill_coverage_score = ((direct_weight + transferable_weight) / total_target_weight) * 100
    mandatory_coverage_score = (covered_mandatory_weight / total_mandatory_weight) * 100
    feasibility_score = 0.65 * skill_coverage_score + 0.35 * mandatory_coverage_score
    transition_cost = (100 - feasibility_score) / 100 + HOP_PENALTY (0.15)

Edges below `min_edge_feasibility` are omitted to prevent unsupported transitions.
"""

from __future__ import annotations

from typing import Any, Final

import networkx as nx

from app.ai.graph.transferability_analyzer import (
    build_relationship_lookup,
    find_best_transfer_match,
)
from app.core.constants import SkillRequirementType

DEFAULT_MIN_EDGE_FEASIBILITY: Final[float] = 25.0
HOP_PENALTY: Final[float] = 0.15
CRITERIA_SUMMARY: Final[str] = (
    "Feasibility = 0.65 * weighted skill coverage (direct + validated transfer credit) "
    "+ 0.35 * weighted mandatory skill coverage. "
    "Transfer credit = relationship.strength * type_weight "
    "(equivalent=1.00, transferable=0.85, prerequisite=0.60, complementary=0.50, related=0.40). "
    "Transition cost = (100 - feasibility) / 100 + 0.15 per hop."
)


def _evaluate_directed_edge(
    *,
    source_id: str,
    source_title: str,
    source_skill_ids: set[str],
    target_id: str,
    target_title: str,
    target_requirements: list[dict[str, Any]],
    skill_names: dict[str, str],
    relationship_lookup: dict[str, list[dict[str, Any]]],
) -> dict[str, Any] | None:
    """Compute feasibility metrics for a single directed transition."""
    if not target_requirements:
        return None

    total_weight = sum(max(0.0, float(req.get("weight", 1.0))) for req in target_requirements)
    if total_weight <= 0.0:
        return None

    direct_weight = 0.0
    transferable_weight = 0.0
    total_mandatory_weight = 0.0
    covered_mandatory_weight = 0.0

    shared_skills: list[str] = []
    transferable_skills: list[str] = []
    missing_mandatory: list[str] = []
    missing_preferred: list[str] = []

    for req in target_requirements:
        skill_id = str(req["skill_id"])
        skill_name = skill_names.get(skill_id, skill_id)
        weight = max(0.0, float(req.get("weight", 1.0)))
        importance = str(req.get("importance", SkillRequirementType.PREFERRED.value))
        is_mandatory = importance == SkillRequirementType.MANDATORY.value

        if is_mandatory:
            total_mandatory_weight += weight

        if skill_id in source_skill_ids:
            direct_weight += weight
            if is_mandatory:
                covered_mandatory_weight += weight
            shared_skills.append(skill_name)
            continue

        match = find_best_transfer_match(
            source_skill_ids,
            skill_id,
            relationship_lookup,
        )
        if match is not None:
            credit_weight = weight * match.effective_credit
            transferable_weight += credit_weight
            if is_mandatory:
                covered_mandatory_weight += credit_weight
            src_name = skill_names.get(match.source_skill_id, match.source_skill_id)
            transferable_skills.append(
                f"{src_name} -> {skill_name} ({match.relationship_type}, credit={match.effective_credit:.2f})"
            )
            continue

        if is_mandatory:
            missing_mandatory.append(skill_name)
        elif importance == SkillRequirementType.PREFERRED.value:
            missing_preferred.append(skill_name)

    direct_overlap_score = round((direct_weight / total_weight) * 100.0, 2)
    transferable_score = round((transferable_weight / total_weight) * 100.0, 2)
    skill_coverage_score = min(100.0, direct_overlap_score + transferable_score)

    if total_mandatory_weight > 0.0:
        mandatory_coverage_score = round(
            (covered_mandatory_weight / total_mandatory_weight) * 100.0, 2
        )
    else:
        mandatory_coverage_score = round(skill_coverage_score, 2)

    feasibility = round(
        max(
            0.0,
            min(
                100.0,
                0.65 * skill_coverage_score + 0.35 * mandatory_coverage_score,
            ),
        ),
        2,
    )
    transition_cost = round(((100.0 - feasibility) / 100.0) + HOP_PENALTY, 4)

    rationale = (
        f"{len(shared_skills)} shared skill(s), "
        f"{len(transferable_skills)} transferable link(s), "
        f"{len(missing_mandatory)} missing mandatory skill(s) "
        f"({feasibility:.1f}% feasibility)."
    )

    return {
        "source_career_id": source_id,
        "source_title": source_title,
        "target_career_id": target_id,
        "target_title": target_title,
        "feasibility_score": feasibility,
        "direct_skill_overlap_score": direct_overlap_score,
        "transferable_skill_score": transferable_score,
        "mandatory_coverage_score": mandatory_coverage_score,
        "transition_cost": transition_cost,
        "shared_skills": sorted(shared_skills),
        "transferable_skills": sorted(transferable_skills),
        "missing_mandatory_skills": sorted(missing_mandatory),
        "missing_preferred_skills": sorted(missing_preferred),
        "rationale": rationale,
    }


def build_career_graph(
    *,
    careers: list[dict[str, Any]],
    career_skills: list[dict[str, Any]],
    skills: list[dict[str, Any]],
    skill_relationships: list[dict[str, Any]],
    min_edge_feasibility: float = DEFAULT_MIN_EDGE_FEASIBILITY,
) -> nx.DiGraph:
    """
    Build a directed NetworkX career graph from structured database records.
    """
    graph = nx.DiGraph()

    skill_names: dict[str, str] = {
        str(skill["_id"]): str(skill["name"]) for skill in skills
    }
    relationship_lookup = build_relationship_lookup(skill_relationships)

    reqs_by_career: dict[str, list[dict[str, Any]]] = {}
    skill_ids_by_career: dict[str, set[str]] = {}

    for link in career_skills:
        cid = str(link["career_id"])
        sid = str(link["skill_id"])
        reqs_by_career.setdefault(cid, []).append(link)
        skill_ids_by_career.setdefault(cid, set()).add(sid)

    career_meta: dict[str, dict[str, Any]] = {}
    for career in careers:
        cid = str(career["_id"])
        title = str(career["title"])
        career_meta[cid] = career
        graph.add_node(
            cid,
            career_id=cid,
            title=title,
            industry=career.get("industry"),
            seniority_level=career.get("seniority_level"),
            skill_count=len(skill_ids_by_career.get(cid, set())),
        )

    career_ids = list(career_meta.keys())
    for src_id in career_ids:
        src_skills = skill_ids_by_career.get(src_id, set())
        if not src_skills:
            continue
        src_title = str(career_meta[src_id]["title"])

        for tgt_id in career_ids:
            if src_id == tgt_id:
                continue
            tgt_reqs = reqs_by_career.get(tgt_id, [])
            if not tgt_reqs:
                continue
            tgt_title = str(career_meta[tgt_id]["title"])

            edge_data = _evaluate_directed_edge(
                source_id=src_id,
                source_title=src_title,
                source_skill_ids=src_skills,
                target_id=tgt_id,
                target_title=tgt_title,
                target_requirements=tgt_reqs,
                skill_names=skill_names,
                relationship_lookup=relationship_lookup,
            )
            if edge_data and edge_data["feasibility_score"] >= min_edge_feasibility:
                graph.add_edge(src_id, tgt_id, **edge_data)

    return graph
