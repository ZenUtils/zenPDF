/**
 * Generates Play Store phone screenshots (1080×1920) from raw app captures.
 *
 * Layout per screenshot:
 *   ┌────────────────────────────────┐  1080 × 1920
 *   │  gradient header (256 px)      │
 *   │    big tagline                 │
 *   │    sub-tagline                 │
 *   ├────────────────────────────────┤
 *   │  phone frame (svg border)      │
 *   │    screenshot composited in    │
 *   │    the screen area             │
 *   ├────────────────────────────────┤
 *   │  footer tag                    │  56 px
 *   └────────────────────────────────┘
 *
 * Run: node generate-play-store-screenshots.mjs
 */
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WORKSPACE = join(__dirname, '..', '..');
const RAW = join(WORKSPACE, 'screenshots/raw');
const OUT = join(WORKSPACE, 'screenshots/play-store');
mkdirSync(OUT, { recursive: true });

// ── Brand colours ─────────────────────────────────────────────────────────────
const BG       = { r: 243, g: 244, b: 247, alpha: 1 };   // #f3f4f7
const DARK     = { r:  26, g:  34, b:  53, alpha: 1 };   // #1a2235
const BLUE1    = { r:  59, g: 130, b: 196, alpha: 1 };   // #3b82c4
const BLUE2    = { r:  30, g:  79, b: 138, alpha: 1 };   // #1e4f8a
const MUTED    = { r: 107, g: 114, b: 128, alpha: 1 };   // #6b7280

// ── Canvas dimensions ─────────────────────────────────────────────────────────
const W  = 1080;
const H  = 1920;

// ── Phone frame area ──────────────────────────────────────────────────────────
// Inner screen area (where the app screenshot goes)
const PHONE_X       = 90;          // left margin of phone frame
const PHONE_W       = W - PHONE_X * 2;   // 900 px wide
const PHONE_RATIO   = 844 / 390;         // screen h/w ratio (iPhone-ish)
const SCREEN_W      = PHONE_W - 40;      // inside bezel (20 px each side)
const SCREEN_H      = Math.round(SCREEN_W * PHONE_RATIO);  // ≈ 1930→capped
const PHONE_H       = SCREEN_H + 80;     // top+bottom bezel 40 px each
const HEADER_H      = 280;
const PHONE_Y       = HEADER_H + 40;     // gap below header
const SCREEN_X      = PHONE_X + 20;
const SCREEN_Y      = PHONE_Y + 40;

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Convert 0-255 component to 2-char hex. */
function hex2(n) { return n.toString(16).padStart(2, '0'); }

/** rgba object → css hex string (alpha ignored). */
function toCss({ r, g, b }) { return `#${hex2(r)}${hex2(g)}${hex2(b)}`; }

/** Build the SVG background layer (gradient header + phone shell + footer text). */
function buildBackgroundSvg({ tagline, sub, badge }) {
  // Compute safe maximum phone height so it doesn't overflow canvas
  const maxPhoneH = H - PHONE_Y - 80;  // 80 px footer+margin
  const phoneH    = Math.min(PHONE_H, maxPhoneH);
  const screenH   = Math.min(SCREEN_H, phoneH - 80);

  const ICON_CX = W / 2 - 200;
  const ICON_Y  = 56;

  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="hdr" x1="0" y1="0" x2="${W}" y2="${HEADER_H}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${toCss(BLUE1)}"/>
      <stop offset="100%" stop-color="${toCss(BLUE2)}"/>
    </linearGradient>
    <clipPath id="screen">
      <rect x="${SCREEN_X}" y="${SCREEN_Y}" width="${SCREEN_W}" height="${screenH}" rx="12"/>
    </clipPath>
  </defs>

  <!-- ── Background ── -->
  <rect width="${W}" height="${H}" fill="${toCss(BG)}"/>

  <!-- ── Gradient header ── -->
  <rect width="${W}" height="${HEADER_H}" fill="url(#hdr)"/>

  <!-- ── Z icon tile in header ── -->
  <rect x="${ICON_CX}" y="${ICON_Y}" width="72" height="72" rx="18"
        fill="rgba(255,255,255,0.18)"/>
  <g transform="translate(${ICON_CX + 16}, ${ICON_Y + 24})">
    <path d="M0 0H40L-1 24H40" stroke="white" stroke-width="4"
          stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </g>

  <!-- ── Header text ── -->
  <text x="${W / 2 + 30}" y="${ICON_Y + 40}"
        font-family="Inter,Arial,sans-serif" font-size="40" font-weight="700"
        fill="white" text-anchor="middle" dominant-baseline="middle">ZenPDF</text>

  <text x="${W / 2}" y="${ICON_Y + 106}"
        font-family="Inter,Arial,sans-serif" font-size="52" font-weight="700"
        fill="white" text-anchor="middle">${tagline}</text>

  <text x="${W / 2}" y="${ICON_Y + 170}"
        font-family="Inter,Arial,sans-serif" font-size="32" font-weight="400"
        fill="rgba(255,255,255,0.80)" text-anchor="middle">${sub}</text>

  <!-- ── Phone outer shell ── -->
  <rect x="${PHONE_X}" y="${PHONE_Y}" width="${PHONE_W}" height="${phoneH}"
        rx="44" fill="white"
        filter="drop-shadow(0 12px 40px rgba(26,34,53,0.18))"/>

  <!-- ── Status-bar stripe inside phone ── -->
  <rect x="${PHONE_X}" y="${PHONE_Y}" width="${PHONE_W}" height="56"
        rx="44" fill="${toCss(DARK)}"/>
  <rect x="${PHONE_X}" y="${PHONE_Y + 28}" width="${PHONE_W}" height="28"
        fill="${toCss(DARK)}"/>

  <!-- ── Home-indicator bar ── -->
  <rect x="${W / 2 - 60}" y="${PHONE_Y + phoneH - 30}" width="120" height="6"
        rx="3" fill="${toCss(MUTED)}" opacity="0.4"/>

  <!-- ── Notch / pill ── -->
  <rect x="${W / 2 - 50}" y="${PHONE_Y + 14}" width="100" height="22"
        rx="11" fill="black"/>

  <!-- ── Screen background (shown if screenshot doesn't fill fully) ── -->
  <rect x="${SCREEN_X}" y="${SCREEN_Y}" width="${SCREEN_W}" height="${screenH}"
        fill="${toCss(BG)}"/>

  <!-- ── Footer badge ── -->
  <text x="${W / 2}" y="${H - 44}"
        font-family="Inter,Arial,sans-serif" font-size="28" font-weight="500"
        fill="${toCss(MUTED)}" text-anchor="middle">${badge}</text>
</svg>`;
}

// ── Screenshot definitions ─────────────────────────────────────────────────────
const shots = [
  {
    file: 'home.jpg',
    out: '1-home.png',
    tagline: 'PDF tools.',
    sub: 'Clean, private, offline.',
    badge: 'Your files never leave your device',
  },
  {
    file: 'merge.jpg',
    out: '2-merge.png',
    tagline: 'Merge PDFs',
    sub: 'Combine multiple files into one.',
    badge: 'Drag, drop, done',
  },
  {
    file: 'image-to-pdf.jpg',
    out: '3-image-to-pdf.png',
    tagline: 'Image to PDF',
    sub: 'JPG, PNG, WebP — all supported.',
    badge: 'Preserves quality, no uploads',
  },
  {
    file: 'compress.jpg',
    out: '4-compress.png',
    tagline: 'Compress PDF',
    sub: 'Shrink file size instantly.',
    badge: '100% on-device processing',
  },
];

// ── Main ──────────────────────────────────────────────────────────────────────
const maxPhoneH = H - PHONE_Y - 80;
const phoneH    = Math.min(PHONE_H, maxPhoneH);
const screenH   = Math.min(SCREEN_H, phoneH - 80);

for (const { file, out, tagline, sub, badge } of shots) {
  const svgBg = buildBackgroundSvg({ tagline, sub, badge });

  // Scale the raw screenshot to fit inside the phone screen area
  const appImg = await sharp(join(RAW, file))
    .resize(SCREEN_W, screenH, { fit: 'cover', position: 'top' })
    .png()
    .toBuffer();

  // Composite: background SVG first, then the scaled app screenshot
  const result = await sharp(Buffer.from(svgBg))
    .resize(W, H)
    .composite([
      {
        input: appImg,
        left: SCREEN_X,
        top: SCREEN_Y,
        blend: 'over',
      },
    ])
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, out));

  console.log(`✓ ${out}  (${result.width}×${result.height})`);
}

console.log(`\nAll screenshots written to screenshots/play-store/`);
