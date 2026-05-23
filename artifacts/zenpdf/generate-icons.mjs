/**
 * Generates PWA icon PNGs from the uploaded source image using sharp.
 * Run once: node generate-icons.mjs
 *
 * Standard icons  — source resized directly (platform rounds corners).
 * Maskable icons  — source artwork at 65 % scale, clipped with an inset
 *                   rounded-rect mask so NO dark edge pixels bleed through,
 *                   then composited on a full-bleed blue gradient.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { copyFileSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '../..');
const SRC  = join(ROOT, 'attached_assets/file_000000007ab8720cae1e960d3b6465f1_1779501441349.png');
const OUT  = join(__dirname, 'public');
const RES  = join(__dirname, 'resources');

// Fraction of artSize used as scale (artwork within target canvas).
// 65 % keeps all artwork well inside the 80 % Android safe zone and gives
// enough outer margin that the gradient fill is clearly visible.
const ART_SCALE = 0.65;

// The source icon's rounded-rect corner radius ≈ 24 % of its width.
const CORNER_RADIUS_RATIO = 0.24;

// Pixels to inset the clip mask from the artwork edge.
// This ensures we cut *inside* any anti-aliased/dark edge shadow pixels.
const MASK_INSET_RATIO = 0.018; // ~1.8 % of artSize

// ── Full-bleed gradient background ─────────────────────────────────────────
const bgSvg = (size) => `<svg width="${size}" height="${size}"
     viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g" cx="42%" cy="35%" r="70%"
        gradientUnits="userSpaceOnUse"
        gradientTransform="scale(${size})">
      <stop offset="0%"   stop-color="#4590d6"/>
      <stop offset="60%"  stop-color="#2563a8"/>
      <stop offset="100%" stop-color="#1a3d8a"/>
    </radialGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#g)"/>
</svg>`.trim();

/**
 * Rounded-rect clip mask with an inset so the cut falls inside the
 * solid icon area, past any dark anti-aliased edge pixels.
 *
 * @param {number} size   - total buffer size (== artSize)
 * @param {number} inset  - pixels to shrink the rect on each side
 */
const clipMaskSvg = (size, inset) => {
  const s = size - 2 * inset;
  const r = Math.round(s * CORNER_RADIUS_RATIO);
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect x="${inset}" y="${inset}" width="${s}" height="${s}"
        rx="${r}" ry="${r}" fill="white"/>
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
  const artSize = Math.round(targetSize * ART_SCALE);
  const padding = Math.round((targetSize - artSize) / 2);
  const inset   = Math.round(artSize * MASK_INSET_RATIO);

  // 1. Resize source to artSize
  const artResized = await sharp(SRC)
    .resize(artSize, artSize, { fit: 'cover' })
    .png()
    .toBuffer();

  // 2. Clip: dest-in with inset rounded-rect mask removes ALL dark edge pixels
  const artClipped = await sharp(artResized)
    .composite([{
      input: Buffer.from(clipMaskSvg(artSize, inset)),
      blend: 'dest-in',
    }])
    .png()
    .toBuffer();

  // 3. Composite clipped art centred on full-bleed gradient canvas
  await sharp(Buffer.from(bgSvg(targetSize)))
    .composite([{ input: artClipped, top: padding, left: padding }])
    .resize(targetSize, targetSize)
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, outName));

  console.log(`✓ ${outName} (${targetSize}×${targetSize}) [maskable — inset=${inset}px, art=${artSize}px]`);
}

await makeStandard(192, 'icon-192.png');
await makeStandard(512, 'icon-512.png');
await makeStandard(180, 'apple-touch-icon.png');
await makeMaskable(192, 'icon-maskable-192.png');
await makeMaskable(512, 'icon-maskable-512.png');

copyFileSync(SRC, join(RES, 'icon-source.png'));
console.log('Done — all icons written to public/');
