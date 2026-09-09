"""
Automation Pipeline Backend Service for Model-1 Prospectivity Inference
=======================================================================
Processes input geological/satellite CSV files (e.g. `MOIL prospectivity full features 100 m Balaghat.csv`)
through Model-1 machine learning pipeline and writes the output scored dataset with 5-tier prospectivity scores,
tier levels, and visual hex color codes to a separate output directory.

Features:
- Stream/Chunk processing to efficiently handle large datasets (e.g., 900k+ rows) without memory spikes.
- Automated model loading and fallback training if model artifact is missing.
- Separate output folder writing.
- CLI and Python API function interfaces.
"""

import os
import sys
import time
import logging
import argparse
from pathlib import Path
from typing import Optional, List, Tuple
import pandas as pd
import numpy as np
import joblib

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="[%(asctime)s] %(levelname)s - %(message)s",
    datefmt="%H:%M:%S"
)
logger = logging.getLogger("ProspectivityService")

BASE_DIR = Path(__file__).resolve().parent

# Default Model Paths
DEFAULT_MODEL_PATHS = [
    BASE_DIR / "prospectivity_model.joblib",
    BASE_DIR / "manganese_xgboost.pkl"
]

# Exact 23 Model-1 Feature Columns
FEATURE_COLUMNS = [
    "B2", "B3", "B4", "B5", "B6", "B7", "B8A", "B11", "B12",
    "S2_NDVI", "Fe_Oxide_Proxy", "SWIR_Ratio", "LST_C",
    "VV", "VH", "VV_VH_Difference",
    "lithology_class_id", "geomorphology_class_id",
    "distance_to_lineament_m", "lineament_density_1km",
    "distance_to_structure_m", "structure_density_1km",
    "bhuvan_lulc_class_id"
]

# Column alias mapping in case raw features use alternate prefixes
FEATURE_ALIASES = {
    "S2_B2_Blue": "B2", "S2_B3_Green": "B3", "S2_B4_Red": "B4",
    "S2_B5_RedEdge1": "B5", "S2_B6_RedEdge2": "B6", "S2_B7_RedEdge3": "B7",
    "S2_B8A_NIR": "B8A", "S2_B11_SWIR1": "B11", "S2_B12_SWIR2": "B12",
    "Landsat_LST_C": "LST_C", "S1_VV_dB": "VV", "S1_VH_dB": "VH",
    "S1_VV_VH_Difference_dB": "VV_VH_Difference", "S2_Fe_Oxide_Proxy": "Fe_Oxide_Proxy",
    "S2_SWIR_Ratio": "SWIR_Ratio"
}

# 5-Tier Heatmap Classification Rules
TIERS = [
    (0.00, 0.20, "Barren", "#2b83ba"),
    (0.20, 0.40, "Low Potential", "#abdda4"),
    (0.40, 0.60, "Moderate", "#ffffbf"),
    (0.60, 0.80, "Prospective", "#fdae61"),
    (0.80, 1.01, "High Priority", "#d7191c"),
]


def classify_score(score: float) -> Tuple[str, str]:
    """Classifies a 0-1 prospectivity score into a tier and hex color."""
    for lower, upper, tier, color in TIERS:
        if lower <= score < upper:
            return tier, color
    return "High Priority", "#d7191c"


def load_or_train_model(model_path: Optional[str] = None):
    """Loads the model from file, or trains a fallback model if unavailable."""
    if model_path and os.path.exists(model_path):
        logger.info(f"Loading Model-1 from specified path: {model_path}")
        return joblib.load(model_path)

    for p in DEFAULT_MODEL_PATHS:
        if p.exists():
            logger.info(f"Loading Model-1 from: {p}")
            return joblib.load(p)

    logger.warning("No pre-trained model file found. Training Model-1 on dataset...")
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.compose import ColumnTransformer
    from sklearn.preprocessing import OneHotEncoder
    from sklearn.pipeline import Pipeline

    train_data_path = BASE_DIR.parent / "data" / "MOIL_prospectivity_final_dataset.csv"
    if not train_data_path.exists():
        train_data_path = BASE_DIR / "data" / "MOIL_prospectivity_final_dataset.csv"
    if not train_data_path.exists():
        raise FileNotFoundError(f"Training dataset missing: {train_data_path}")

    df_train = pd.read_csv(train_data_path).rename(columns=FEATURE_ALIASES)
    X_train = df_train[FEATURE_COLUMNS]
    y_train = df_train["label"]

    cat_cols = ["lithology_class_id", "geomorphology_class_id", "bhuvan_lulc_class_id"]
    preprocessor = ColumnTransformer(
        transformers=[("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), cat_cols)],
        remainder="passthrough"
    )

    model = Pipeline([
        ("preprocess", preprocessor),
        ("model", RandomForestClassifier(n_estimators=200, max_depth=10, random_state=42, n_jobs=-1))
    ])
    model.fit(X_train, y_train)

    save_target = DEFAULT_MODEL_PATHS[0]
    save_target.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, save_target)
    logger.info(f"Trained and saved Model-1 to: {save_target}")
    return model


def process_prospectivity_csv(
    input_csv: str,
    output_dir: str = "output",
    model_path: Optional[str] = None,
    chunk_size: int = 100000
) -> str:
    """
    Main backend processing service function.
    Reads input CSV, processes through Model-1 ML pipeline in chunks,
    appends prospectivity_score, tier, and color, and writes to output_dir.

    Returns the absolute path of the generated scored CSV file.
    """
    input_path = Path(input_csv).resolve()
    if not input_path.exists():
        raise FileNotFoundError(f"Input CSV file not found: {input_path}")

    output_dir_path = Path(output_dir).resolve()
    output_dir_path.mkdir(parents=True, exist_ok=True)

    # Clean output filename
    base_name = input_path.stem.replace(" ", "_")
    output_csv_path = output_dir_path / f"{base_name}_scored.csv"

    logger.info("=========================================================")
    logger.info(f"STARTING MODEL-1 PROSPECTIVITY PIPELINE SERVICE")
    logger.info(f"Input File : {input_path}")
    logger.info(f"Output File: {output_csv_path}")
    logger.info("=========================================================")

    # Load ML Model
    model = load_or_train_model(model_path)

    # Prepare for chunked reading & writing
    start_time = time.time()
    total_rows = 0

    # Inspect total rows for progress tracking if file is accessible
    try:
        with open(input_path, 'r', encoding='utf-8') as f:
            estimated_total_rows = sum(1 for _ in f) - 1
        logger.info(f"Total rows to process: {estimated_total_rows:,}")
    except Exception:
        estimated_total_rows = None

    # Process file in chunks
    first_chunk = True
    for chunk_idx, chunk in enumerate(pd.read_csv(input_path, chunksize=chunk_size)):
        # Normalize column names if raw aliases exist
        chunk = chunk.rename(columns=FEATURE_ALIASES)

        # Validate feature presence
        missing_features = [col for col in FEATURE_COLUMNS if col not in chunk.columns]
        if missing_features:
            raise ValueError(f"Missing required Model-1 features in CSV: {missing_features}")

        # Extract features for ML model inference
        X_chunk = chunk[FEATURE_COLUMNS].copy()

        # Handle any missing values in input data gracefully with median imputation per column
        if X_chunk.isna().any().any():
            X_chunk = X_chunk.fillna(X_chunk.median(numeric_only=True))

        # Perform ML Model Inference
        if hasattr(model, "predict_proba"):
            probs = model.predict_proba(X_chunk)
            scores = probs[:, 1] if probs.shape[1] > 1 else probs[:, 0]
        else:
            scores = model.predict(X_chunk)
            scores = (scores - scores.min()) / (scores.max() - scores.min() + 1e-8)

        scores = np.clip(scores, 0.0, 1.0)
        chunk["prospectivity_score"] = np.round(scores, 4)

        # Map tiers and colors
        tiers_list = []
        colors_list = []
        for s in chunk["prospectivity_score"]:
            t, c = classify_score(s)
            tiers_list.append(t)
            colors_list.append(c)

        chunk["tier"] = tiers_list
        chunk["color"] = colors_list

        # Calculate Latitude & Longitude from x_utm_m and y_utm_m (UTM Zone 44N)
        if "x_utm_m" in chunk.columns and "y_utm_m" in chunk.columns:
            try:
                from pyproj import Transformer
                transformer = Transformer.from_crs("EPSG:32644", "EPSG:4326", always_xy=True)
                lons, lats = transformer.transform(chunk["x_utm_m"].values, chunk["y_utm_m"].values)
                chunk["longitude"] = np.round(lons, 6)
                chunk["latitude"] = np.round(lats, 6)
            except Exception:
                chunk["longitude"] = np.nan
                chunk["latitude"] = np.nan
        elif "longitude" not in chunk.columns or "latitude" not in chunk.columns:
            chunk["longitude"] = np.nan
            chunk["latitude"] = np.nan

        # Filter output to ONLY specified identification, spatial, and prospectivity score columns
        output_cols = [
            "prediction_cell_id", "district", "row", "col",
            "x_utm_m", "y_utm_m", "latitude", "longitude",
            "prospectivity_score", "tier", "color"
        ]

        # Keep available output columns (or fallback if some ID columns are missing)
        existing_output_cols = [col for col in output_cols if col in chunk.columns]
        output_chunk = chunk[existing_output_cols]

        # Write/Append chunk to separate output folder
        mode = 'w' if first_chunk else 'a'
        header = first_chunk
        output_chunk.to_csv(output_csv_path, mode=mode, header=header, index=False)

        total_rows += len(chunk)
        first_chunk = False

        elapsed = time.time() - start_time
        if estimated_total_rows:
            pct = (total_rows / estimated_total_rows) * 100
            logger.info(f"Chunk {chunk_idx + 1}: Processed {total_rows:,} / {estimated_total_rows:,} rows ({pct:.1f}%) in {elapsed:.1f}s")
        else:
            logger.info(f"Chunk {chunk_idx + 1}: Processed {total_rows:,} rows in {elapsed:.1f}s")

    total_time = time.time() - start_time
    logger.info("=========================================================")
    logger.info(f"SUCCESS: Completed Model-1 Prospectivity Inference!")
    logger.info(f"Total Rows Processed: {total_rows:,}")
    logger.info(f"Time Taken          : {total_time:.2f} seconds ({total_rows/total_time:.0f} rows/sec)")
    logger.info(f"Scored Output Saved : {output_csv_path}")
    logger.info("=========================================================")

    return str(output_csv_path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Model-1 Prospectivity Automation Backend Service")
    parser.add_argument(
        "--input", "-i",
        type=str,
        default="data/MOIL_prospectivity_full_features_100m Balaghat.csv",
        help="Path to input features CSV file"
    )
    parser.add_argument(
        "--output-dir", "-o",
        type=str,
        default="output",
        help="Separate output directory to save scored CSV file"
    )
    parser.add_argument(
        "--model", "-m",
        type=str,
        default=None,
        help="Optional path to model.joblib file"
    )
    parser.add_argument(
        "--chunk-size", "-c",
        type=int,
        default=100000,
        help="Chunk size for batch processing"
    )

    args = parser.parse_args()
    process_prospectivity_csv(
        input_csv=args.input,
        output_dir=args.output_dir,
        model_path=args.model,
        chunk_size=args.chunk_size
    )
