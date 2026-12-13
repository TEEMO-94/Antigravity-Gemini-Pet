'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const HOOK_KEY = 'gemini-pet-notify';
const hooksFile = path.join(os.homedir(), '.gemini', 'config', 'hooks.json');

if (fs.existsSync(hooksFile)) {
  try {
    const raw = fs.readFileSync(hooksFile, 'utf8').replace(/^\uFEFF/, '');
    const hooks = raw.trim() ? JSON.parse(raw) : {};
    if (HOOK_KEY in hooks) {
      delete hooks[HOOK_KEY];
      fs.writeFileSync(hooksFile, JSON.stringify(hooks, null, 2) + '\n', 'utf8');
      console.log(`[uninstall-hook] Removed "${HOOK_KEY}" from ${hooksFile}`);
    } else {
      console.log(`[uninstall-hook] "${HOOK_KEY}" was not registered in ${hooksFile}`);
    }
  } catch (err) {
    console.error('[uninstall-hook] Failed to update hooks.json:', err.message);
  }
}

if (process.platform === 'win32') {
  try {
    execFileSync('reg.exe', ['delete', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', '/v', 'GeminiBalancePetWatcher', '/f'], { stdio: 'ignore' });
    console.log('[uninstall-hook] Removed Windows startup watcher registry entry.');
  } catch (_) {}
}
