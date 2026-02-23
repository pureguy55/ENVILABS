// public/js/api.js — Centralized API client

const API_BASE = window.location.origin;
const WS_URL   = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}`;

// ── Token Management ──
const Auth = {
  getToken()  { return localStorage.getItem('tf_token'); },
  setToken(t) { localStorage.setItem('tf_token', t); },
  removeToken(){ localStorage.removeItem('tf_token'); localStorage.removeItem('tf_user'); },
  getUser()   { try { return JSON.parse(localStorage.getItem('tf_user')); } catch { return null; } },
  setUser(u)  { localStorage.setItem('tf_user', JSON.stringify(u)); },
  isLoggedIn(){ return !!this.getToken(); },
};

// ── HTTP Client ──
async function apiFetch(path, opts = {}) {
  const token = Auth.getToken();
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...opts, headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  if (res.status === 401) {
    Auth.removeToken();
    window.location.href = '/pages/login.html';
    return;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

const api = {
  // Auth
  login:    (body) => apiFetch('/api/auth/login',    { method:'POST', body }),
  register: (body) => apiFetch('/api/auth/register', { method:'POST', body }),
  me:       ()     => apiFetch('/api/auth/me'),

  // Projects
  getProjects:     ()       => apiFetch('/api/projects'),
  getProject:      (id)     => apiFetch(`/api/projects/${id}`),
  createProject:   (body)   => apiFetch('/api/projects',     { method:'POST', body }),
  updateProject:   (id, b)  => apiFetch(`/api/projects/${id}`,{ method:'PUT',  body: b }),
  deleteProject:   (id)     => apiFetch(`/api/projects/${id}`,{ method:'DELETE' }),
  addMember:       (id, b)  => apiFetch(`/api/projects/${id}/members`, { method:'POST', body: b }),

  // Tasks
  getTasks:    (proj_id) => apiFetch(`/api/tasks?project_id=${proj_id}`),
  createTask:  (body)    => apiFetch('/api/tasks',      { method:'POST', body }),
  updateTask:  (id, b)   => apiFetch(`/api/tasks/${id}`,{ method:'PUT',  body: b }),
  deleteTask:  (id)      => apiFetch(`/api/tasks/${id}`,{ method:'DELETE' }),

  // Comments
  getComments:   (task_id) => apiFetch(`/api/comments?task_id=${task_id}`),
  postComment:   (body)    => apiFetch('/api/comments',          { method:'POST', body }),
  deleteComment: (id)      => apiFetch(`/api/comments/${id}`,   { method:'DELETE' }),
  pinComment:    (id)      => apiFetch(`/api/comments/${id}/pin`,{ method:'PATCH' }),
  reactComment:  (id, emoji) => apiFetch(`/api/comments/${id}/react`,{ method:'POST', body:{ emoji } }),

  // Chat
  getChat:  (proj_id) => apiFetch(`/api/chat?project_id=${proj_id}`),
  postChat: (body)    => apiFetch('/api/chat', { method:'POST', body }),

  // Misc
  getUsers:    ()         => apiFetch('/api/users'),
  updateMe:    (body)     => apiFetch('/api/users/me', { method:'PUT', body }),

  getNotices:    ()       => apiFetch('/api/notices'),
  postNotice:    (body)   => apiFetch('/api/notices',      { method:'POST', body }),
  deleteNotice:  (id)     => apiFetch(`/api/notices/${id}`,{ method:'DELETE' }),

  getSchedule:   (y, m)   => apiFetch(`/api/schedule?year=${y}&month=${m}`),
  postSchedule:  (body)   => apiFetch('/api/schedule',     { method:'POST', body }),
  deleteSchedule:(id)     => apiFetch(`/api/schedule/${id}`,{ method:'DELETE' }),

  getDuty:       (month)  => apiFetch(`/api/duty?month=${month}`),
  postDuty:      (body)   => apiFetch('/api/duty',         { method:'POST', body }),
  deleteDuty:    (id)     => apiFetch(`/api/duty/${id}`,   { method:'DELETE' }),
};

// ── WebSocket ──
let ws = null;
let wsCallbacks = {};

function wsConnect() {
  const token = Auth.getToken();
  if (!token) return;
  ws = new WebSocket(WS_URL);
  ws.onopen = () => {
    ws.send(JSON.stringify({ type: 'auth', token }));
  };
  ws.onmessage = (e) => {
    try {
      const msg = JSON.parse(e.data);
      const cbs = wsCallbacks[msg.type] || [];
      cbs.forEach(cb => cb(msg));
    } catch {}
  };
  ws.onclose = () => { setTimeout(wsConnect, 3000); };
  ws.onerror = () => { ws.close(); };
}

function wsOn(type, cb)  {
  if (!wsCallbacks[type]) wsCallbacks[type] = [];
  wsCallbacks[type].push(cb);
}
function wsOff(type, cb) {
  wsCallbacks[type] = (wsCallbacks[type] || []).filter(c => c !== cb);
}
function wsSend(data) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}

// ── Toast ──
let toastTimer;
function showToast(icon, msg, type = '') {
  const el  = document.getElementById('toast');
  if (!el) return;
  document.getElementById('toast-icon').textContent = icon;
  document.getElementById('toast-msg').textContent  = msg;
  el.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

// ── Helpers ──
function escHtml(s) {
  return String(s || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function formatDate(d) {
  if (!d) return '—';
  return d.slice(0, 10);
}

function dueStatus(due, status) {
  if (status === 'done') return { cls: 'ok', text: '완료' };
  const today = new Date('2026-02-23');
  const dd    = new Date(due);
  const diff  = Math.round((dd - today) / 86400000);
  if (diff < 0)  return { cls: 'overdue', text: `D+${Math.abs(diff)} 초과` };
  if (diff === 0) return { cls: 'soon',   text: 'D-Day' };
  if (diff <= 7)  return { cls: 'soon',   text: `D-${diff}` };
  return { cls: 'ok', text: `D-${diff}` };
}

function progColor(p) {
  return p >= 80 ? 'var(--success)' : p >= 40 ? 'var(--accent)' : 'var(--accent3)';
}

function formatCommentText(text) {
  return escHtml(text)
    .replace(/@(\S+)/g,       '<span class="mention" style="color:var(--accent);font-weight:600;cursor:pointer">@$1</span>')
    .replace(/`([^`]+)`/g,    '<code style="background:var(--surface3);padding:1px 5px;border-radius:4px;font-size:12px;font-family:monospace;color:var(--success)">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g,     '<em>$1</em>');
}

function timeAgo(dateStr) {
  const now  = Date.now();
  const then = new Date(dateStr.replace(' ','T')).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60)    return '방금 전';
  if (diff < 3600)  return `${Math.floor(diff/60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff/3600)}시간 전`;
  return dateStr.slice(0,10);
}

// ── Guard: redirect if not logged in ──
function requireLogin() {
  if (!Auth.isLoggedIn()) {
    window.location.href = '/pages/login.html';
    return false;
  }
  return true;
}

// ── Render sidebar project list ──
function renderSidebarProjects(projects, currentProjectId) {
  const el = document.getElementById('sidebar-proj-list');
  if (!el) return;
  el.innerHTML = projects.map(p => `
    <div class="sidebar-proj-item ${p.id === currentProjectId ? 'active' : ''}"
      onclick="location.href='/pages/project.html?id=${p.id}'">
      <div class="sidebar-proj-dot" style="background:${p.color}"></div>
      <span class="nav-label">${escHtml(p.name)}</span>
    </div>`).join('');
}

// ── Render sidebar user ──
function renderSidebarUser(user) {
  const el = document.getElementById('sidebar-user');
  if (!el || !user) return;
  el.innerHTML = `
    <div class="s-avatar" style="background:${user.avatar_grad}">${user.name[0]}</div>
    <div class="user-info">
      <div class="user-name">${escHtml(user.name)}</div>
      <div class="user-role">${escHtml(user.role)}</div>
    </div>
    <span style="color:var(--text3);font-size:14px;cursor:pointer" onclick="location.href='/pages/settings.html'">⚙</span>`;
}

// ── Chat badge count (from localStorage) ──
function getChatBadge() { return parseInt(localStorage.getItem('tf_chat_badge') || '0'); }
function clearChatBadge() { localStorage.setItem('tf_chat_badge','0'); renderNavBadge(); }
function incChatBadge()  { const n = getChatBadge() + 1; localStorage.setItem('tf_chat_badge', n); renderNavBadge(); }
function renderNavBadge() {
  const el = document.getElementById('nav-badge-chat');
  if (!el) return;
  const n = getChatBadge();
  el.textContent = n; el.style.display = n > 0 ? '' : 'none';
}
