#!/bin/bash
cd backend
pkill -f uvicorn || true
sleep 1
uvicorn app.main:app --host 0.0.0.0 --port 8000 > backend.log 2>&1 &
echo $! > backend.pid
sleep 3
curl -s http://localhost:8000/ && echo "Backend started successfully!" || echo "Failed to start backend"
