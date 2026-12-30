#!/bin/bash

# GRØK8.0 SAFE STARTUP SCRIPT
# This script ensures your website keeps working

echo "🛡️  Starting GRØK8.0 with safety checks..."
echo "========================================="

# Check if we're in the right directory
if [ ! -f "GROK8 Prototype.html" ]; then
    echo "❌ Error: GROK8 Prototype.html not found!"
    echo "   Make sure you're in the project directory"
    exit 1
fi

echo "✅ Found main HTML file: GROK8 Prototype.html"

# Check if server files exist
if [ ! -f "server/server.js" ] && [ ! -f "server/api_free_server.js" ]; then
    echo "❌ Error: No server files found!"
    exit 1
fi

echo "✅ Server files found"

# Set safe defaults (no API keys needed)
export ADMIN_KEY="g8k_safe_demo_key"
export PORT=8787
export HOST=127.0.0.1

echo "🔧 Safe configuration:"
echo "   Admin key: $ADMIN_KEY"
echo "   Port: $PORT"
echo ""

echo "🚀 Starting server..."
echo "   Your website will be at: http://localhost:$PORT"
echo "   Admin panel: http://localhost:$PORT/#/admin?key=$ADMIN_KEY"
echo ""

# Try the original server first, fallback to API-free version
if [ -f "server/server.js" ]; then
    echo "▶️  Starting original server..."
    node server/server.js
elif [ -f "server/api_free_server.js" ]; then
    echo "▶️  Starting API-free server..."
    node server/api_free_server.js
else
    echo "❌ No working server found!"
    exit 1
fi
