"""
Module 1: Production FastAPI Prospectivity Service
===================================================
Exposes real-time single-point and batch CSV prospectivity prediction REST endpoints
for Model-1 Manganese Ore Prospectivity.
"""

import os
import io
import logging
from typing import Dict, Any, List, Optional
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, File, UploadFile, Query
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pandas as pd
import numpy as np
import joblib

logging.basicConfig(level=logging.INFO, format="[%(asctime)s] %(levelname)s - %(message)s")
logger = logging.getLogger("ProspectivityAPI")

BASE_DIR = Path(__file__).resolve().parent

# Model-1 23 Feature Columns
FEATURE_COLUMNS = [
    "B2", "B3", "B4", "B5", "B6", "B7", "B8A", "B11", "B12",
    "S2_NDVI", "Fe_Oxide_Proxy", "SWIR_Ratio", "LST_C",
    "VV", "VH", "VV_VH_Difference",
    "lithology_class_id", "geomorphology_class_id",
    "distance_to_lineament_m", "lineament_density_1km",
    "distance_to_structure_m", "structure_density_1km",
    "bhuvan_lulc_class_id"
]

FEATURE_ALIASES = {
    "S2_B2_Blue": "B2", "S2_B3_Green": "B3", "S2_B4_Red": "B4",
    "S2_B5_RedEdge1": "B5", "S2_B6_RedEdge2": "B6", "S2_B7_RedEdge3": "B7",
    "S2_B8A_NIR": "B8A", "S2_B11_SWIR1": "B11", "S2_B12_SWIR2": "B12",
    "Landsat_LST_C": "LST_C", "S1_VV_dB": "VV", "S1_VH_dB": "VH",
    "S1_VV_VH_Difference_dB": "VV_VH_Difference", "S2_Fe_Oxide_Proxy": "Fe_Oxide_Proxy",
    "S2_SWIR_Ratio": "SWIR_Ratio"
}

# Global in-memory model cache
ml_models: Dict[str, Any] = {}


def classify_prospectivity(score: float):
    """Classifies a 0-1 score into 5 discrete tiers with hex colors."""
    if score < 0.20:
        return "Barren", "#2b83ba"
    elif score < 0.40:
        return "Low Potential", "#abdda4"
    elif score < 0.60:
        return "Moderate", "#ffffbf"
    elif score < 0.80:
        return "Prospective", "#fdae61"
    else:
        return "High Priority", "#d7191c"


def get_model():
    """Retrieve model from cache or load dynamically."""
    if "prospectivity" in ml_models:
        return ml_models["prospectivity"]

    model_paths = [
        BASE_DIR / "prospectivity_model.joblib",
        BASE_DIR / "manganese_xgboost.pkl"
    ]
    for path in model_paths:
        if path.exists():
            try:
                model = joblib.load(path)
                ml_models["prospectivity"] = model
                logger.info(f"Model-1 loaded dynamically into memory from: {path}")
                return model
            except Exception as e:
                logger.warning(f"Could not load model at {path}: {e}")

    try:
        from process_prospectivity_service import load_or_train_model
        model = load_or_train_model()
        ml_models["prospectivity"] = model
        return model
    except Exception as err:
        logger.error(f"Fallback model trainer failed: {err}")
        return None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """FastAPI Lifespan context manager for loading ML models at startup."""
    get_model()
    yield
    ml_models.clear()
    logger.info("Cleared ML models from memory on shutdown.")


app = FastAPI(
    title="Module 1: Manganese Prospectivity Prediction API",
    description="REST API service for online single-point and batch CSV prospectivity predictions.",
    version="2.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProspectivityPointRequest(BaseModel):
    """JSON Request model for single-point prospectivity inference."""
    B2: float = Field(default=1200.0, description="Sentinel-2 Blue Band")
    B3: float = Field(default=1400.0, description="Sentinel-2 Green Band")
    B4: float = Field(default=1500.0, description="Sentinel-2 Red Band")
    B5: float = Field(default=1800.0, description="Sentinel-2 RedEdge 1")
    B6: float = Field(default=1900.0, description="Sentinel-2 RedEdge 2")
    B7: float = Field(default=2000.0, description="Sentinel-2 RedEdge 3")
    B8A: float = Field(default=2500.0, description="Sentinel-2 NIR Band")
    B11: float = Field(default=1700.0, description="Sentinel-2 SWIR 1")
    B12: float = Field(default=1600.0, description="Sentinel-2 SWIR 2")
    S2_NDVI: float = Field(default=0.45, description="NDVI Index (0.0 to 1.0)")
    Fe_Oxide_Proxy: float = Field(default=1.4, description="Fe Oxide Spectral Ratio")
    SWIR_Ratio: float = Field(default=1.2, description="SWIR Band Ratio")
    LST_C: float = Field(default=30.0, description="Landsat LST Temperature (°C)")
    VV: float = Field(default=-10.0, description="Sentinel-1 SAR VV Backscatter (dB)")
    VH: float = Field(default=-15.0, description="Sentinel-1 SAR VH Backscatter (dB)")
    VV_VH_Difference: float = Field(default=5.0, description="VV-VH Difference (dB)")
    lithology_class_id: int = Field(default=2, description="Lithology Class Identifier")
    geomorphology_class_id: int = Field(default=3, description="Geomorphology Class Identifier")
    distance_to_lineament_m: float = Field(default=250.0, description="Distance to nearest lineament (m)")
    lineament_density_1km: float = Field(default=4.0, description="Lineament density within 1km")
    distance_to_structure_m: float = Field(default=200.0, description="Distance to structural fault (m)")
    structure_density_1km: float = Field(default=3.0, description="Structural density within 1km")
    bhuvan_lulc_class_id: int = Field(default=1, description="Bhuvan LULC Class Identifier")


@app.get("/")
def get_service_info():
    """Root metadata endpoint."""
    model = get_model()
    return {
        "service": "Module 1 - Manganese Prospectivity Prediction API",
        "status": "active",
        "model_loaded": model is not None,
        "features_count": len(FEATURE_COLUMNS)
    }


@app.get("/health")
def health_check():
    """Health check endpoint."""
    model = get_model()
    if model is None:
        raise HTTPException(status_code=503, detail="ML Model not loaded")
    return {"status": "healthy", "model": type(model).__name__}


@app.post("/api/v1/prospectivity/predict")
async def predict_single_point(data: ProspectivityPointRequest):
    """Predict prospectivity score, 5-tier level, and hex color for a single feature point."""
    model = get_model()
    if not model:
        raise HTTPException(status_code=500, detail="Prospectivity ML model is not loaded")

    # Build DataFrame matching feature columns
    input_dict = data.model_dump()
    df_input = pd.DataFrame([input_dict])[FEATURE_COLUMNS]

    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(df_input)
        score = float(probs[0][1]) if probs.shape[1] > 1 else float(probs[0][0])
    else:
        score = float(model.predict(df_input)[0])

    score = float(np.clip(score, 0.0, 1.0))
    tier, color = classify_prospectivity(score)

    return {
        "prospectivity_score": round(score, 4),
        "tier": tier,
        "color": color,
        "input_features": input_dict
    }


@app.post("/api/v1/prospectivity/predict-csv")
async def predict_csv_upload(file: UploadFile = File(...)):
    """Accepts a CSV upload, runs Model-1 inference, and streams back the scored CSV."""
    model = ml_models.get("prospectivity")
    if not model:
        raise HTTPException(status_code=500, detail="Prospectivity ML model is not loaded")

    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Uploaded file must be a CSV dataset")

    contents = await file.read()
    df_upload = pd.read_csv(io.BytesIO(contents)).rename(columns=FEATURE_ALIASES)

    missing = [c for c in FEATURE_COLUMNS if c not in df_upload.columns]
    if missing:
        raise HTTPException(status_code=400, detail=f"Missing required Model-1 features: {missing}")

    X_in = df_upload[FEATURE_COLUMNS].fillna(df_upload[FEATURE_COLUMNS].median(numeric_only=True))

    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(X_in)
        scores = probs[:, 1] if probs.shape[1] > 1 else probs[:, 0]
    else:
        scores = model.predict(X_in)

    scores = np.clip(scores, 0.0, 1.0)
    df_upload["prospectivity_score"] = np.round(scores, 4)

    tiers, colors = [], []
    for s in df_upload["prospectivity_score"]:
        t, c = classify_prospectivity(s)
        tiers.append(t)
        colors.append(c)

    df_upload["tier"] = tiers
    df_upload["color"] = colors

    # Filter output columns
    out_cols = [
        "prediction_cell_id", "district", "row", "col",
        "x_utm_m", "y_utm_m", "latitude", "longitude",
        "prospectivity_score", "tier", "color"
    ]
    present_cols = [c for c in out_cols if c in df_upload.columns]
    if "prospectivity_score" not in present_cols:
        present_cols.extend(["prospectivity_score", "tier", "color"])

    df_out = df_upload[present_cols]

    stream = io.StringIO()
    df_out.to_csv(stream, index=False)
    stream.seek(0)

    filename_out = f"scored_{file.filename}"
    return StreamingResponse(
        io.BytesIO(stream.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename_out}"}
    )
@app.get("/api/v1/prospectivity/districts")
def get_districts():
    """Return districts available in the precomputed prospectivity outputs."""
    return {
        "districts": [
            "Balaghat",
            "Bhandara",
            "Chhindwara",
            "Nagpur"
        ]
    }
@app.get("/api/v1/prospectivity/summary/{district}")
def get_district_summary(district: str):
    """Return precomputed prospectivity statistics for a district."""
    summary_file = BASE_DIR / "output" / "master" / "district_summary.json"

    if not summary_file.exists():
        raise HTTPException(
            status_code=404,
            detail="District summary data not found"
        )

    valid_districts = ["Balaghat", "Bhandara", "Chhindwara", "Nagpur"]

    matched = next(
        (d for d in valid_districts if d.lower() == district.lower()),
        None
    )

    if matched is None:
        raise HTTPException(
            status_code=404,
            detail=f"Unknown district. Available districts: {valid_districts}"
        )

    import json

    summaries = json.loads(summary_file.read_text())

    return summaries[matched]
@app.get("/api/v1/prospectivity/map/{district}")
def get_prospectivity_map(district: str):
    """Serve the precomputed prospectivity GeoTIFF for a district."""

    raster_dir = BASE_DIR / "output" / "master" / "rasters"

    raster_files = {
        "balaghat": raster_dir / "balaghat_prospectivity.tif",
        "bhandara": raster_dir / "bhandara_prospectivity.tif",
        "chhindwara": raster_dir / "chhindwara_prospectivity.tif",
        "nagpur": raster_dir / "nagpur_prospectivity.tif",
    }

    raster_path = raster_files.get(district.lower())

    if raster_path is None:
        raise HTTPException(
            status_code=404,
            detail="Unknown district. Available districts: Balaghat, Bhandara, Chhindwara, Nagpur"
        )

    if not raster_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Raster not found for {district}"
        )

    return FileResponse(
        path=raster_path,
        media_type="image/tiff",
        filename=raster_path.name
    )
