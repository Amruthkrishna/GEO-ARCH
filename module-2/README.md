# Module 2: MOIL Production Shortfall & Operational Risk Service

Module 2 is an independent operational analytics and machine learning service designed for **MOIL (Manganese Ore India Limited) mine operations**. It provides weekly production shortfall predictions, equipment availability risk scoring, weather monitoring integration, operational optimization suggestions, and batch CSV dataset scoring across MOIL mine sites.

---

## 📁 Module Structure

```
module-2/
├── backend/
│   ├── app.py                     # FastAPI REST API service for shortfall forecasting (Port 8002)
│   └── mine_locations.py          # Mine site coordinate mapping & location metadata
├── process_shortfall_service.py   # Standalone automation pipeline script for batch operational CSV scoring
├── output/                        # Output folder for scored operational datasets
├── frontend/                      # Web interface for operational dashboard
├── model/                         # Trained ML model & data artifacts
│   ├── shortfall_model.pkl        # Production shortfall prediction model artifact
│   ├── scaler.pkl                 # Feature scaling transformer
│   ├── features.pkl               # Model feature registry (22 operational/weather features)
│   └── weekly_model_data.csv      # Historical weekly operational baseline dataset
├── moil_synthetic_operational_enhanced_2021_2025.csv # Operational dataset (2021–2025)
├── code.ipynb                     # Model training & operational analytics notebook
└── README.md                      # Service documentation
```

---

## ⚙️ Services & Execution Commands

Ensure the workspace virtual environment is activated before running:
```bash
# From workspace root
source .venv/bin/activate
```

### 1. Running the Backend Service (FastAPI)
The backend service exposes endpoints for mine selection, operational weather integration, shortfall risk scoring, and batch CSV processing.

**Command (Workspace Root):**
```bash
python -m uvicorn module-2.backend.app:app --host 0.0.0.0 --port 8002
```

**Key API Endpoints (Port 8002):**

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Service status, model type, and feature count |
| `GET` | `/health` | Service health check |
| `GET` | `/mines` | List available MOIL mine locations (Balaghat, Dongri Buzurg, Chikla, Tirodi, Kandri, Munsar, etc.) |
| `GET` | `/weather/{mine_name}` | 7-day weather forecast integration via Open-Meteo API |
| `POST` | `/predict` | Predict weekly production shortfall & risk score for specific mine parameters |
| `POST` | `/process-csv` | Trigger batch operational dataset scoring & save results to `output/` |

---

### 2. Standalone Automation Pipeline Service Script
To process an operational dataset CSV file in batch directly via the automation service:

```bash
# Process default operational dataset (moil_synthetic_operational_enhanced_2021_2025.csv)
python module-2/process_shortfall_service.py

# Process custom input CSV file and save to separate output folder
python module-2/process_shortfall_service.py --input path/to/operational_input.csv --output-dir module-2/output
```

**Output CSV Format:**
The generated scored file in `module-2/output/` includes:
- Operational baseline parameters (`date`, `mine_name`, `district`, `state`, `expected_production_tonnes`, `equipment_availability`)
- Mine spatial coordinates (`latitude`, `longitude`)
- Model-2 predictions (`shortfall_prediction`, `shortfall_probability`, `risk_score`, `risk_category`, `prediction_source`)

---

### 3. API Testing with Bruno Collection
A complete Bruno collection is available in `bruno-collection/module-2/` for testing all API endpoints:
- `Get Service Info.bru`
- `Health Check.bru`
- `List Mines.bru`
- `Get Mine Weather.bru`
- `Predict Shortfall & Risk.bru`
- `Process Operational CSV.bru`

---

### 4. Sample Request & Response for `/predict`

**POST Request to `http://localhost:8002/predict`:**
```json
{
  "mine_name": "Balaghat Mine",
  "expected_production_tonnes": 15000.0,
  "equipment_availability": 82.5
}
```

**Sample Response:**
```json
{
  "mine_name": "Balaghat Mine",
  "forecast_period": {
    "start": "2026-09-08",
    "end": "2026-09-14"
  },
  "prediction": {
    "shortfall_prediction": 1,
    "shortfall_probability": 1.0,
    "prediction_source": "business_rule_high_production",
    "rule_applied": "Expected production > 4500 tonnes"
  },
  "risk": {
    "risk_score": 100.0,
    "risk_category": "High"
  }
}
```

---

### 5. Running the Frontend Dashboard
```bash
cd module-2/frontend
python -m http.server 3000
```
Access at `http://localhost:3000`.
