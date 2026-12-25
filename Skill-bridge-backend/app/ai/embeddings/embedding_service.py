"""
SkillBridge AI - Embedding Service Boundary

Honest status:
- Neural transformer embeddings (`sentence-transformers`) are NOT installed
  in the current environment and no model weights are bundled.
- This module provides an explicit capability probe (`is_neural_model_available`)
  plus a lightweight, deterministic NumPy bag-of-skills/token vector fallback
  so callers never receive fabricated embeddings or crash when optional ML
  packages are absent.
"""

from __future__ import annotations

import importlib.util
import math
import re
from collections import Counter

import numpy as np

_TOKEN_RE = re.compile(r"[a-z0-9+#.]{2,}")


def is_neural_model_available() -> bool:
    """Return True only if sentence-transformers is actually installed."""
    return importlib.util.find_spec("sentence_transformers") is not None


class EmbeddingService:
    """Transparent embedding boundary reporting backend mode accurately."""

    def __init__(self) -> None:
        self.neural_available = is_neural_model_available()
        self.backend_mode = "lexical_tfidf_numpy"

    def tokenize(self, text: str) -> list[str]:
        """Extract normalized alphanumeric/technical tokens."""
        return _TOKEN_RE.findall((text or "").lower())

    def encode_tfidf_corpus(self, documents: list[str]) -> tuple[np.ndarray, list[str]]:
        """
        Compute deterministic L2-normalized TF-IDF vectors using NumPy only.
        Suitable for small/medium career catalogues without heavy ML dependencies.
        """
        if not documents:
            return np.zeros((0, 0), dtype=np.float64), []

        tokenized = [self.tokenize(doc) for doc in documents]
        df: Counter[str] = Counter()
        for tokens in tokenized:
            for tok in set(tokens):
                df[tok] += 1

        vocab = sorted(df.keys())
        if not vocab:
            return np.zeros((len(documents), 0), dtype=np.float64), []

        index = {tok: idx for idx, tok in enumerate(vocab)}
        n_docs = len(documents)
        idf = np.array(
            [math.log((1 + n_docs) / (1 + df[tok])) + 1.0 for tok in vocab],
            dtype=np.float64,
        )

        matrix = np.zeros((n_docs, len(vocab)), dtype=np.float64)
        for row_idx, tokens in enumerate(tokenized):
            if not tokens:
                continue
            counts = Counter(tokens)
            for tok, cnt in counts.items():
                col_idx = index[tok]
                matrix[row_idx, col_idx] = (cnt / len(tokens)) * idf[col_idx]
            norm = float(np.linalg.norm(matrix[row_idx]))
            if norm > 0.0:
                matrix[row_idx] /= norm

        return matrix, vocab
