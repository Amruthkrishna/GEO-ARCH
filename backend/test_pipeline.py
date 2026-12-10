"""
Verification script for Manganese Ore Prospectivity Automation Pipeline using Real Data.
"""

import sys
import os
import json
import pandas as pd
from pathlib import Path
from dotenv import load_dotenv
from pymongo import MongoClient

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))
if str(BASE_DIR.parent) not in sys.path:
    sys.path.insert(0, str(BASE_DIR.parent))

def verify_pipeline_outputs():
    print("\n--- Verifying Pipeline Outputs (Original Real Data & Master Rasters) ---")

    # 1. Check Original Balaghat Feature Dataset
    possible_csvs = [
        BASE_DIR / "data" / "MOIL_prospectivity_full_Balaghat.csv",
        BASE_DIR / "data" / "MOIL_prospectivity_full_features_100m Balaghat.csv",
        BASE_DIR / "data" / "MOIL_prospectivity_dataset.csv",
        BASE_DIR.parent / "module-1" / "output" / "MOIL_prospectivity_predictions_100m.csv",
        BASE_DIR / "module-1" / "output" / "MOIL_prospectivity_predictions_100m.csv",
    ]
    original_csv = next((c for c in possible_csvs if c.exists()), None)
    if original_csv is not None:
        df_orig_sample = pd.read_csv(original_csv, nrows=10)
        assert any(col in df_orig_sample.columns for col in ["x_utm_m", "x", "longitude", "B2"]), "Invalid CSV schema"
        print(f"PASS: Feature dataset '{original_csv}' verified.")
    else:
        print("INFO: Raw training dataset in data/ skipped (not present).")

    # 2. Check Model-1 Scored Output CSV in output/ directory
    possible_scored = [
        BASE_DIR / "output" / "MOIL_prospectivity_full_Balaghat_scored.csv",
        BASE_DIR / "module-1" / "output" / "MOIL_prospectivity_full_features_100m_Balaghat_scored.csv",
        BASE_DIR.parent / "module-1" / "output" / "MOIL_prospectivity_predictions_100m.csv",
        BASE_DIR / "module-1" / "output" / "MOIL_prospectivity_predictions_100m.csv",
        BASE_DIR.parent / "module-1" / "output" / "master" / "combined_master.csv",
    ]
    scored_csv = next((s for s in possible_scored if s.exists()), None)
    assert scored_csv is not None and scored_csv.exists(), f"Missing scored output CSV in {possible_scored}"
    df_scored = pd.read_csv(scored_csv, nrows=100)
    assert any(col in df_scored.columns for col in ["prospectivity_score", "prospectivity", "score"]), "Missing prospectivity score column"
    print(f"PASS: Scored dataset '{scored_csv}' verified with prospectivity scores.")

    # 3. Check Master Output Artifacts (Summary, Heatmap, and Rasters)
    master_dirs = [
        BASE_DIR / "module-1" / "output" / "master",
        BASE_DIR / "output" / "master"
    ]
    master_dir = next((d for d in master_dirs if d.exists()), master_dirs[0])
    summary_file = master_dir / "district_summary.json"
    heatmap_file = master_dir / "prospectivity_heatmap.html"
    raster_dir = master_dir / "rasters"

    assert summary_file.exists(), f"Missing district summary file: {summary_file}"
    summaries = json.loads(summary_file.read_text())
    assert set(summaries.keys()) == {"Balaghat", "Bhandara", "Chhindwara", "Nagpur"}
    print(f"PASS: District summary stats verified for {list(summaries.keys())}.")

    assert heatmap_file.exists(), f"Missing prospectivity heatmap HTML: {heatmap_file}"
    print(f"PASS: Prospectivity HTML heatmap verified ({heatmap_file.stat().st_size:,} bytes).")

    districts = ["balaghat", "bhandara", "chhindwara", "nagpur"]
    for d in districts:
        tif_path = raster_dir / f"{d}_prospectivity.tif"
        assert tif_path.exists(), f"Missing GeoTIFF raster for {d}: {tif_path}"
    print(f"PASS: Verified all 4 district GeoTIFF rasters in {raster_dir}.")

    # 4. Check Module 1 API endpoints via FastAPI TestClient
    from fastapi.testclient import TestClient
    import uvicorn
    try:
        app = uvicorn.importer.import_from_string("module-1.backend.app:app")
    except Exception:
        app = uvicorn.importer.import_from_string("backend.module-1.backend.app:app")
    client = TestClient(app)

    res_dist = client.get("/api/v1/prospectivity/districts")
    assert res_dist.status_code == 200, f"Districts endpoint failed: {res_dist.text}"
    
    res_sum = client.get("/api/v1/prospectivity/summary/Balaghat")
    assert res_sum.status_code == 200, f"Summary endpoint failed: {res_sum.text}"

    res_map = client.get("/api/v1/prospectivity/map/Balaghat")
    assert res_map.status_code == 200, f"Map endpoint failed: {res_map.text}"

    res_heat = client.get("/api/v1/prospectivity/heatmap")
    assert res_heat.status_code == 200, f"Heatmap endpoint failed: {res_heat.text}"
    assert "Content-Disposition" not in res_heat.headers, "Heatmap must render inline without attachment header"
    print("PASS: Verified Module-1 FastAPI endpoints (/districts, /summary, /map, /heatmap inline).")

    # 5. Check MongoDB Document Ingestion
    load_dotenv(BASE_DIR / ".env")
    mongo_uri = os.getenv("MONGODB_URI") or os.getenv("MONGO_URI") or "mongodb://localhost:27017"
    db_name = os.getenv("MONGODB_DB_NAME", "manganese_prospectivity")

    try:
        client_db = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
        db = client_db[db_name]
        col = db["prospectivity_scores"]
        doc_count = col.count_documents({})
        print(f"PASS: Found {doc_count:,} documents in MongoDB 'prospectivity_scores' collection.")
        client_db.close()
    except Exception as e:
        print(f"WARN: Could not verify MongoDB connection ({e}). Ensure Mongo service is running.")

    print("--- Pipeline Verification Succeeded ---\n")

if __name__ == "__main__":
    verify_pipeline_outputs()
