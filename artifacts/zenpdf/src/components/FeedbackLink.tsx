import { useState } from "react";
import { track } from "@/lib/analytics";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MessageSquare } from "lucide-react";

const TALLY_URL =
  "https://tally.so/embed/PdGExd?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1";

export function FeedbackLink() {
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    track("feedback_clicked");
    setOpen(true);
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
        <DialogContent className="max-w-sm w-[calc(100vw-2rem)] mx-auto rounded-2xl p-0 overflow-hidden">
          <DialogHeader className="px-5 pt-5 pb-3 border-b border-border">
            <DialogTitle className="flex items-center gap-2 text-base">
              <MessageSquare size={18} className="text-primary flex-shrink-0" />
              Send Feedback
            </DialogTitle>
          </DialogHeader>

          <div className="w-full" style={{ height: "480px", maxHeight: "70dvh" }}>
            <iframe
              src={TALLY_URL}
              title="Feedback form"
              width="100%"
              height="100%"
              frameBorder="0"
              marginHeight={0}
              marginWidth={0}
              scrolling="auto"
              style={{
                display: "block",
                border: "none",
                borderRadius: "0 0 1rem 1rem",
                background: "transparent",
              }}
              allow="fullscreen"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
