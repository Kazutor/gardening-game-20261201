// Kebun Senja — the hand-in program (Node 22, standard library only).
// It gathers the game, the screenshots and the dossier into one package:
// copies game/ and screenshots/ from beside this file to /output and
// writes /output/dossier.json with the vendored make.fun library, the
// summary the judge reads. Run it with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output. The two
// runs the grader makes must write the same bytes, and they do: every
// file copied is a plain file, and buildDossier is deterministic.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes;
// the rest refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; game/ past 993 files or 48 MiB, or a
// path over 1000 bytes). Passing them here makes a local run fail where
// the grader would, instead of after the submit.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// A hand-in with no screenshots is not a game entry: refuse early,
// before buildDossier, with a message that says so in plain words.
const shotNames = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
if (shotNames.length === 0) {
  console.error('main.ts: no dossier.json written: screenshots/ holds no image (the first by name is the cover)');
  process.exitCode = 1;
} else {
  try {
    const dossier = buildDossier(out, caps);
    writeFileSync(join(out, 'dossier.json'), dossier);
    console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${dossier.length} bytes) from ${shotNames.length} screenshots`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    // buildDossier stops at the first refusal; say plainly what it was.
    // The grader keeps a run's output, so a local run is where this is read.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}
