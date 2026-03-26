from __future__ import annotations

from typing import Iterable

import pandas as pd
def _normalize_binary(value: object) -> int:
    """Convert common Yes/No-like values into binary integers."""
    if isinstance(value, str):
        cleaned = value.strip().lower()
        if cleaned in {"yes", "y", "true", "1"}:
            return 1
        if cleaned in {"no", "n", "false", "0"}:
            return 0
    if value in {1, True}:
        return 1
    return 0


def preprocess(df: pd.DataFrame, binary_columns: Iterable[str] | None = None) -> pd.DataFrame:
    """Basic preprocessing for prototype symptom data."""
    processed = df.copy()
    processed = processed.fillna(0)

    if binary_columns is None:
        binary_columns = ["cough", "sinus_infection", "ear_infection", "asthma_response"]

    for col in binary_columns:
        if col in processed.columns:
            processed[col] = processed[col].map(_normalize_binary)

    if "nitric_oxide" in processed.columns:
        processed["nitric_oxide"] = processed["nitric_oxide"].clip(0.0, 1.0)

    # Deterministic transforms keep train/inference feature space aligned.
    if "bmi" in processed.columns:
        processed["bmi"] = (processed["bmi"].clip(10.0, 50.0) - 10.0) / 40.0

    if "exercise_days" in processed.columns:
        processed["exercise_days"] = processed["exercise_days"].clip(0, 7) / 7.0

    return processed
