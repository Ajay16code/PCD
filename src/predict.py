from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import pandas as pd

from src.model import TrainedModels


@dataclass
class PredictionResult:
    pcd_probability: float
    asthma_probability: float


def predict(models: TrainedModels, row: pd.DataFrame, use_model: str = "random_forest") -> PredictionResult:
    """Predict PCD probability and derived asthma probability proxy."""
    if use_model == "logistic_regression":
        pcd_prob = models.logistic_regression.predict_proba(row)[0, 1]
    else:
        pcd_prob = models.random_forest.predict_proba(row)[0, 1]

    asthma_prob = float(np.clip(1.0 - pcd_prob, 0.0, 1.0))
    return PredictionResult(pcd_probability=float(pcd_prob), asthma_probability=asthma_prob)
