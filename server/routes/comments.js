// server/routes/comments.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/schema');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

function getComments(task_id, current_user_id) {
  const tops = db.prepare(`
    SELECT c.*, u.name as author_name, u.avatar_grad as author_grad
    FROM comments c JOIN users u ON u.id=c.author_id
    WHERE c.task_id=? AND c.parent_id IS NULL
    ORDER BY c.pinned DESC, c.created_at ASC
  `).all(task_id);

  for (const c of tops) {
    c.reactions = getReactions(c.id, current_user_id);
    c.replies = db.prepare(`
      SELECT c.*, u.name as author_name, u.avatar_grad as author_grad
      FROM comments c JOIN users u ON u.id=c.author_id
      WHERE c.task_id=? AND c.parent_id=?
      ORDER BY c.created_at ASC
    `).all(task_id, c.id).map(r => {
      r.reactions = getReactions(r.id, current_user_id);
      return r;
    });
  }
  return tops;
}

function getReactions(comment_id, current_user_id) {
  const rows = db.prepare('SELECT emoji, user_id FROM reactions WHERE comment_id=?').all(comment_id);
  const map = {};
  for (const r of rows) {
    if (!map[r.emoji]) map[r.emoji] = { emoji: r.emoji, users: [], mine: false };
    map[r.emoji].users.push(r.user_id);
    if (r.user_id === current_user_id) map[r.emoji].mine = true;
  }
  return Object.values(map);
}

// GET /api/comments?task_id=xxx
router.get('/', (req, res) => {
  const { task_id } = req.query;
  if (!task_id) return res.status(400).json({ error: 'task_id required' });
  res.json({ comments: getComments(task_id, req.user.id) });
});

// POST /api/comments
router.post('/', (req, res) => {
  const { task_id, text, pinned, parent_id } = req.body;
  if (!task_id || !text) return res.status(400).json({ error: 'task_id and text required' });
  const id = uuidv4();
  db.prepare('INSERT INTO comments (id,task_id,author_id,text,pinned,parent_id) VALUES (?,?,?,?,?,?)')
    .run(id, task_id, req.user.id, text, pinned ? 1 : 0, parent_id || null);

  const comment = db.prepare(`
    SELECT c.*, u.name as author_name, u.avatar_grad as author_grad
    FROM comments c JOIN users u ON u.id=c.author_id WHERE c.id=?
  `).get(id);
  comment.reactions = [];
  comment.replies   = [];
  res.status(201).json({ comment });
});

// DELETE /api/comments/:id
router.delete('/:id', (req, res) => {
  const comment = db.prepare('SELECT * FROM comments WHERE id=?').get(req.params.id);
  if (!comment) return res.status(404).json({ error: 'not found' });
  if (comment.author_id !== req.user.id) return res.status(403).json({ error: '삭제 권한이 없습니다.' });
  db.prepare('DELETE FROM comments WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// PATCH /api/comments/:id/pin
router.patch('/:id/pin', (req, res) => {
  const c = db.prepare('SELECT * FROM comments WHERE id=?').get(req.params.id);
  if (!c) return res.status(404).json({ error: 'not found' });
  db.prepare('UPDATE comments SET pinned=? WHERE id=?').run(c.pinned ? 0 : 1, req.params.id);
  res.json({ pinned: !c.pinned });
});

// POST /api/comments/:id/react
router.post('/:id/react', (req, res) => {
  const { emoji } = req.body;
  if (!emoji) return res.status(400).json({ error: 'emoji required' });
  const existing = db.prepare('SELECT * FROM reactions WHERE comment_id=? AND user_id=? AND emoji=?')
    .get(req.params.id, req.user.id, emoji);
  if (existing) {
    db.prepare('DELETE FROM reactions WHERE id=?').run(existing.id);
    res.json({ action: 'removed' });
  } else {
    db.prepare('INSERT INTO reactions (id,comment_id,user_id,emoji) VALUES (?,?,?,?)')
      .run(uuidv4(), req.params.id, req.user.id, emoji);
    res.json({ action: 'added' });
  }
});

module.exports = router;
