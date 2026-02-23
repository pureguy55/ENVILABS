// server/db/seed.js — Initial demo data
const db = require('./schema');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

function seedIfEmpty() {
  const existing = db.prepare('SELECT COUNT(*) as cnt FROM users').get();
  if (existing.cnt > 0) return;

  console.log('🌱 Seeding initial data...');

  const users = [
    { id: 'u1', name: '김민준', email: 'minjun@teamflow.kr', password: '1234', role: '관리자', avatar_grad: 'linear-gradient(135deg,#4f8ef7,#7c6af7)' },
    { id: 'u2', name: '이수현', email: 'suhyun@teamflow.kr', password: '1234', role: '디자이너', avatar_grad: 'linear-gradient(135deg,#f76a6a,#f7a06a)' },
    { id: 'u3', name: '박지훈', email: 'jihun@teamflow.kr',  password: '1234', role: '개발자',  avatar_grad: 'linear-gradient(135deg,#4fd1a0,#4f8ef7)' },
    { id: 'u4', name: '최유진', email: 'yujin@teamflow.kr',  password: '1234', role: '개발자',  avatar_grad: 'linear-gradient(135deg,#7c6af7,#4f8ef7)' },
  ];

  const insertUser = db.prepare('INSERT INTO users (id,name,email,password,role,avatar_grad) VALUES (?,?,?,?,?,?)');
  for (const u of users) {
    insertUser.run(u.id, u.name, u.email, bcrypt.hashSync(u.password, 10), u.role, u.avatar_grad);
  }

  // Projects
  const projects = [
    { id: 'p1', name: '웹사이트 리뉴얼',    emoji: '🌐', color: '#4f8ef7', status: '진행 중',  start_date: '2026-01-05', end_date: '2026-04-28', owner_id: 'u1', description: '기업 공식 홈페이지 전면 리뉴얼 프로젝트. 반응형 디자인 및 성능 최적화 포함.' },
    { id: 'p2', name: 'CRM 시스템 구축',    emoji: '📊', color: '#7c6af7', status: '진행 중',  start_date: '2026-02-01', end_date: '2026-06-30', owner_id: 'u1', description: '고객 관계 관리 시스템 신규 구축.' },
    { id: 'p3', name: '마케팅 캠페인 Q1',   emoji: '📣', color: '#4fd1a0', status: '진행 중',  start_date: '2026-01-01', end_date: '2026-03-31', owner_id: 'u2', description: '2026년 1분기 디지털 마케팅 캠페인.' },
    { id: 'p4', name: '앱 베타 테스트',     emoji: '📱', color: '#f76a6a', status: '대기',     start_date: '2026-04-01', end_date: '2026-05-15', owner_id: 'u3', description: '모바일 앱 베타 버전 테스트 및 피드백 수집.' },
  ];

  const insertProj = db.prepare('INSERT INTO projects (id,name,emoji,color,status,start_date,end_date,owner_id,description) VALUES (?,?,?,?,?,?,?,?,?)');
  const insertMember = db.prepare('INSERT INTO project_members (project_id,user_id,role) VALUES (?,?,?)');

  for (const p of projects) {
    insertProj.run(p.id, p.name, p.emoji, p.color, p.status, p.start_date, p.end_date, p.owner_id, p.description);
    ['u1','u2','u3','u4'].forEach((uid, i) => {
      insertMember.run(p.id, uid, i === 0 ? '팀장' : '팀원');
    });
  }

  // Tasks for p1
  const tasks = [
    { id:'t1', project_id:'p1', name:'요구사항 분석 및 기획서 작성', assignee_id:'u1', status:'done',   priority:'high', progress:100, due_date:'2026-01-20', description:'프로젝트 전반의 요구사항을 수집하고 상세 기획서를 작성합니다. 이해관계자 인터뷰, 경쟁사 분석, 기능 명세 포함.' },
    { id:'t2', project_id:'p1', name:'와이어프레임 설계',            assignee_id:'u2', status:'done',   priority:'high', progress:100, due_date:'2026-02-05', description:'모바일/데스크탑 반응형 와이어프레임 설계. Figma 사용.' },
    { id:'t3', project_id:'p1', name:'UI 디자인 시안 제작',          assignee_id:'u2', status:'done',   priority:'high', progress:100, due_date:'2026-02-12', description:'와이어프레임을 기반으로 고퀄리티 UI 디자인 시안을 제작합니다.' },
    { id:'t4', project_id:'p1', name:'HTML/CSS 퍼블리싱',            assignee_id:'u4', status:'doing',  priority:'high', progress:75,  due_date:'2026-02-28', description:'디자인 시안을 기반으로 반응형 HTML/CSS 퍼블리싱 작업.' },
    { id:'t5', project_id:'p1', name:'React 컴포넌트 개발',          assignee_id:'u3', status:'doing',  priority:'high', progress:50,  due_date:'2026-03-15', description:'퍼블리싱된 HTML/CSS를 React 컴포넌트로 변환.' },
    { id:'t6', project_id:'p1', name:'백엔드 API 연동',              assignee_id:'u3', status:'todo',   priority:'mid',  progress:0,   due_date:'2026-03-28', description:'REST API 연동 및 상태 관리 구현.' },
    { id:'t7', project_id:'p1', name:'QA 테스트 및 배포',            assignee_id:'u1', status:'todo',   priority:'mid',  progress:0,   due_date:'2026-04-28', description:'전체 기능 QA 테스트, 성능 최적화, 프로덕션 배포.' },
    // CRM tasks
    { id:'t8', project_id:'p2', name:'데이터베이스 설계',            assignee_id:'u3', status:'done',   priority:'high', progress:100, due_date:'2026-02-15', description:'CRM 시스템 ERD 설계 및 마이그레이션 스크립트 작성.' },
    { id:'t9', project_id:'p2', name:'고객 관리 모듈 개발',          assignee_id:'u4', status:'doing',  priority:'high', progress:60,  due_date:'2026-03-20', description:'고객 CRUD, 검색, 필터링 기능 구현.' },
    { id:'t10',project_id:'p2', name:'대시보드 UI 개발',             assignee_id:'u2', status:'todo',   priority:'mid',  progress:0,   due_date:'2026-04-10', description:'Analytics 대시보드 및 차트 컴포넌트 구현.' },
  ];

  const insertTask = db.prepare('INSERT INTO tasks (id,project_id,name,assignee_id,status,priority,progress,due_date,description,created_by) VALUES (?,?,?,?,?,?,?,?,?,?)');
  for (const t of tasks) {
    insertTask.run(t.id, t.project_id, t.name, t.assignee_id, t.status, t.priority, t.progress, t.due_date, t.description, 'u1');
  }

  // Task files
  const insertFile = db.prepare('INSERT INTO task_files (id,task_id,filename) VALUES (?,?,?)');
  insertFile.run(uuidv4(),'t1','기획서_v2.pdf');
  insertFile.run(uuidv4(),'t1','경쟁사분석.xlsx');
  insertFile.run(uuidv4(),'t2','wireframe_v1.fig');
  insertFile.run(uuidv4(),'t3','UI_design_v3.fig');
  insertFile.run(uuidv4(),'t3','디자인_가이드라인.pdf');
  insertFile.run(uuidv4(),'t4','퍼블리싱_결과_v2.zip');

  // Comments
  const insertComment = db.prepare('INSERT INTO comments (id,task_id,author_id,text,pinned,parent_id,created_at) VALUES (?,?,?,?,?,?,?)');
  insertComment.run('c1','t1','u1','요구사항 분석 완료했습니다. 기획서 v2 최종본 첨부했으니 확인해 주세요.',1,null,'2026-01-20 14:23');
  insertComment.run('c2','t1','u2','@김민준 기획서 검토했습니다! 3페이지 반응형 스펙 부분 좀 더 명확하게 작성 부탁드립니다. 모바일 브레이크포인트 기준이 없어서요.',0,null,'2026-01-20 15:10');
  insertComment.run('c2r1','t1','u1','수정했습니다! 모바일 375px, 태블릿 768px, 데스크탑 1280px 기준으로 명시했어요.',0,'c2','2026-01-20 15:45');
  insertComment.run('c2r2','t1','u2','확인했습니다 👍 이걸로 진행할게요!',0,'c2','2026-01-20 16:02');
  insertComment.run('c3','t1','u3','API 명세 관련해서 RESTful 설계 기준을 먼저 정해야 할 것 같아요.',0,null,'2026-01-21 09:30');

  insertComment.run('c4','t2','u2','와이어프레임 초안 공유합니다! Figma 링크 첨부했으니 피드백 부탁드려요 🎨',1,null,'2026-02-05 11:00');
  insertComment.run('c5','t2','u4','메인 페이지 히어로 섹션이 너무 비어보여요. 비디오 배경 추가를 고려해봐도 좋을 것 같습니다.',0,null,'2026-02-05 14:22');
  insertComment.run('c5r1','t2','u2','좋은 의견이에요! 비디오 배경으로 수정해볼게요.',0,'c5','2026-02-05 15:10');

  insertComment.run('c6','t3','u2','UI 디자인 시안 v3 완성! 컬러 팔레트와 타이포그래피 가이드라인 포함했습니다.',1,null,'2026-02-12 10:00');

  insertComment.run('c7','t4','u4','헤더, 푸터, 메인 레이아웃 퍼블리싱 완료. 진행률 약 75% 입니다!',0,null,'2026-02-20 09:15');
  insertComment.run('c8','t4','u1','@최유진 수고 많으십니다! IE11 크로스브라우징 테스트도 꼭 포함해주세요.',0,null,'2026-02-20 10:30');
  insertComment.run('c8r1','t4','u4','IE11은 grid prefix 처리가 필요해서 추가 작업이 좀 있을 것 같아요.',0,'c8','2026-02-20 11:00');

  // Reactions
  const insertReaction = db.prepare('INSERT OR IGNORE INTO reactions (id,comment_id,user_id,emoji) VALUES (?,?,?,?)');
  insertReaction.run(uuidv4(),'c1','u2','👍');
  insertReaction.run(uuidv4(),'c1','u3','👍');
  insertReaction.run(uuidv4(),'c1','u4','✅');
  insertReaction.run(uuidv4(),'c2','u1','👀');
  insertReaction.run(uuidv4(),'c4','u1','🔥');
  insertReaction.run(uuidv4(),'c4','u4','🔥');
  insertReaction.run(uuidv4(),'c6','u1','😍');
  insertReaction.run(uuidv4(),'c6','u3','😍');
  insertReaction.run(uuidv4(),'c6','u4','😍');
  insertReaction.run(uuidv4(),'c7','u1','💪');

  // Chat messages
  const insertMsg = db.prepare('INSERT INTO messages (id,project_id,sender_id,text,created_at) VALUES (?,?,?,?,?)');
  insertMsg.run(uuidv4(),'p1','u1','안녕하세요 팀원 여러분! 웹사이트 리뉴얼 프로젝트 킥오프 미팅 공지드립니다.','2026-01-05 09:00');
  insertMsg.run(uuidv4(),'p1','u2','네! 참석하겠습니다. 준비물 있나요?','2026-01-05 09:15');
  insertMsg.run(uuidv4(),'p1','u3','저도요! 화이팅입니다 💪','2026-01-05 09:20');
  insertMsg.run(uuidv4(),'p1','u1','@이수현 와이어프레임 초안 언제쯤 나올 것 같나요?','2026-01-15 14:00');
  insertMsg.run(uuidv4(),'p1','u2','이번 주 금요일까지 공유드릴게요!','2026-01-15 14:30');

  // Notices
  const insertNotice = db.prepare('INSERT INTO notices (id,title,content,author_id,created_at) VALUES (?,?,?,?,?)');
  insertNotice.run(uuidv4(),'[공지] 2026년 1분기 팀 목표 안내','안녕하세요. 2026년 1분기 팀 목표를 공유드립니다.\n\n1. 웹사이트 리뉴얼 완료 (4월 말)\n2. CRM 시스템 1차 오픈 (6월 말)\n3. 마케팅 캠페인 Q1 실행\n\n모두 화이팅입니다!','u1','2026-01-03 09:00');
  insertNotice.run(uuidv4(),'[공지] 정기 팀 미팅 일정','매주 월요일 오전 10시에 주간 팀 미팅이 진행됩니다.\nZoom 링크: https://zoom.us/j/teamflow\n\n참석 부탁드립니다.','u1','2026-01-06 10:00');

  // Schedule events
  const insertEvent = db.prepare('INSERT INTO schedule_events (id,title,description,start_date,end_date,color,project_id,created_by) VALUES (?,?,?,?,?,?,?,?)');
  insertEvent.run(uuidv4(),'웹사이트 킥오프 미팅','프로젝트 시작 미팅','2026-01-05','2026-01-05','#4f8ef7','p1','u1');
  insertEvent.run(uuidv4(),'와이어프레임 마감','','2026-02-05','2026-02-05','#7c6af7','p1','u1');
  insertEvent.run(uuidv4(),'UI 디자인 마감','','2026-02-12','2026-02-12','#f76a6a','p1','u1');
  insertEvent.run(uuidv4(),'HTML 퍼블리싱 마감','','2026-02-28','2026-02-28','#f5c842','p1','u1');
  insertEvent.run(uuidv4(),'React 개발 마감','','2026-03-15','2026-03-15','#4fd1a0','p1','u1');
  insertEvent.run(uuidv4(),'1분기 팀 회식','전체 팀 회식','2026-03-27','2026-03-27','#f76a6a',null,'u1');
  insertEvent.run(uuidv4(),'QA & 배포','최종 배포','2026-04-28','2026-04-28','#4fd1a0','p1','u1');

  // Duty records
  const insertDuty = db.prepare('INSERT INTO duty_records (id,user_id,date,type,note) VALUES (?,?,?,?,?)');
  insertDuty.run(uuidv4(),'u2','2026-02-24','재택근무','');
  insertDuty.run(uuidv4(),'u3','2026-02-25','외근','클라이언트 미팅');
  insertDuty.run(uuidv4(),'u4','2026-02-26','연차','');

  console.log('✅ Seed data inserted.');
}

module.exports = { seedIfEmpty };
