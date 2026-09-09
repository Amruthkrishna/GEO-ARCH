# SIH-2026: Manganese Ore Prospectivity & Production Analytics Platform

This repository contains the complete **Smart India Hackathon (SIH) 2026** platform for Manganese Ore Prospectivity Prediction, Operational Shortfall Analytics, and User Authentication services.

---

## ⚡ Quick Start: Running Frontend & All Backend Services

### 🚀 Method 1: Single Command Startup (Recommended)
You can start all 3 backend microservices and the Vite React frontend simultaneously using the root startup script:

```bash
# Make script executable (first time only)
chmod +x start.sh

# Start all services
./start.sh
```

> **Press `Ctrl + C` at any time to gracefully stop all frontend and backend services.**

---

### 🛠 Method 2: Manual Terminal Commands (Separate Processes)

If you prefer starting services in separate terminal windows:

#### 1. Module 1: Prospectivity REST API (Port 8001)
```bash
source .venv/bin/activate
python -m uvicorn backend.module-1.backend.app:app --host 0.0.0.0 --port 8001
```

#### 2. Module 2: MOIL Shortfall Analytics API (Port 8002)
```bash
source .venv/bin/activate
python -m uvicorn backend.module-2.backend.app:app --host 0.0.0.0 --port 8002
```

#### 3. Sign-In Service: User Authentication API (Port 8000)
```bash
source .venv/bin/activate
cd backend/sign-in
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

#### 4. Frontend Application: Vite React Dashboard (Port 5173)
```bash
cd frontend
npm run dev
```

---

## 🌐 Active Service Ports & Endpoints Summary

| Service | Port | Endpoint URL | Description |
|---|---|---|---|
| **Frontend Web App** | `5173` | `http://localhost:5173` | Interactive Vite React Dashboard & Heatmap UI |
| **Module 1 API** | `8001` | `http://localhost:8001` | Prospectivity Predictions & Folium Heatmaps |
| **Module 2 API** | `8002` | `http://localhost:8002` | Mine Production Shortfall Analytics & Risk |
| **Sign-In API** | `8000` | `http://localhost:8000` | User Authentication (MongoDB Atlas + JWT) |

---

## 📊 Uploading / Refreshing Data in MongoDB

To upload or re-seed the real prospectivity scores, district summaries, and location dataset into MongoDB:

```bash
source .venv/bin/activate
python backend/upload_to_mongodb.py
```
