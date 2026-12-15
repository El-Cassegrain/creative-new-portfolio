/**
 * Copie les fichiers tiers servis tels quels par GitHub Pages :
 * GSAP (core, minifié) et la police Open Sans variable (woff2, sous-ensemble latin).
 * Pas de bundler : on versionne ces copies dans assets/ pour un site 100 % statique.
 */
import { copyFile, mkdir } from 'node:fs/promises';

const copies = [
  ['node_modules/gsap/dist/gsap.min.js', 'assets/vendor/gsap.min.js'],
  ['node_modules/@fontsource-variable/open-sans/files/open-sans-latin-wght-normal.woff2', 'assets/fonts/open-sans-latin-wght.woff2'],
];

await mkdir('assets/vendor', { recursive: true });
await mkdir('assets/fonts', { recursive: true });
for (const [from, to] of copies) {
  await copyFile(from, to);
  console.log(`✓ ${to}`);
}
