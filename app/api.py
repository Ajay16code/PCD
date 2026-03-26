from __future__ import annotations

import sys
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.append(str(PROJECT_ROOT))

from src.predict import predict
from src.train import train_and_save
from src.preprocessing import preprocess
from src.feature_engineering import select_structured_features

ARTIFACT_PATH = PROJECT_ROOT / "models" / "pcd_models.pkl"
DATA_PATH = PROJECT_ROOT / "data" / "dataset.csv"
EXPECTED_FEATURES = [
    "cough",
    "sinus_infection",
    "ear_infection",
    "asthma_response",
    "nitric_oxide",
    "bmi",
    "exercise_days",
]

app = FastAPI(title="PCD Prototype API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8001",
        "http://127.0.0.1:8001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    cough: int = Field(ge=0, le=1)
    sinus_infection: int = Field(ge=0, le=1)
    ear_infection: int = Field(ge=0, le=1)
    asthma_response: int = Field(ge=0, le=1)
    nitric_oxide: float = Field(ge=0.0, le=1.0)
    bmi: float = Field(ge=10.0, le=50.0)
    exercise_days: int = Field(ge=0, le=7)

    patient_name: str | None = None
    age: int | None = Field(default=None, ge=1, le=110)
    gender: str | None = None
    height_cm: float | None = Field(default=None, ge=80.0, le=250.0)
    weight_kg: float | None = Field(default=None, ge=15.0, le=350.0)

    model: str = Field(default="random_forest")


class PredictResponse(BaseModel):
    pcd_probability: float
    asthma_probability: float
    risk_level: str
    recommendation: str
    bmi_category: str
    exercise_feedback: str
    key_factors: list[str]


def _load_or_train_payload() -> dict:
    if not ARTIFACT_PATH.exists():
        train_and_save(str(DATA_PATH), str(ARTIFACT_PATH))
    payload = joblib.load(ARTIFACT_PATH)
    if payload.get("feature_columns") != EXPECTED_FEATURES:
        train_and_save(str(DATA_PATH), str(ARTIFACT_PATH))
        payload = joblib.load(ARTIFACT_PATH)
    return payload


def _bmi_category(bmi: float) -> str:
    if bmi < 18.5:
        return "underweight"
    if bmi < 25.0:
        return "normal"
    if bmi < 30.0:
        return "overweight"
    return "obese"


def _key_factors(request: PredictRequest) -> list[str]:
    factors: list[str] = []
    if request.cough == 1:
        factors.append("chronic cough present")
    if request.sinus_infection == 1:
        factors.append("frequent sinus infection")
    if request.ear_infection == 1:
        factors.append("frequent ear infection")
    if request.asthma_response == 0:
        factors.append("poor asthma treatment response")
    if request.nitric_oxide < 0.25:
        factors.append("low nasal nitric oxide")
    if request.bmi >= 30:
        factors.append("high BMI respiratory burden")
    if request.exercise_days <= 1:
        factors.append("low weekly exercise")
    return factors[:5]


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/predict", response_model=PredictResponse)
def predict_endpoint(request: PredictRequest) -> PredictResponse:
    payload = _load_or_train_payload()
    models = payload["models"]

    raw_row = pd.DataFrame(
        [
            {
                "cough": request.cough,
                "sinus_infection": request.sinus_infection,
                "ear_infection": request.ear_infection,
                "asthma_response": request.asthma_response,
                "nitric_oxide": request.nitric_oxide,
                "bmi": request.bmi,
                "exercise_days": request.exercise_days,
            }
        ]
    )
    processed = preprocess(raw_row)
    row = select_structured_features(processed)

    result = predict(models, row, use_model=request.model)

    if result.pcd_probability > 0.70:
        risk_level = "high"
        recommendation = "High risk of PCD. Recommend specialist follow-up."
    elif result.pcd_probability > 0.40:
        risk_level = "moderate"
        recommendation = "Moderate PCD risk. Consider additional tests."
    else:
        risk_level = "low"
        recommendation = "Low PCD risk based on current prototype model."

    bmi_category = _bmi_category(request.bmi)
    if request.exercise_days <= 1:
        exercise_feedback = "Very low activity. Try 3-5 days/week if medically safe."
    elif request.exercise_days <= 3:
        exercise_feedback = "Moderate activity. Increasing regular exercise may improve respiratory fitness."
    else:
        exercise_feedback = "Good activity level. Maintain routine as advised by your doctor."

    return PredictResponse(
        pcd_probability=result.pcd_probability,
        asthma_probability=result.asthma_probability,
        risk_level=risk_level,
        recommendation=recommendation,
        bmi_category=bmi_category,
        exercise_feedback=exercise_feedback,
        key_factors=_key_factors(request),
    )
