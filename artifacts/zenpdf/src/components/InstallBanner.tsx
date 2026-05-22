import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";

interface Props {
  show: boolean;
  onInstall: () => void;
  onDismiss: () => void;
}

export function InstallBanner({ show, onInstall, onDismiss }: Props) {
  // Track when the banner becomes visible
  useEffect(() => {
    if (show) track("install_banner_shown");
  }, [show]);

  const handleInstall = () => {
    track("install_banner_clicked");
    onInstall();
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="install-banner"
          role="complementary"
          aria-label="Install app"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-50"
        >
          {/* Card — sits above any sticky bottom bars */}
          <div
            className="mx-3 mb-3 rounded-2xl bg-card border border-border/70 px-4 py-3 flex items-center gap-3"
            style={{ boxShadow: "0 4px 24px rgba(26,34,53,0.13), 0 1px 4px rgba(26,34,53,0.08)" }}
          >
            {/* Z icon tile */}
            <div
              className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #3b82c4 0%, #1e4f8a 100%)",
                boxShadow: "0 2px 8px rgba(30,79,138,0.22)",
              }}
              aria-hidden="true"
            >
              <svg width="20" height="13" viewBox="0 0 20 13" fill="none">
                <path
                  d="M1 1H19L1 12H19"
                  stroke="white"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Message */}
            <p className="flex-1 text-sm font-medium text-foreground leading-snug">
              Install ZenPDF for faster offline access.
            </p>

            {/* Install button */}
            <Button
              onClick={handleInstall}
              size="sm"
              className="flex-shrink-0 rounded-lg font-semibold text-xs h-8 px-3 text-white"
              style={{
                background: "linear-gradient(135deg, hsl(215 65% 52%) 0%, hsl(215 65% 42%) 100%)",
                boxShadow: "0 2px 8px rgba(43,108,176,0.28)",
              }}
            >
              Add
            </Button>

            {/* Dismiss */}
            <button
              onClick={onDismiss}
              aria-label="Dismiss install prompt"
              className="flex-shrink-0 p-1.5 -mr-1 rounded-full text-muted-foreground hover:bg-accent/80 hover:text-foreground transition-colors"
            >
              <X size={15} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
