/**
 * Convertit les PNG sources (sources/img/<facette>/*.png) en AVIF + WebP
 * à plusieurs largeurs, sans jamais agrandir l'original.
 * Écrit aussi assets/img/manifest.json (largeurs + dimensions) pour écrire le srcset.
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'sources/img';
const OUT = 'assets/img';
const WIDTHS = [240, 360, 480, 640];

const manifest = {};
for (const facet of await readdir(SRC)) {
  await mkdir(path.join(OUT, facet), { recursive: true });
  for (const file of (await readdir(path.join(SRC, facet))).filter((f) => f.endsWith('.png'))) {
    const name = path.parse(file).name;
    const input = sharp(path.join(SRC, facet, file));
    const { width, height } = await input.metadata();
    const widths = [...new Set([...WIDTHS.filter((w) => w < width), Math.min(width, 640)])];
    for (const w of widths) {
      const base = path.join(OUT, facet, `${name}-${w}`);
      const resized = input.clone().resize({ width: w }).flatten({ background: '#1c1d23' });
      await resized.clone().avif({ quality: 52, effort: 6 }).toFile(`${base}.avif`);
      await resized.clone().webp({ quality: 74, effort: 6 }).toFile(`${base}.webp`);
    }
    manifest[`${facet}/${name}`] = { width, height, widths };
    console.log(`✓ ${facet}/${name} → ${widths.join(', ')}`);
  }
}
await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
