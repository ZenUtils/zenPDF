/**
 * Generates PWA icon PNGs from the uploaded source image using sharp.
 * Run once: node generate-icons.mjs
 *
 * Source: attached_assets — 1254×1254 RGB PNG with black corners.
 *
 * Standard icons  — source resized directly (platform rounds corners).
 * Maskable icons  — source at 72 % scale composited on a full-bleed blue
 *                   gradient so all artwork stays inside the 80 % safe zone.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { copyFileSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT    = join(__dirname, '../..');          // workspace root
const SRC     = join(ROOT, 'attached_assets/file_000000007ab8720cae1e960d3b6465f1_1779501441349.png');
const OUT     = join(__dirname, 'public');
const RES     = join(__dirname, 'resources');

// ── Maskable background ────────────────────────────────────────────────────
// Full-bleed gradient that matches the icon's own background colours.
const maskableBgSvg = (size) => `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"
     fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g" cx="42%" cy="35%" r="70%" gradientUnits="userSpaceOnUse">
      <stop offset="0%"   stop-color="#4590d6"/>
      <stop offset="60%"  stop-color="#2563a8"/>
      <stop offset="100%" stop-color="#1a3d8a"/>
    </radialGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#g)"/>
</svg>`.trim();

async function makeStandard(targetSize, outName) {
  await sharp(SRC)
    .resize(targetSize, targetSize, { fit: 'cover' })
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, outName));
  console.log(`✓ ${outName} (${targetSize}×${targetSize})`);
}

async function makeMaskable(targetSize, outName) {
  // Scale the source artwork to 72 % — content sits well inside 80 % safe zone
  const artSize = Math.round(targetSize * 0.72);
  const padding = Math.round((targetSize - artSize) / 2);

  const artwork = await sharp(SRC)
    .resize(artSize, artSize, { fit: 'cover' })
    .png()
    .toBuffer();

  await sharp(Buffer.from(maskableBgSvg(targetSize)))
    .composite([{ input: artwork, top: padding, left: padding }])
    .resize(targetSize, targetSize)
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, outName));
  console.log(`✓ ${outName} (${targetSize}×${targetSize}) [maskable]`);
}

// ── Generate all icons ─────────────────────────────────────────────────────
await makeStandard(192, 'icon-192.png');
await makeStandard(512, 'icon-512.png');
await makeStandard(180, 'apple-touch-icon.png');
await makeMaskable(192, 'icon-maskable-192.png');
await makeMaskable(512, 'icon-maskable-512.png');

// ── Copy source to resources/ for Capacitor ───────────────────────────────
copyFileSync(SRC, join(RES, 'icon-source.png'));
console.log('✓ resources/icon-source.png (Capacitor source copy)');

// Update resources/icon.svg to document the change
console.log('Done — all icons written to public/');
