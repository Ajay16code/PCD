from __future__ import annotations

from dataclasses import dataclass
from typing import Sequence

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer


@dataclass
class TextFeatures:
    matrix: object
    vectorizer: TfidfVectorizer


def build_tfidf_features(texts: Sequence[str], max_features: int = 300) -> TextFeatures:
    """Create TF-IDF features from patient notes or symptom descriptions."""
    vectorizer = TfidfVectorizer(max_features=max_features, ngram_range=(1, 2))
    matrix = vectorizer.fit_transform(texts)
    return TextFeatures(matrix=matrix, vectorizer=vectorizer)


def select_structured_features(df: pd.DataFrame) -> pd.DataFrame:
    """Select structured features used by the baseline classifier."""
    feature_cols = [
        "cough",
        "sinus_infection",
        "ear_infection",
        "asthma_response",
        "nitric_oxide",
        "bmi",
        "exercise_days",
    ]
    return df[feature_cols].copy()
