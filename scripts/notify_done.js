'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const PET_PORT = 47821;
const ASSETS_DIR = path.resolve(__dirname, '..', 'assets');
const DUCK_PRESS = path.join(ASSETS_DIR, 'duck_press.wav');
const DUCK_RELEASE = path.join(ASSETS_DIR, 'duck_release.wav');
const DEBOUNCE_MS = 2500;

function postToPet(bodyObj) {
  return new Promise(resolve => {
    const data = JSON.stringify(bodyObj);
    const req = http.request({
      hostname: '127.0.0.1',
      port: PET_PORT,
      path: '/event',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      },
      timeout: 700
    }, res => {
      res.resume();
      resolve(res.statusCode >= 200 && res.statusCode < 300);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
    req.write(data);
    req.end();
  });
}

function playFallbackAudio() {
  if (process.platform !== 'win32' || !fs.existsSync(DUCK_PRESS)) return;
  const p1 = DUCK_PRESS.replace(/'/g, "''");
  const p2 = DUCK_RELEASE.replace(/'/g, "''");
  const psCmd = `Add-Type -AssemblyName PresentationCore; $m = New-Object System.Windows.Media.MediaPlayer; $m.Volume = 1.0; $m.Open([uri]'${p1}'); $m.Play(); Start-Sleep -Milliseconds 260; if (Test-Path '${p2}') { $m.Open([uri]'${p2}'); $m.Play(); Start-Sleep -Milliseconds 340 }; $m.Close()`;
  const child = spawn(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', psCmd],
    { detached: true, stdio: 'ignore', windowsHide: true }
  );
  child.unref();
}

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', async () => {
  let isStop = true;
  try {
    const payload = input.trim() ? JSON.parse(input) : {};
    const hookName = payload.hookEventName || 'Stop';
    isStop = (hookName === 'Stop');

    if (hookName === 'PreInvocation') {
      await postToPet({
        event: 'start',
        conversationId: payload.conversationId || '',
        modelName: payload.modelName || ''
      });
    } else if (hookName === 'Stop') {
      const reason = payload.terminationReason || '';
      const fullyIdle = payload.fullyIdle !== false;

      if (reason === 'USER_CANCELED' || !fullyIdle) {
        // User clicked Stop/Cancel or turn paused -> ALWAYS notify pet immediately so 思考中/丞相 resets cleanly!
        await postToPet({
          event: 'cancel',
          conversationId: payload.conversationId || '',
          modelName: payload.modelName || '',
          terminationReason: reason || 'PAUSED'
        });
      } else {
        const eventKind = reason === 'ERROR' ? 'error' : 'done';
        // Always deliver completion state to pet (main.js handles event dedupe cleanly); only debounce fallback sound!
        const delivered = await postToPet({
          event: eventKind,
          conversationId: payload.conversationId || '',
          modelName: payload.modelName || '',
          terminationReason: reason
        });
        if (!delivered) {
          const stampFile = path.join(os.tmpdir(), 'agy_gemini_pet_done.stamp');
          const now = Date.now();
          let last = 0;
          try { last = Number(fs.readFileSync(stampFile, 'utf8')) || 0; } catch (_) {}
          if (now - last >= DEBOUNCE_MS) {
            try { fs.writeFileSync(stampFile, String(now), 'utf8'); } catch (_) {}
            playFallbackAudio();
          }
        }
      }
    }
  } catch (_) {}

  if (isStop) {
    process.stdout.write(JSON.stringify({ decision: 'stop' }) + '\n');
  } else {
    process.stdout.write('{}\n');
  }
});
