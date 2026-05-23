/**
 * App-wide configuration.
 * All values here are safe to commit — no secrets, no tokens.
 */

// ── Feedback ─────────────────────────────────────────────────────────────────
// FEEDBACK_ENDPOINT: POST endpoint that accepts { message, email } JSON body.
// e.g. a Google Apps Script web app, Formspree, or any serverless function.
// Leave empty to show the fallback email instead.
export const FEEDBACK_ENDPOINT = "";

// Fallback email shown when FEEDBACK_ENDPOINT is not configured.
export const FEEDBACK_EMAIL = "feedback@zenpdf.app";

// ── Analytics ────────────────────────────────────────────────────────────────
// Analytics are completely disabled when ANALYTICS_PROVIDER is "".
// Only named UI events are tracked — no file names, file contents, user IDs,
// IP addresses, or any PII. Fully compatible with offline-first PWA operation.
//
// How to enable:
//
//   Plausible (recommended — privacy-first, no cookies):
//     1. Set ANALYTICS_PROVIDER = "plausible"
//     2. Set ANALYTICS_DOMAIN   = "yourdomain.com"
//     3. Add to index.html <head>:
//          <script defer data-domain="yourdomain.com"
//                  src="https://plausible.io/js/script.js"></script>
//
//   Google Analytics 4:
//     1. Set ANALYTICS_PROVIDER = "ga4"
//     2. Set TRACKING_ID        = "G-XXXXXXXXXX"
//     3. Add to index.html <head>:
//          <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
//          <script>
//            window.dataLayer = window.dataLayer || [];
//            function gtag(){dataLayer.push(arguments);}
//            gtag('js', new Date()); gtag('config', 'G-XXXXXXXXXX');
//          </script>
//
// Leave all three empty to keep analytics off.
export const ANALYTICS_PROVIDER: "plausible" | "ga4" | "" = "ga4";
export const ANALYTICS_DOMAIN = ""; // Plausible: e.g. "zenpdf.app"
export const TRACKING_ID      = "G-LP0BHMG78Y"; // GA4 Measurement ID
