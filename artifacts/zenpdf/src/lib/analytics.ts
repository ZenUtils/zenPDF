/**
 * Analytics abstraction for ZenPDF.
 *
 * Privacy guarantee:
 *   - Only named UI events are ever sent.
 *   - No file names, file sizes, file contents, user IDs, or PII.
 *   - No cookies set by this module.
 *   - Fully no-ops when no provider is configured (default).
 *   - Errors are silently swallowed so analytics never break the app.
 *
 * To activate, edit ANALYTICS_PROVIDER (and related fields) in src/lib/config.ts.
 */

import { ANALYTICS_DOMAIN, ANALYTICS_PROVIDER, TRACKING_ID } from "./config";

// ── Event catalogue ───────────────────────────────────────────────────────────
// Keep this list in sync with the events documented in config.ts.
export type AnalyticsEvent =
  | "home_view"
  | "tool_open_merge"
  | "tool_open_image_to_pdf"
  | "tool_open_compress"
  | "merge_completed"
  | "image_to_pdf_completed"
  | "compress_completed"
  | "save_clicked"
  | "share_clicked"
  | "install_banner_shown"
  | "install_banner_clicked"
  | "feedback_clicked";

/**
 * Fire a privacy-safe named event.
 * Completely silent (no-op) when no analytics provider is configured.
 *
 * @param event  One of the events listed in AnalyticsEvent.
 * @param props  Optional flat key/value metadata — never include user data or file info.
 */
export function track(
  event: AnalyticsEvent,
  props?: Record<string, string | number | boolean>,
): void {
  if (!ANALYTICS_PROVIDER) return; // analytics disabled — nothing to do

  try {
    if (ANALYTICS_PROVIDER === "plausible") {
      trackPlausible(event, props);
    } else if (ANALYTICS_PROVIDER === "ga4") {
      trackGA4(event, props);
    }
  } catch {
    // Never let analytics errors surface to the user
  }
}

// ── Plausible ─────────────────────────────────────────────────────────────────
// Docs: https://plausible.io/docs/custom-event-goals
// The global `plausible` function is injected by the Plausible script tag.
// See config.ts for the snippet to add to index.html.
function trackPlausible(
  event: AnalyticsEvent,
  props?: Record<string, string | number | boolean>,
): void {
  if (!ANALYTICS_DOMAIN) return;
  const fn = (
    window as unknown as { plausible?: (e: string, o?: { props?: object }) => void }
  ).plausible;
  if (typeof fn !== "function") return;
  fn(event, props ? { props } : undefined);
}

// ── Google Analytics 4 ────────────────────────────────────────────────────────
// Docs: https://developers.google.com/analytics/devguides/collection/ga4/events
// The global `gtag` function is injected by the GA4 gtag.js snippet.
// See config.ts for the snippet to add to index.html.
function trackGA4(
  event: AnalyticsEvent,
  props?: Record<string, string | number | boolean>,
): void {
  if (!TRACKING_ID) return;
  const fn = (
    window as unknown as { gtag?: (...args: unknown[]) => void }
  ).gtag;
  if (typeof fn !== "function") return;
  fn("event", event, props ?? {});
}
