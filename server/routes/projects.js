// server/routes/projects.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/schema');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// GET /api/projects
router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT p.*, u.name as owner_name,
      (SELECT COUNT(*) FROM tasks WHERE project_id=p.id) as task_count,
      (SELECT COUNT(*) FROM tasks WHERE project_id=p.id AND status='done') as done_count,
      (SELECT COUNT(*) FROM project_members WHERE project_id=p.id) as member_count
    FROM projects p
    JOIN project_members pm ON pm.project_id=p.id
    LEFT JOIN users u ON u.id=p.owner_id
    WHERE pm.user_id=?
    ORDER BY p.created_at DESC
  `).all(req.user.id);

  res.json({ projects: rows });
});

// POST /api/projects
router.post('/', (req, res) => {
  const { name, description, emoji, color, start_date, end_date } = req.body;
  if (!name) return res.status(400).json({ error: '프로젝트명을 입력하세요.' });
  const id = uuidv4();
  db.prepare('INSERT INTO projects (id,name,description,emoji,color,start_date,end_date,owner_id) VALUES (?,?,?,?,?,?,?,?)')
    .run(id, name, description||'', emoji||'📁', color||'#4f8ef7', start_date||null, end_date||null, req.user.id);
  db.prepare('INSERT INTO project_members (project_id,user_id,role) VALUES (?,?,?)').run(id, req.user.id, '팀장');
  const project = db.prepare('SELECT * FROM projects WHERE id=?').get(id);
  res.status(201).json({ project });
});

// GET /api/projects/:id
router.get('/:id', (req, res) => {
  const project = db.prepare(`
    SELECT p.*, u.name as owner_name
    FROM projects p LEFT JOIN users u ON u.id=p.owner_id
    WHERE p.id=?
  `).get(req.params.id);
  if (!project) return res.status(404).json({ error: '프로젝트를 찾을 수 없습니다.' });

  const members = db.prepare(`
    SELECT u.id, u.name, u.role, u.avatar_grad, pm.role as proj_role
    FROM project_members pm JOIN users u ON u.id=pm.user_id
    WHERE pm.project_id=?
  `).all(req.params.id);

  res.json({ project, members });
});

// PUT /api/projects/:id
router.put('/:id', (req, res) => {
  const { name, description, emoji, color, status, start_date, end_date } = req.body;
  db.prepare('UPDATE projects SET name=?,description=?,emoji=?,color=?,status=?,start_date=?,end_date=? WHERE id=?')
    .run(name, description, emoji, color, status, start_date, end_date, req.params.id);
  res.json({ ok: true });
});

// DELETE /api/projects/:id
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM projects WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// POST /api/projects/:id/members
router.post('/:id/members', (req, res) => {
  const { email } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if (!user) return res.status(404).json({ error: '해당 이메일의 사용자를 찾을 수 없습니다.' });
  try {
    db.prepare('INSERT INTO project_members (project_id,user_id,role) VALUES (?,?,?)').run(req.params.id, user.id, '팀원');
    res.json({ user: { id:user.id, name:user.name, role:user.role, avatar_grad:user.avatar_grad } });
  } catch { res.status(409).json({ error: '이미 프로젝트 멤버입니다.' }); }
});

module.exports = router;
