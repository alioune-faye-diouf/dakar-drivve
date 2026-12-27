#!/usr/bin/env node
/**
 * Génère des versions WebP optimisées (largeur max 1600 px) des photos de la
 * flotte dans backend/public/uploads/cars/web/.
 *
 * - Les fichiers originaux ne sont jamais modifiés.
 * - Les fichiers déjà générés et plus récents que la source sont ignorés.
 * - Nécessite ffmpeg dans le PATH.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const carsDir = path.join(__dirname, '..', 'public', 'uploads', 'cars');
const outDir = path.join(carsDir, 'web');
const MAX_WIDTH = 1600;
const QUALITY = 80;

if (!fs.existsSync(carsDir)) {
  console.error('Dossier introuvable :', carsDir);
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

const sources = fs
  .readdirSync(carsDir)
  .filter((name) => /\.(jpe?g|png)$/i.test(name))
  .filter((name) => fs.statSync(path.join(carsDir, name)).isFile());

let generated = 0;
let skipped = 0;
let failed = 0;

for (const name of sources) {
  const src = path.join(carsDir, name);
  const base = name.replace(/\.[^.]+$/, '');
  const out = path.join(outDir, `${base}.webp`);

  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) {
    skipped += 1;
    continue;
  }

  const result = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-i',
      src,
      '-vf',
      `scale='min(${MAX_WIDTH},iw)':-2`,
      '-c:v',
      'libwebp',
      '-quality',
      String(QUALITY),
      '-compression_level',
      '4',
      out,
    ],
    { stdio: 'inherit' },
  );

  if (result.status === 0) {
    generated += 1;
    const before = (fs.statSync(src).size / 1024 / 1024).toFixed(2);
    const after = (fs.statSync(out).size / 1024).toFixed(0);
    console.log(`OK  ${name}: ${before} Mo -> ${after} Ko`);
  } else {
    failed += 1;
    console.error(`ECHEC ${name} (ffmpeg code ${result.status})`);
  }
}

console.log(
  `Terminé : ${generated} générée(s), ${skipped} ignorée(s), ${failed} échec(s).`,
);
process.exit(failed > 0 ? 1 : 0);
