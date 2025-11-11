#!/bin/bash
echo "🚀 Starting deployment..."
cd /root/autonomous-agent/api-server
pkill -f "node index.js" || true
npm install
node index.js &
echo "✅ Deployment completed"
