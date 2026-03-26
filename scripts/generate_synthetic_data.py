from __future__ import annotations

import random
from pathlib import Path

import pandas as pd


def sample_row() -> dict:
    # Rule-based sampling to create clinically plausible prototype patterns.
    cough = random.choices([0, 1], weights=[0.35, 0.65], k=1)[0]
    sinus = random.choices([0, 1], weights=[0.45, 0.55], k=1)[0]
    ear = random.choices([0, 1], weights=[0.50, 0.50], k=1)[0]
    asthma_response = random.choices([0, 1], weights=[0.55, 0.45], k=1)[0]
    exercise_days = random.randint(0, 7)
    bmi = round(random.uniform(16.0, 38.0), 1)

    # Lower nitric oxide is more associated with PCD in this synthetic rule set.
    nitric_oxide = round(random.uniform(0.05, 0.95), 2)

    pcd_score = (
        0.30 * cough
        + 0.25 * sinus
        + 0.25 * ear
        + 0.25 * (1 - asthma_response)
        + 0.35 * (1 - nitric_oxide)
        + 0.20 * max(0.0, min(1.0, (bmi - 22.0) / 18.0))
        + 0.12 * (1 - (exercise_days / 7.0))
    )
    diagnosis = "PCD" if pcd_score > 0.85 else "Asthma"

    note = "chronic wet cough recurrent sinusitis"
    if diagnosis == "Asthma":
        note = "wheeze improves with bronchodilator"

    return {
        "cough": cough,
        "sinus_infection": sinus,
        "ear_infection": ear,
        "asthma_response": asthma_response,
        "nitric_oxide": nitric_oxide,
        "bmi": bmi,
        "exercise_days": exercise_days,
        "patient_note": note,
        "diagnosis": diagnosis,
    }


def generate_dataset(rows: int = 1000, output_path: str = "data/dataset.csv") -> None:
    random.seed(42)
    records = [sample_row() for _ in range(rows)]
    df = pd.DataFrame(records)

    out = Path(output_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(out, index=False)
    print(f"Saved {rows} rows to {out}")


if __name__ == "__main__":
    generate_dataset(rows=1000)
