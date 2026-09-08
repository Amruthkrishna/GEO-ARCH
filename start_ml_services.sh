#!/bin/bash

set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "🚀 Starting MOIL ML Services..."

# Activate virtual environment
source "$PROJECT_DIR/.venv/bin/activate"

# Start Model 1
echo "📍 Starting Model 1 — Prospectivity API on port 8001..."
cd "$PROJECT_DIR/module-1"
python -m uvicorn prospectivity:app --host 0.0.0.0 --port 8001 &
MODEL1_PID=$!

# Start Model 2
echo "📍 Starting Model 2 — Production Shortfall API on port 8002..."
cd "$PROJECT_DIR/module-2/backend"
python -m uvicorn app:app --host 0.0.0.0 --port 8002 &
MODEL2_PID=$!

echo ""
echo "✅ Both services started!"
echo "   Model 1: http://localhost:8001"
echo "   Model 2: http://localhost:8002"
echo ""
echo "Press Ctrl+C to stop both services."

# Stop both services when script exits
cleanup() {
    echo ""
    echo "🛑 Stopping ML services..."
    kill "$MODEL1_PID" "$MODEL2_PID" 2>/dev/null || true
}

trap cleanup EXIT INT TERM

# Keep script running
wait
