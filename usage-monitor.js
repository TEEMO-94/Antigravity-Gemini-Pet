'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

const BRAIN_DIR = path.join(os.homedir(), '.gemini', 'antigravity', 'brain');
const DATA_FILE = path.join(__dirname, 'user-settings.json');

const FIVE_HOURS_MS = 5 * 3600 * 1000;
const SEVEN_DAYS_MS = 7 * 24 * 3600 * 1000;

// Default user settings (clean fresh defaults for new installs; calibrate anytime in UI)
const DEFAULT_SETTINGS = {
  // Reference cycle budgets (editable or auto-calibrated against Antigravity's Usage panel)
  budget5hTokens: 5000000,
  budgetDailyTokens: 15000000,
  budgetWeeklyTokens: 30000000,
  // Weighted compute-unit budgets & self-learning calibration anchors (Gemini pool only)
  budget5hUnits: 18000000,
  budgetWeeklyUnits: 60000000,
  cal5hAnchor: null,     // { resetAt, remPct, unitsAtCal, ts }
  calWeekAnchor: null,   // { resetAt, remPct, unitsAtCal, ts }
  officialQuota: null,   // Latest official snapshot from `agy -p "/usage" --output-format json`
  lastCalSource: '',     // 'agy-cli' | 'ocr' | 'manual'
  lastCalAt: 0,
  contextLimitTokens: 0, // 0 = auto-infer from active model (Gemini 1M / Claude 200K / etc.)
  // Cycle reset timestamps (null = rolling 5h / 7d until user calibrates official countdown)
  cycle5hResetAt: null,
  cycleWeekResetAt: null,
  // Display preferences
  petSkin: 'classic', // 'classic' | 'eunuch'
  petSize: 132,
  petX: null,
  petY: null,
  layoutSide: 'right',
  alwaysOnTop: true,
  followAntigravity: true,
  soundEnabled: true,
  soundVolume: 0.9,
  soundPreset: 'duck', // 'duck' (Ya1/Ya2) | 'fx1' (D1/D2)
  notifyOnTaskDone: true,
  minNotifySeconds: 0, // 0 = always notify, or 10/20/30s for long-task-only alerts
  eunuchOnDone: true,
  autoPromotionMode: false, // 哈基米升官模式: 思考=丞相, 额度>=85%=陛下, 完成=公公
  showBubbleOnDone: true,
  randomQuotesEnabled: true,
  customQuotes: '',
  // Optional external API balance check (e.g. DeepSeek / NewAPI / custom JSON)
  externalApiEnabled: false,
  externalApiUrl: '',
  externalApiKey: '',
  externalApiBalancePath: 'balance_infos.0.total_balance',
  externalApiCurrency: 'CNY'
};

// Reference API pricing (USD per 1M tokens) strictly for optional local cost reference
const REF_PRICING = {
  pro: { input: 1.25, cached: 0.3125, output: 10.0 },
  flash: { input: 0.30, cached: 0.075, output: 2.50 },
  lite: { input: 0.10, cached: 0.025, output: 0.40 }
};

function loadSettings() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      return { ...DEFAULT_SETTINGS, ...raw };
    }
  } catch (_) {}
  return { ...DEFAULT_SETTINGS };
}

function saveSettings(patch) {
  const next = { ...loadSettings(), ...patch };
  fs.writeFileSync(DATA_FILE, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

function advanceResetTimestamp(resetAt, periodMs, now) {
  if (!Number.isFinite(resetAt) || resetAt <= 0) return null;
  let ts = resetAt;
  if (ts <= now) {
    const steps = Math.floor((now - ts) / periodMs) + 1;
    ts += steps * periodMs;
  }
  return ts;
}

function formatCountdown(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '即将重置';
  const totalMin = Math.max(1, Math.round(ms / 60000));
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  if (days > 0) return `${days}d ${hours}h 后重置`;
  if (hours > 0) return `${hours}h ${mins}m 后重置`;
  return `${mins}m 后重置`;
}

function pickPrice(modelName) {
  const m = String(modelName || '').toLowerCase();
  if (m.includes('lite')) return REF_PRICING.lite;
  if (m.includes('flash')) return REF_PRICING.flash;
  return REF_PRICING.pro;
}

function calcCostUsd(input, cached, output, model) {
  const p = pickPrice(model);
  return (input * p.input + cached * p.cached + output * p.output) / 1e6;
}

// Separate Gemini subscription quota pool from Claude/GPT pool
function isGeminiPool(modelName) {
  const m = String(modelName || '').toLowerCase();
  if (!m) return true;
  if (m.includes('claude') || m.includes('sonnet') || m.includes('opus') || m.includes('haiku')) return false;
  if (m.includes('gpt') || m.includes('deepseek') || /\bo[134]\b/.test(m)) return false;
  return true;
}

// Weighted compute units mirroring real subscription burn (output ~6x input, cache ~0.15x, tier-weighted)
function calcQuotaUnits(input, cached, output, modelName) {
  const m = String(modelName || '').toLowerCase();
  let tier = 1.0;
  if (m.includes('lite')) tier = 0.10;
  else if (m.includes('flash')) tier = 0.30;
  else if (m.includes('xhigh')) tier = 1.25;
  else if (m.includes('low')) tier = 0.75;
  return Math.round((input * 1.0 + cached * 0.15 + output * 6.0) * tier);
}

function inferContextWindow(modelName) {
  const m = String(modelName || '').toLowerCase();
  if (m.includes('claude')) return 200000;
  if (m.includes('deepseek')) return 128000;
  if (m.includes('gpt-4.1') || m.includes('gpt-5')) return 1000000;
  if (m.includes('gpt') || m.includes('o1') || m.includes('o3') || m.includes('o4')) return 200000;
  return 1000000; // Gemini default 1M context window
}

function humanModelName(raw) {
  const m = String(raw || '').trim();
  if (!m) return 'Gemini';
  return m
    .replace(/^models\//i, '')
    .replace(/gemini-4-neon-xhigh/i, 'Gemini 4 Neon (XHigh)')
    .replace(/gemini-4-neon-high/i, 'Gemini 4 Neon (High)')
    .replace(/gemini-4-neon-low/i, 'Gemini 4 Neon (Low)')
    .replace(/gemini-4-neon/i, 'Gemini 4 Neon')
    .replace(/gemini-4-carbon/i, 'Gemini 4 Carbon')
    .replace(/gemini-3\.5-pro/i, 'Gemini 3.5 Pro')
    .replace(/gemini-3-flash/i, 'Gemini 3 Flash')
    .replace(/gemini-2\.5-pro/i, 'Gemini 2.5 Pro')
    .replace(/gemini-2\.5-flash/i, 'Gemini 2.5 Flash');
}

function getByPath(obj, dotPath) {
  if (!obj || !dotPath) return undefined;
  return String(dotPath).split('.').reduce((acc, k) => (acc != null ? acc[k] : undefined), obj);
}

function resolveAgyExecutable() {
  if (process.platform === 'win32') {
    const candidates = [
      path.join(process.env.LOCALAPPDATA || '', 'agy', 'bin', 'agy.exe'),
      path.join(os.homedir(), 'AppData', 'Local', 'agy', 'bin', 'agy.exe')
    ];
    for (const c of candidates) {
      if (c && fs.existsSync(c)) return c;
    }
    return 'agy.exe';
  }
  return 'agy';
}

function readWindowsSystemProxy() {
  return new Promise(resolve => {
    if (process.platform !== 'win32') { resolve(null); return; }
    if (process.env.HTTPS_PROXY || process.env.https_proxy) {
      resolve(process.env.HTTPS_PROXY || process.env.https_proxy);
      return;
    }
    execFile(
      'reg.exe',
      ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings'],
      { windowsHide: true, timeout: 2500 },
      (err, stdout) => {
        if (err || !stdout) { resolve(null); return; }
        const text = String(stdout);
        const enMatch = text.match(/ProxyEnable\s+REG_DWORD\s+0x([0-9a-f]+)/i);
        if (!enMatch || parseInt(enMatch[1], 16) !== 1) { resolve(null); return; }
        const srvMatch = text.match(/ProxyServer\s+REG_SZ\s+([^\r\n]+)/i);
        if (!srvMatch) { resolve(null); return; }
        let raw = srvMatch[1].trim();
        if (!raw) { resolve(null); return; }
        if (raw.includes('=')) {
          const pairs = raw.split(';');
          const httpsPair = pairs.find(p => /^https=/i.test(p.trim())) || pairs.find(p => /^http=/i.test(p.trim()));
          raw = httpsPair ? httpsPair.split('=').slice(1).join('=').trim() : '';
        }
        if (!raw) { resolve(null); return; }
        if (!/^https?:\/\//i.test(raw)) raw = 'http://' + raw;
        resolve(raw);
      }
    );
  });
}

function parseAgyUsageJson(stdout) {
  const text = String(stdout || '').trim();
  if (!text) return null;
  let obj = null;
  try {
    obj = JSON.parse(text);
  } catch (_) {
    const lines = text.split(/\r?\n/).reverse();
    for (const l of lines) {
      if (l.trim().startsWith('{')) {
        try { obj = JSON.parse(l.trim()); break; } catch (_) {}
      }
    }
  }
  if (!obj) return null;

  const out = {
    fetchedAt: Date.now(),
    gemini5h: null,
    geminiWeekly: null,
    thirdParty5h: null,
    thirdPartyWeekly: null
  };

  const groups = obj?.command?.data?.groups;
  if (Array.isArray(groups)) {
    for (const g of groups) {
      const gName = String(g?.name || '').toLowerCase();
      const isGemini = gName.includes('gemini');
      const is3p = gName.includes('claude') || gName.includes('gpt') || gName.includes('third');
      for (const b of (g?.buckets || [])) {
        const id = String(b?.id || '').toLowerCase();
        const win = String(b?.window || '').toLowerCase();
        const frac = Number(b?.remaining_fraction);
        const disabled = Boolean(b?.disabled);
        const remPct = Number.isFinite(frac) ? Math.max(0, Math.min(100, Math.round(frac * 100))) : null;
        const remPctExact = Number.isFinite(frac) ? Math.max(0, Math.min(100, Math.round(frac * 1000) / 10)) : null;
        const resetAt = b?.reset_time ? Date.parse(b.reset_time) : null;
        const item = {
          id,
          disabled,
          remPct,
          remPctExact,
          resetAt: Number.isFinite(resetAt) ? resetAt : null,
          description: String(b?.description || '')
        };
        if (id === 'gemini-5h' || (isGemini && win === '5h')) out.gemini5h = item;
        else if (id === 'gemini-weekly' || (isGemini && win === 'weekly')) out.geminiWeekly = item;
        else if (id === '3p-5h' || (is3p && win === '5h')) out.thirdParty5h = item;
        else if (id === '3p-weekly' || (is3p && win === 'weekly')) out.thirdPartyWeekly = item;
      }
    }
  }

  // Fallback TSV line parser from obj.response if structured groups ever change
  if (!out.gemini5h && !out.geminiWeekly && typeof obj.response === 'string') {
    for (const line of obj.response.split(/\r?\n/)) {
      const cols = line.split('\t').map(s => s.trim());
      if (cols.length < 3) continue;
      const gName = cols[0].toLowerCase();
      const label = cols[1].toLowerCase();
      const pctMatch = cols[2].match(/(\d+(?:\.\d+)?)%/);
      const disabled = cols[2].toLowerCase() === 'disabled';
      const remPct = pctMatch ? Math.round(Number(pctMatch[1])) : null;
      const resetAt = cols[3] ? Date.parse(cols[3]) : null;
      const item = { id: '', disabled, remPct, remPctExact: remPct, resetAt: Number.isFinite(resetAt) ? resetAt : null, description: '' };
      if (gName.includes('gemini') && label.includes('five hour')) out.gemini5h = item;
      else if (gName.includes('gemini') && label.includes('weekly')) out.geminiWeekly = item;
      else if ((gName.includes('claude') || gName.includes('gpt')) && label.includes('five hour')) out.thirdParty5h = item;
      else if ((gName.includes('claude') || gName.includes('gpt')) && label.includes('weekly')) out.thirdPartyWeekly = item;
    }
  }

  if (!out.gemini5h && !out.geminiWeekly) return null;
  return out;
}

class UsageMonitor {
  constructor() {
    this.fileCache = new Map(); // filepath -> { mtimeMs, size, records }
    this.externalBalance = null;
    this.lastExternalFetch = 0;
    this.agySyncBusy = false;
    this.agySyncStatus = { ok: false, reason: 'INIT', fetchedAt: 0, error: '' };
    const saved = loadSettings().officialQuota;
    if (saved && saved.fetchedAt) {
      this.officialQuota = saved;
      this.agySyncStatus = { ok: true, reason: 'CACHED', fetchedAt: saved.fetchedAt, error: '' };
    } else {
      this.officialQuota = null;
    }
  }

  async syncOfficialQuotaViaAgy(reason = 'auto') {
    if (this.agySyncBusy) return { ok: false, reason: 'BUSY' };
    this.agySyncBusy = true;
    try {
      const agyExe = resolveAgyExecutable();
      const proxyUrl = await readWindowsSystemProxy();
      const env = { ...process.env };
      if (proxyUrl) {
        env.HTTPS_PROXY = proxyUrl;
        env.HTTP_PROXY = proxyUrl;
        env.NO_PROXY = env.NO_PROXY || 'localhost,127.0.0.1';
      }

      const runOnce = () => new Promise(resolve => {
        execFile(
          agyExe,
          ['-p', '/usage', '--output-format', 'json', '--print-timeout', '18s'],
          { windowsHide: true, timeout: 24000, maxBuffer: 2 * 1024 * 1024, env },
          (err, stdout, stderr) => {
            // 1. Always try parsing valid JSON first!
            const parsed = parseAgyUsageJson(stdout);
            if (parsed) {
              resolve({ ok: true, data: parsed });
              return;
            }
            const combined = `${stdout || ''}\n${stderr || ''}`;
            // 2. Only treat explicit login prompts as AUTH_REQUIRED (never misclassify `oauth2/v2/userinfo` network EOF!)
            if (/authentication required|not signed in|please visit the url to log in/i.test(combined)) {
              resolve({ ok: false, reason: 'AUTH_REQUIRED', error: '请先在终端运行 agy 登录授权' });
              return;
            }
            if (err && err.code === 'ENOENT') {
              resolve({ ok: false, reason: 'NOT_INSTALLED', error: '本机未找到 agy CLI' });
              return;
            }
            resolve({ ok: false, reason: 'FETCH_FAILED', error: (stderr || stdout || err?.message || 'agy 网络波动').trim().slice(0, 140) });
          }
        );
      });

      let result = await runOnce();
      // Auto-retry once after 2s on transient proxy/network EOF
      if (!result.ok && result.reason === 'FETCH_FAILED') {
        await new Promise(r => setTimeout(r, 2000));
        result = await runOnce();
      }

      if (result.ok && result.data) {
        this.officialQuota = result.data;
        this.agySyncStatus = { ok: true, reason, fetchedAt: result.data.fetchedAt, error: '' };
        const patch = {
          officialQuota: result.data,
          lastCalSource: 'agy-cli',
          lastCalAt: result.data.fetchedAt
        };
        if (result.data.gemini5h?.resetAt) patch.cycle5hResetAt = result.data.gemini5h.resetAt;
        if (result.data.geminiWeekly?.resetAt) patch.cycleWeekResetAt = result.data.geminiWeekly.resetAt;
        saveSettings(patch);
        return { ok: true, data: result.data };
      }

      this.agySyncStatus = {
        ok: Boolean(this.officialQuota),
        reason: result.reason || 'FETCH_FAILED',
        fetchedAt: this.officialQuota?.fetchedAt || 0,
        error: result.error || ''
      };
      return result;
    } finally {
      this.agySyncBusy = false;
    }
  }

  scanTranscripts() {
    const now = Date.now();
    const settings = loadSettings();

    // Compute exact cycle windows (auto-roll forward if reset time passed)
    const next5hReset = advanceResetTimestamp(settings.cycle5hResetAt, FIVE_HOURS_MS, now);
    const nextWeekReset = advanceResetTimestamp(settings.cycleWeekResetAt, SEVEN_DAYS_MS, now);

    const fiveHoursStart = next5hReset ? (next5hReset - FIVE_HOURS_MS) : (now - FIVE_HOURS_MS);
    const weekCycleStart = nextWeekReset ? (nextWeekReset - SEVEN_DAYS_MS) : (now - SEVEN_DAYS_MS);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();
    const rolling7dMs = now - SEVEN_DAYS_MS;

    let dirs = [];
    try {
      if (fs.existsSync(BRAIN_DIR)) {
        dirs = fs.readdirSync(BRAIN_DIR, { withFileTypes: true }).filter(d => d.isDirectory());
      }
    } catch (_) {}

    const seenPaths = new Set();
    const allRecords = [];
    const convTotals = new Map();

    for (const d of dirs) {
      const logPath = path.join(BRAIN_DIR, d.name, '.system_generated', 'logs', 'transcript.jsonl');
      let stat;
      try {
        stat = fs.statSync(logPath);
      } catch (_) {
        continue;
      }
      seenPaths.add(logPath);

      let cached = this.fileCache.get(logPath);
      if (!cached || cached.mtimeMs !== stat.mtimeMs || cached.size !== stat.size) {
        const records = [];
        try {
          const text = fs.readFileSync(logPath, 'utf8');
          const lines = text.split('\n');
          for (const line of lines) {
            if (!line || !line.includes('"PLANNER_RESPONSE"')) continue;
            try {
              const obj = JSON.parse(line);
              if (obj.type !== 'PLANNER_RESPONSE') continue;
              const input = Number(obj.input_tokens) || 0;
              const cacheRead = Number(obj.cache_read_tokens) || 0;
              const output = Number(obj.output_tokens) || 0;
              if (input === 0 && output === 0 && cacheRead === 0) continue;
              const ts = Date.parse(obj.created_at) || stat.mtimeMs;
              records.push({
                convId: d.name,
                step: obj.step_index || 0,
                ts,
                model: humanModelName(obj.model),
                input,
                cached: cacheRead,
                output,
                total: input + output
              });
            } catch (_) {}
          }
        } catch (_) {}
        cached = { mtimeMs: stat.mtimeMs, size: stat.size, records };
        this.fileCache.set(logPath, cached);
      }

      if (cached.records.length > 0) {
        let cIn = 0, cCache = 0, cOut = 0, cLastTs = 0, cLastModel = 'Gemini';
        for (const r of cached.records) {
          allRecords.push(r);
          cIn += r.input;
          cCache += r.cached;
          cOut += r.output;
          if (r.ts >= cLastTs) {
            cLastTs = r.ts;
            cLastModel = r.model;
          }
        }
        convTotals.set(d.name, {
          convId: d.name,
          input: cIn,
          cached: cCache,
          output: cOut,
          total: cIn + cOut,
          calls: cached.records.length,
          lastTs: cLastTs,
          model: cLastModel
        });
      }
    }

    for (const key of this.fileCache.keys()) {
      if (!seenPaths.has(key)) this.fileCache.delete(key);
    }

    const emptyBucket = () => ({ input: 0, cached: 0, output: 0, total: 0, geminiTotal: 0, geminiUnits: 0, calls: 0, costUsd: 0, byModel: {} });
    const addTo = (bucket, r) => {
      bucket.input += r.input;
      bucket.cached += r.cached;
      bucket.output += r.output;
      bucket.total += r.total;
      if (isGeminiPool(r.model)) {
        bucket.geminiTotal += r.total;
        bucket.geminiUnits += calcQuotaUnits(r.input, r.cached, r.output, r.model);
      }
      bucket.calls += 1;
      bucket.costUsd += calcCostUsd(r.input, r.cached, r.output, r.model);
      if (!bucket.byModel[r.model]) {
        bucket.byModel[r.model] = { input: 0, cached: 0, output: 0, total: 0, calls: 0 };
      }
      const bm = bucket.byModel[r.model];
      bm.input += r.input;
      bm.cached += r.cached;
      bm.output += r.output;
      bm.total += r.total;
      bm.calls += 1;
    };

    const window5h = emptyBucket();
    const today = emptyBucket();
    const week = emptyBucket();       // Current weekly reset cycle
    const rolling7d = emptyBucket();  // Last 7 days total (for model breakdown)
    let latestRecord = null;

    for (const r of allRecords) {
      if (!latestRecord || r.ts > latestRecord.ts || (r.ts === latestRecord.ts && r.step > latestRecord.step)) {
        latestRecord = r;
      }
      if (r.ts >= fiveHoursStart) addTo(window5h, r);
      if (r.ts >= todayMs) addTo(today, r);
      if (r.ts >= weekCycleStart) addTo(week, r);
      if (r.ts >= rolling7dMs) addTo(rolling7d, r);
    }

    let activeConv = null;
    for (const c of convTotals.values()) {
      if (!activeConv || c.lastTs > activeConv.lastTs) activeConv = c;
    }

    const pct = (used, budget) => budget > 0 ? Math.min(100, Math.round((used / budget) * 1000) / 10) : 0;

    // Anchor-delta + weighted Gemini compute-unit remaining percentage
    const calcRemWithAnchor = (currentUnits, budgetUnits, anchor, nextReset) => {
      const safeBudget = Math.max(500000, Number(budgetUnits) || 18000000);
      const sameCycle = anchor
        && Number.isFinite(anchor.remPct)
        && Number.isFinite(anchor.unitsAtCal)
        && Number.isFinite(anchor.resetAt)
        && Number.isFinite(nextReset)
        && Math.abs(anchor.resetAt - nextReset) < 15 * 60 * 1000;
      if (sameCycle) {
        const deltaU = Math.max(0, currentUnits - anchor.unitsAtCal);
        const rem = anchor.remPct - (deltaU / safeBudget) * 100;
        return Math.max(0, Math.min(100, Math.round(rem * 10) / 10));
      }
      return Math.max(0, Math.round((100 - pct(currentUnits, safeBudget)) * 10) / 10);
    };

    // Check if we have a live official snapshot from `agy -p "/usage"`
    const oq = this.officialQuota || settings.officialQuota || null;
    const oq5hValid = Boolean(
      oq && oq.gemini5h && typeof oq.gemini5h.remPct === 'number'
      && (!oq.gemini5h.resetAt || oq.gemini5h.resetAt > now - 30000)
    );
    const oqWeekValid = Boolean(
      oq && oq.geminiWeekly && typeof oq.geminiWeekly.remPct === 'number'
      && (!oq.geminiWeekly.resetAt || oq.geminiWeekly.resetAt > now - 30000)
    );
    const effective5hReset = (oq5hValid && oq.gemini5h.resetAt) ? oq.gemini5h.resetAt : next5hReset;
    const effectiveWeekReset = (oqWeekValid && oq.geminiWeekly.resetAt) ? oq.geminiWeekly.resetAt : nextWeekReset;

    const fiveHourRemPct = oq5hValid
      ? oq.gemini5h.remPct
      : calcRemWithAnchor(window5h.geminiUnits, settings.budget5hUnits, settings.cal5hAnchor, next5hReset);
    const weeklyRemPct = oqWeekValid
      ? oq.geminiWeekly.remPct
      : calcRemWithAnchor(week.geminiUnits, settings.budgetWeeklyUnits, settings.calWeekAnchor, nextWeekReset);
    const fiveHourUsedPct = Math.max(0, Math.round((100 - fiveHourRemPct) * 10) / 10);
    const weeklyUsedPct = Math.max(0, Math.round((100 - weeklyRemPct) * 10) / 10);

    // Active session context usage: latest turn (input + cached + output) reflects real prompt window size
    const ctxModel = latestRecord?.model || activeConv?.model || 'Gemini';
    const ctxUsed = latestRecord ? (latestRecord.input + latestRecord.cached + latestRecord.output) : 0;
    const customCtxLimit = Number(settings.contextLimitTokens) || 0;
    const ctxLimit = customCtxLimit > 0 ? customCtxLimit : inferContextWindow(ctxModel);
    const ctxRemaining = Math.max(0, ctxLimit - ctxUsed);
    const ctxUsedPct = pct(ctxUsed, ctxLimit);
    const ctxRemPct = Math.max(0, Math.round((100 - ctxUsedPct) * 10) / 10);

    return {
      updatedAt: now,
      conversationCount: convTotals.size,
      latestRecord,
      activeConv,
      context: {
        used: ctxUsed,
        limit: ctxLimit,
        remaining: ctxRemaining,
        usedPct: ctxUsedPct,
        remPct: ctxRemPct,
        model: ctxModel,
        isCustom: customCtxLimit > 0
      },
      window5h,
      today,
      week,
      rolling7d,
      cycles: {
        fiveHourResetAt: effective5hReset,
        fiveHourResetText: effective5hReset ? formatCountdown(effective5hReset - now) : '滚动 5 小时',
        weeklyResetAt: effectiveWeekReset,
        weeklyResetText: effectiveWeekReset ? formatCountdown(effectiveWeekReset - now) : '滚动 7 天'
      },
      quotas: {
        fiveHourUsedPct,
        fiveHourRemPct,
        fiveHourOfficial: oq5hValid,
        fiveHourAnchored: oq5hValid || Boolean(settings.cal5hAnchor && next5hReset && Math.abs(settings.cal5hAnchor.resetAt - next5hReset) < 15 * 60 * 1000),
        dailyUsedPct: pct(today.total, settings.budgetDailyTokens),
        dailyRemPct: Math.max(0, Math.round((100 - pct(today.total, settings.budgetDailyTokens)) * 10) / 10),
        weeklyUsedPct,
        weeklyRemPct,
        weeklyOfficial: oqWeekValid,
        weeklyAnchored: oqWeekValid || Boolean(settings.calWeekAnchor && nextWeekReset && Math.abs(settings.calWeekAnchor.resetAt - nextWeekReset) < 15 * 60 * 1000),
        lastCalSource: (oq5hValid || oqWeekValid) ? 'agy-cli' : (settings.lastCalSource || ''),
        lastCalAt: (oq5hValid || oqWeekValid) ? oq.fetchedAt : (settings.lastCalAt || 0),
        agyStatus: this.agySyncStatus,
        thirdParty: oq ? {
          fiveHour: oq.thirdParty5h || null,
          weekly: oq.thirdPartyWeekly || null
        } : null
      },
      externalBalance: this.externalBalance
    };
  }

  calibrateFromOfficial({ rem5hPct, reset5hHours, remWeekPct, resetWeekHours, source = 'manual' }) {
    const now = Date.now();
    const prev = loadSettings();
    const patch = {};
    if (Number.isFinite(reset5hHours) && reset5hHours > 0) {
      patch.cycle5hResetAt = Math.round(now + reset5hHours * 3600 * 1000);
    }
    if (Number.isFinite(resetWeekHours) && resetWeekHours > 0) {
      patch.cycleWeekResetAt = Math.round(now + resetWeekHours * 3600 * 1000);
    }
    if (Object.keys(patch).length) saveSettings(patch);

    // Re-scan with updated cycle windows to get exact Gemini weighted units consumed in the new windows
    const usage = this.scanTranscripts();
    const budgetPatch = { lastCalSource: source, lastCalAt: now };

    const learnBudget = (newRemPct, currentUnits, prevBudget, prevAnchor, nextReset, minCap, maxCap) => {
      const sameCycle = prevAnchor
        && Number.isFinite(prevAnchor.remPct)
        && Number.isFinite(prevAnchor.unitsAtCal)
        && Number.isFinite(prevAnchor.resetAt)
        && Number.isFinite(nextReset)
        && Math.abs(prevAnchor.resetAt - nextReset) < 15 * 60 * 1000;
      const dUnits = sameCycle ? (currentUnits - prevAnchor.unitsAtCal) : 0;
      const dPct = sameCycle ? (prevAnchor.remPct - newRemPct) : 0;
      if (sameCycle && dUnits >= 250000 && dPct >= 2) {
        // Multi-point exact slope fit within the same cycle!
        const slope = dUnits / (dPct / 100);
        const blended = prevBudget > 0 ? Math.round(slope * 0.65 + prevBudget * 0.35) : Math.round(slope);
        return Math.max(minCap, Math.min(maxCap, blended));
      }
      if (newRemPct < 99.5 && currentUnits > 0) {
        const implied = currentUnits / Math.max(0.01, (100 - newRemPct) / 100);
        return Math.max(minCap, Math.min(maxCap, Math.round(implied)));
      }
      return prevBudget;
    };

    if (Number.isFinite(rem5hPct) && rem5hPct >= 0 && rem5hPct <= 100) {
      const next5h = usage.cycles.fiveHourResetAt || (now + FIVE_HOURS_MS);
      budgetPatch.budget5hUnits = learnBudget(
        rem5hPct, usage.window5h.geminiUnits, prev.budget5hUnits || 18000000, prev.cal5hAnchor, next5h, 2000000, 500000000
      );
      budgetPatch.cal5hAnchor = { resetAt: next5h, remPct: rem5hPct, unitsAtCal: usage.window5h.geminiUnits, ts: now };
      if (rem5hPct < 99.5 && usage.window5h.geminiTotal > 0) {
        budgetPatch.budget5hTokens = Math.max(200000, Math.round(usage.window5h.geminiTotal / Math.max(0.01, (100 - rem5hPct) / 100)));
      }
    }

    if (Number.isFinite(remWeekPct) && remWeekPct >= 0 && remWeekPct <= 100) {
      const nextWeek = usage.cycles.weeklyResetAt || (now + SEVEN_DAYS_MS);
      budgetPatch.budgetWeeklyUnits = learnBudget(
        remWeekPct, usage.week.geminiUnits, prev.budgetWeeklyUnits || 60000000, prev.calWeekAnchor, nextWeek, 5000000, 1500000000
      );
      budgetPatch.calWeekAnchor = { resetAt: nextWeek, remPct: remWeekPct, unitsAtCal: usage.week.geminiUnits, ts: now };
      if (remWeekPct < 99.5 && usage.week.geminiTotal > 0) {
        budgetPatch.budgetWeeklyTokens = Math.max(500000, Math.round(usage.week.geminiTotal / Math.max(0.01, (100 - remWeekPct) / 100)));
      }
    }

    saveSettings(budgetPatch);
    return loadSettings();
  }

  async refreshExternalBalance(force = false) {
    const s = loadSettings();
    if (!s.externalApiEnabled || !s.externalApiUrl) {
      this.externalBalance = null;
      return null;
    }
    const now = Date.now();
    if (!force && now - this.lastExternalFetch < 60000) return this.externalBalance;
    this.lastExternalFetch = now;
    try {
      const headers = { Accept: 'application/json' };
      if (s.externalApiKey && s.externalApiKey.trim()) {
        headers.Authorization = `Bearer ${s.externalApiKey.trim()}`;
      }
      const resp = await fetch(s.externalApiUrl.trim(), { headers, signal: AbortSignal.timeout(8000) });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      const val = getByPath(json, s.externalApiBalancePath || 'balance_infos.0.total_balance');
      this.externalBalance = {
        ok: val !== undefined && val !== null,
        value: val,
        currency: s.externalApiCurrency || 'CNY',
        updatedAt: now,
        error: val === undefined ? '未找到指定字段' : null
      };
    } catch (err) {
      this.externalBalance = { ok: false, value: null, currency: s.externalApiCurrency || 'CNY', updatedAt: now, error: err.message };
    }
    return this.externalBalance;
  }
}

module.exports = { UsageMonitor, loadSettings, saveSettings, DEFAULT_SETTINGS };
