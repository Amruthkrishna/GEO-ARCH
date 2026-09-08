# SIH-2026: Manganese Ore Prospectivity & Production Analytics Platform

This repository contains the complete **Smart India Hackathon (SIH) 2026** platform for Manganese Ore Prospectivity Prediction, Operational Shortfall Analytics, and User Authentication microservices.

---

## 🏛 Architecture Overview

The system is structured as three independent services with a unified Python virtual environment at the workspace root:

```
sih-2026/
├── .venv/                   # Main project virtual environment
├── requirements.txt         # Consolidated dependency specification
│
├── module-1/                # Service 1: Mineral Prospectivity Prediction & Scoring
│   ├── process_prospectivity_service.py # Batch CSV streaming pipeline (900k+ rows)
│   ├── backend/             # Module-1 FastAPI REST Service (Port 8001)
│   │   └── app.py
│   ├── frontend/            # Web interface & visual dashboard
│   ├── output/              # Output folder for scored prospectivity datasets
│   ├── model/               # Model artifacts (moil_prospectivity_model.pkl, feature_names.pkl, scaler.pkl)
│   └── README.md            # Detailed instructions for Module 1
│
├── module-2/                # Service 2: MOIL Production Shortfall & Operational Risk
│   ├── process_shortfall_service.py # Standalone batch operational shortfall pipeline service
│   ├── backend/             # Module-2 FastAPI REST Service (Port 8002)
│   │   ├── app.py
│   │   └── mine_locations.py
│   ├── frontend/            # Operational analytics dashboard
│   ├── output/              # Output folder for scored operational datasets
│   ├── model/               # Trained models, scalers & feature registries
│   ├── moil_synthetic_operational_enhanced_2021_2025.csv # Operational dataset (2021–2025)
│   └── README.md            # Detailed instructions for Module 2
│
├── sign-in/                 # Service 3: User Authentication Service
│   ├── main.py              # FastAPI auth service (MongoDB Atlas + JWT) (Port 8000)
│   ├── test_api.py          # Integration test suite
│   ├── .env                 # Secrets (MONGO_URI, SECRET_KEY)
│   └── README.md            # Detailed instructions for Sign-In
│
├── bruno-collection/        # Master Bruno API testing collection (All services)
│   ├── sign-in/
│   ├── module-1/
│   └── module-2/
└── output/                  # General output folder for scored outputs
```

---

## 🚀 Environment Setup

Initialize the virtual environment at the root of the workspace:

```bash
# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Upgrade pip and install all required packages
pip install --upgrade pip
pip install -r requirements.txt
```

---

## ⚡ Quick Start: Running Services

### 1. Module 1: Prospectivity Prediction Service
```bash
source .venv/bin/activate

# Batch process full 900k+ Balaghat feature CSV into module-1/output/ folder
python module-1/process_prospectivity_service.py --input "data/MOIL_prospectivity_full_features_100m Balaghat.csv" --output-dir "module-1/output"

# Run FastAPI Prospectivity REST API (Port 8001)
python -m uvicorn module-1.backend.app:app --host 0.0.0.0 --port 8001
```
*See [module-1/README.md](file:///home/senthil/Documents/sih-2026/module-1/README.md) for full details.*

---

### 2. Module 2: MOIL Shortfall Analytics Service
```bash
source .venv/bin/activate

# Batch process operational dataset (18k+ rows) into module-2/output/ folder
python module-2/process_shortfall_service.py

# Run FastAPI Backend (Port 8002)
python -m uvicorn module-2.backend.app:app --host 0.0.0.0 --port 8002
```
*See [module-2/README.md](file:///home/senthil/Documents/sih-2026/module-2/README.md) for full details.*

---

### 3. Sign-In Service: User Authentication API
```bash
source .venv/bin/activate

# Run FastAPI Authentication Server (Port 8000)
cd sign-in
uvicorn main:app --host 0.0.0.0 --port 8000

# Run Integration Test Suite
python test_api.py
```
*See [sign-in/README.md](file:///home/senthil/Documents/sih-2026/sign-in/README.md) for full details.*

---

## 🧪 Master Bruno API Collection

All services are configured with a unified Bruno API test collection located in `bruno-collection/`:
- **Sign-In Service**: `http://localhost:8000`
- **Module-1 Service**: `http://localhost:8001`
- **Module-2 Service**: `http://localhost:8002`
