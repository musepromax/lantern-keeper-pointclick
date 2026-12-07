// main.ts — the entrypoint: hand the game in. It copies game/ and
// screenshots/ from this repository to the output directory and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only; it runs twice and writes identical bytes.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeSorted(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  const entries = readdirSync(src, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) copyTreeSorted(from, to);
    else if (entry.isFile()) cpSync(from, to);
  }
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  // Never remove the output directory itself: in the grader it is a mount
  // owned by root, so rmSync(outDir) fails with EACCES and the run exits 1.
  // Clear only the entries inside it (the grader starts it empty, so this
  // is a no-op there).
  for (const entry of readdirSync(outDir)) rmSync(join(outDir, entry), { recursive: true, force: true });
  copyTreeSorted(join(repoRoot, 'game'), join(outDir, 'game'));
  copyTreeSorted(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

main();
