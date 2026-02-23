// server/routes/tasks.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/schema');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// GET /api/tasks?project_id=xxx
router.get('/', (req, res) => {
  const { project_id } = req.query;
  if (!project_id) return res.status(400).json({ error: 'project_id required' });

  const tasks = db.prepare(`
    SELECT t.*, u.name as assignee_name, u.avatar_grad as assignee_grad,
      (SELECT COUNT(*) FROM comments WHERE task_id=t.id AND parent_id IS NULL) as comment_count,
      (SELECT COUNT(*) FROM comments WHERE task_id=t.id AND parent_id IS NOT NULL) as reply_count
    FROM tasks t
    LEFT JOIN users u ON u.id=t.assignee_id
    WHERE t.project_id=?
    ORDER BY t.created_at ASC
  `).all(project_id);

  // files per task
  for (const t of tasks) {
    t.files = db.prepare('SELECT filename FROM task_files WHERE task_id=?').all(t.id).map(f => f.filename);
  }

  res.json({ tasks });
});

// POST /api/tasks
router.post('/', (req, res) => {
  const { project_id, name, description, status, priority, progress, assignee_id, due_date } = req.body;
  if (!project_id || !name) return res.status(400).json({ error: 'project_id and name required' });
  const id = uuidv4();
  db.prepare(`INSERT INTO tasks (id,project_id,name,description,status,priority,progress,assignee_id,due_date,created_by)
    VALUES (?,?,?,?,?,?,?,?,?,?)`)
    .run(id, project_id, name, description||'', status||'todo', priority||'mid', progress||0, assignee_id||null, due_date||null, req.user.id);
  const task = db.prepare('SELECT t.*, u.name as assignee_name, u.avatar_grad as assignee_grad FROM tasks t LEFT JOIN users u ON u.id=t.assignee_id WHERE t.id=?').get(id);
  task.files = [];
  res.status(201).json({ task });
});

// GET /api/tasks/:id
router.get('/:id', (req, res) => {
  const task = db.prepare(`
    SELECT t.*, u.name as assignee_name, u.avatar_grad as assignee_grad
    FROM tasks t LEFT JOIN users u ON u.id=t.assignee_id WHERE t.id=?
  `).get(req.params.id);
  if (!task) return res.status(404).json({ error: 'not found' });
  task.files = db.prepare('SELECT filename FROM task_files WHERE task_id=?').all(task.id).map(f => f.filename);
  res.json({ task });
});

// PUT /api/tasks/:id
router.put('/:id', (req, res) => {
  const { name, description, status, priority, progress, assignee_id, due_date } = req.body;
  db.prepare(`UPDATE tasks SET name=?,description=?,status=?,priority=?,progress=?,assignee_id=?,due_date=?,updated_at=datetime('now','localtime') WHERE id=?`)
    .run(name, description, status, priority, progress, assignee_id, due_date, req.params.id);
  res.json({ ok: true });
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM tasks WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
