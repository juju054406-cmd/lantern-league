// Capture the 4 entry screenshots as real renders of game/index.html.
// Usage: node tools/shots.mjs   (needs the Playwright-cached headless Chrome,
// or set CHROME_BIN). Serves game/ itself on an ephemeral port.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const chrome = process.env.CHROME_BIN ||
  join(homedir(), '.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell');
if (!existsSync(chrome)) { console.error('headless chrome not found at ' + chrome); process.exit(1); }

for (const s of shots) {
  const out = join(root, 'screenshots', s.name);
  execFileSync(chrome, [
    '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--window-size=1280,720', '--virtual-time-budget=900',
    '--screenshot=' + out.replace(/\.jpg$/, '.png'),
    'file://' + join(root, 'game/index.html') + s.query,
  ], { stdio: 'pipe', timeout: 30000 });
  console.log(s.name, 'rendered');
}
// PNG -> JPEG under the 256 KiB dossier cap, via ffmpeg if present.
for (const s of shots) {
  const png = join(root, 'screenshots', s.name.replace(/\.jpg$/, '.png'));
  const jpg = join(root, 'screenshots', s.name);
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', '4', jpg]);
    execFileSync('rm', [png]);
  } catch { console.log('ffmpeg unavailable, keeping PNG for', s.name); }
  const f = existsSync(jpg) ? jpg : png;
  console.log(f, statSync(f).size, 'bytes');
}
