/**
 * Generates PWA icon PNGs from SVG source using sharp.
 * Run once: node generate-icons.mjs
 *
 * Design: blue/graphite gradient background, white document page with
 * folded top-right corner, dark navy Z mark on the page face.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, 'public');

// ── Shared SVG fragments ───────────────────────────────────────────────────
// Document + Z artwork drawn on a 1024×1024 canvas.
// The document sits at x:288–736, y:200–824.
// Fold depth: 120px from the top-right corner.
const ARTWORK = `
  <!-- Page body (folded top-right corner) -->
  <path d="M288,200 H616 L736,320 V824 H288 Z" fill="white"/>
  <!-- Fold flap — subtle light-blue triangle to show depth -->
  <path d="M616,200 H736 V320 Z" fill="url(#fold)"/>
  <!-- Fold crease lines -->
  <line x1="616" y1="200" x2="616" y2="320" stroke="#b8d4ee" stroke-width="4"/>
  <line x1="616" y1="320" x2="736" y2="320" stroke="#b8d4ee" stroke-width="4"/>
  <!-- Z mark in dark navy, "printed" on the page -->
  <path d="M352,336 H672 L362,680 H676"
        stroke="#1a3f7a" stroke-width="64"
        stroke-linecap="round" stroke-linejoin="round"/>
`;

const DEFS = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1024" y2="1024" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#3b82c4"/>
      <stop offset="100%" stop-color="#1e4f8a"/>
    </linearGradient>
    <!-- Fold flap: slightly lighter blue to suggest paper depth -->
    <linearGradient id="fold" x1="616" y1="200" x2="736" y2="320" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#c8dff5"/>
      <stop offset="100%" stop-color="#9dc0e8"/>
    </linearGradient>
  </defs>
`;

// Standard PWA icon — rounded-square background
const ICON_SVG = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" rx="224" fill="url(#bg)"/>
  ${ARTWORK}
  ${DEFS}
</svg>`;

// Maskable — full-bleed background, artwork scaled to 70% inside safe zone
const MASKABLE_SVG = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <g transform="translate(153.6,153.6) scale(0.7)">
    ${ARTWORK}
  </g>
  ${DEFS}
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
