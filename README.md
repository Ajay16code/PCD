# PCD AI Prototype System

Prototype decision-support system for estimating the risk of Primary Ciliary Dyskinesia (PCD) vs asthma from symptom-level clinical inputs.

## End-to-End Workflow

Patient data -> preprocessing -> feature extraction -> model prediction -> PCD risk alert -> doctor recommendation

## Project Structure

- `data/dataset.csv`: starter synthetic symptom dataset
- `scripts/generate_synthetic_data.py`: generate 1000+ rows of synthetic data
- `src/preprocessing.py`: missing-value handling, binary conversion, scaling
- `src/feature_engineering.py`: structured feature selection and TF-IDF helper
- `src/model.py`: Random Forest + Logistic Regression training/evaluation
- `src/train.py`: training pipeline and model artifact export
- `src/predict.py`: prediction API for one patient record
- `app/api.py`: FastAPI backend for local prediction
- `frontend/`: React frontend (Vite)

## Stack

- Python
- Pandas
- Scikit-learn
- FastAPI
- React (Vite)
- Joblib

## Quick Start

1. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

2. (Optional) Generate 1000-row synthetic dataset:

   ```bash
   python scripts/generate_synthetic_data.py
   ```

3. Train models:

   ```bash
   python -m src.train
   ```

4. Start backend API:

   ```bash
   uvicorn app.api:app --host localhost --port 8001 --reload
   ```

5. In another terminal, start React frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

6. Open:

   ```text
   http://localhost:5173
   ```

## Example Input

```json
{
  "cough": 1,
  "sinus_infection": 1,
  "ear_infection": 1,
  "asthma_response": 0,
  "nitric_oxide": 0.2
}
```

## Example Output

- PCD probability: 0.78
- Asthma probability: 0.22

Risk logic:

```python
if pcd_probability > 0.7:
    print("High risk of PCD")
```

## Research/Viva Note

This is a prototype decision-support system, not a hospital-grade diagnostic system.
Because real labeled PCD datasets are scarce, the baseline model is trained on synthetic data derived from plausible clinical patterns.

## Future Extension Path

- Add BERT embeddings for richer symptom text understanding
- Integrate image features (ResNet/ViT) for multimodal decision support
- Add model explainability (SHAP)
- Validate with expert-reviewed or public respiratory datasets
