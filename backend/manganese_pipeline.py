"""
Manganese Ore Prospectivity Automation Pipeline
================================================
Automates the end-to-end data processing workflow for Manganese Ore Prospectivity:
1. Real Feature Ingestion from `data/MOIL_prospectivity_full_features_100m Balaghat.csv`
2. Model-1 ML Inference & 5-Tier Prospectivity Scoring (Export to `output/MOIL_prospectivity_full_features_100m_Balaghat_scored.csv`)
3. Lightweight MongoDB Ingestion (Writes map visualization payload to `prospectivity_scores`)
"""

import os
import sys
import logging
import math
import time
from typing import Dict, List, Tuple, Optional
from pathlib import Path
import pandas as pd
import numpy as np
from dotenv import load_dotenv

# Configure clean step-by-step console logging
logging.basicConfig(
    level=logging.INFO,
    format="[%(asctime)s] %(levelname)s - %(message)s",
    datefmt="%H:%M:%S"
)
logger = logging.getLogger("ManganesePipeline")

BASE_DIR = Path(__file__).resolve().parent
sys.path.append(str(BASE_DIR / "module-1"))

# Import Model-1 Prospectivity Service
from process_prospectivity_service import process_prospectivity_csv, classify_score
PRESET_AOIS: Dict[str, Dict] = {
    "BALAGHAT_01": {
        "name": "Balaghat Manganese Belt, MP, India",
        "file": BASE_DIR / "data" / "MOIL_prospectivity_full_features_100m Balaghat.csv"
    }
}


def step1_and_2_run_model1_pipeline(
    input_csv: Optional[str] = None,
    output_dir: str = "output"
) -> str:
    """
    Step 1 & 2: Runs Model-1 ML Inference on the real Balaghat feature dataset.
    Exports scored dataset to `output_dir`.
    """
    if input_csv is None or not os.path.exists(input_csv):
        possible_csvs = [
            BASE_DIR / "data" / "MOIL_prospectivity_full_Balaghat.csv",
            BASE_DIR / "data" / "MOIL_prospectivity_full_features_100m Balaghat.csv",
            BASE_DIR / "data" / "MOIL_prospectivity_dataset.csv",
            BASE_DIR / "data" / "MOIL_prospectivity_full.csv"
        ]
        for candidate in possible_csvs:
            if candidate.exists():
                input_csv = str(candidate)
                break

    if input_csv is None or not os.path.exists(input_csv):
        raise FileNotFoundError("No original dataset CSV found in data/ directory.")

    logger.info("=========================================================")
    logger.info(f"STEP 1 & 2: Running Model-1 ML Inference on Real Dataset")
    logger.info(f"Input Dataset: {input_csv}")
    logger.info("=========================================================")

    scored_file = process_prospectivity_csv(
        input_csv=input_csv,
        output_dir=output_dir,
        chunk_size=100000
    )
    return scored_file


def step3_ingest_to_mongodb(
    scored_csv: str,
    mine_id: str = "BALAGHAT_01",
    batch_size: int = 5000,
    max_sample_docs: int = 50000
) -> int:
    """
    Step 3: Lightweight MongoDB Ingestion for Map APIs.
    Reads scored output dataset and writes lightweight map payloads to MongoDB.
    """
    logger.info("=========================================================")
    logger.info(f"STEP 3: Starting Lightweight MongoDB Ingestion for mine_id: {mine_id}")
    logger.info("=========================================================")

    load_dotenv()
    mongo_uri = os.getenv("MONGODB_URI") or os.getenv("MONGO_URI") or "mongodb://localhost:27017"
    db_name = os.getenv("MONGODB_DB_NAME", "manganese_prospectivity")

    if not os.path.exists(scored_csv):
        raise FileNotFoundError(f"Scored CSV not found: {scored_csv}. Run Step 1 & 2 first.")

    # Read top sample or full dataframe for map ingestion
    logger.info(f"Loading scored dataset from {scored_csv}...")
    df_sample = pd.read_csv(scored_csv, nrows=max_sample_docs)
    logger.info(f"Loaded {len(df_sample):,} map point records for MongoDB ingestion.")

    # Determine spatial coordinate columns (latitude/longitude or x_utm_m/y_utm_m)
    lat_col = "latitude" if "latitude" in df_sample.columns else "y_utm_m"
    lon_col = "longitude" if "longitude" in df_sample.columns else "x_utm_m"

    payload_df = pd.DataFrame({
        "mine_id": mine_id,
        "cell_id": df_sample.get("prediction_cell_id", df_sample.index),
        "latitude": df_sample[lat_col],
        "longitude": df_sample[lon_col],
        "score": df_sample["prospectivity_score"],
        "tier": df_sample["tier"],
        "color": df_sample["color"]
    })

    documents = payload_df.to_dict(orient="records")

    from pymongo import MongoClient, ASCENDING, DESCENDING
    client = MongoClient(mongo_uri, serverSelectionTimeoutMS=8000)

    try:
        client.admin.command('ping')
        logger.info("Successfully connected to MongoDB server.")
    except Exception as conn_err:
        logger.error(f"Failed to connect to MongoDB ({conn_err}). Ensure MongoDB service or Atlas URI is active.")
        raise conn_err

    db = client[db_name]
    collection = db["prospectivity_scores"]

    logger.info(f"Clearing existing records for mine_id='{mine_id}'...")
    delete_result = collection.delete_many({"mine_id": mine_id})
    logger.info(f"Deleted {delete_result.deleted_count} stale documents.")

    total_inserted = 0
    num_batches = math.ceil(len(documents) / batch_size)
    logger.info(f"Inserting {len(documents):,} records into MongoDB in {num_batches} batch chunk(s)...")

    start_time = time.time()
    for i in range(0, len(documents), batch_size):
        chunk = documents[i : i + batch_size]
        result = collection.insert_many(chunk)
        inserted_count = len(result.inserted_ids)
        total_inserted += inserted_count
        logger.info(f" Batch {i // batch_size + 1}/{num_batches}: Inserted {inserted_count} documents.")

    elapsed = time.time() - start_time
    logger.info(f"Batch insertion completed in {elapsed:.2f} seconds.")

    logger.info("Building compound index on { mine_id: 1, score: -1 }...")
    index_name = collection.create_index(
        [("mine_id", ASCENDING), ("score", DESCENDING)],
        name="idx_mine_score"
    )
    logger.info(f"Compound index active: '{index_name}'")

    sample_doc = collection.find_one({"mine_id": mine_id})
    logger.info(f"Sample stored document payload: {sample_doc}")
    logger.info("=========================================================")
    logger.info(f"PIPELINE COMPLETE: {total_inserted:,} scored points successfully ingested into MongoDB.")
    logger.info("=========================================================")

    client.close()
    return total_inserted


def run_pipeline(mine_id: str = "BALAGHAT_01"):
    """Orchestrates the real data processing pipeline."""
    scored_csv = step1_and_2_run_model1_pipeline()
    step3_ingest_to_mongodb(scored_csv=scored_csv, mine_id=mine_id)


if __name__ == "__main__":
    target_mine = sys.argv[1] if len(sys.argv) > 1 else "BALAGHAT_01"
    run_pipeline(mine_id=target_mine)
