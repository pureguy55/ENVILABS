#!/bin/bash
# TeamFlow — 설치 스크립트
# 사용법: bash scripts/install.sh

set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo ""
echo -e "${CYAN}⚡ TeamFlow 설치 스크립트${NC}"
echo "=================================="
echo ""

# Node.js 버전 확인
if ! command -v node &> /dev/null; then
  echo -e "${RED}❌ Node.js가 설치되어 있지 않습니다.${NC}"
  echo "   https://nodejs.org 에서 Node.js 18 LTS 이상을 설치해주세요."
  exit 1
fi

NODE_VER=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VER" -lt 16 ]; then
  echo -e "${RED}❌ Node.js 16 이상이 필요합니다. (현재: $(node -v))${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) 확인됨${NC}"
echo -e "${GREEN}✅ npm $(npm -v) 확인됨${NC}"
echo ""

# 의존성 설치
echo -e "${CYAN}📦 의존성 설치 중...${NC}"
npm install

echo ""
echo -e "${GREEN}✅ 설치 완료!${NC}"
echo ""
echo -e "${YELLOW}📌 실행 방법:${NC}"
echo ""
echo "   bash scripts/start.sh"
echo ""
echo "   또는:"
echo ""
echo "   npm start"
echo ""
echo -e "${CYAN}   브라우저: http://localhost:4000${NC}"
echo ""
echo -e "${YELLOW}🔑 데모 계정:${NC}"
echo "   minjun@teamflow.kr / 1234 (관리자)"
echo "   suhyun@teamflow.kr / 1234 (디자이너)"
echo "   jihun@teamflow.kr  / 1234 (개발자)"
echo ""
