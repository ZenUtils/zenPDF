/**
 * Generates PWA icon PNGs from the uploaded source image using sharp.
 * Run once: node generate-icons.mjs
 *
 * Standard icons  — source resized directly (platform rounds corners).
 * Maskable icons  — source clipped to its own rounded-rect shape (no black
 *                   corners), then composited at 72 % scale on a full-bleed
 *                   blue gradient so all artwork stays inside the 80 % safe zone.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { copyFileSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT    = join(__dirname, '../..');
const SRC     = join(ROOT, 'attached_assets/file_000000007ab8720cae1e960d3b6465f1_1779501441349.png');
const OUT     = join(__dirname, 'public');
const RES     = join(__dirname, 'resources');

// Corner radius of the source image as a fraction of its width.
// Measured: first non-black pixel on top edge is ~302 px on a 1254 px image.
const CORNER_RADIUS_RATIO = 0.24;

// ── Full-bleed maskable background (radial, matches the source icon) ────────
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

// ── Rounded-rect alpha mask for artSize px square ──────────────────────────
// White inside the rounded rect, transparent outside — dest-in blend removes
// the black corners from the source image before compositing.
const roundedMaskSvg = (size) => {
  const r = Math.round(size * CORNER_RADIUS_RATIO);
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="${size}" height="${size}" rx="${r}" ry="${r}" fill="white"/>
</svg>`;
};

async function makeStandard(targetSize, outName) {
  await sharp(SRC)
    .resize(targetSize, targetSize, { fit: 'cover' })
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, outName));
  console.log(`✓ ${outName} (${targetSize}×${targetSize})`);
}

async function makeMaskable(targetSize, outName) {
  // 1. Resize source to 72 % of target — keeps artwork in the 80 % safe zone
  const artSize = Math.round(targetSize * 0.72);
  const padding = Math.round((targetSize - artSize) / 2);

  // 2. Resize source
  const artResized = await sharp(SRC)
    .resize(artSize, artSize, { fit: 'cover' })
    .png()
    .toBuffer();

  // 3. Clip to rounded rect — removes the opaque black corners from the source
  const artClipped = await sharp(artResized)
    .composite([{
      input: Buffer.from(roundedMaskSvg(artSize)),
      blend: 'dest-in',
    }])
    .png()
    .toBuffer();

  // 4. Composite clipped artwork centred on the full-bleed gradient background
  await sharp(Buffer.from(maskableBgSvg(targetSize)))
    .composite([{ input: artClipped, top: padding, left: padding }])
    .resize(targetSize, targetSize)
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, outName));

  console.log(`✓ ${outName} (${targetSize}×${targetSize}) [maskable — no black corners]`);
}

// ── Generate all icons ─────────────────────────────────────────────────────
await makeStandard(192, 'icon-192.png');
await makeStandard(512, 'icon-512.png');
await makeStandard(180, 'apple-touch-icon.png');
await makeMaskable(192, 'icon-maskable-192.png');
await makeMaskable(512, 'icon-maskable-512.png');

copyFileSync(SRC, join(RES, 'icon-source.png'));
console.log('✓ resources/icon-source.png');
console.log('Done — all icons written to public/');
