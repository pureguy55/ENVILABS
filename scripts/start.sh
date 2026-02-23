#!/bin/bash
# TeamFlow — 서버 시작 스크립트
# 사용법: bash scripts/start.sh [포트]

set -e

PORT=${1:-4000}
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo -e "${CYAN}⚡ TeamFlow 서버 시작 중...${NC}"
echo ""

# node_modules 확인
if [ ! -d "node_modules" ]; then
  echo -e "${YELLOW}⚠️  의존성이 설치되어 있지 않습니다. 먼저 설치합니다...${NC}"
  npm install
fi

# data 디렉토리 생성
mkdir -p data

echo -e "${GREEN}🚀 서버 시작: http://localhost:${PORT}${NC}"
echo -e "${YELLOW}   Ctrl+C 로 종료${NC}"
echo ""

PORT=$PORT node server/index.js
