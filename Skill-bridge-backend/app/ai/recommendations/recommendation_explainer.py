"""
SkillBridge AI - Recommendation Explainer

Builds transparent, human-readable explanations grounded strictly in actual
matched skills, transferable links, and missing/weak requirement items.
"""

from __future__ import annotations

from app.ai.matching.career_matcher import CareerMatchEvaluation


def explain_career_recommendation(evaluation: CareerMatchEvaluation) -> str:
    """Return a concise, factual explanation of a career recommendation."""
    req = evaluation.requirement_eval
    matched_names = [
        m.skill_name for m in req.all_matches if m.status == "matched"
    ]
    weak_names = [
        f"{m.skill_name} ({m.current_proficiency} < {m.required_proficiency})"
        for m in req.all_matches
        if m.status == "insufficient_proficiency"
    ]
    transfer_names = [
        f"{m.transfer_source_skill_name} -> {m.skill_name}"
        for m in req.all_matches
        if m.status == "transferable"
    ]
    missing_names = [
        m.skill_name for m in req.ranked_gaps if m.status == "missing"
    ]

    parts = [
        f"{evaluation.career_title} scores {evaluation.match_score:.1f}% "
        f"(weighted coverage {req.weighted_match_score:.1f}%, "
        f"mandatory coverage {req.mandatory_coverage_score:.1f}%)."
    ]
    if matched_names:
        parts.append(f"Matched: {', '.join(matched_names[:6])}.")
    if transfer_names:
        parts.append(f"Transferable credit: {', '.join(transfer_names[:4])}.")
    if weak_names:
        parts.append(f"Needs higher proficiency: {', '.join(weak_names[:4])}.")
    if missing_names:
        parts.append(f"Missing skills: {', '.join(missing_names[:5])}.")
    return " ".join(parts)
