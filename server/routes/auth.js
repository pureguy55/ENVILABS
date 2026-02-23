// server/routes/auth.js
const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/schema');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: '이메일과 비밀번호를 입력하세요.' });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role, avatar_grad: user.avatar_grad },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar_grad: user.avatar_grad } });
});

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: '모든 필드를 입력하세요.' });

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: '이미 사용 중인 이메일입니다.' });

  const id = uuidv4();
  const grads = [
    'linear-gradient(135deg,#4f8ef7,#7c6af7)',
    'linear-gradient(135deg,#f76a6a,#f7a06a)',
    'linear-gradient(135deg,#4fd1a0,#4f8ef7)',
    'linear-gradient(135deg,#7c6af7,#f76a6a)',
    'linear-gradient(135deg,#f5c842,#f76a6a)',
  ];
  const avatar_grad = grads[Math.floor(Math.random() * grads.length)];

  db.prepare('INSERT INTO users (id,name,email,password,role,avatar_grad) VALUES (?,?,?,?,?,?)')
    .run(id, name, email, bcrypt.hashSync(password, 10), role || '팀원', avatar_grad);

  const token = jwt.sign({ id, name, email, role: role || '팀원', avatar_grad }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id, name, email, role: role || '팀원', avatar_grad } });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  const auth = req.headers['authorization'];
  if (!auth) return res.status(401).json({ error: 'No token' });
  try {
    const payload = jwt.verify(auth.slice(7), JWT_SECRET);
    const user = db.prepare('SELECT id,name,email,role,avatar_grad,created_at FROM users WHERE id=?').get(payload.id);
    res.json({ user });
  } catch { res.status(401).json({ error: 'Invalid token' }); }
});

module.exports = router;
