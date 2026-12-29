'use strict';

const { app, BrowserWindow, ipcMain, Tray, Menu, screen, nativeImage, globalShortcut, desktopCapturer } = require('electron');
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
let agySyncTimer = null;
let postDoneAgyTimer = null;
let hostWatchTimer = null;
let hasShownWindow = false;
let viewport = { x: 0, y: 0, width: 1920, height: 1040 };
let lastAppliedShape = EMPTY_SHAPE;
let lastShapeKey = '';
let lastStateDigest = '';
let sawHostAlive = process.argv.includes('--from-watcher');
let hostMissStreak = 0;
let agentStatus = { state: 'idle', label: '待命中', lastEventTs: 0, taskStartTs: 0, model: '' };
let lastDoneNotifyTs = 0;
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
    st.usage.window5h.geminiUnits,
    st.usage.week.total,
    st.usage.week.geminiUnits,
    st.usage.quotas?.fiveHourRemPct,
    st.usage.quotas?.weeklyRemPct,
    st.usage.quotas?.lastCalSource,
    st.usage.quotas?.lastCalAt,
    st.usage.context?.used,
    st.usage.conversationCount,
    st.usage.cycles?.fiveHourResetText,
    st.usage.cycles?.weeklyResetText,
    st.usage.externalBalance?.value,
    st.agentStatus.state,
    st.agentStatus.lastEventTs
  ]);
}

let ocrBusy = false;
async function captureScreenPngBase64() {
  const disp = screen.getPrimaryDisplay();
  const sf = disp.scaleFactor || 1;
  const physW = Math.round(disp.size.width * sf);
  const physH = Math.round(disp.size.height * sf);
  const sources = await desktopCapturer.getSources({
    types: ['screen'],
    thumbnailSize: { width: physW, height: physH }
  });
  if (!sources || !sources.length) return null;
  let thumb = sources[0].thumbnail;
  if (!thumb || thumb.isEmpty()) return null;
  const sz = thumb.getSize();
  // Keep top 88% (only trim titlebar area) so non-maximized / tall Usage popovers are never clipped
  if (sz.height > 400) {
    const cropY = Math.floor(sz.height * 0.12);
    thumb = thumb.crop({ x: 0, y: cropY, width: sz.width, height: sz.height - cropY });
  }
  return thumb.toPNG().toString('base64');
}

async function runUsageOcr(mode = 'window', notifyUi = false) {
  if (process.platform !== 'win32') return { ok: false, error: 'WIN32_ONLY' };
  if (ocrBusy) return { ok: false, error: 'OCR_BUSY' };
  const psScript = path.join(__dirname, 'scripts', 'ocr_usage.ps1');
  if (!fs.existsSync(psScript)) return { ok: false, error: 'SCRIPT_MISSING' };

  ocrBusy = true;
  let stdinPayload = null;
  let psMode = mode === 'clipboard' ? 'clipboard' : 'stdin';
  if (psMode === 'stdin') {
    try {
      // Instant (~25ms) in-memory desktop snapshot BEFORE hover menu can ever close!
      stdinPayload = await captureScreenPngBase64();
    } catch (_) {
      stdinPayload = null;
    }
    if (!stdinPayload) psMode = 'window';
  }

  return await new Promise(resolve => {
    const child = execFile(
      'powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psScript, '-Mode', psMode],
      { windowsHide: true, timeout: 15000, maxBuffer: 2 * 1024 * 1024 },
      (err, stdout) => {
        ocrBusy = false;
        let parsed = null;
        try {
          const lines = String(stdout || '').trim().split(/\r?\n/).filter(Boolean);
          const jsonLine = lines.reverse().find(l => l.trim().startsWith('{'));
          if (jsonLine) parsed = JSON.parse(jsonLine);
        } catch (_) {}

        if (err || !parsed || !parsed.ok) {
          const out = { ok: false, error: parsed?.error || err?.message || 'OCR_FAILED' };
          if (notifyUi && mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('pet:ocr-synced', out);
          }
          resolve(out);
          return;
        }

        const payload = {
          rem5hPct: typeof parsed.rem5hPct === 'number' ? parsed.rem5hPct : NaN,
          reset5hHours: typeof parsed.reset5hHours === 'number' ? parsed.reset5hHours : NaN,
          remWeekPct: typeof parsed.remWeekPct === 'number' ? parsed.remWeekPct : NaN,
          resetWeekHours: typeof parsed.resetWeekHours === 'number' ? parsed.resetWeekHours : NaN,
          source: 'ocr'
        };
        monitor.calibrateFromOfficial(payload);
        const st = getFullState();
        pushStateToRenderer(true);
        const out = {
          ok: true,
          rem5hPct: parsed.rem5hPct,
          reset5hHours: parsed.reset5hHours,
          remWeekPct: parsed.remWeekPct,
          resetWeekHours: parsed.resetWeekHours,
          state: st
        };
        if (notifyUi && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('pet:ocr-synced', out);
        }
        resolve(out);
      }
    );
    if (stdinPayload && child.stdin) {
      child.stdin.write(stdinPayload);
      child.stdin.end();
    }
  });
}

async function triggerAgyOfficialSync(reason = 'auto') {
  const res = await monitor.syncOfficialQuotaViaAgy(reason);
  if (res && res.ok) {
    pushStateToRenderer(true);
  } else {
    pushStateToRenderer(false);
  }
  return res;
}

function schedulePostDoneAgySync() {
  if (postDoneAgyTimer) clearTimeout(postDoneAgyTimer);
  // Wait 1.2s after Stop hook so Google's backend finishes debiting the turn before querying exact quota
  postDoneAgyTimer = setTimeout(() => {
    postDoneAgyTimer = null;
    triggerAgyOfficialSync('task-done');
  }, 1200);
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
      const usage = monitor.scanTranscripts();
      res.end(JSON.stringify({
        ok: true,
        pid: process.pid,
        viewport,
        bounds,
        contentBounds,
        shape: lastAppliedShape,
        quotas: usage.quotas,
        cycles: usage.cycles
      }));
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
          let durationSec = null;
          let isDuplicateDone = false;
          if (kind === 'start') {
            const startTs = (agentStatus.state === 'running' && agentStatus.taskStartTs > 0) ? agentStatus.taskStartTs : now;
            agentStatus = { state: 'running', label: '思考中…', lastEventTs: now, taskStartTs: startTs, model: ev.modelName || '' };
          } else if (kind === 'cancel') {
            agentStatus = { state: 'idle', label: '待命中', lastEventTs: now, taskStartTs: 0, model: ev.modelName || '' };
          } else if (kind === 'error') {
            durationSec = agentStatus.taskStartTs > 0 ? Math.max(0, Math.round((now - agentStatus.taskStartTs) / 1000)) : null;
            agentStatus = { state: 'error', label: '任务出错', lastEventTs: now, taskStartTs: 0, model: ev.modelName || '' };
          } else {
            // Deduplicate rapid duplicate Stop hooks (e.g. if multiple hooks point to notify_done.js)
            isDuplicateDone = (now - lastDoneNotifyTs < 1500);
            lastDoneNotifyTs = now;
            durationSec = agentStatus.taskStartTs > 0 ? Math.max(0, Math.round((now - agentStatus.taskStartTs) / 1000)) : null;
            agentStatus = { state: 'done', label: '任务完成！', lastEventTs: now, taskStartTs: 0, model: ev.modelName || '' };
          }
          if ((kind === 'done' && !isDuplicateDone) || kind === 'error' || kind === 'cancel') {
            schedulePostDoneAgySync();
          }
          const fullState = getFullState();
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('pet:state', fullState);
            if (!isDuplicateDone) {
              mainWindow.webContents.send('pet:hook-event', { ...ev, event: kind, ts: now, durationSec, usage: fullState.usage });
            }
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
      label: '官方 CLI 实时同步额度 (agy)',
      click: () => { triggerAgyOfficialSync('tray'); }
    },
    {
      label: '识屏同步官方额度 (Ctrl+Shift+U)',
      click: () => { runUsageOcr('window', true); }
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
  await Promise.all([
    monitor.refreshExternalBalance(true),
    monitor.syncOfficialQuotaViaAgy('manual')
  ]);
  const st = getFullState();
  pushStateToRenderer(true);
  return st;
});

ipcMain.handle('pet:agy-sync', async () => {
  const res = await triggerAgyOfficialSync('manual');
  const st = getFullState();
  return { ...res, state: st };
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
  monitor.calibrateFromOfficial({ ...(payload || {}), source: 'manual' });
  const st = getFullState();
  pushStateToRenderer(true);
  return st;
});

ipcMain.handle('pet:ocr-sync', async (_evt, opts) => {
  const mode = opts && opts.mode === 'clipboard' ? 'clipboard' : 'window';
  return await runUsageOcr(mode, false);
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

  // Global shortcuts: Ctrl+Shift+U (preferred, never triggers Windows Alt menu dismissal!) + Alt+Shift+U fallback
  for (const acc of ['CommandOrControl+Shift+U', 'Alt+Shift+U']) {
    try {
      globalShortcut.register(acc, () => {
        runUsageOcr('window', true);
      });
    } catch (err) {
      console.error(`[globalShortcut] ${acc} failed:`, err.message);
    }
  }

  // Sync Windows follow-Antigravity startup entry with saved setting
  applyFollowAntigravity(loadSettings().followAntigravity !== false);

  screen.on('display-metrics-changed', () => {
    syncViewportToWorkArea();
    pushStateToRenderer();
  });

  // Immediate official `agy` CLI sync on startup + automatic 90s refresh (and instant re-sync when a reset window rolls over!)
  triggerAgyOfficialSync('startup');
  agySyncTimer = setInterval(() => {
    triggerAgyOfficialSync('periodic');
  }, 90000);

  pollTimer = setInterval(async () => {
    const now = Date.now();
    if (agentStatus.state === 'done' && now - agentStatus.lastEventTs > 15000) {
      agentStatus = { ...agentStatus, state: 'idle', label: '待命中', taskStartTs: 0 };
    } else if (agentStatus.state === 'error' && now - agentStatus.lastEventTs > 20000) {
      agentStatus = { ...agentStatus, state: 'idle', label: '待命中', taskStartTs: 0 };
    } else if (agentStatus.state === 'running' && now - agentStatus.lastEventTs > 90000) {
      // Safety net: if a turn was cancelled or Stop hook missed, auto-recover from stuck "思考中…"
      const latestTs = monitor.scanTranscripts().latestRecord?.ts || 0;
      if (now - latestTs > 90000) {
        agentStatus = { ...agentStatus, state: 'idle', label: '待命中', taskStartTs: 0 };
      }
    }
    // If an official reset timestamp just elapsed, refresh from `agy` right away so 100% reset shows promptly!
    const oq = monitor.officialQuota;
    if (oq && !monitor.agySyncBusy && (now - (oq.fetchedAt || 0) > 12000)) {
      const r5 = oq.gemini5h?.resetAt;
      const rw = oq.geminiWeekly?.resetAt;
      if ((r5 && r5 <= now && oq.gemini5h.remPct < 100) || (rw && rw <= now && oq.geminiWeekly.remPct < 100)) {
        triggerAgyOfficialSync('reset-rollover');
      }
    }
    await monitor.refreshExternalBalance(false);
    pushStateToRenderer(false);
  }, 5000);
});

app.on('before-quit', () => {
  try { globalShortcut.unregisterAll(); } catch (_) {}
  if (pollTimer) clearInterval(pollTimer);
  if (agySyncTimer) clearInterval(agySyncTimer);
  if (postDoneAgyTimer) clearTimeout(postDoneAgyTimer);
  if (hostWatchTimer) clearInterval(hostWatchTimer);
  if (hookServer) {
    try { hookServer.close(); } catch (_) {}
  }
});
