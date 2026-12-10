#!/bin/bash
# ==============================================================================
# SIH-2026: Single Command All-in-One Startup Script
# Starts Module-1 (8001), Module-2 (8002), Sign-In (8000), and Frontend (5173)
# ==============================================================================

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "========================================================"
echo "🚀 Starting SIH-2026 Manganese Ore Platform..."
echo "========================================================"

# Activate virtual environment
if [ -f ".venv/bin/activate" ]; then
    source .venv/bin/activate
elif [ -f "backend/.venv/bin/activate" ]; then
    source backend/.venv/bin/activate
fi

# Ensure ports are clean before starting
fuser -k 8000/tcp 8001/tcp 8002/tcp 5173/tcp 2>/dev/null || true

# Function to stop background backend processes on Ctrl+C
cleanup() {
    trap - SIGINT SIGTERM EXIT
    echo ""
    echo "🛑 Shutting down all backend and frontend services..."
    kill $PID_MOD1 $PID_MOD2 $PID_AUTH 2>/dev/null
    fuser -k 8000/tcp 8001/tcp 8002/tcp 5173/tcp 2>/dev/null || true
    exit 0
}
trap cleanup SIGINT SIGTERM EXIT

# 1. Start Module 1 Prospectivity API (Port 8001)
echo "[1/4] Starting Module 1 Prospectivity API (Port 8001)..."
python -m uvicorn backend.module-1.backend.app:app --host 0.0.0.0 --port 8001 --reload --reload-dir backend/module-1 &
PID_MOD1=$!

# 2. Start Module 2 Operational Shortfall API (Port 8002)
echo "[2/4] Starting Module 2 Shortfall Analytics API (Port 8002)..."
python -m uvicorn backend.module-2.backend.app:app --host 0.0.0.0 --port 8002 --reload --reload-dir backend/module-2 &
PID_MOD2=$!

# 3. Start Sign-In Authentication API (Port 8000)
echo "[3/4] Starting Sign-In Authentication API (Port 8000)..."
python -m uvicorn --app-dir backend/sign-in main:app --host 0.0.0.0 --port 8000 --reload --reload-dir backend/sign-in &
PID_AUTH=$!

sleep 2

# 4. Start Vite Frontend Development Server (Port 5173)
echo "[4/4] Starting Frontend App (Port 5173)..."
echo "========================================================"
echo "✨ Access Application in browser at: http://localhost:5173"
echo "========================================================"

cd frontend && npm run dev
