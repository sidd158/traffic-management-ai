#!/bin/bash

echo "🚀 Starting Smart Traffic Management System Setup..."

# 1. Setup Backend
echo "📦 Setting up Backend..."
cd backend
npm install
cd ..

# 2. Setup Frontend
echo "📦 Setting up Frontend..."
cd frontend
npm install
cd ..

# 3. Setup ML Engine
echo "🐍 Setting up ML Engine..."
cd ml-engine
pip install ultralytics opencv-python requests
cd ..

echo "✅ Setup Complete!"
echo "To run the project:"
echo "1. Start MongoDB (mongod)"
echo "2. Run Backend: cd backend && npm start"
echo "3. Run Frontend: cd frontend && npm start"
echo "4. Run AI Engine: cd ml-engine && python detector.py"
