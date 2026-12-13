'use strict';

const { app, BrowserWindow, ipcMain, Tray, Menu, screen, nativeImage } = require('electron');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { execFile, spawn } = require('child_process');
const { UsageMonitor, loadSettings, saveSettings } = require('./usage-monitor');

const HOOK_PORT = 47821;
const RUN_REG_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
const RUN_REG_NAME = 'GeminiBalancePetWatcher';
const WATCHER_VBS = path.join(__dirname, 'antigravity-watcher.vbs');
const EMPTY_SHAPE = [{ x: 0, y: 0, width: 1, height: 1 }];

// === Crucial Windows stability & audio switches (before app ready) ===
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (process.platform === 'win32') {
  const disabled = app.commandLine.getSwitchValue('disable-features').split(',').filter(Boolean);
  app.commandLine.appendSwitch('disable-features', [...new Set([...disabled, 'CalculateNativeWinOcclusion'])].join(','));
  app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
}

let mainWindow = null;
let tray = null;
let hookServer = null;
let pollTimer = null;
let hostWatchTimer = null;
let hasShownWindow = false;
let viewport = { x: 0, y: 0, width: 1920, height: 1040 };
let lastAppliedShape = EMPTY_SHAPE;
let lastShapeKey = '';
let lastStateDigest = '';
let sawHostAlive = process.argv.includes('--from-watcher');
let hostMissStreak = 0;
let agentStatus = { state: 'idle', label: '待命中', lastEventTs: 0, model: '' };
const monitor = new UsageMonitor();

if (!app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

app.on('second-instance', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (!mainWindow.isVisible()) mainWindow.show();
    mainWindow.setAlwaysOnTop(loadSettings().alwaysOnTop !== false, 'screen-saver');
    mainWindow.webContents.invalidate();
  }
});

// === Follow-Antigravity Startup Registry & Process Watcher ===
function applyFollowAntigravity(enabled) {
  if (process.platform !== 'win32') return;
  if (enabled) {
    const cmd = `wscript.exe "${WATCHER_VBS}"`;
    execFile('reg.exe', ['add', RUN_REG_KEY, '/v', RUN_REG_NAME, '/t', 'REG_SZ', '/d', cmd, '/f'], { windowsHide: true }, () => {});
    // Ensure watcher is active right now so future restarts of Antigravity auto-launch the pet
    if (fs.existsSync(WATCHER_VBS)) {
      try {
        const child = spawn('wscript.exe', [WATCHER_VBS], { detached: true, stdio: 'ignore', windowsHide: true });
        child.unref();
      } catch (_) {}
    }
  } else {
    execFile('reg.exe', ['delete', RUN_REG_KEY, '/v', RUN_REG_NAME, '/f'], { windowsHide: true }, () => {});
  }
}

function checkAntigravityAlive(cb) {
  if (process.platform !== 'win32') { cb(true); return; }
  execFile('tasklist.exe', ['/FI', 'IMAGENAME eq Antigravity.exe', '/NH'], { windowsHide: true, timeout: 3000 }, (err, stdout) => {
    if (err) { cb(true); return; } // fail-safe: don't quit on transient tasklist error
    const alive = String(stdout || '').toLowerCase().includes('antigravity.exe');
    cb(alive);
  });
}

function startHostMonitor() {
  if (hostWatchTimer) clearInterval(hostWatchTimer);
  hostWatchTimer = setInterval(() => {
    const s = loadSettings();
    if (s.followAntigravity === false) {
      hostMissStreak = 0;
      return;
    }
    checkAntigravityAlive(alive => {
      if (alive) {
        sawHostAlive = true;
        hostMissStreak = 0;
      } else if (sawHostAlive) {
        hostMissStreak += 1;
        // 2 consecutive misses (~8s) -> Antigravity closed -> exit cleanly together!
        if (hostMissStreak >= 2) {
          app.isQuiting = true;
          app.quit();
        }
      }
    });
  }, 4000);
}

// === Native Window Shape (exact clickable/visible rects, rest of desktop 100% passthrough!) ===
function validateShapeRects(rects, bounds) {
  if (!Array.isArray(rects) || !bounds || bounds.width < 1 || bounds.height < 1) return EMPTY_SHAPE;
  const out = [];
  for (const r of rects.slice(0, 48)) {
    if (!r || typeof r !== 'object') continue;
    const rx = Number(r.x), ry = Number(r.y), rw = Number(r.width), rh = Number(r.height);
    if (![rx, ry, rw, rh].every(Number.isFinite) || rw <= 0 || rh <= 0) continue;
    const x = Math.max(0, Math.floor(rx));
    const y = Math.max(0, Math.floor(ry));
    const right = Math.min(bounds.width, Math.ceil(rx + rw));
    const bottom = Math.min(bounds.height, Math.ceil(ry + rh));
    if (right > x && bottom > y) {
      out.push({ x, y, width: right - x, height: bottom - y });
    }
  }
  return out.length ? out : EMPTY_SHAPE;
}

function applyWindowShape(rects) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    const bounds = mainWindow.getContentBounds();
    const shape = validateShapeRects(rects, bounds);
    const key = JSON.stringify(shape);
    if (key === lastShapeKey && hasShownWindow) return;
    lastShapeKey = key;
    lastAppliedShape = shape;
    mainWindow.setShape(shape);
    if (!hasShownWindow && shape.length > 0 && !(shape.length === 1 && shape[0].width === 1 && shape[0].height === 1)) {
      hasShownWindow = true;
      mainWindow.showInactive();
      if (loadSettings().alwaysOnTop !== false) {
        mainWindow.setAlwaysOnTop(true, 'screen-saver');
      }
    }
  } catch (err) {
    console.error('[setShape] error:', err.message);
  }
}

function syncViewportToWorkArea() {
  const wa = screen.getPrimaryDisplay().workArea;
  viewport = { x: wa.x, y: wa.y, width: wa.width, height: wa.height };
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setBounds(wa);
    mainWindow.webContents.invalidate();
  }
  return viewport;
}

function getFullState() {
  const settings = loadSettings();
  const usage = monitor.scanTranscripts();
  return { settings, usage, agentStatus, viewport };
}

function stateDigest(st) {
  return JSON.stringify([
    st.usage.today.total,
    st.usage.today.calls,
    st.usage.window5h.total,
    st.usage.week.total,
    st.usage.conversationCount,
    st.usage.cycles?.fiveHourResetText,
    st.usage.cycles?.weeklyResetText,
    st.usage.externalBalance?.value,
    st.agentStatus.state,
    st.agentStatus.lastEventTs
  ]);
}

function pushStateToRenderer(force = true) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const st = getFullState();
  const digest = stateDigest(st);
  if (!force && digest === lastStateDigest) return;
  lastStateDigest = digest;
  mainWindow.webContents.send('pet:state', st);
}

function startHookServer() {
  hookServer = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    if (req.method === 'GET' && req.url === '/health') {
      const bounds = (mainWindow && !mainWindow.isDestroyed()) ? mainWindow.getBounds() : null;
      const contentBounds = (mainWindow && !mainWindow.isDestroyed()) ? mainWindow.getContentBounds() : null;
      res.end(JSON.stringify({ ok: true, pid: process.pid, viewport, bounds, contentBounds, shape: lastAppliedShape }));
      return;
    }
    if (req.method === 'POST' && req.url === '/event') {
      let body = '';
      req.on('data', chunk => { body += chunk; if (body.length > 65536) req.destroy(); });
      req.on('end', () => {
        try {
          const ev = body ? JSON.parse(body) : {};
          const kind = ev.event || 'done';
          const now = Date.now();
          if (kind === 'start') {
            agentStatus = { state: 'running', label: '思考中…', lastEventTs: now, model: ev.modelName || '' };
          } else if (kind === 'error') {
            agentStatus = { state: 'error', label: '任务出错', lastEventTs: now, model: ev.modelName || '' };
          } else {
            agentStatus = { state: 'done', label: '任务完成！', lastEventTs: now, model: ev.modelName || '' };
          }
          const fullState = getFullState();
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('pet:state', fullState);
            mainWindow.webContents.send('pet:hook-event', { ...ev, event: kind, ts: now, usage: fullState.usage });
          }
          res.end(JSON.stringify({ ok: true }));
        } catch (err) {
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: err.message }));
        }
      });
      return;
    }
    res.statusCode = 404;
    res.end(JSON.stringify({ ok: false }));
  });

  hookServer.on('error', err => console.error('[HookServer] error:', err.message));
  hookServer.listen(HOOK_PORT, '127.0.0.1', () => {
    console.log(`[HookServer] listening on http://127.0.0.1:${HOOK_PORT}`);
  });
}

function createTray() {
  const iconPath = path.join(__dirname, 'assets', 'gemini_pet.png');
  const trayIcon = fs.existsSync(iconPath) ? nativeImage.createFromPath(iconPath).resize({ width: 32, height: 32 }) : nativeImage.createEmpty();
  tray = new Tray(trayIcon);
  tray.setToolTip('Gemini 娘 · Antigravity 实时用量挂件');

  const menu = Menu.buildFromTemplate([
    {
      label: '显示 / 置顶 Gemini 娘',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.show();
          mainWindow.setAlwaysOnTop(loadSettings().alwaysOnTop !== false, 'screen-saver');
          mainWindow.webContents.invalidate();
        }
      }
    },
    {
      label: '展开 / 收起用量面板',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.show();
          mainWindow.webContents.send('pet:toggle-panel');
        }
      }
    },
    {
      label: '试听小黄鸭音效',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('pet:test-sound');
      }
    },
    {
      label: '重置位置到右下角',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('pet:reset-pos-cmd');
        }
      }
    },
    { type: 'separator' },
    {
      label: '退出挂件',
      click: () => { app.isQuiting = true; app.quit(); }
    }
  ]);

  tray.setContextMenu(menu);
  tray.on('click', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.webContents.invalidate();
    }
  });
}

function createWindow() {
  const s = loadSettings();
  const wa = screen.getPrimaryDisplay().workArea;
  viewport = { x: wa.x, y: wa.y, width: wa.width, height: wa.height };

  mainWindow = new BrowserWindow({
    x: wa.x,
    y: wa.y,
    width: wa.width,
    height: wa.height,
    type: 'toolbar',
    transparent: true,
    frame: false,
    thickFrame: false,
    resizable: false,
    movable: false,
    maximizable: false,
    fullscreenable: false,
    hasShadow: false,
    skipTaskbar: true,
    show: false,
    title: '',
    alwaysOnTop: s.alwaysOnTop !== false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      autoplayPolicy: 'no-user-gesture-required'
    }
  });

  mainWindow.setBounds(wa);
  if (s.alwaysOnTop !== false) {
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
  }
  mainWindow.setShape(EMPTY_SHAPE);
  mainWindow.loadFile(path.join(__dirname, 'renderer.html'));

  mainWindow.on('close', e => {
    if (!app.isQuiting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
}

// === IPC Handlers ===
ipcMain.handle('pet:get-state', async () => {
  await monitor.refreshExternalBalance(false);
  return getFullState();
});

ipcMain.handle('pet:refresh-now', async () => {
  await monitor.refreshExternalBalance(true);
  const st = getFullState();
  pushStateToRenderer();
  return st;
});

ipcMain.handle('pet:save-settings', async (_evt, patch) => {
  const prev = loadSettings();
  const next = saveSettings(patch || {});
  if (mainWindow && !mainWindow.isDestroyed() && typeof next.alwaysOnTop === 'boolean') {
    mainWindow.setAlwaysOnTop(next.alwaysOnTop, 'screen-saver');
  }
  if (typeof next.followAntigravity === 'boolean' && next.followAntigravity !== prev.followAntigravity) {
    applyFollowAntigravity(next.followAntigravity);
  }
  // Only hit network for external balance when external API settings actually changed
  const extChanged = patch && ('externalApiEnabled' in patch || 'externalApiUrl' in patch || 'externalApiKey' in patch || 'externalApiBalancePath' in patch);
  if (extChanged) {
    await monitor.refreshExternalBalance(true);
  }
  const st = getFullState();
  lastStateDigest = stateDigest(st);
  return st;
});

ipcMain.on('pet:save-ui-pref', (_evt, patch) => {
  const prev = loadSettings();
  const next = saveSettings(patch || {});
  if (mainWindow && !mainWindow.isDestroyed() && typeof next.alwaysOnTop === 'boolean') {
    mainWindow.setAlwaysOnTop(next.alwaysOnTop, 'screen-saver');
  }
  if (typeof next.followAntigravity === 'boolean' && next.followAntigravity !== prev.followAntigravity) {
    applyFollowAntigravity(next.followAntigravity);
  }
});

ipcMain.handle('pet:calibrate', async (_evt, payload) => {
  monitor.calibrateFromOfficial(payload || {});
  const st = getFullState();
  pushStateToRenderer();
  return st;
});

ipcMain.on('pet:set-shape', (_evt, rects) => {
  applyWindowShape(rects);
});

ipcMain.on('pet:save-pet-pos', (_evt, { petX, petY, layoutSide }) => {
  if (Number.isFinite(petX) && Number.isFinite(petY)) {
    saveSettings({ petX: Math.round(petX), petY: Math.round(petY), layoutSide: layoutSide === 'left' ? 'left' : 'right' });
  }
});

ipcMain.on('pet:quit', () => {
  app.isQuiting = true;
  app.quit();
});

app.whenReady().then(() => {
  createWindow();
  createTray();
  startHookServer();
  startHostMonitor();

  // Sync Windows follow-Antigravity startup entry with saved setting
  applyFollowAntigravity(loadSettings().followAntigravity !== false);

  screen.on('display-metrics-changed', () => {
    syncViewportToWorkArea();
    pushStateToRenderer();
  });

  pollTimer = setInterval(async () => {
    if (agentStatus.state === 'done' && Date.now() - agentStatus.lastEventTs > 15000) {
      agentStatus = { ...agentStatus, state: 'idle', label: '待命中' };
    }
    await monitor.refreshExternalBalance(false);
    pushStateToRenderer(false);
  }, 5000);
});

app.on('before-quit', () => {
  if (pollTimer) clearInterval(pollTimer);
  if (hostWatchTimer) clearInterval(hostWatchTimer);
  if (hookServer) {
    try { hookServer.close(); } catch (_) {}
  }
});
