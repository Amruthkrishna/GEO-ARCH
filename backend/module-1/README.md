# Module 1: Mineral Prospectivity Prediction Service

Module 1 is an independent machine learning service focused on **manganese ore prospectivity prediction**. It processes satellite spectral bands (Sentinel-2 B2–B12, Landsat LST, Sentinel-1 SAR), structural proxies (lineament/structure distance & density), and geological attributes (lithology, geomorphology, LULC class) to predict mineral prospectivity and generate 5-tier prospectivity heatmaps and GeoTIFF rasters.

---

## 📁 Module Structure

```
module-1/
├── backend/
│   └── app.py                        # FastAPI entrypoint for module-1 service (Port 8001)
├── process_prospectivity_service.py  # Batch CSV processing pipeline (900k+ row streaming)
├── prospectivity.py                  # Production FastAPI REST service implementation
├── run_full_prospectivity.py         # Full batch inference pipeline script across feature grids
├── app.py                            # Interactive Streamlit Web UI
├── prospectivity_model.joblib        # Trained XGBoost/RandomForest prospectivity model artifact
├── scripts/                          # Spatial post-processing & master output builders
│   ├── build_master_output.py        # Generates GeoTIFF rasters and JSON stats summaries
│   └── generate_heatmap.py           # Builds interactive Folium HTML prospectivity heatmap
├── output/                           # Output folder for scored prospectivity datasets & master rasters
│   └── master/
│       ├── district_summary.json     # Precomputed summary stats per district
│       ├── prospectivity_heatmap.html# Interactive leaflet heatmap HTML
│       └── rasters/                  # District GeoTIFF maps (balaghat, bhandara, chhindwara, nagpur)
├── manganese_prediction_corrected.ipynb # Model training & evaluation notebook
├── input.ipynb                       # Data preprocessing & feature engineering notebook
└── README.md                         # This documentation file
```

---

## ⚙️ Services & Execution Commands

Ensure the workspace virtual environment is activated before running:
```bash
source .venv/bin/activate  # From workspace root
```

---

### 1. Production FastAPI Prospectivity REST API Service (`prospectivity.py` / `backend/app.py`)
Runs an asynchronous REST API service exposing metadata, health checks, single-point predictions, batch CSV dataset processing, district summaries, GeoTIFF raster downloads, and interactive HTML heatmaps.

**Start Command:**
```bash
python -m uvicorn module-1.backend.app:app --host 0.0.0.0 --port 8001
# Interactive Swagger Docs live at http://localhost:8001/docs
```

#### Key Endpoints & Examples:

##### A. Service Metadata & Health Check
- `GET http://localhost:8001/`
  ```json
  {
    "service": "Module 1 - Manganese Prospectivity Prediction API",
    "status": "active",
    "model_loaded": true,
    "features_count": 23
  }
  ```
- `GET http://localhost:8001/health`
  ```json
  {
    "status": "healthy",
    "model": "Pipeline"
  }
  ```

##### B. Precomputed Spatial & District Endpoints
- `GET http://localhost:8001/api/v1/prospectivity/districts`
  *Returns list of precomputed districts:* `["Balaghat", "Bhandara", "Chhindwara", "Nagpur"]`
- `GET http://localhost:8001/api/v1/prospectivity/summary/{district}`
  *Returns statistical summary (cell count, average prospectivity, max prospectivity, tier counts) for a district.*
- `GET http://localhost:8001/api/v1/prospectivity/map/{district}`
  *Downloads precomputed GeoTIFF raster for spatial GIS mapping.*
- `GET http://localhost:8001/api/v1/prospectivity/heatmap`
  *Serves the precomputed interactive Folium HTML heatmap.*

##### C. Single-Point Inference Endpoint
- **POST** `http://localhost:8001/api/v1/prospectivity/predict`
- **Request Body (JSON):**
  ```json
  {
    "B2": 1200, "B3": 1400, "B4": 1500, "B5": 1800, "B6": 1900, "B7": 2000,
    "B8A": 2500, "B11": 1700, "B12": 1600, "S2_NDVI": 0.65, "Fe_Oxide_Proxy": 1.4,
    "SWIR_Ratio": 1.2, "LST_C": 32.0, "VV": -8.0, "VH": -13.0, "VV_VH_Difference": 5.0,
    "lithology_class_id": 2, "geomorphology_class_id": 3, "distance_to_lineament_m": 200.0,
    "lineament_density_1km": 5.0, "distance_to_structure_m": 150.0,
    "structure_density_1km": 4.0, "bhuvan_lulc_class_id": 1
  }
  ```
- **Response:**
  ```json
  {
    "prospectivity_score": 0.8752,
    "tier": "High Priority",
    "color": "#d7191c",
    "input_features": { ... }
  }
  ```

##### D. Batch CSV File Upload Endpoint
- **POST** `http://localhost:8001/api/v1/prospectivity/predict-csv`
- Accepts multipart `.csv` file uploads, runs Model-1 inference across all rows, and streams back the scored CSV file containing: `prediction_cell_id`, `district`, `row`, `col`, `x_utm_m`, `y_utm_m`, `latitude`, `longitude`, `prospectivity_score`, `tier`, `color`.

---

### 2. Batch Prospectivity CSV Pipeline Service (`process_prospectivity_service.py` & `run_full_prospectivity.py`)
Processes full spatial feature datasets (e.g. `MOIL prospectivity full features 100 m Balaghat.csv`) in streaming 100k-row chunks without memory spikes and outputs scored CSV files into the `output/` directory.

**Commands:**
```bash
# Streaming inference on single input file
python module-1/process_prospectivity_service.py --input "data/MOIL_prospectivity_full_features_100m Balaghat.csv" --output-dir "module-1/output"

# Full inference batch script across entire feature dataset
python module-1/run_full_prospectivity.py

# Build master rasters and statistics summary
python module-1/scripts/build_master_output.py

# Generate interactive HTML heatmap visualization
python module-1/scripts/generate_heatmap.py
```

---

### 3. Streamlit Interactive Web Application (`app.py`)
Launches an interactive web UI for single-point geological feature inputs and prospectivity predictions.

**Command:**
```bash
streamlit run module-1/app.py --server.port 8501
```
Access at `http://localhost:8501`.

---

## 📊 5-Tier Prospectivity Classification Schema

| Score Range | Tier Level | Hex Color Code | Priority Description |
|---|---|---|---|
| `0.00 – 0.20` | **Barren** | `#2b83ba` (Blue) | Low/No mineralization indication |
| `0.20 – 0.40` | **Low Potential** | `#abdda4` (Green) | Minor spectral anomaly |
| `0.40 – 0.60` | **Moderate** | `#ffffbf` (Yellow) | Moderate structural/spectral alignment |
| `0.60 – 0.80` | **Prospective** | `#fdae61` (Orange) | Strong prospectivity signal |
| `0.80 – 1.00` | **High Priority** | `#d7191c` (Red) | High-confidence exploration target |
