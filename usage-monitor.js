'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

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
  // Cycle reset timestamps (null = rolling 5h / 7d until user calibrates official countdown)
  cycle5hResetAt: null,
  cycleWeekResetAt: null,
  // Display preferences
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

class UsageMonitor {
  constructor() {
    this.fileCache = new Map(); // filepath -> { mtimeMs, size, records }
    this.externalBalance = null;
    this.lastExternalFetch = 0;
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

    const emptyBucket = () => ({ input: 0, cached: 0, output: 0, total: 0, calls: 0, costUsd: 0, byModel: {} });
    const addTo = (bucket, r) => {
      bucket.input += r.input;
      bucket.cached += r.cached;
      bucket.output += r.output;
      bucket.total += r.total;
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

    return {
      updatedAt: now,
      conversationCount: convTotals.size,
      latestRecord,
      activeConv,
      window5h,
      today,
      week,
      rolling7d,
      cycles: {
        fiveHourResetAt: next5hReset,
        fiveHourResetText: next5hReset ? formatCountdown(next5hReset - now) : '滚动 5 小时',
        weeklyResetAt: nextWeekReset,
        weeklyResetText: nextWeekReset ? formatCountdown(nextWeekReset - now) : '滚动 7 天'
      },
      quotas: {
        fiveHourUsedPct: pct(window5h.total, settings.budget5hTokens),
        fiveHourRemPct: Math.max(0, Math.round((100 - pct(window5h.total, settings.budget5hTokens)) * 10) / 10),
        dailyUsedPct: pct(today.total, settings.budgetDailyTokens),
        dailyRemPct: Math.max(0, Math.round((100 - pct(today.total, settings.budgetDailyTokens)) * 10) / 10),
        weeklyUsedPct: pct(week.total, settings.budgetWeeklyTokens),
        weeklyRemPct: Math.max(0, Math.round((100 - pct(week.total, settings.budgetWeeklyTokens)) * 10) / 10)
      },
      externalBalance: this.externalBalance
    };
  }

  calibrateFromOfficial({ rem5hPct, reset5hHours, remWeekPct, resetWeekHours }) {
    const now = Date.now();
    const patch = {};
    if (Number.isFinite(reset5hHours) && reset5hHours > 0) {
      patch.cycle5hResetAt = Math.round(now + reset5hHours * 3600 * 1000);
    }
    if (Number.isFinite(resetWeekHours) && resetWeekHours > 0) {
      patch.cycleWeekResetAt = Math.round(now + resetWeekHours * 3600 * 1000);
    }
    if (Object.keys(patch).length) saveSettings(patch);

    // Re-scan with updated cycle windows to get exact tokens consumed in the new windows
    const usage = this.scanTranscripts();
    const budgetPatch = {};
    if (Number.isFinite(rem5hPct) && rem5hPct >= 0 && rem5hPct < 99.5) {
      const usedFrac = Math.max(0.01, (100 - rem5hPct) / 100);
      if (usage.window5h.total > 0) {
        budgetPatch.budget5hTokens = Math.max(200000, Math.round(usage.window5h.total / usedFrac));
      }
    }
    if (Number.isFinite(remWeekPct) && remWeekPct >= 0 && remWeekPct < 99.5) {
      const usedFrac = Math.max(0.01, (100 - remWeekPct) / 100);
      if (usage.week.total > 0) {
        budgetPatch.budgetWeeklyTokens = Math.max(500000, Math.round(usage.week.total / usedFrac));
      }
    }
    if (Object.keys(budgetPatch).length) saveSettings(budgetPatch);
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
