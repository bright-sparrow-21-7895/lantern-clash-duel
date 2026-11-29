/**
 * main.ts — Lantern Clash entry program (Node 22, standard library only).
 *
 * This program hands the game in. It copies this repository's game/ and
 * screenshots/ into the output directory (MAKEFUN_OUTPUT_DIR, or /output
 * inside the grader) and writes /output/dossier.json with buildDossier from
 * the vendored make.fun library, exactly as the kit's starter does. The two
 * runs the grader performs must write identical bytes, so this program uses
 * no timestamps, no randomness and no environment-dependent ordering: the
 * copy is recursive and deterministic, and the dossier is produced by the
 * library from the copied files alone.
 *
 * Run it locally with:
 *   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
 */

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

/** Directory this file lives in: the repository root. */
const repoRoot = fileURLToPath(new URL('.', import.meta.url));

/** Output directory: the grader's /output, or MAKEFUN_OUTPUT_DIR locally. */
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The gate's caps, as the kit documents them. */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
