import { useState, useEffect, useCallback, useRef } from "react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

// v2 keys — old keys are intentionally ignored so prior dismissals don't
// permanently suppress the banner for users who have since uninstalled.
const KEY_DISMISSED = "zenpdf-install-dismissed-v2";
const HOME_IDLE_DELAY_MS = 4_000;

/** True if the app is already running as an installed PWA. */
function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

/**
 * Permanently suppress the banner only when:
 *  1. The app is running in standalone (installed) mode, OR
 *  2. The user explicitly dismissed the v2 prompt.
 *
 * Notably we do NOT check an "installed" flag here: if beforeinstallprompt
 * fires the browser has already determined the app is not installed, so
 * stale installed flags from a previous session must not block it.
 */
function isSuppressed(): boolean {
  return isStandalone() || !!localStorage.getItem(KEY_DISMISSED);
}

export interface InstallPromptHandlers {
  showBanner: boolean;
  handleInstall: () => Promise<void>;
  handleDismiss: () => void;
}

export function useInstallPrompt(): InstallPromptHandlers {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const bannerShown = useRef(false);

  const tryShow = useCallback(() => {
    if (bannerShown.current || isSuppressed()) return;
    bannerShown.current = true;
    setShowBanner(true);
  }, []);

  // ── Capture the install prompt ────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      // beforeinstallprompt firing means the app is NOT currently installed.
      // Clear any stale dismissed state from v1 keys — they belong to old sessions.
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // ── Show after a short delay once the prompt is available ─────────────────
  // Triggered by the home-idle event dispatched from Home.tsx.
  useEffect(() => {
    if (!deferredPrompt) return;
    let t: ReturnType<typeof setTimeout>;

    const handler = () => {
      if (isSuppressed() || bannerShown.current) return;
      clearTimeout(t);
      t = setTimeout(tryShow, HOME_IDLE_DELAY_MS);
    };

    window.addEventListener("zenpdf:home-idle", handler);
    return () => {
      window.removeEventListener("zenpdf:home-idle", handler);
      clearTimeout(t);
    };
  }, [deferredPrompt, tryShow]);

  // ── Show shortly after a successful tool action ───────────────────────────
  useEffect(() => {
    if (!deferredPrompt) return;
    let t: ReturnType<typeof setTimeout>;

    const handler = () => {
      if (isSuppressed() || bannerShown.current) return;
      clearTimeout(t);
      t = setTimeout(tryShow, 1500);
    };

    window.addEventListener("zenpdf:success", handler);
    return () => {
      window.removeEventListener("zenpdf:success", handler);
      clearTimeout(t);
    };
  }, [deferredPrompt, tryShow]);

  // ── Install ───────────────────────────────────────────────────────────────
  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    setShowBanner(false);
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  // ── Dismiss (v2 key — non-spammy but survives reinstall cycles) ───────────
  const handleDismiss = useCallback(() => {
    setShowBanner(false);
    localStorage.setItem(KEY_DISMISSED, "true");
  }, []);

  return { showBanner, handleInstall, handleDismiss };
}
