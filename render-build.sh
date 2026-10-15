#!/usr/bin/env bash
# Build script for Render deployment
set -o errexit

# Install Python dependencies
pip install -r backend/requirements.txt

# Install Node.js dependencies and build frontend
cd frontend
npm install
npm run build
cd ..

# Copy built frontend into backend/static
rm -rf backend/static
cp -r frontend/dist backend/static

echo "Build complete!"
