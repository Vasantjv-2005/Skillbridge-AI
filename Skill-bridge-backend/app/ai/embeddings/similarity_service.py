"""
SkillBridge AI - Vector Similarity Service

Computes bounded cosine similarity over L2-normalized NumPy vectors.
"""

from __future__ import annotations

import numpy as np


def cosine_similarity(vec_a: np.ndarray, vec_b: np.ndarray) -> float:
    """Return cosine similarity bounded in [0.0, 1.0] for non-negative TF-IDF vectors."""
    if vec_a.size == 0 or vec_b.size == 0:
        return 0.0
    norm_a = float(np.linalg.norm(vec_a))
    norm_b = float(np.linalg.norm(vec_b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    score = float(np.dot(vec_a, vec_b) / (norm_a * norm_b))
    return round(max(0.0, min(1.0, score)), 4)


def batch_cosine_similarity(query_vec: np.ndarray, matrix: np.ndarray) -> list[float]:
    """Compute cosine similarity between one query vector and every matrix row."""
    if query_vec.size == 0 or matrix.size == 0:
        return [0.0 for _ in range(matrix.shape[0])]
    q_norm = float(np.linalg.norm(query_vec))
    if q_norm == 0.0:
        return [0.0 for _ in range(matrix.shape[0])]
    row_norms = np.linalg.norm(matrix, axis=1)
    safe_norms = np.where(row_norms > 0.0, row_norms, 1.0)
    dots = (matrix @ query_vec) / (safe_norms * q_norm)
    dots = np.where(row_norms > 0.0, dots, 0.0)
    return [round(float(max(0.0, min(1.0, val))), 4) for val in dots]
