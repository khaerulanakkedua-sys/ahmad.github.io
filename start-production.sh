#!/bin/bash

echo "🚀 Starting Link Tracker Pro (Production Mode)..."
echo "================================================"

# Check if we're in the correct directory
if [ ! -d "backend" ] || [ ! -d "simple-demo" ]; then
    echo "❌ Please run this script from the Link Tracker Pro root directory"
    exit 1
fi

# Check if backend dependencies are installed
if [ ! -d "backend/node_modules" ]; then
    echo "❌ Backend dependencies not installed. Please run install.sh first."
    exit 1
fi

echo "✅ Dependencies found"

# Kill any existing processes on port 3001
lsof -ti:3001 | xargs kill -9 2>/dev/null || true

echo "🔧 Starting backend server with simple-demo on port 3001..."
cd backend && npm start &
BACKEND_PID=$!

echo ""
echo "⏳ Waiting for server to start..."
sleep 3

echo "🎉 Link Tracker Pro is ready!"
echo ""
echo "📊 Production App: http://localhost:3001"
echo "   - Simple interface: http://localhost:3001/"
echo "   - API endpoints: http://localhost:3001/api/"
echo "   - Health check: http://localhost:3001/health"
echo ""
echo "Press Ctrl+C to stop the server"

# Wait for user interrupt
trap "echo; echo '🛑 Stopping server...'; kill $BACKEND_PID 2>/dev/null; exit" INT
wait
