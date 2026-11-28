// main.ts — DealBeacon v2 build script. Node 22 stdlib only.
// Copies app/ + screenshots/ into MAKEFUN_OUTPUT_DIR and writes
// dossier.json via buildDossier from ./vendor/makefun-frontend.ts,
// called as the starter does: buildDossier(out, caps).
import { cp, mkdir, writeFile, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR;
if (!out) {
  console.error('MAKEFUN_OUTPUT_DIR is not set');
  process.exit(1);
}

const appDir = join(__dirname, 'app');
const shotsDir = join(__dirname, 'screenshots');

async function countFiles(dir) {
  let n = 0;
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = join(dir, e.name);
    n += e.isDirectory() ? await countFiles(p) : 1;
  }
  return n;
}

await mkdir(out, { recursive: true });
await cp(appDir, join(out, 'app'), { recursive: true });
await cp(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
await writeFile(join(out, 'dossier.json'), dossier);

const appFiles = await countFiles(join(out, 'app'));
const shotFiles = await countFiles(join(out, 'screenshots'));
console.log('DealBeacon v2 build OK');
console.log('app files: ' + appFiles);
console.log('screenshot files: ' + shotFiles);
console.log('dossier: ' + join(out, 'dossier.json'));
