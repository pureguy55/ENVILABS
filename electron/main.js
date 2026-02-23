// electron/main.js — Electron desktop wrapper
const { app, BrowserWindow, Menu, Tray, shell, dialog, ipcMain, nativeTheme } = require('electron');
const path   = require('path');
const http   = require('http');
const { fork } = require('child_process');

let mainWindow = null;
let tray       = null;
let serverProc = null;

const SERVER_PORT = process.env.PORT || 4000;
const SERVER_URL  = `http://localhost:${SERVER_PORT}`;

// ── Start embedded Node server ──
function startServer() {
  // In packaged app, server/index.js is inside asar
  const serverPath = app.isPackaged
    ? path.join(process.resourcesPath, 'app.asar', 'server', 'index.js')
    : path.join(__dirname, '../server/index.js');

  const dbPath = path.join(app.getPath('userData'), 'teamflow.db');

  serverProc = fork(serverPath, [], {
    env: {
      ...process.env,
      PORT: String(SERVER_PORT),
      DB_PATH: dbPath,
      NODE_ENV: 'production',
    },
    silent: false,
  });
  serverProc.on('error', (e) => console.error('Server error:', e));
  serverProc.on('exit',  (code) => {
    if (code !== 0) console.error('Server exited with code', code);
  });
}

// ── Wait until server is ready ──
function waitForServer(cb, retries = 40) {
  http.get(SERVER_URL, () => cb())
    .on('error', () => {
      if (retries <= 0) { cb(); return; }
      setTimeout(() => waitForServer(cb, retries - 1), 400);
    });
}

// ── Create Main Window ──
function createWindow() {
  mainWindow = new BrowserWindow({
    width:  1400,
    height: 900,
    minWidth:  960,
    minHeight: 640,
    title: 'TeamFlow',
    backgroundColor: '#0d0f14',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    frame: process.platform !== 'darwin',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      spellcheck: false,
    },
    show: false,
    // Load splash immediately
    autoHideMenuBar: true,
  });

  // Show loading splash
  mainWindow.loadURL(SERVER_URL);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
  });

  mainWindow.on('closed', () => { mainWindow = null; });

  // Open external links in default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  // DevTools in development
  if (!app.isPackaged) {
    // mainWindow.webContents.openDevTools();
  }
}

// ── System Tray ──
function createTray() {
  const iconPath = path.join(__dirname, '../public/icon.png');
  try {
    const { nativeImage } = require('electron');
    const img = nativeImage.createFromPath(iconPath);
    if (img.isEmpty()) return;
    tray = new Tray(img.resize({ width: 16, height: 16 }));
  } catch {
    return;
  }
  const contextMenu = Menu.buildFromTemplate([
    { label: 'TeamFlow 열기',  click: () => { mainWindow?.show(); mainWindow?.focus(); } },
    { label: '새로고침',       click: () => mainWindow?.webContents.reload() },
    { type: 'separator' },
    { label: '대시보드',       click: () => mainWindow?.loadURL(`${SERVER_URL}/pages/dashboard.html`) },
    { label: '채팅',           click: () => mainWindow?.loadURL(`${SERVER_URL}/pages/chat.html`) },
    { type: 'separator' },
    { label: '종료',           click: () => app.quit() },
  ]);
  tray.setToolTip('TeamFlow');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => { mainWindow?.show(); mainWindow?.focus(); });
}

// ── App Menu ──
function buildMenu() {
  const template = [
    {
      label: 'TeamFlow',
      submenu: [
        { label: 'TeamFlow 소개', role: 'about' },
        { type: 'separator' },
        { label: '환경설정', accelerator: 'CmdOrCtrl+,',
          click: () => mainWindow?.loadURL(`${SERVER_URL}/pages/settings.html`) },
        { type: 'separator' },
        { label: '숨기기', role: 'hide' },
        { label: '종료',   role: 'quit', accelerator: 'CmdOrCtrl+Q' },
      ],
    },
    {
      label: '편집',
      submenu: [
        { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
        { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
      ],
    },
    {
      label: '보기',
      submenu: [
        { label: '새로고침', accelerator: 'CmdOrCtrl+R',
          click: () => mainWindow?.webContents.reload() },
        { label: '개발자 도구', accelerator: 'CmdOrCtrl+Shift+I',
          click: () => mainWindow?.webContents.openDevTools() },
        { type: 'separator' },
        { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: '창',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        { type: 'separator' },
        { label: '대시보드', accelerator: 'CmdOrCtrl+1',
          click: () => mainWindow?.loadURL(`${SERVER_URL}/pages/dashboard.html`) },
        { label: '채팅',     accelerator: 'CmdOrCtrl+2',
          click: () => mainWindow?.loadURL(`${SERVER_URL}/pages/chat.html`) },
        { label: '일정',     accelerator: 'CmdOrCtrl+3',
          click: () => mainWindow?.loadURL(`${SERVER_URL}/pages/schedule.html`) },
        { label: '공지사항', accelerator: 'CmdOrCtrl+4',
          click: () => mainWindow?.loadURL(`${SERVER_URL}/pages/notices.html`) },
      ],
    },
  ];
  if (process.platform === 'darwin') {
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  }
}

// ── IPC handlers ──
ipcMain.handle('app-version', () => app.getVersion());
ipcMain.handle('show-open-dialog', (_, opts) => dialog.showOpenDialog(mainWindow, opts));

// ── Lifecycle ──
app.whenReady().then(() => {
  nativeTheme.themeSource = 'dark';
  startServer();
  waitForServer(() => {
    createWindow();
    createTray();
    buildMenu();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
    else mainWindow?.show();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
  if (serverProc) { serverProc.kill(); serverProc = null; }
});

// Single instance lock
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}
