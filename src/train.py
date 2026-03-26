from __future__ import annotations

from pathlib import Path

import joblib
import pandas as pd

from src.feature_engineering import select_structured_features
from src.model import evaluate_models, split_data, train_models
from src.preprocessing import preprocess


def train_and_save(
    data_path: str = "data/dataset.csv",
    artifact_path: str = "models/pcd_models.pkl",
) -> dict:
    df = pd.read_csv(data_path)
    df = preprocess(df)

    y = (df["diagnosis"].str.upper() == "PCD").astype(int)
    X = select_structured_features(df)

    X_train, X_test, y_train, y_test = split_data(X, y)
    models = train_models(X_train, y_train)
    metrics = evaluate_models(models, X_test, y_test)

    payload = {
        "models": models,
        "feature_columns": list(X.columns),
        "metrics": metrics,
    }

    output = Path(artifact_path)
    output.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(payload, output)
    return metrics


if __name__ == "__main__":
    report = train_and_save()
    print("Training complete")
    print(f"RF AUC: {report['rf_auc']:.3f}")
    print(f"LR AUC: {report['lr_auc']:.3f}")
