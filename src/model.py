from __future__ import annotations

from dataclasses import dataclass

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, roc_auc_score
from sklearn.model_selection import train_test_split


@dataclass
class TrainedModels:
    random_forest: RandomForestClassifier
    logistic_regression: LogisticRegression


def train_models(X: pd.DataFrame, y: pd.Series, random_state: int = 42) -> TrainedModels:
    """Train baseline models suitable for a prototype decision support system."""
    rf = RandomForestClassifier(
        n_estimators=200,
        max_depth=6,
        min_samples_leaf=2,
        random_state=random_state,
    )
    lr = LogisticRegression(max_iter=1000, random_state=random_state)

    rf.fit(X, y)
    lr.fit(X, y)

    return TrainedModels(random_forest=rf, logistic_regression=lr)


def evaluate_models(models: TrainedModels, X_test: pd.DataFrame, y_test: pd.Series) -> dict:
    rf_pred = models.random_forest.predict(X_test)
    lr_pred = models.logistic_regression.predict(X_test)

    rf_prob = models.random_forest.predict_proba(X_test)[:, 1]
    lr_prob = models.logistic_regression.predict_proba(X_test)[:, 1]

    return {
        "rf_auc": roc_auc_score(y_test, rf_prob),
        "lr_auc": roc_auc_score(y_test, lr_prob),
        "rf_report": classification_report(y_test, rf_pred, output_dict=False),
        "lr_report": classification_report(y_test, lr_pred, output_dict=False),
    }


def split_data(X: pd.DataFrame, y: pd.Series, random_state: int = 42):
    return train_test_split(X, y, test_size=0.2, stratify=y, random_state=random_state)
