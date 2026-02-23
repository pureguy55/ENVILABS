// server/routes/chat.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/schema');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// GET /api/chat?project_id=xxx
router.get('/', (req, res) => {
  const { project_id } = req.query;
  const messages = db.prepare(`
    SELECT m.*, u.name as sender_name, u.avatar_grad as sender_grad
    FROM messages m JOIN users u ON u.id=m.sender_id
    WHERE m.project_id=?
    ORDER BY m.created_at ASC
    LIMIT 100
  `).all(project_id || null);
  res.json({ messages });
});

// POST /api/chat
router.post('/', (req, res) => {
  const { project_id, text } = req.body;
  if (!text) return res.status(400).json({ error: 'text required' });
  const id = uuidv4();
  const now = new Date().toISOString().slice(0,16).replace('T',' ');
  db.prepare('INSERT INTO messages (id,project_id,sender_id,text,created_at) VALUES (?,?,?,?,?)')
    .run(id, project_id||null, req.user.id, text, now);
  const msg = db.prepare(`
    SELECT m.*, u.name as sender_name, u.avatar_grad as sender_grad
    FROM messages m JOIN users u ON u.id=m.sender_id WHERE m.id=?
  `).get(id);
  res.status(201).json({ message: msg });
});

module.exports = router;
