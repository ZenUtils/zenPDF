/**
 * Ad slot placeholder — returns null (invisible) until ads are activated.
 *
 * How to activate when you're ready to run ads:
 *   1. Set SHOW_ADS = true below.
 *   2. Replace the inner <div> comment with your ad network tag or component
 *      (e.g. Google AdSense <ins> tag, Carbon Ads script, etc.).
 *   3. Keep this component lazy-loaded and below-the-fold to preserve LCP/CLS
 *      scores — never render it above page content.
 *
 * Usage in pages:
 *   <AdSlot id="banner-bottom" />
 */

const SHOW_ADS = false;

interface AdSlotProps {
  /** Unique identifier for the slot — used for ad network targeting later. */
  id?: string;
  className?: string;
}

export function AdSlot({ id, className }: AdSlotProps) {
  if (!SHOW_ADS) return null;

  return (
    <div
      id={id}
      className={className}
      aria-label="Advertisement"
      role="complementary"
    >
      {/* ── Paste your ad network tag here ── */}
    </div>
  );
}
