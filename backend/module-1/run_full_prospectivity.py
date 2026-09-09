import time
from pathlib import Path

import joblib
import numpy as np
import pandas as pd


# ============================================================
# CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent
WORKSPACE_DIR = BASE_DIR.parent

MODEL_CANDIDATES = [
    BASE_DIR / "prospectivity_model.joblib",
    WORKSPACE_DIR / "module-1" / "prospectivity_model.joblib",
]
MODEL_PATH = next((p for p in MODEL_CANDIDATES if p.exists()), MODEL_CANDIDATES[0])

INPUT_CANDIDATES = [
    WORKSPACE_DIR.parent / "moil-ai" / "data" / "processed" / "ml" / "MOIL_prospectivity_full_features_100m.csv",
    WORKSPACE_DIR / "data" / "MOIL_prospectivity_full_features_100m Balaghat.csv",
    WORKSPACE_DIR / "data" / "MOIL_prospectivity_full_Balaghat.csv",
    WORKSPACE_DIR / "data" / "MOIL_prospectivity_dataset.csv",
]
INPUT_CSV = next((p for p in INPUT_CANDIDATES if p.exists()), INPUT_CANDIDATES[0])

OUTPUT_CSV = BASE_DIR / "output" / "MOIL_prospectivity_predictions_100m.csv"

CHUNK_SIZE = 100_000



# ============================================================
# MODEL FEATURES
# ============================================================

FEATURE_COLUMNS = [
    "B2", "B3", "B4", "B5", "B6", "B7", "B8A", "B11", "B12",
    "S2_NDVI", "Fe_Oxide_Proxy", "SWIR_Ratio", "LST_C",
    "VV", "VH", "VV_VH_Difference",
    "lithology_class_id", "geomorphology_class_id",
    "distance_to_lineament_m", "lineament_density_1km",
    "distance_to_structure_m", "structure_density_1km",
    "bhuvan_lulc_class_id"
]


# ============================================================
# COLUMN ALIASES
# ============================================================

FEATURE_ALIASES = {
    "S2_B2_Blue": "B2",
    "S2_B3_Green": "B3",
    "S2_B4_Red": "B4",
    "S2_B5_RedEdge1": "B5",
    "S2_B6_RedEdge2": "B6",
    "S2_B7_RedEdge3": "B7",
    "S2_B8A_NIR": "B8A",
    "S2_B11_SWIR1": "B11",
    "S2_B12_SWIR2": "B12",
    "Landsat_LST_C": "LST_C",
    "S1_VV_dB": "VV",
    "S1_VH_dB": "VH",
    "S1_VV_VH_Difference_dB": "VV_VH_Difference",
    "S2_Fe_Oxide_Proxy": "Fe_Oxide_Proxy",
    "S2_SWIR_Ratio": "SWIR_Ratio",
}


# ============================================================
# TIER CLASSIFICATION
# ============================================================

def classify_score(score):
    """
    Temporary classification matching the existing SIH
    service implementation.

    We will standardize the final project tier system later,
    after the full probability output is validated.
    """

    if score < 0.20:
        return "Barren"

    elif score < 0.40:
        return "Low Potential"

    elif score < 0.60:
        return "Moderate"

    elif score < 0.80:
        return "Prospective"

    else:
        return "High Priority"


# ============================================================
# MAIN
# ============================================================

def main():

    print("=" * 70)
    print("MODEL 1 — FULL PROSPECTIVITY INFERENCE")
    print("=" * 70)

    print(f"Model : {MODEL_PATH}")
    print(f"Input : {INPUT_CSV}")
    print(f"Output: {OUTPUT_CSV}")
    print(f"Chunk : {CHUNK_SIZE:,}")

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model not found: {MODEL_PATH}"
        )

    if not INPUT_CSV.exists():
        raise FileNotFoundError(
            f"Input dataset not found: {INPUT_CSV}"
        )

    OUTPUT_CSV.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    # --------------------------------------------------------
    # Load model
    # --------------------------------------------------------

    print("\nLoading trained Random Forest model...")

    model = joblib.load(MODEL_PATH)

    print("Model loaded:", type(model))

    if not hasattr(model, "predict_proba"):
        raise RuntimeError(
            "Model does not support predict_proba()."
        )

    # --------------------------------------------------------
    # Count input rows
    # --------------------------------------------------------

    print("\nCounting input rows...")

    with open(INPUT_CSV, "r", encoding="utf-8") as f:
        total_rows = sum(1 for _ in f) - 1

    print(f"Total input rows: {total_rows:,}")

    # --------------------------------------------------------
    # Process chunks
    # --------------------------------------------------------

    start_time = time.time()

    first_chunk = True
    processed = 0

    global_min = float("inf")
    global_max = float("-inf")

    tier_counts = {
        "Barren": 0,
        "Low Potential": 0,
        "Moderate": 0,
        "Prospective": 0,
        "High Priority": 0,
    }

    district_counts = {}

    for chunk_number, chunk in enumerate(
        pd.read_csv(
            INPUT_CSV,
            chunksize=CHUNK_SIZE
        ),
        start=1
    ):

        chunk_start = time.time()

        # Normalize feature names
        chunk = chunk.rename(
            columns=FEATURE_ALIASES
        )

        # ----------------------------------------------------
        # Validate features
        # ----------------------------------------------------

        missing = [
            c for c in FEATURE_COLUMNS
            if c not in chunk.columns
        ]

        if missing:
            raise ValueError(
                f"Missing features: {missing}"
            )

        # ----------------------------------------------------
        # Prepare model input
        # ----------------------------------------------------

        X = chunk[FEATURE_COLUMNS].copy()

        missing_values = int(
            X.isna().sum().sum()
        )

        if missing_values > 0:
            X = X.fillna(
                X.median(numeric_only=True)
            )

        # ----------------------------------------------------
        # Predict
        # ----------------------------------------------------

        probabilities = model.predict_proba(X)

        if probabilities.shape[1] > 1:
            scores = probabilities[:, 1]
        else:
            scores = probabilities[:, 0]

        scores = np.clip(
            scores,
            0.0,
            1.0
        )

        # ----------------------------------------------------
        # Classification
        # ----------------------------------------------------

        tiers = [
            classify_score(float(score))
            for score in scores
        ]

        # ----------------------------------------------------
        # Build output
        # ----------------------------------------------------

        output = pd.DataFrame({
            "prediction_cell_id":
                chunk["prediction_cell_id"].values,

            "district":
                chunk["district"].values,

            "row":
                chunk["row"].values,

            "col":
                chunk["col"].values,

            "x_utm_m":
                chunk["x_utm_m"].values,

            "y_utm_m":
                chunk["y_utm_m"].values,

            "prospectivity":
                scores,

            "prospectivity_class":
                tiers,
        })

        # ----------------------------------------------------
        # Write incrementally
        # ----------------------------------------------------

        output.to_csv(
            OUTPUT_CSV,
            mode="w" if first_chunk else "a",
            header=first_chunk,
            index=False
        )

        first_chunk = False

        # ----------------------------------------------------
        # Statistics
        # ----------------------------------------------------

        processed += len(chunk)

        global_min = min(
            global_min,
            float(scores.min())
        )

        global_max = max(
            global_max,
            float(scores.max())
        )

        for tier in tiers:
            tier_counts[tier] += 1

        for district, count in (
            chunk["district"]
            .value_counts()
            .items()
        ):
            district_counts[district] = (
                district_counts.get(district, 0)
                + int(count)
            )

        elapsed = time.time() - start_time
        chunk_time = time.time() - chunk_start

        percent = (
            processed / total_rows
        ) * 100

        rate = processed / elapsed

        print(
            f"Chunk {chunk_number:02d} | "
            f"{processed:,}/{total_rows:,} "
            f"({percent:6.2f}%) | "
            f"{rate:,.0f} rows/s | "
            f"{chunk_time:.1f}s"
        )

    # ========================================================
    # FINAL VALIDATION
    # ========================================================

    total_time = time.time() - start_time

    print("\n" + "=" * 70)
    print("FULL INFERENCE COMPLETE")
    print("=" * 70)

    print(
        f"Rows processed : {processed:,}"
    )

    print(
        f"Time           : "
        f"{total_time:.1f} seconds "
        f"({total_time / 60:.1f} minutes)"
    )

    print(
        f"Probability min: {global_min:.9f}"
    )

    print(
        f"Probability max: {global_max:.9f}"
    )

    print("\nTier counts:")

    for tier, count in tier_counts.items():
        print(
            f"  {tier:15s}: {count:,}"
        )

    print("\nDistrict counts:")

    for district, count in sorted(
        district_counts.items()
    ):
        print(
            f"  {district:15s}: {count:,}"
        )

    print(
        f"\nOutput saved to:\n{OUTPUT_CSV}"
    )

    print("\n✅ MODEL 1 FULL INFERENCE SUCCESS")


if __name__ == "__main__":
    main()
