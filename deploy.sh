#!/bin/zsh
set -e
export PATH="/Users/ctoondesign/.gemini/antigravity/scratch/.tools/node-v22.24.0-darwin-arm64/bin:$PATH"
cd "$(dirname "$0")"

echo "🔐 1단계: Vercel 로그인 확인 중..."
if ! npx --yes vercel whoami >/dev/null 2>&1; then
  echo "브라우저가 열리면 'Confirm' 버튼을 눌러 로그인해 주세요."
  npx --yes vercel login
fi

echo "🚀 2단계: 아가페 조직신학 Q&A (494문답) Vercel 프로덕션 배포 중..."
npx --yes vercel --prod --yes
