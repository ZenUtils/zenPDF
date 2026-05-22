import { useState, useEffect, useCallback, useRef } from "react";

// Typed wrapper around the non-standard beforeinstallprompt event
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

const KEY_DISMISSED = "zenpdf-install-dismissed";
const KEY_INSTALLED = "zenpdf-installed";
const KEY_SESSIONS  = "zenpdf-session-count";
const SESSION_THRESHOLD  = 3;   // show after this many sessions
const HOME_IDLE_DELAY_MS = 10_000; // 10 s idle on home screen

/** True if the app is already running as an installed PWA. */
function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

/** True if we've permanently suppressed the banner. */
function isSuppressed(): boolean {
  return (
    isStandalone() ||
    !!localStorage.getItem(KEY_DISMISSED) ||
    !!localStorage.getItem(KEY_INSTALLED)
  );
}

export interface InstallPromptHandlers {
  showBanner: boolean;
  handleInstall: () => Promise<void>;
  handleDismiss: () => void;
}

export function useInstallPrompt(): InstallPromptHandlers {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  // Guards — prevent double-showing or double-counting within a session
  const sessionCounted = useRef(false);
  const bannerShown    = useRef(false);

  const tryShow = useCallback(() => {
    if (bannerShown.current || isSuppressed()) return;
    bannerShown.current = true;
    setShowBanner(true);
  }, []);

  // ── Capture the install prompt (Android Chrome only) ────────────────────────
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // ── Session counter — show after SESSION_THRESHOLD visits ───────────────────
  useEffect(() => {
    if (!deferredPrompt || sessionCounted.current || isSuppressed()) return;
    sessionCounted.current = true;

    const count = Number(localStorage.getItem(KEY_SESSIONS) ?? 0) + 1;
    localStorage.setItem(KEY_SESSIONS, String(count));

    if (count < SESSION_THRESHOLD) return;

    const t = setTimeout(tryShow, 2500);
    return () => clearTimeout(t);
  }, [deferredPrompt, tryShow]);

  // ── Home-screen idle: show after 10 s if user lingers on home ───────────────
  // Home.tsx fires "zenpdf:home-idle" via a self-clearing setTimeout that
  // is cancelled when the component unmounts, so this never fires off-page.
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

  // ── React to successful tool actions ────────────────────────────────────────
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

  // ── Install ──────────────────────────────────────────────────────────────────
  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    setShowBanner(false);
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      localStorage.setItem(KEY_INSTALLED, "true");
    }
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  // ── Permanent dismiss ────────────────────────────────────────────────────────
  const handleDismiss = useCallback(() => {
    setShowBanner(false);
    localStorage.setItem(KEY_DISMISSED, "true");
  }, []);

  return { showBanner, handleInstall, handleDismiss };
}
