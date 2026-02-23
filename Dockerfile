# TeamFlow Dockerfile
FROM node:20-alpine

WORKDIR /app

# 의존성 먼저 복사 (캐시 최적화)
COPY package*.json ./
RUN npm ci --only=production

# 소스 복사
COPY server/ ./server/
COPY public/ ./public/

# 데이터 디렉토리
RUN mkdir -p /app/data

# 포트 노출
EXPOSE 4000

# 환경 변수
ENV PORT=4000
ENV DB_PATH=/app/data/teamflow.db

# 실행
CMD ["node", "server/index.js"]
