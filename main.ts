// Lantern League — entrypoint (Node 22, standard library only).
//
// The game is this directory's game/ folder: one self-contained
// game/index.html (inline CSS/JS, canvas rendering, WebAudio-synthesised
// sound, no assets and no network request) that any static server can serve
// and desktop Chrome plays offline. This program hands the entry in: it
// copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, using the vendored
// make.fun library in vendor/makefun-game.ts (the kit's copy, unchanged).
//
// Play it locally:  node serve.ts        then open http://localhost:8080
// Hand it in:       mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for this bounty: at most 4 screenshots of 256 KiB each,
// a bounded game/ tree, and a dossier text budget the outline must fit.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`Lantern League handed in: game/ + screenshots/ copied to ${out}, dossier.json written (${dossier.length} bytes).`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: buildDossier refuses this entry: ${err.message}`);
    console.error('Fix the named file (screenshot count/size, game/ size) and run again.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
