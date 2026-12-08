// Headless logic test: stubs the DOM/canvas, loads game/index.html's script,
// then simulates a full match (AI vs AI + scripted human input) and asserts
// the match reaches full time with sane stats. Usage: node tools/sim-test.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'game/index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];

const grad = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => {
    if (k === 'measureText') return () => ({ width: 60 });
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
    return typeof k === 'string' ? () => {} : undefined;
  },
  set: () => true,
});
const canvasStub = {
  getContext: () => ctxStub, addEventListener() {}, width: 1280, height: 720,
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
};
let rafCb = null;
const sandbox = {
  console, Math, JSON, URLSearchParams, performance,
  innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
  location: { search: '?seed=11' },
  document: {
    getElementById: id => (id === 'game' ? canvasStub : { textContent: '' }),
  },
  addEventListener() {},
  requestAnimationFrame: cb => { rafCb = cb; },
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(script + '\n;globalThis.__G = G; globalThis.__newMatch = newMatch;' +
  'globalThis.__update = update; globalThis.__keys = keys; globalThis.__mouse = mouse;' +
  'globalThis.__pass = playerPass; globalThis.__shoot = doShoot;', sandbox);

const G = sandbox.__G;
sandbox.__newMatch();
// scripted human: run toward goal, pass sometimes, shoot sometimes
let t = 0, sawGoal = false, sawHalf = false;
for (let i = 0; i < 60 * 360 && G.state !== 'fulltime'; i++) {
  const dt = 1 / 60; t += dt;
  const p = G.controlled;
  sandbox.__keys['d'] = G.half === 1; sandbox.__keys['a'] = G.half === 2;
  sandbox.__keys['w'] = p && p.y > 400; sandbox.__keys['s'] = p && p.y < 320;
  sandbox.__mouse.x = G.half === 1 ? 1200 : 80; sandbox.__mouse.y = 362;
  if (G.ball && G.ball.owner === p && G.state === 'play') {
    const gx = G.half === 1 ? 1162 : 118;
    if (Math.abs(p.x - gx) < 320 && i % 90 === 0) sandbox.__shoot(p, 0.7, 362 + ((i * 37) % 80) - 40);
    else if (i % 170 === 0) sandbox.__pass();
  }
  sandbox.__update(dt);
  if (G.state === 'goal') sawGoal = true;
  if (G.half === 2) sawHalf = true;
  if (!G.ball || Number.isNaN(G.ball.x) || Number.isNaN(G.ball.y)) throw new Error('ball NaN at t=' + t);
  for (const pl of G.players) if (Number.isNaN(pl.x) || Number.isNaN(pl.y)) throw new Error('player NaN');
}
console.log('simulated', t.toFixed(0), 's; state', G.state, 'score', G.score.join('-'),
  'shots', G.shots.join('/'), 'passes', G.passes.join('/'), 'tackles', G.tackles.join('/'),
  'possession', G.possession.map(v => v.toFixed(0)).join('/'), 'half2', sawHalf, 'goalSeen', sawGoal);
if (G.state !== 'fulltime') { console.error('FAIL: match did not reach full time'); process.exit(1); }
if (G.shots[0] + G.shots[1] < 4) { console.error('FAIL: too few shots, AI not attacking'); process.exit(1); }
console.log('PASS: full match completes, AI attacks, no NaNs');
