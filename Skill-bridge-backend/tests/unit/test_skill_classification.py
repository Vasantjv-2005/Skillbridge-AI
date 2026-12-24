"""Unit tests for deterministic skill normalization and classification."""

from __future__ import annotations

import pytest

from app.ai.classification.skill_classifier import SkillClassifier
from app.ai.preprocessing.skill_normalizer import SkillNormalizer
from app.core.constants import SkillCategory


@pytest.mark.unit
def test_skill_alias_normalization_and_deduplication() -> None:
    normalizer = SkillNormalizer()
    results = normalizer.normalize_many(
        ["Python 3", "python", "JS", "postgres", "k8s", "C++", "C#"]
    )
    canonical_names = [r.canonical_name for r in results]
    assert canonical_names == [
        "Python",
        "JavaScript",
        "PostgreSQL",
        "Kubernetes",
        "C++",
        "C#",
    ]
    assert results[0].matched_alias is True
    assert results[2].matched_alias is True


@pytest.mark.unit
def test_no_fabricated_similarity_equivalence() -> None:
    normalizer = SkillNormalizer()
    # Java and JavaScript have similar prefixes but must NEVER collapse together.
    java_match = normalizer.normalize("Java")
    js_match = normalizer.normalize("JavaScript")
    assert java_match.normalized_name != js_match.normalized_name
    assert java_match.canonical_name == "Java"
    assert js_match.canonical_name == "JavaScript"


@pytest.mark.unit
def test_skill_classifier_categories() -> None:
    classifier = SkillClassifier()
    assert classifier.classify("Python").category == SkillCategory.TECHNICAL
    assert classifier.classify("Docker").category == SkillCategory.TOOL
    assert classifier.classify("Communication").category == SkillCategory.SOFT
    assert classifier.classify("Data Analysis").category == SkillCategory.DOMAIN
    unknown = classifier.classify("Quantum Basket Weaving")
    assert unknown.category == SkillCategory.OTHER
    assert unknown.method == "default_fallback"
