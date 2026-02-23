// server/routes/misc.js  — notices, schedule, duty, users
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/schema');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// ── USERS ──
router.get('/users', (req, res) => {
  const users = db.prepare('SELECT id,name,email,role,avatar_grad,created_at FROM users').all();
  res.json({ users });
});

router.put('/users/me', (req, res) => {
  const { name, role } = req.body;
  db.prepare('UPDATE users SET name=?, role=? WHERE id=?').run(name, role, req.user.id);
  res.json({ ok: true });
});

// ── NOTICES ──
router.get('/notices', (req, res) => {
  const notices = db.prepare(`
    SELECT n.*, u.name as author_name, u.avatar_grad as author_grad
    FROM notices n JOIN users u ON u.id=n.author_id
    ORDER BY n.created_at DESC
  `).all();
  res.json({ notices });
});

router.post('/notices', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'title and content required' });
  const id = uuidv4();
  db.prepare('INSERT INTO notices (id,title,content,author_id) VALUES (?,?,?,?)').run(id, title, content, req.user.id);
  const notice = db.prepare('SELECT n.*, u.name as author_name FROM notices n JOIN users u ON u.id=n.author_id WHERE n.id=?').get(id);
  res.status(201).json({ notice });
});

router.delete('/notices/:id', (req, res) => {
  db.prepare('DELETE FROM notices WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ── SCHEDULE ──
router.get('/schedule', (req, res) => {
  const { year, month } = req.query;
  let events;
  if (year && month) {
    const prefix = `${year}-${String(month).padStart(2,'0')}`;
    events = db.prepare(`
      SELECT e.*, u.name as creator_name, p.name as project_name, p.color as project_color
      FROM schedule_events e
      LEFT JOIN users u ON u.id=e.created_by
      LEFT JOIN projects p ON p.id=e.project_id
      WHERE e.start_date LIKE ?
      ORDER BY e.start_date ASC
    `).all(`${prefix}%`);
  } else {
    events = db.prepare(`
      SELECT e.*, u.name as creator_name, p.name as project_name, p.color as project_color
      FROM schedule_events e
      LEFT JOIN users u ON u.id=e.created_by
      LEFT JOIN projects p ON p.id=e.project_id
      ORDER BY e.start_date ASC
    `).all();
  }
  res.json({ events });
});

router.post('/schedule', (req, res) => {
  const { title, description, start_date, end_date, color, project_id } = req.body;
  if (!title || !start_date) return res.status(400).json({ error: 'title and start_date required' });
  const id = uuidv4();
  db.prepare('INSERT INTO schedule_events (id,title,description,start_date,end_date,color,project_id,created_by) VALUES (?,?,?,?,?,?,?,?)')
    .run(id, title, description||'', start_date, end_date||null, color||'#4f8ef7', project_id||null, req.user.id);
  res.status(201).json({ id });
});

router.delete('/schedule/:id', (req, res) => {
  db.prepare('DELETE FROM schedule_events WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ── DUTY ──
router.get('/duty', (req, res) => {
  const { month } = req.query;
  let rows;
  if (month) {
    rows = db.prepare(`
      SELECT d.*, u.name as user_name, u.avatar_grad
      FROM duty_records d JOIN users u ON u.id=d.user_id
      WHERE d.date LIKE ?
      ORDER BY d.date ASC, u.name ASC
    `).all(`${month}%`);
  } else {
    rows = db.prepare(`
      SELECT d.*, u.name as user_name, u.avatar_grad
      FROM duty_records d JOIN users u ON u.id=d.user_id
      ORDER BY d.date ASC
    `).all();
  }
  res.json({ records: rows });
});

router.post('/duty', (req, res) => {
  const { date, type, note } = req.body;
  if (!date || !type) return res.status(400).json({ error: 'date and type required' });
  const existing = db.prepare('SELECT id FROM duty_records WHERE user_id=? AND date=?').get(req.user.id, date);
  if (existing) {
    db.prepare('UPDATE duty_records SET type=?,note=? WHERE id=?').run(type, note||'', existing.id);
    return res.json({ ok: true, updated: true });
  }
  db.prepare('INSERT INTO duty_records (id,user_id,date,type,note) VALUES (?,?,?,?,?)')
    .run(uuidv4(), req.user.id, date, type, note||'');
  res.status(201).json({ ok: true });
});

router.delete('/duty/:id', (req, res) => {
  db.prepare('DELETE FROM duty_records WHERE id=? AND user_id=?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

module.exports = router;
