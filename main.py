from pathlib import Path
from typing import Any

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "wine_model.joblib"
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(
    title="Wine Class Classifier",
    description="Predicts wine class: 0, 1, or 2.",
)

bundle: dict[str, Any] = joblib.load(MODEL_PATH)
model = bundle["model"]
scaler = bundle.get("scaler")
COLUMNS: list[str] = list(bundle["columns"])


class WineRequest(BaseModel):
    values: dict[str, float]


@app.get("/api/info")
def info():
    return {
        "model": type(model).__name__,
        "columns": COLUMNS,
        "has_scaler": scaler is not None,
        "classes": [0, 1, 2],
    }


@app.post("/api/predict")
def predict(payload: WineRequest):
    try:
        missing = [c for c in COLUMNS if c not in payload.values]
        if missing:
            raise HTTPException(status_code=400, detail=f"Missing features: {missing}")
        row = np.array([[float(payload.values[c]) for c in COLUMNS]], dtype=float)
        if scaler is not None:
            row = scaler.transform(row)
        pred = int(model.predict(row)[0])
        return {
            "prediction": pred,
            "label": f"Class {pred}",
            "columns_order": COLUMNS,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
def index():
    return FileResponse(STATIC_DIR / "index.html")
