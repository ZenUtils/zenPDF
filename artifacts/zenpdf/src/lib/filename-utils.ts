/**
 * Filename helpers for ZenPDF output files.
 */

type FilePrefix = "merged" | "images" | "compressed";

/** Generate a smart default filename with date/time suffix. */
export function generateFilename(prefix: FilePrefix): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  let h = now.getHours();
  const min = String(now.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return `zenpdf-${prefix}-${yyyy}-${mm}-${dd}-${h}${min}${ampm}.pdf`;
}

/** Strip invalid filename chars and ensure the result ends with .pdf */
export function sanitizeFilename(name: string): string {
  let s = name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "").trim();
  if (!s) s = "output";
  if (!s.toLowerCase().endsWith(".pdf")) s += ".pdf";
  return s;
}
