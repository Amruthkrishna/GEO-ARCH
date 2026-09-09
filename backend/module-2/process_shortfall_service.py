"""
Automation Pipeline Backend Service for Module-2 Shortfall & Risk Forecasting
=============================================================================
Processes input operational CSV files (e.g. `moil_synthetic_operational_enhanced_2021_2025.csv`)
through Module-2 machine learning model & risk engine, calculating weekly shortfall predictions,
shortfall probability, production pressure metrics, risk categories, and appending spatial coordinates.

Outputs the scored dataset to `module-2/output/` directory.

Features:
- Automated feature derivation & lag retrieval from historical mine baselines.
- ML model inference + business rule decision engine.
- Lat/Lon coordinate mapping for MOIL mine locations.
- Standalone CLI & callable Python service function.
"""

import os
import sys
import time
import logging
import argparse
from pathlib import Path
from typing import Optional, Dict, Any, Tuple
import pandas as pd
import numpy as np
import joblib

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="[%(asctime)s] %(levelname)s - %(message)s",
    datefmt="%H:%M:%S"
)
logger = logging.getLogger("ShortfallService")

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "model"
OUTPUT_DIR = BASE_DIR / "output"

MODEL_PATH = MODEL_DIR / "shortfall_model.pkl"
SCALER_PATH = MODEL_DIR / "scaler.pkl"
FEATURES_PATH = MODEL_DIR / "features.pkl"
WEEKLY_DATA_PATH = MODEL_DIR / "weekly_model_data.csv"

# Add backend directory to sys.path to access mine_locations
BACKEND_DIR = BASE_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

try:
    from mine_locations import MINE_LOCATIONS
except ImportError:
    MINE_LOCATIONS = {
        "Balaghat Mine": {"latitude": 21.84995, "longitude": 80.22672},
        "Beldongri Mine": {"latitude": 21.33791, "longitude": 79.28993},
        "Chikla Mine": {"latitude": 21.5371, "longitude": 79.7486},
        "Dongri Buzurg Mine": {"latitude": 21.54866, "longitude": 79.68289},
        "Gumgaon Mine": {"latitude": 21.3980, "longitude": 78.9730},
        "Kandri Mine": {"latitude": 21.41169, "longitude": 79.26632},
        "Munsar Mine": {"latitude": 21.4000, "longitude": 79.2808},
        "Sitapatore Mine": {"latitude": 21.66667, "longitude": 79.66667},
        "Tirodi Mine": {"latitude": 21.68351, "longitude": 79.72464},
        "Ukwa Mine": {"latitude": 21.97425, "longitude": 80.46661}
    }


def load_model_artifacts():
    """Loads trained model, scaler, prediction features list, and weekly baseline data."""
    if not MODEL_PATH.exists() or not SCALER_PATH.exists() or not FEATURES_PATH.exists():
        raise FileNotFoundError(f"Model artifacts missing in {MODEL_DIR}")

    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    prediction_features = joblib.load(FEATURES_PATH)

    weekly_data = None
    if WEEKLY_DATA_PATH.exists():
        weekly_data = pd.read_csv(WEEKLY_DATA_PATH)
        if "week" in weekly_data.columns:
            weekly_data["week"] = pd.to_datetime(weekly_data["week"])

    logger.info(f"Loaded Module-2 Model ({type(model).__name__}) with {len(prediction_features)} features.")
    return model, scaler, prediction_features, weekly_data


def process_shortfall_csv(
    input_csv: Optional[str] = None,
    output_dir: Optional[str] = None,
    chunk_size: int = 50000
) -> str:
    """
    Processes operational CSV dataset, scores each row for production shortfall probability & risk,
    and saves the enriched output CSV into output_dir.

    Returns output CSV file path.
    """
    if input_csv is None:
        input_csv = str(BASE_DIR / "moil_synthetic_operational_enhanced_2021_2025.csv")

    input_path = Path(input_csv).resolve()
    if not input_path.exists():
        raise FileNotFoundError(f"Input operational CSV not found: {input_path}")

    if output_dir is None:
        output_dir_path = OUTPUT_DIR
    else:
        output_dir_path = Path(output_dir).resolve()
    
    output_dir_path.mkdir(parents=True, exist_ok=True)
    base_name = input_path.stem.replace(" ", "_")
    output_csv_path = output_dir_path / f"{base_name}_scored.csv"

    logger.info("=========================================================")
    logger.info(f"STARTING MODULE-2 SHORTFALL FORECAST SERVICE")
    logger.info(f"Input File : {input_path}")
    logger.info(f"Output File: {output_csv_path}")
    logger.info("=========================================================")

    model, scaler, prediction_features, weekly_data = load_model_artifacts()

    start_time = time.time()
    df_raw = pd.read_csv(input_path)
    total_rows = len(df_raw)
    logger.info(f"Loaded {total_rows:,} rows from operational dataset.")

    # Determine date column
    date_col = "date" if "date" in df_raw.columns else ("week" if "week" in df_raw.columns else None)
    if date_col:
        df_raw["_parsed_date"] = pd.to_datetime(df_raw[date_col])
    else:
        df_raw["_parsed_date"] = pd.to_datetime("2025-01-01")

    # Production columns check
    prod_col = None
    for c in ["synthetic_expected_production_tonnes", "expected_production_tonnes", "production_baseline"]:
        if c in df_raw.columns:
            prod_col = c
            break

    equip_col = None
    for c in ["equipment_availability"]:
        if c in df_raw.columns:
            equip_col = c
            break

    # Build missing feature columns if needed
    df_features = pd.DataFrame(index=df_raw.index)

    # 1. Date / Seasonal Features
    month = df_raw["_parsed_date"].dt.month
    df_features["month_sin"] = np.sin(2 * np.pi * month / 12)
    df_features["month_cos"] = np.cos(2 * np.pi * month / 12)

    # 2. Weather Features
    weather_defaults = {
        "rainfall_mean_mm": 5.0,
        "rainfall_max_mm": 15.0,
        "rainfall_total_mm": 35.0,
        "heavy_rainfall_cells": 0,
        "tmin_mean_c": 18.0,
        "tmax_mean_c": 32.0,
        "temperature_range_c": 14.0,
        "heavy_rainfall_flag": 0
    }
    for feat, default_val in weather_defaults.items():
        if feat in df_raw.columns:
            df_features[feat] = df_raw[feat].fillna(default_val)
        else:
            df_features[feat] = default_val

    # 3. Equipment Features
    if equip_col:
        equip_val = df_raw[equip_col].copy()
        # Scale to 0-1 if given in percentage (> 1.0)
        if equip_val.mean() > 1.0:
            equip_val = equip_val / 100.0
        df_features["equipment_availability"] = equip_val
    else:
        df_features["equipment_availability"] = 0.85

    df_features["equipment_pressure"] = 1.0 - df_features["equipment_availability"]

    # 4. Production Pressure & Baselines
    if prod_col:
        expected_prod = df_raw[prod_col].fillna(3000.0)
    else:
        expected_prod = pd.Series(3000.0, index=df_raw.index)

    if "production_baseline" in df_raw.columns:
        baseline_prod = df_raw["production_baseline"].fillna(3000.0)
    else:
        baseline_prod = expected_prod.copy()

    prod_pressure = np.clip((expected_prod - baseline_prod) / (baseline_prod + 1e-6), -0.5, 0.5)
    df_features["production_pressure"] = prod_pressure
    df_features["production_pressure_sq"] = prod_pressure ** 2

    # Production pressure risk lookup/approx
    df_features["production_pressure_risk"] = np.clip(0.5 + prod_pressure, 0.0, 1.0)

    # 5. Lag & Historical Pressure Features
    lag_cols = ["shortfall_lag_1", "shortfall_lag_2", "shortfall_lag_3", "shortfall_lag_4",
                "shortfall_rolling_mean_4", "shortfall_rolling_mean_8", "shortfall_history_pressure"]

    for col in lag_cols:
        if col in df_raw.columns:
            df_features[col] = df_raw[col].fillna(0.0)
        else:
            df_features[col] = 0.0

    # Ensure all prediction features are in df_features in order
    X = df_features[prediction_features].copy()
    X_scaled = scaler.transform(X)

    # Model Predictions & Probabilities
    raw_predictions = model.predict(X_scaled)
    if hasattr(model, "predict_proba"):
        raw_probs = model.predict_proba(X_scaled)[:, 1]
    else:
        raw_probs = raw_predictions.astype(float)

    # Apply Business Rules & Category Mapping
    final_preds = []
    final_probs = []
    sources = []
    risk_scores = []
    risk_categories = []

    for i in range(total_rows):
        exp_p = expected_prod.iloc[i]
        eq_pct = df_features["equipment_availability"].iloc[i] * 100.0

        if exp_p <= 2500 and eq_pct > 75:
            p = 0
            prob = 0.0
            src = "business_rule_low_production"
        elif 2500 < exp_p < 3100 and eq_pct >= 80:
            p = 0
            prob = 0.0
            src = "business_rule_safe_range"
        elif exp_p > 4500:
            p = 1
            prob = 1.0
            src = "business_rule_high_production"
        else:
            p = int(raw_predictions[i])
            prob = float(raw_probs[i])
            src = "machine_learning_model"

        score = round(prob * 100.0, 2)
        if prob < 0.30:
            cat = "Low"
        elif prob < 0.60:
            cat = "Medium"
        else:
            cat = "High"

        final_preds.append(p)
        final_probs.append(round(prob, 4))
        sources.append(src)
        risk_scores.append(score)
        risk_categories.append(cat)

    # Add output columns to result DataFrame
    df_result = df_raw.copy()
    if "_parsed_date" in df_result.columns:
        df_result.drop(columns=["_parsed_date"], inplace=True)

    df_result["shortfall_prediction"] = final_preds
    df_result["shortfall_probability"] = final_probs
    df_result["risk_score"] = risk_scores
    df_result["risk_category"] = risk_categories
    df_result["prediction_source"] = sources

    # Add Latitude & Longitude coordinates from MINE_LOCATIONS
    lats = []
    lons = []
    for m in df_result["mine_name"]:
        loc = MINE_LOCATIONS.get(m, MINE_LOCATIONS.get(f"{m} Mine", {}))
        lats.append(loc.get("latitude", np.nan))
        lons.append(loc.get("longitude", np.nan))

    df_result["latitude"] = lats
    df_result["longitude"] = lons

    # Write output to CSV
    df_result.to_csv(output_csv_path, index=False)

    elapsed = time.time() - start_time
    logger.info("=========================================================")
    logger.info(f"SUCCESS: Completed Module-2 Shortfall & Risk Forecasting!")
    logger.info(f"Total Rows Processed: {total_rows:,}")
    logger.info(f"Time Taken          : {elapsed:.2f} seconds ({total_rows/elapsed:.0f} rows/sec)")
    logger.info(f"Scored Output Saved : {output_csv_path}")
    logger.info("=========================================================")

    return str(output_csv_path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Module-2 Shortfall Forecast Automation Backend Service")
    parser.add_argument(
        "--input", "-i",
        type=str,
        default=None,
        help="Path to input operational CSV file"
    )
    parser.add_argument(
        "--output-dir", "-o",
        type=str,
        default=None,
        help="Separate output directory to save scored CSV file"
    )

    args = parser.parse_args()
    process_shortfall_csv(
        input_csv=args.input,
        output_dir=args.output_dir
    )
