/**
 * Generates PWA icon PNGs from SVG source using sharp.
 * Run once: node generate-icons.mjs
 */
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, 'public');

const ICON_SVG = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" rx="224" fill="url(#bg)"/>
  <path d="M288 300H736L312 724H736" stroke="white" stroke-width="88" stroke-linecap="round" stroke-linejoin="round"/>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1024" y2="1024" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#3b82c4"/>
      <stop offset="100%" stop-color="#1e4f8a"/>
    </linearGradient>
  </defs>
</svg>`;

// Maskable: full-bleed background (no rounded corners), icon scaled to 70%
// so the Z mark sits safely inside the 80% "safe zone" circle.
const MASKABLE_SVG = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <g transform="translate(153.6 153.6) scale(0.7)">
    <path d="M288 300H736L312 724H736" stroke="white" stroke-width="88" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1024" y2="1024" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#3b82c4"/>
      <stop offset="100%" stop-color="#1e4f8a"/>
    </linearGradient>
  </defs>
</svg>`;

const icons = [
  { name: 'icon-192.png',          size: 192, svg: ICON_SVG },
  { name: 'icon-512.png',          size: 512, svg: ICON_SVG },
  { name: 'icon-maskable-192.png', size: 192, svg: MASKABLE_SVG },
  { name: 'icon-maskable-512.png', size: 512, svg: MASKABLE_SVG },
  { name: 'apple-touch-icon.png',  size: 180, svg: ICON_SVG },
];

for (const { name, size, svg } of icons) {
  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, name));
  console.log(`✓ ${name} (${size}×${size})`);
}
console.log('Done — all icons written to public/');
