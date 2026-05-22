import { FEEDBACK_URL } from "@/lib/config";

/**
 * Minimal non-intrusive feedback link for the bottom of every page.
 */
export function FeedbackLink() {
  return (
    <a
      href={FEEDBACK_URL}
      className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors py-1 inline-block"
    >
      Feedback or bug report?
    </a>
  );
}
