// Sunpatch Garden — hand-in program.
//
// Copies game/ and screenshots/ from this repository to /output (or to the
// directory MAKEFUN_OUTPUT_DIR names, when the grader is not the one running
// it) and writes /output/dossier.json with buildDossier from
// vendor/makefun-game.ts. It runs under Node 22 with no flags, no build step
// and nothing installed: the only import is the kit's own dossier library.
//
// The output directory itself is never removed: the grader mounts /output
// and the program's user cannot remove that mount point, so only the entries
// inside it are cleared.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Make sure the output directory exists, then clear only the entries inside
// it so a stale file can never survive. Never delete outDir itself.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

// The game and its screenshots, exactly as they are in the repository.
for (const name of ['game', 'screenshots']) {
  const src = join(repoRoot, name);
  if (!existsSync(src)) throw new Error(`missing ${name}/ in the repository`);
  cpSync(src, join(outDir, name), { recursive: true });
}

// The dossier, byte for byte what the kit's library writes from those files.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`wrote ${outDir} (dossier ${dossier.length} bytes)`);
