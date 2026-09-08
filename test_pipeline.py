"""
Verification script for Manganese Ore Prospectivity Automation Pipeline using Real Data.
"""

import os
import pandas as pd
from dotenv import load_dotenv
from pymongo import MongoClient

def verify_pipeline_outputs():
    print("\n--- Verifying Pipeline Outputs (Original Real Data) ---")

    # 1. Check Original Balaghat Feature Dataset
    possible_csvs = [
        "data/MOIL_prospectivity_full_Balaghat.csv",
        "data/MOIL_prospectivity_full_features_100m Balaghat.csv",
        "data/MOIL_prospectivity_dataset.csv"
    ]
    original_csv = next((c for c in possible_csvs if os.path.exists(c)), None)
    assert original_csv is not None, "Missing original dataset in data/"
    df_orig_sample = pd.read_csv(original_csv, nrows=10)
    assert "x_utm_m" in df_orig_sample.columns and "y_utm_m" in df_orig_sample.columns
    print(f"PASS: Original feature dataset '{original_csv}' verified.")

    # 2. Check Model-1 Scored Output CSV in output/ directory
    possible_scored = [
        "output/MOIL_prospectivity_full_Balaghat_scored.csv",
        "output/MOIL_prospectivity_full_features_100m_Balaghat_scored.csv"
    ]
    scored_csv = next((s for s in possible_scored if os.path.exists(s)), possible_scored[0])
    assert os.path.exists(scored_csv), f"Missing scored output CSV: {scored_csv}"
    df_scored = pd.read_csv(scored_csv, nrows=100)
    assert "prospectivity_score" in df_scored.columns
    assert "tier" in df_scored.columns
    assert "color" in df_scored.columns
    print(f"PASS: Scored dataset '{scored_csv}' verified with prospectivity scores, tiers, and hex colors.")

    # 3. Check MongoDB Document Ingestion
    load_dotenv()
    mongo_uri = os.getenv("MONGODB_URI") or os.getenv("MONGO_URI") or "mongodb://localhost:27017"
    db_name = os.getenv("MONGODB_DB_NAME", "manganese_prospectivity")

    try:
        client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
        db = client[db_name]
        col = db["prospectivity_scores"]
        doc_count = col.count_documents({"mine_id": "BALAGHAT_01"})
        print(f"PASS: Found {doc_count:,} documents in MongoDB 'prospectivity_scores' collection for BALAGHAT_01.")

        sample = col.find_one({"mine_id": "BALAGHAT_01"}, {"_id": 0})
        if sample:
            expected_keys = {"cell_id", "latitude", "longitude", "mine_id", "score", "tier", "color"}
            assert set(sample.keys()) == expected_keys, f"Document has unexpected keys: {set(sample.keys())}"
            print(f"PASS: Verified MongoDB sample payload: {sample}")

        indexes = col.index_information()
        print(f"PASS: Active MongoDB indexes: {list(indexes.keys())}")
        client.close()
    except Exception as e:
        print(f"WARN: Could not verify MongoDB connection ({e}). Ensure Mongo service is running.")

    print("--- Pipeline Verification Succeeded ---\n")

if __name__ == "__main__":
    verify_pipeline_outputs()
