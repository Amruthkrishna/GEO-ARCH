# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This is a SIH-2026 (Smart India Hackathon 2026) project with three independent services sharing a unified root virtual environment (`.venv`):

1. **module-1/** - Mineral Prospectivity Prediction REST API & Batch Streaming Service (Port 8001)
2. **module-2/** - MOIL Operational Risk & Production Shortfall Forecasting Service (Port 8002)
3. **sign-in/** - User Authentication Service (FastAPI + MongoDB Atlas + JWT) (Port 8000)

---

## Environment Setup

Virtual environment is managed at the root directory (`.venv`):
```bash
source .venv/bin/activate
pip install -r requirements.txt
```

---

## Service Running Commands

### 1. Sign-In Service (Port 8000)
```bash
cd sign-in
../.venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000

# Run Integration Tests
../.venv/bin/python test_api.py
```

### 2. Module 1 Prospectivity Services (Port 8001)
```bash
# Batch CSV Pipeline Service (Outputs to module-1/output/)
.venv/bin/python module-1/process_prospectivity_service.py --input "data/MOIL_prospectivity_full_features_100m Balaghat.csv" --output-dir "module-1/output"

# FastAPI Prospectivity REST API
.venv/bin/python -m uvicorn module-1.backend.app:app --host 0.0.0.0 --port 8001
```

### 3. Module 2 Shortfall Analytics Service (Port 8002)
```bash
# Batch Operational CSV Pipeline Service (Outputs to module-2/output/)
.venv/bin/python module-2/process_shortfall_service.py

# FastAPI Shortfall REST API
.venv/bin/python -m uvicorn module-2.backend.app:app --host 0.0.0.0 --port 8002
```

---

## API Testing Collection
Master Bruno API collection is located at `bruno-collection/`:
- `bruno-collection/sign-in/`
- `bruno-collection/module-1/`
- `bruno-collection/module-2/`