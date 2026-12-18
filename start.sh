#!/bin/zsh
set -e
export PATH="/Users/ctoondesign/.gemini/antigravity/scratch/.tools/node-v22.24.0-darwin-arm64/bin:$PATH"
cd "$(dirname "$0")"
if [ ! -d "node_modules" ]; then
  npm install
fi
echo "🚀 아가페 조직신학 Q&A 서버를 시작합니다: http://localhost:3000"
exec npm run dev
