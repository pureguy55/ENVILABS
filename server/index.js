// server/index.js — Express + WebSocket server
const express    = require('express');
const http       = require('http');
const path       = require('path');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const compression= require('compression');
const WebSocket  = require('ws');
const jwt        = require('jsonwebtoken');

const db         = require('./db/schema');
const { seedIfEmpty } = require('./db/seed');
const { JWT_SECRET }  = require('./middleware/auth');

const app    = express();
const server = http.createServer(app);
const PORT   = process.env.PORT || 4000;

// ── Middleware ──
app.use(cors({ origin: '*' }));
app.use(compression());
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static (frontend) ──
const PUBLIC_DIR = path.join(__dirname, '../public');
app.use(express.static(PUBLIC_DIR));

// ── API Routes ──
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks',    require('./routes/tasks'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/chat',     require('./routes/chat'));
app.use('/api',          require('./routes/misc'));

// ── SPA Fallback ──
app.get('*', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// ── WebSocket (Real-time chat & notifications) ──
const wss = new WebSocket.Server({ server });
const clients = new Map(); // userId -> ws

wss.on('connection', (ws, req) => {
  let userId = null;

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw);

      // Auth handshake
      if (msg.type === 'auth') {
        try {
          const payload = jwt.verify(msg.token, JWT_SECRET);
          userId = payload.id;
          clients.set(userId, ws);
          ws.send(JSON.stringify({ type: 'auth_ok', userId }));
        } catch { ws.close(); }
        return;
      }

      if (!userId) return;

      // Chat message broadcast
      if (msg.type === 'chat') {
        const { v4: uuidv4 } = require('uuid');
        const id  = uuidv4();
        const now = new Date().toISOString().slice(0,16).replace('T',' ');
        db.prepare('INSERT INTO messages (id,project_id,sender_id,text,created_at) VALUES (?,?,?,?,?)')
          .run(id, msg.project_id || null, userId, msg.text, now);

        const sender = db.prepare('SELECT id,name,avatar_grad FROM users WHERE id=?').get(userId);
        const broadcast = JSON.stringify({
          type: 'chat',
          message: { id, project_id: msg.project_id, sender_id: userId,
            sender_name: sender.name, sender_grad: sender.avatar_grad,
            text: msg.text, created_at: now }
        });

        wss.clients.forEach(c => {
          if (c.readyState === WebSocket.OPEN) c.send(broadcast);
        });
        return;
      }

      // Notification broadcast
      if (msg.type === 'notify') {
        const targetWs = clients.get(msg.target_user_id);
        if (targetWs && targetWs.readyState === WebSocket.OPEN) {
          targetWs.send(JSON.stringify({ type: 'notification', text: msg.text }));
        }
      }

    } catch (e) { /* ignore parse errors */ }
  });

  ws.on('close', () => {
    if (userId) clients.delete(userId);
  });
});

// ── Start ──
seedIfEmpty();

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 TeamFlow Server running on http://localhost:${PORT}`);
  console.log(`   WebSocket: ws://localhost:${PORT}`);
  console.log(`   Press Ctrl+C to stop\n`);
});

module.exports = { app, server };
