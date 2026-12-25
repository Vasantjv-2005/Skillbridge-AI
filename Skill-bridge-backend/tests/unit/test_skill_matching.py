"""Unit tests for skill matching math and NumPy TF-IDF similarity boundary."""

from __future__ import annotations

import pytest

from app.ai.embeddings.embedding_service import EmbeddingService
from app.ai.embeddings.similarity_service import batch_cosine_similarity, cosine_similarity
from app.ai.matching.skill_matcher import match_single_skill


@pytest.mark.unit
def test_proficiency_ratio_and_non_equivalent_cap() -> None:
    res = match_single_skill(
        requirement={
            "skill_id": "s_k8s",
            "importance": "mandatory",
            "minimum_proficiency": "expert",
            "weight": 2.0,
        },
        user_skill_map={"s_k8s": {"skill_id": "s_k8s", "proficiency": "intermediate"}},
        skill_names={"s_k8s": "Kubernetes"},
        relationship_lookup={},
    )
    assert res.status == "insufficient_proficiency"
    assert res.coverage == 0.5
    assert res.effective_weight == 3.0  # 2.0 * 1.5 mandatory multiplier


@pytest.mark.unit
def test_tfidf_embedding_similarity_is_bounded_and_honest() -> None:
    svc = EmbeddingService()
    assert svc.backend_mode == "lexical_tfidf_numpy"
    matrix, vocab = svc.encode_tfidf_corpus(
        [
            "python fastapi sql docker",
            "python pandas numpy machine learning",
            "oil painting canvas sculpture",
        ]
    )
    assert len(vocab) > 0
    assert cosine_similarity(matrix[0], matrix[0]) == pytest.approx(1.0, abs=1e-3)
    sims = batch_cosine_similarity(matrix[0], matrix)
    assert sims[1] > sims[2]
