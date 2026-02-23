# ⚡ TeamFlow — 팀 협업 프로젝트 관리 플랫폼

> 프로젝트 관리 · 실시간 채팅 · 댓글 & 멘션 · 일정 · 복무관리를 하나의 앱에서

---

## 📸 주요 기능

| 기능 | 설명 |
|------|------|
| 🏠 **대시보드** | 프로젝트 현황, 진행률, 최근 활동 한눈에 |
| 📁 **프로젝트 관리** | 프로젝트 생성·수정·삭제, 멤버 초대 |
| 📋 **업무(Task) 관리** | 상태/우선순위별 필터·그룹화, 체크박스 완료 처리 |
| 💬 **댓글 & 답글** | 핀 고정, 이모지 반응, @멘션 자동완성, Ctrl+Enter 전송 |
| 🌐 **실시간 채팅** | WebSocket 기반 프로젝트별 채팅방 |
| 📢 **공지사항** | 팀 공지 작성·조회·삭제 |
| 📅 **일정 관리** | 월별 캘린더, 일정 추가·삭제 |
| 📋 **복무관리** | 정상근무/재택/연차/외근 기록 |
| 👥 **팀원 관리** | 전체 멤버 조회 |
| ⚙ **설정** | 프로필 수정, 로그아웃 |

---

## 🚀 설치 및 실행

### 요구사항

- **Node.js** 18 이상 (LTS 권장) → [nodejs.org](https://nodejs.org)
- **npm** 9 이상 (Node.js 설치 시 포함)

### 1. 프로젝트 클론 또는 다운로드

```bash
git clone <repo-url> teamflow
cd teamflow
```

또는 ZIP 파일을 압축 해제 후:

```bash
cd teamflow
```

### 2. 의존성 설치

```bash
npm install
```

### 3. 서버 실행

```bash
npm start
```

실행 성공 시:

```
🚀 TeamFlow Server running on http://localhost:4000
   WebSocket: ws://localhost:4000
   Press Ctrl+C to stop
```

### 4. 브라우저에서 열기

```
http://localhost:4000
```

자동으로 로그인 페이지로 이동합니다.

---

## 🔑 데모 계정

| 이메일 | 비밀번호 | 역할 |
|--------|----------|------|
| `minjun@teamflow.kr` | `1234` | 관리자 |
| `suhyun@teamflow.kr` | `1234` | 디자이너 |
| `jihun@teamflow.kr`  | `1234` | 개발자 |
| `yujin@teamflow.kr`  | `1234` | 개발자 |

---

## 🗂 프로젝트 구조

```
teamflow/
├── server/                 # Node.js + Express 백엔드
│   ├── index.js            # 서버 진입점 (Express + WebSocket)
│   ├── db/
│   │   ├── schema.js       # SQLite 스키마 (better-sqlite3)
│   │   └── seed.js         # 초기 데모 데이터
│   ├── routes/
│   │   ├── auth.js         # 로그인 / 회원가입 / 인증
│   │   ├── projects.js     # 프로젝트 CRUD + 멤버
│   │   ├── tasks.js        # 업무 CRUD
│   │   ├── comments.js     # 댓글 + 이모지 반응
│   │   ├── chat.js         # 채팅 메시지
│   │   └── misc.js         # 공지/일정/복무/유저
│   └── middleware/
│       └── auth.js         # JWT 인증 미들웨어
├── public/                 # 프론트엔드 정적 파일
│   ├── index.html          # 진입점 (로그인 상태 확인 후 리다이렉트)
│   ├── css/
│   │   └── main.css        # 다크 테마 전역 스타일
│   ├── js/
│   │   └── api.js          # REST API 클라이언트 + WebSocket + 유틸
│   └── pages/
│       ├── login.html      # 로그인 / 회원가입
│       ├── dashboard.html  # 대시보드
│       ├── project.html    # 프로젝트 상세 + 업무 + 댓글
│       ├── chat.html       # 채팅
│       ├── notices.html    # 공지사항
│       ├── schedule.html   # 일정 관리 (캘린더)
│       ├── duty.html       # 복무관리
│       ├── members.html    # 팀원 관리
│       └── settings.html   # 설정
├── electron/               # (선택) Electron 데스크탑 앱 래퍼
│   ├── main.js
│   └── preload.js
├── data/                   # 자동 생성 — SQLite DB 저장 위치
│   └── teamflow.db
├── package.json
└── README.md
```

---

## ⚙️ 환경 변수 (선택)

`.env` 파일을 프로젝트 루트에 만들거나 실행 시 지정할 수 있습니다:

| 변수 | 기본값 | 설명 |
|------|--------|------|
| `PORT` | `4000` | HTTP 서버 포트 |
| `JWT_SECRET` | `teamflow-secret-2026` | JWT 서명 시크릿 (운영 시 반드시 변경) |
| `DB_PATH` | `./data/teamflow.db` | SQLite DB 파일 경로 |

### 환경 변수 설정 예시

```bash
# macOS / Linux
PORT=5000 JWT_SECRET=my-secret npm start

# Windows PowerShell
$env:PORT=5000; $env:JWT_SECRET="my-secret"; npm start

# .env 파일 사용 (dotenv 설치 필요: npm install dotenv)
```

---

## 🛠 개발 모드 실행

```bash
npm run dev
```

소스 변경 시 자동 재시작을 원하면 `nodemon` 설치:

```bash
npm install -g nodemon
nodemon server/index.js
```

---

## 🖥 Electron 데스크탑 앱 (선택)

### 개발 모드로 실행

```bash
npm run electron-dev
```

### 배포 빌드

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux (AppImage + deb)
npm run build:linux
```

빌드 결과물은 `dist/` 폴더에 생성됩니다.

> **주의**: Electron 빌드는 각 OS에서 실행해야 합니다. (Windows 빌드 → Windows에서)

---

## 🐳 Docker로 실행 (선택)

```bash
# 이미지 빌드
docker build -t teamflow .

# 컨테이너 실행
docker run -d -p 4000:4000 -v $(pwd)/data:/app/data --name teamflow teamflow

# 브라우저에서 접속
open http://localhost:4000
```

---

## 📡 API 엔드포인트 요약

### 인증
| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/auth/login` | 로그인 |
| POST | `/api/auth/register` | 회원가입 |
| GET  | `/api/auth/me` | 내 정보 조회 |

### 프로젝트
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET    | `/api/projects` | 내 프로젝트 목록 |
| POST   | `/api/projects` | 프로젝트 생성 |
| GET    | `/api/projects/:id` | 프로젝트 상세 |
| PUT    | `/api/projects/:id` | 프로젝트 수정 |
| DELETE | `/api/projects/:id` | 프로젝트 삭제 |
| POST   | `/api/projects/:id/members` | 멤버 추가 |

### 업무(Task)
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET    | `/api/tasks?project_id=` | 업무 목록 |
| POST   | `/api/tasks` | 업무 생성 |
| GET    | `/api/tasks/:id` | 업무 상세 |
| PUT    | `/api/tasks/:id` | 업무 수정 |
| DELETE | `/api/tasks/:id` | 업무 삭제 |

### 댓글
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET    | `/api/comments?task_id=` | 댓글 목록 |
| POST   | `/api/comments` | 댓글 작성 |
| DELETE | `/api/comments/:id` | 댓글 삭제 |
| PATCH  | `/api/comments/:id/pin` | 댓글 핀 토글 |
| POST   | `/api/comments/:id/react` | 이모지 반응 |

### 채팅
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET    | `/api/chat?project_id=` | 채팅 메시지 |
| POST   | `/api/chat` | 메시지 전송 (REST fallback) |
| WS     | `ws://localhost:4000` | 실시간 채팅 (WebSocket) |

---

## 🔒 보안 참고사항

운영 환경 배포 시:
1. `JWT_SECRET` 환경 변수를 강력한 랜덤 문자열로 설정
2. `helmet`, `cors` 설정을 적절히 제한
3. HTTPS(TLS) 적용 권장
4. SQLite 대신 PostgreSQL/MySQL 마이그레이션 고려

---

## 📦 기술 스택

**백엔드**
- Node.js + Express 4
- better-sqlite3 (SQLite)
- jsonwebtoken (JWT 인증)
- bcryptjs (비밀번호 해싱)
- ws (WebSocket)
- helmet, cors, compression, morgan

**프론트엔드**
- Vanilla HTML/CSS/JavaScript (SPA 방식)
- Google Fonts: Syne, Noto Sans KR
- 다크 테마 CSS 변수 기반 디자인 시스템

**선택 (데스크탑)**
- Electron 28
- electron-builder (패키징)

---

## 📄 라이선스

MIT License © 2026 TeamFlow
