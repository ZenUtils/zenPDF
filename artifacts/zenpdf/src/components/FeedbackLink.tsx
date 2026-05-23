import { useState } from "react";
import { FEEDBACK_ENDPOINT, FEEDBACK_EMAIL } from "@/lib/config";
import { track } from "@/lib/analytics";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Send, MessageSquare } from "lucide-react";

type Status = "idle" | "sending" | "sent" | "error" | "no-endpoint";

export function FeedbackLink() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const handleOpen = () => {
    track("feedback_clicked");
    setOpen(true);
    setStatus("idle");
    setMessage("");
    setEmail("");
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    if (!FEEDBACK_ENDPOINT) {
      setStatus("no-endpoint");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(FEEDBACK_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim(), email: email.trim() || undefined }),
      });
      if (!res.ok) throw new Error("Server error");
      setStatus("sent");
      track("feedback_submitted");
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors py-1 inline-block"
      >
        Feedback or bug report?
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm mx-4 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <MessageSquare size={18} className="text-primary" />
              Send Feedback
            </DialogTitle>
          </DialogHeader>

          {status === "sent" ? (
            <div className="text-center py-6">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "linear-gradient(135deg, hsl(215 65% 94%), hsl(215 65% 85%))", color: "hsl(215 65% 45%)" }}
              >
                <Send size={24} />
              </div>
              <p className="font-semibold mb-1">Thanks!</p>
              <p className="text-sm text-muted-foreground">Your feedback has been sent.</p>
              <button
                onClick={handleClose}
                className="mt-5 text-sm text-primary font-medium"
              >
                Close
              </button>
            </div>
          ) : status === "no-endpoint" ? (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                To send feedback, please email us at{" "}
                <a
                  href={`mailto:${FEEDBACK_EMAIL}`}
                  className="text-primary font-medium underline underline-offset-2"
                >
                  {FEEDBACK_EMAIL}
                </a>
              </p>
              <button
                onClick={handleClose}
                className="mt-5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-1">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground" htmlFor="feedback-message">
                  Your feedback
                </label>
                <textarea
                  id="feedback-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what's working, what's broken, or what you'd love to see…"
                  rows={4}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground" htmlFor="feedback-email">
                  Email <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <input
                  id="feedback-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="So we can follow up with you"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {status === "error" && (
                <p className="text-sm text-destructive">
                  Something went wrong. Please try again or email{" "}
                  <a href={`mailto:${FEEDBACK_EMAIL}`} className="underline underline-offset-2">
                    {FEEDBACK_EMAIL}
                  </a>
                  .
                </p>
              )}

              <div className="flex gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1 rounded-xl"
                  disabled={status === "sending"}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 rounded-xl gap-2"
                  style={{ background: "linear-gradient(135deg, hsl(215 65% 52%) 0%, hsl(215 65% 42%) 100%)" }}
                  disabled={status === "sending" || !message.trim()}
                >
                  {status === "sending" ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</>
                  ) : (
                    <><Send size={15} /> Send</>
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
