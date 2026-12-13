'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const HOOK_KEY = 'gemini-pet-notify';
const configDir = path.join(os.homedir(), '.gemini', 'config');
const hooksFile = path.join(configDir, 'hooks.json');
const notifyScript = path.resolve(__dirname, 'notify_done.js');

fs.mkdirSync(configDir, { recursive: true });

let hooks = {};
if (fs.existsSync(hooksFile)) {
  try {
    const raw = fs.readFileSync(hooksFile, 'utf8').replace(/^\uFEFF/, '');
    hooks = raw.trim() ? JSON.parse(raw) : {};
    fs.copyFileSync(hooksFile, hooksFile + '.bak');
  } catch (err) {
    console.error('[install-hook] Existing hooks.json is not valid JSON:', err.message);
    process.exit(1);
  }
}

const cmd = `node "${notifyScript}"`;
hooks[HOOK_KEY] = {
  enabled: true,
  PreInvocation: [
    { type: 'command', command: cmd, timeout: 5 }
  ],
  Stop: [
    { type: 'command', command: cmd, timeout: 10 }
  ]
};

fs.writeFileSync(hooksFile, JSON.stringify(hooks, null, 2) + '\n', 'utf8');
console.log(`[install-hook] Registered "${HOOK_KEY}" in ${hooksFile}`);
console.log(`[install-hook] Command: ${cmd}`);
