#!/bin/bash

# GRØK8.0 Live Broker - Quick Deployment Script
# This script helps you deploy your live broker quickly

set -e

echo "🚀 GRØK8.0 Live Broker Deployment Helper"
echo "========================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18 or newer."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node --version)
echo "✅ Node.js version: $NODE_VERSION"

# Check Node.js version (should be 18+)
NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
if [ $NODE_MAJOR -lt 18 ]; then
    echo "⚠️  Warning: Node.js version should be 18 or newer for best compatibility"
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  No .env file found. Creating from .env.example..."
    cp .env.example .env
    echo "📝 Please edit .env file with your API keys before deploying!"
    echo "   nano .env"
fi

# Install dependencies (if any)
echo "📦 Checking dependencies..."
npm install --production

# Test the server locally
echo "🧪 Testing server locally..."
timeout 10s node server/live_broker.js &
SERVER_PID=$!
sleep 3

if curl -s http://localhost:8787 > /dev/null; then
    echo "✅ Server test passed!"
else
    echo "⚠️  Server test failed. Check your configuration."
fi

kill $SERVER_PID 2>/dev/null || true

echo ""
echo "🌐 DEPLOYMENT OPTIONS:"
echo "===================="
echo ""
echo "1. RAILWAY (Recommended):"
echo "   - Go to https://railway.app"
echo "   - Connect your GitHub repository"
echo "   - Railway will automatically deploy and give you a public URL"
echo ""
echo "2. HEROKU:"
echo "   - Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli"
echo "   - Run: heroku create your-app-name"
echo "   - Run: git push heroku main"
echo ""
echo "3. DIGITALOCEAN APP PLATFORM:"
echo "   - Go to https://www.digitalocean.com/products/app-platform"
echo "   - Connect your repository"
echo ""
echo "4. LOCAL TUNNELING (Quick testing):"
echo "   - Install ngrok: https://ngrok.com/download"
echo "   - Run: node server/live_broker.js"
echo "   - In another terminal: ngrok http 8787"
echo ""
echo "🔧 BEFORE DEPLOYING:"
echo "==================="
echo "1. Edit .env file with your real API keys"
echo "2. Change ADMIN_KEY to a secure random value"
echo "3. Set COOKIE_SECURE=1 for production"
echo "4. Consider using paper trading first (ALPACA_PAPER=1, BINANCE_TESTNET=1)"
echo ""
echo "🎯 Your live broker is ready to deploy!"
