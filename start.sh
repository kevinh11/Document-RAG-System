#!/bin/bash

echo "=========================================="
echo "Starting RAG OCR Application"
echo "=========================================="

# Build and start services
echo "Building Docker images..."
docker-compose build

echo "Starting services..."
docker-compose up -d

echo "Waiting for services to be healthy..."
sleep 15

# Check service health
echo ""
echo "Checking service health..."
echo "API: http://localhost:8000"
curl -s http://localhost:8000/health > /dev/null && echo "✓ API is up" || echo "✗ API is down"

echo "Frontend: http://localhost"
curl -s http://localhost > /dev/null && echo "✓ Frontend is up" || echo "✗ Frontend is down"

echo ""
echo "=========================================="
echo "All services are running!"
echo "=========================================="
echo "Frontend:      http://localhost"
echo "API:           http://localhost:8000"
echo "API Docs:      http://localhost:8000/docs"
echo "Stats:         http://localhost:8000/stats/"
echo "=========================================="
echo ""
echo "Test the API:"
echo "  Upload PDF:    POST http://localhost:8000/upload_pdf/"
echo "  Process & Embed: POST http://localhost:8000/process_and_embed/"
echo "  Query RAG:     POST http://localhost:8000/query/?query=your_text"
echo "=========================================="
