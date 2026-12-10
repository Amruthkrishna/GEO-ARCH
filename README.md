# GEO-ARCH — Mineral Intelligence Platform

**AI + Space Technology for manganese exploration and production-shortfall forecasting.**

Built by **Team Rubix** for **Smart India Hackathon 2026**, Problem Statement **PS 26009** (MOIL Limited — *Using AI/ML and Space Technology to Identify Manganese Reserves and Overcome Production Shortfalls*).

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![scikit--learn](https://img.shields.io/badge/scikit--learn-F7931E?logo=scikitlearn&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-optional-47A248?logo=mongodb&logoColor=white)

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Repository Structure](#repository-structure)
5. [Getting Started](#getting-started)
6. [Frontend](#frontend)
7. [API Reference](#api-reference)
8. [Machine Learning Models](#machine-learning-models)
9. [Data & Pipelines](#data--pipelines)
10. [Current Status & Known Limitations](#current-status--known-limitations)

---

## Overview

MOIL (Manganese Ore India Limited) faces two linked problems: finding **new manganese reserves** in the Sausar Group belt, and **meeting production targets** despite weather and equipment constraints. GEO-ARCH is a prototype decision-support platform that addresses both in one system:

| Problem | Module | What it does |
|---|---|---|
| Where should we explore next? | **Module 1 — Prospectivity** | Scores 100 m grid cells for manganese prospectivity from Sentinel-2, Sentinel-1 SAR, Landsat thermal, structural and geological features, and renders district-level heatmaps and rasters. |
| Will we miss next week's production target? | **Module 2 — Shortfall Analytics** | Predicts weekly production-shortfall risk per mine from expected output, equipment availability, a live 7-day weather forecast and recent shortfall history. |
| Who can access it? | **Sign-In Service** | JWT-based authentication backed by MongoDB. |
| How do decision-makers see it? | **Web Dashboard** | A React application for exploring prospects, heatmaps, production outlook, recommendations and reports. |

**Study area:** Balaghat, Bhandara, Chhindwara and Nagpur districts (Madhya Pradesh / Maharashtra), covering ~3.57 million scored 100 m cells.

---

## Features

- **Prospectivity scoring** — single-point inference, batch CSV upload, and streaming pipelines for 900k+ row feature grids.
- **Five-tier classification** with fixed colour scale, per-district statistics and GeoTIFF rasters.
- **Interactive Folium heatmap** served directly by the API and embedded in the dashboard.
- **Shortfall risk forecasting** per mine (10 MOIL mines) with Low / Medium / High risk categories.
- **Live weather integration** via the Open-Meteo API (7-day rainfall and temperature).
- **Out-of-range diagnostics** — each shortfall prediction reports which input features fall outside the training range.
- **Graceful data layer** — Module 1 reads from MongoDB when available and automatically falls back to the bundled JSON outputs.
- **One-command startup** — `./start.sh` launches all three backends and the frontend.

---

## Architecture

```mermaid
flowchart LR
    subgraph Client
        FE["React + Vite Dashboard<br/>:5173"]
    end

    subgraph Backend["FastAPI Services"]
        M1["Module 1<br/>Prospectivity API<br/>:8001"]
        M2["Module 2<br/>Shortfall API<br/>:8002"]
        AUTH["Sign-In API<br/>:8000"]
    end

    subgraph Data
        MODEL1[("RandomForest pipeline<br/>.joblib")]
        OUT[("Master outputs<br/>GeoTIFF · JSON · HTML")]
        MODEL2[("Logistic Regression<br/>+ scaler + weekly data")]
        MONGO[("MongoDB<br/>optional for M1, required for Sign-In")]
    end

    METEO["Open-Meteo API"]

    FE -->|prospects, KPIs, heatmap| M1
    M1 --> MODEL1
    M1 --> OUT
    M1 -.->|if available| MONGO
    M2 --> MODEL2
    M2 -->|7-day forecast| METEO
    AUTH --> MONGO
```

> The frontend currently consumes **Module 1 only**. Module 2 and the Sign-In service run as independent APIs; see [Current Status](#current-status--known-limitations).

### Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite 8, React Router 7, Recharts, Leaflet / React-Leaflet, Lucide icons |
| Backend | Python, FastAPI, Uvicorn, Pydantic v2 |
| ML / Data | scikit-learn, XGBoost, pandas, NumPy, SciPy, joblib, SHAP |
| Geospatial | Rasterio, pyproj, Folium, jenkspy (UTM Zone 44N / EPSG:32644, 100 m grid) |
| Auth | JWT (PyJWT), bcrypt, Motor (async MongoDB) |
| Storage | MongoDB (optional for Module 1), flat-file outputs |
| External data | Open-Meteo weather API |

---

## Repository Structure

```
GEO-ARCH/
├── start.sh                         # Starts all 3 backends + frontend
├── frontend/                        # React + Vite dashboard
│   └── src/
│       ├── pages/                   # Dashboard, ProspectivityData, ProductionForecast,
│       │                            #   Recommendation, Reports, Settings
│       ├── components/              # Sidebar, Header, ProspectivityMap, charts, StatCard…
│       └── data/                    # Static datasets (prospects, production outlook)
└── backend/
    ├── requirements.txt             # API / auth dependencies
    ├── upload_to_mongodb.py         # Seeds MongoDB from the output files
    ├── manganese_pipeline.py        # End-to-end Module 1 batch pipeline
    ├── test_pipeline.py             # Output verification script
    ├── module-1/                    # Prospectivity service
    │   ├── prospectivity.py         # FastAPI application (served via backend/app.py)
    │   ├── prospectivity_model.joblib
    │   ├── process_prospectivity_service.py   # Streaming CSV scorer (100k-row chunks)
    │   ├── run_full_prospectivity.py          # Full-grid batch inference
    │   ├── scripts/
    │   │   ├── build_master_output.py         # District rasters + summaries + GeoJSON
    │   │   └── generate_heatmap.py            # Folium heatmap builder
    │   ├── app.py                   # Streamlit single-point demo UI
    │   ├── manganese_prediction_corrected.ipynb   # Training + validation notebook
    │   ├── input.ipynb                            # Feature engineering notebook
    │   └── output/master/           # district_summary.json, prospect_locations.json,
    │                                #   prospectivity_heatmap.html, rasters/*.tif
    ├── module-2/                    # Shortfall service
    │   ├── backend/app.py           # FastAPI application
    │   ├── backend/mine_locations.py
    │   ├── process_shortfall_service.py       # Batch scorer for operational CSVs
    │   ├── model/                   # shortfall_model.pkl, scaler.pkl, features.pkl,
    │   │                            #   weekly_model_data.csv
    │   ├── code.ipynb               # Training notebook
    │   └── moil_synthetic_operational_enhanced_2021_2025.csv
    └── sign-in/
        ├── main.py                  # Register / login / profile
        └── test_api.py              # Integration tests
```

---

## Getting Started

### Prerequisites

- **Python 3.10+**
- **Node.js 20.19+ or 22.12+** (required by Vite 8) and npm
- **MongoDB** — needed for the Sign-In service; optional for Module 1 (falls back to bundled JSON)

### 1. Clone

```bash
git clone https://github.com/Amruthkrishna/GEO-ARCH.git
cd GEO-ARCH
```

### 2. Backend environment

Create the virtual environment at the repository root (`start.sh` looks for `.venv/` or `backend/.venv/`):

```bash
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install --upgrade pip

# Running the APIs ('requests' is used by Module 2 for weather)
pip install -r backend/requirements.txt requests

# Only needed to regenerate rasters / heatmaps or run the Streamlit demo
pip install -r backend/module-1/requirements.txt
```

### 3. Frontend dependencies

```bash
cd frontend && npm install && cd ..
```

### 4. Environment variables

Create a `.env` file in the **repository root**. It is git-ignored and picked up by the Sign-In service and the MongoDB helpers.

```env
# MongoDB (Sign-In requires it; Module 1 uses it opportunistically)
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/        # MONGODB_URI is also accepted
MONGODB_DB_NAME=manganese_prospectivity                     # Module 1 data DB (default shown)

# JWT signing key — set a long random value
SECRET_KEY=change-me-to-a-long-random-string
```

> **Security:** always set `SECRET_KEY` explicitly. If it is missing, the Sign-In service falls back to a hard-coded development key.

### 5. Run everything

```bash
chmod +x start.sh      # first time only
./start.sh
```

`start.sh` frees ports 8000/8001/8002/5173, starts the three APIs with auto-reload, then launches the Vite dev server. Press **Ctrl+C** to stop all services.

Open **http://localhost:5173**.

### Running services individually

Run from the repository root with the virtual environment active:

```bash
# Module 1 — Prospectivity API (8001)
python -m uvicorn backend.module-1.backend.app:app --host 0.0.0.0 --port 8001

# Module 2 — Shortfall API (8002)
python -m uvicorn backend.module-2.backend.app:app --host 0.0.0.0 --port 8002

# Sign-In API (8000)
python -m uvicorn --app-dir backend/sign-in main:app --host 0.0.0.0 --port 8000

# Frontend (5173)
cd frontend && npm run dev
```

### Service map

| Service | Port | URL | Interactive docs |
|---|---|---|---|
| Frontend | 5173 | http://localhost:5173 | — |
| Module 1 — Prospectivity | 8001 | http://localhost:8001 | `/docs` |
| Module 2 — Shortfall | 8002 | http://localhost:8002 | `/docs` |
| Sign-In | 8000 | http://localhost:8000 | `/docs` |

### Production build of the frontend

```bash
cd frontend && npm run build      # outputs to frontend/dist
```

---

## Frontend

| Route | Page | Content |
|---|---|---|
| `/` | Dashboard | Platform overview, headline statistics and production trend. |
| `/prospectivity-data` | Prospectivity Data | Prospect table and KPIs from Module 1, district filter, embedded Folium heatmap. |
| `/production-forecast` | Production Forecast | District-level production vs. demand outlook and charts. |
| `/recommendation` | AI Recommendations | Prioritised exploration/operations actions with detail dossiers. |
| `/reports` | Reports & Matrices | Report library with preview. |
| `/settings` | Settings | Model-weight, alert and coordinate preferences; service diagnostics. |

The Module 1 base URL is currently hard-coded as `http://localhost:8001` in the frontend source.

---

## API Reference

All APIs return JSON, enable CORS, and expose Swagger UI at `/docs`.

### Module 1 — Prospectivity (`:8001`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Service metadata and model status |
| `GET` | `/health` | Health check (503 if model is not loaded) |
| `POST` | `/api/v1/prospectivity/predict` | Score a single point from 23 features |
| `POST` | `/api/v1/prospectivity/predict-csv` | Upload a feature CSV, receive a scored CSV |
| `GET` | `/api/v1/prospectivity/districts` | Available districts |
| `GET` | `/api/v1/prospectivity/locations?district=` | Prospect locations (MongoDB → JSON fallback) |
| `GET` | `/api/v1/prospectivity/kpi-summary` | Aggregate KPIs |
| `GET` | `/api/v1/prospectivity/summaries` | Statistics for all districts |
| `GET` | `/api/v1/prospectivity/summary/{district}` | Statistics for one district |
| `GET` | `/api/v1/prospectivity/map/{district}` | Download the district GeoTIFF raster |
| `GET` | `/api/v1/prospectivity/heatmap?district=` | Interactive HTML heatmap |

**Example — single-point prediction** (omitted fields use sensible defaults):

```bash
curl -X POST http://localhost:8001/api/v1/prospectivity/predict \
  -H "Content-Type: application/json" \
  -d '{"B11": 1700, "B12": 1600, "S2_NDVI": 0.65, "Fe_Oxide_Proxy": 1.4,
       "distance_to_lineament_m": 200, "distance_to_structure_m": 150,
       "lithology_class_id": 2, "geomorphology_class_id": 3}'
```

```json
{
  "prospectivity_score": 0.8752,
  "tier": "High Priority",
  "color": "#d7191c",
  "input_features": { "...": "..." }
}
```

### Module 2 — Shortfall Analytics (`:8002`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Service status and model info |
| `GET` | `/health` | Health check |
| `GET` | `/mines` | List the 10 supported mines |
| `GET` | `/weather/{mine_name}` | 7-day forecast from Open-Meteo |
| `POST` | `/predict` | Weekly shortfall prediction and risk score |
| `POST` | `/process-csv` | Run the batch scoring pipeline on an operational CSV |

**Supported mines:** Balaghat, Beldongri, Chikla, Dongri Buzurg, Gumgaon, Kandri, Munsar, Sitapatore, Tirodi and Ukwa (each referenced as e.g. `"Balaghat Mine"`).

```bash
curl -X POST http://localhost:8002/predict \
  -H "Content-Type: application/json" \
  -d '{"mine_name": "Balaghat Mine",
       "expected_production_tonnes": 3500,
       "equipment_availability": 82.5}'
```

The response contains `prediction` (class, probability, source, rule applied), `risk` (score 0–100 and Low/Medium/High category), `production_summary`, the weather features used, and `model_diagnostics` listing any features outside the training range.

### Sign-In (`:8000`)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/register` | Create an account (`email`, `password`) | No |
| `POST` | `/api/login` | OAuth2 password form (`username` = email) → JWT | No |
| `GET` | `/api/me` | Current user profile | Bearer token |

Tokens are signed with HS256 and expire after 60 minutes. Passwords are hashed with bcrypt.

```bash
curl -X POST http://localhost:8000/api/login \
  -d "username=user@example.com&password=YourPassword"
```

---

## Machine Learning Models

### Module 1 — Manganese Prospectivity

**Task:** binary classification (manganese-bearing vs. non-manganese cell) → probability used as a 0–1 prospectivity score.

**Inputs (23 features)**

| Group | Features |
|---|---|
| Sentinel-2 optical | `B2, B3, B4, B5, B6, B7, B8A, B11, B12` |
| Spectral indices | `S2_NDVI`, `Fe_Oxide_Proxy`, `SWIR_Ratio` |
| Thermal | `LST_C` (Landsat land-surface temperature) |
| Sentinel-1 SAR | `VV`, `VH`, `VV_VH_Difference` |
| Geology (categorical IDs) | `lithology_class_id`, `geomorphology_class_id`, `bhuvan_lulc_class_id` |
| Structure | `distance_to_lineament_m`, `lineament_density_1km`, `distance_to_structure_m`, `structure_density_1km` |

**Model:** scikit-learn `Pipeline` — one-hot encoding of the three categorical IDs, then a class-balanced `RandomForestClassifier` (300 trees, max depth 12). The training notebook also benchmarks XGBoost.

**Training data:** 627 labelled cells × 29 columns across four districts, on a 100 m grid in EPSG:32644.

**Tier scheme (API)**

| Score | Tier | Colour |
|---|---|---|
| 0.00 – 0.20 | Barren | `#2b83ba` |
| 0.20 – 0.40 | Low Potential | `#abdda4` |
| 0.40 – 0.60 | Moderate | `#ffffbf` |
| 0.60 – 0.80 | Prospective | `#fdae61` |
| 0.80 – 1.00 | High Priority | `#d7191c` |

**Validation — read this before quoting any number.** Positive labels are spatially clustered, so a random train/test split leaks information between neighbouring cells. The notebook reports both:

| Evaluation | Random Forest ROC-AUC | XGBoost ROC-AUC |
|---|---|---|
| Random 80/20 split (**inflated, leaky**) | 0.986 | 1.000 (0.9997) |
| **Leave-one-district-out** (spatially honest) | **0.608** (folds 0.594 / 0.648 / 0.581) | **0.468** |

Under the spatially honest protocol, recall on the held-out district is near zero for both models. The model therefore **does not yet demonstrate reliable generalisation to unseen districts**; see [Known Limitations](#current-status--known-limitations).

### Module 2 — Production Shortfall

**Task:** predict whether a mine will miss its production target **in the following week** (binary), then convert the probability to a 0–100 risk score.

**Data:** a synthetic operational dataset — 10 mines, daily records 2021–2025 — whose production, operational and weather columns are explicitly labelled `SYNTHETIC`, anchored to real MOIL mine references and FY2024-25 company production. Daily rows are aggregated to weekly mine-level features.

**Model:** `LogisticRegression` (class-balanced, scaled inputs) on 22 features:

- *Production / equipment:* `production_pressure`, `production_pressure_sq`, `production_pressure_risk`, `equipment_availability`, `equipment_pressure`
- *Weather:* rainfall mean / max / total, heavy-rainfall cells and flag, min/max temperature and range
- *History:* shortfall lags 1–4, 4- and 8-week rolling means, weighted `shortfall_history_pressure`
- *Seasonality:* `month_sin`, `month_cos`

**Validation (chronological 70 / 15 / 15 split by week — no shuffling)**

| Split | Accuracy | ROC-AUC |
|---|---|---|
| Validation | 0.879 | 0.946 |
| Test | 0.839 | 0.880 |

On the test split the shortfall class has precision 0.74, recall 0.69 and F1 0.72. These figures describe performance on **synthetic** data and should not be read as real-world accuracy.

**Business-rule overrides.** The `/predict` endpoint applies transparent rules before invoking the model, and reports which one fired in `prediction_source` / `rule_applied`:

| Condition | Outcome |
|---|---|
| Expected production ≤ 2,500 t **and** availability > 75 % | No shortfall (probability 0) |
| 2,500 t < expected production < 3,100 t **and** availability ≥ 80 % | No shortfall (probability 0) |
| Expected production > 4,500 t | Shortfall (probability 1) |
| Otherwise | Logistic-regression model |

**Risk categories:** probability < 0.30 → Low · < 0.60 → Medium · otherwise High.

---

## Data & Pipelines

### Batch scoring

```bash
# Module 1 — stream a large feature CSV through the model (100k-row chunks)
python backend/module-1/process_prospectivity_service.py \
  --input "data/<feature_grid>.csv" --output-dir backend/module-1/output

# Module 1 — rebuild rasters, GeoJSON and district summaries, then the heatmap
python backend/module-1/scripts/build_master_output.py
python backend/module-1/scripts/generate_heatmap.py

# Module 2 — score an operational CSV (defaults to the bundled 2021-2025 dataset)
python backend/module-2/process_shortfall_service.py \
  [--input path/to/operational.csv] [--output-dir backend/module-2/output]
```

The raw feature grids are not stored in the repository; place them in a local `data/` directory.

### Output schemas

- **Module 1 scored CSV:** `prediction_cell_id`, `district`, `row`, `col`, `x_utm_m`, `y_utm_m`, `latitude`, `longitude`, `prospectivity_score`, `tier`, `color`.
  `prediction_cell_id` is an **identifier for the grid cell, not a predicted value**.
- **Module 2 scored CSV:** operational baseline columns plus `shortfall_prediction`, `shortfall_probability`, `risk_score`, `risk_category`, `prediction_source`.

### Bundled master outputs (`backend/module-1/output/master/`)

| File | Contents |
|---|---|
| `rasters/*_prospectivity.tif` | GeoTIFFs for Balaghat, Bhandara, Chhindwara, Nagpur |
| `district_summary.json` | Cell counts, mean/max score and tier counts per district |
| `prospect_locations.json` | 124 prospect records used by the dashboard |
| `prospectivity_heatmap.html` | Interactive Folium heatmap |

### MongoDB seeding (optional)

```bash
python backend/upload_to_mongodb.py
```

Populates the `district_summaries`, `prospectivity_scores` and `prospect_locations` collections in the configured database (`manganese_prospectivity` by default).

### Tests

```bash
python backend/sign-in/test_api.py     # Auth integration tests (requires MongoDB)
python backend/test_pipeline.py        # Verifies pipeline outputs
```

---

## Current Status & Known Limitations

This is a hackathon **prototype**. To avoid over-claiming:

- **Module 1 generalisation is unproven.** Spatially honest validation (leave-one-district-out) gives ROC-AUC ≈ 0.47–0.61 with near-zero recall. Random-split scores above 0.98 are inflated by spatial leakage and must not be presented as performance. Improving this needs more labelled cells, more districts and a spatial-block validation scheme.
- **Module 2 is trained and evaluated on synthetic data.** Reported metrics demonstrate the pipeline, not real operational accuracy. The prediction also depends on business-rule overrides for low and high production ranges.
- **Frontend ↔ backend wiring is partial.** The dashboard reads live data from Module 1 only. The Production Forecast, Dashboard charts, AI Recommendations, Reports and Settings pages currently use static data; Module 2 and the Sign-In service are not yet called from the UI.
- **Prospect attributes are illustrative.** The 124 records in `prospect_locations.json` include resource estimates (Mt), geological formation names and "AI confidence" values that are not produced by any script in this repository. Eight districts appear in the list, but rasters exist for only four. Treat these fields as demonstration data until they are derived from model output and geological sources.
- **Tier naming differs between outputs.** The API uses *Barren / Low Potential / Moderate / Prospective / High Priority*, while the master-output pipeline and district summaries use *Very Low / Low / Moderate / High / Very High*.
- **No 3D / depth modelling yet.** Predictions are surface-based, 2D.

---

## Acknowledgements

- **MOIL Limited** — problem statement and mine reference data
- **ESA Copernicus** (Sentinel-1 / Sentinel-2), **USGS Landsat**, **ISRO Bhuvan** (LULC) and **Open-Meteo** — data sources
- **Smart India Hackathon 2026** organisers
