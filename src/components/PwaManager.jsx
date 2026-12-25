import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useRegisterSW } from "virtual:pwa-register/react";

const INSTALL_DISMISS_KEY = "comida:pwa-install-dismissed-until";
const INSTALL_DISMISS_MS = 14 * 24 * 60 * 60 * 1000;
const UPDATE_TIMEOUT_MS = 10000;

function isStandaloneMode() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function isIOSDevice() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
}

function isIOSSafari() {
  if (!isIOSDevice()) return false;
  const ua = navigator.userAgent || "";
  return !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(ua);
}

function readInstallDismissed() {
  try {
    const until = Number(
      window.localStorage.getItem(INSTALL_DISMISS_KEY) || 0,
    );
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

function rememberInstallDismissed() {
  try {
    window.localStorage.setItem(
      INSTALL_DISMISS_KEY,
      String(Date.now() + INSTALL_DISMISS_MS),
    );
  } catch {
    // Storage can be unavailable in private browsing; the in-memory state
    // still hides the prompt for this session.
  }
}

function Icon({ children, className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

function InstallIcon({ className = "" }) {
  return (
    <Icon className={className}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </Icon>
  );
}

function RefreshIcon({ className = "" }) {
  return (
    <Icon className={className}>
      <path d="M21 12a9 9 0 0 0-15-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 15 6.7L21 16" />
      <path d="M21 21v-5h-5" />
    </Icon>
  );
}

function CloseIcon({ className = "" }) {
  return (
    <Icon className={className}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </Icon>
  );
}

function ShareIcon({ className = "" }) {
  return (
    <Icon className={className}>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M5 13v6h14v-6" />
    </Icon>
  );
}

export default function PwaManager({ online = true }) {
  const location = useLocation();
  const pathname = location.pathname.toLowerCase();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  const [registerError, setRegisterError] = useState(false);
  const [registerErrorDismissed, setRegisterErrorDismissed] = useState(false);
  const [updateError, setUpdateError] = useState(false);
  const [updating, setUpdating] = useState(false);
  const updateTimeoutRef = useRef(null);

  const deferredPromptRef = useRef(null);
  const [installAvailable, setInstallAvailable] = useState(false);
  const [standalone, setStandalone] = useState(() => isStandaloneMode());
  const [installDismissed, setInstallDismissed] = useState(() =>
    readInstallDismissed(),
  );
  const [iosSafari, setIosSafari] = useState(() => isIOSSafari());
  const [iosSheetOpen, setIosSheetOpen] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error) {
      console.warn("Comida service worker registration failed.", error);
      if (typeof navigator === "undefined" || navigator.onLine) {
        setRegisterError(true);
      }
    },
  });

  useEffect(() => {
    function syncInstallPrompt() {
      const prompt = window.__comidaInstallPrompt || null;
      deferredPromptRef.current = prompt;
      setInstallAvailable(Boolean(prompt));
    }

    function handleAppInstalled() {
      window.__comidaInstallPrompt = null;
      deferredPromptRef.current = null;
      setInstallAvailable(false);
      setIosSheetOpen(false);
      setStandalone(true);
    }

    syncInstallPrompt();
    window.addEventListener(
      "comida:installprompt-available",
      syncInstallPrompt,
    );
    window.addEventListener("appinstalled", handleAppInstalled);

    const displayMode = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = () => setStandalone(isStandaloneMode());
    displayMode.addEventListener?.("change", handleDisplayModeChange);

    return () => {
      window.removeEventListener(
        "comida:installprompt-available",
        syncInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      displayMode.removeEventListener?.("change", handleDisplayModeChange);
    };
  }, []);

  useEffect(() => {
    if (!needRefresh) return undefined;

    setUpdateError(false);
    setUpdating(false);
    if (updateTimeoutRef.current) {
      window.clearTimeout(updateTimeoutRef.current);
      updateTimeoutRef.current = null;
    }
    return undefined;
  }, [needRefresh]);

  useEffect(
    () => () => {
      if (updateTimeoutRef.current) {
        window.clearTimeout(updateTimeoutRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!iosSheetOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") setIosSheetOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [iosSheetOpen]);

  const handleReloadNow = useCallback(async () => {
    if (updating) return;

    setUpdating(true);
    setUpdateError(false);

    try {
      await updateServiceWorker(true);
      if (updateTimeoutRef.current) {
        window.clearTimeout(updateTimeoutRef.current);
      }
      updateTimeoutRef.current = window.setTimeout(() => {
        setUpdating(false);
        setUpdateError(true);
      }, UPDATE_TIMEOUT_MS);
    } catch (error) {
      console.warn("Comida update failed.", error);
      setUpdating(false);
      setUpdateError(true);
    }
  }, [updating, updateServiceWorker]);

  const handleLater = useCallback(() => {
    if (updateTimeoutRef.current) {
      window.clearTimeout(updateTimeoutRef.current);
      updateTimeoutRef.current = null;
    }
    setUpdating(false);
    setUpdateError(false);
    setNeedRefresh(false);
  }, [setNeedRefresh]);

  const handleInstallClick = useCallback(async () => {
    if (iosSafari) {
      setIosSheetOpen(true);
      return;
    }

    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) return;

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      window.__comidaInstallPrompt = null;
      deferredPromptRef.current = null;
      setInstallAvailable(false);

      if (choice?.outcome === "accepted") {
        setStandalone(true);
      } else {
        setInstallDismissed(true);
        rememberInstallDismissed();
      }
    } catch (error) {
      console.warn("Comida install prompt failed.", error);
    }
  }, [iosSafari]);

  const handleDismissInstall = useCallback(() => {
    setInstallDismissed(true);
    rememberInstallDismissed();
    setIosSheetOpen(false);
  }, []);

  const closeIosSheet = useCallback(() => {
    setIosSheetOpen(false);
  }, []);

  const showUpdateBanner = needRefresh;
  const showRegisterError =
    online &&
    registerError &&
    !registerErrorDismissed &&
    !needRefresh &&
    !updateError;

  const canPromptInstall =
    online && !isAdminRoute && !standalone && !installDismissed;
  const showChromeInstall = canPromptInstall && installAvailable;
  const showIOSInstall = canPromptInstall && iosSafari;
  const showInstall =
    (showChromeInstall || showIOSInstall) &&
    !showUpdateBanner &&
    !showRegisterError &&
    !iosSheetOpen;

  return (
    <>
      {showUpdateBanner && (
        <div
          className="pwa-update-banner fixed bottom-[25px] left-1/2 z-[15] flex w-[calc(100%-30px)] max-w-[480px] -translate-x-1/2 flex-col gap-[12px] rounded-[12px] border border-brand-line bg-white p-[16px] text-brand-ink shadow-[0_16px_45px_#21140f2e]"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-[11px]">
            <span className="grid h-[36px] w-[36px] shrink-0 place-items-center rounded-full bg-[#fff0e8] text-brand-orange">
              <RefreshIcon className={updating ? "animate-spin" : ""} />
            </span>
            <div className="min-w-0">
              <strong className="block text-[12px] font-bold">
                New version of Comida available.
              </strong>
              <p className="m-0 mt-[3px] text-[10px] leading-[1.55] text-brand-muted">
                {updateError
                  ? "Couldn't apply the update. Check your connection and try again."
                  : updating
                    ? "Reloading Comida…"
                    : "Reload when you're ready — nothing changes until you choose Reload now."}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-[8px]">
            <button
              type="button"
              className="rounded-[8px] border border-brand-line bg-white px-[14px] py-[9px] text-[11px] font-bold text-brand-ink [transition:.2s] hover:bg-[#faf4ee] disabled:cursor-wait disabled:opacity-60"
              onClick={handleLater}
              disabled={updating}
            >
              Later
            </button>
            <button
              type="button"
              className="rounded-[8px] border-0 bg-brand-ink px-[16px] py-[9px] text-[11px] font-bold text-white [transition:.2s] hover:bg-[#49362e] disabled:cursor-wait disabled:opacity-70"
              onClick={handleReloadNow}
              disabled={updating}
            >
              {updating ? "Reloading…" : updateError ? "Retry" : "Reload now"}
            </button>
          </div>
        </div>
      )}

      {showRegisterError && (
        <div
          className="pwa-register-error fixed bottom-[25px] left-1/2 z-[15] flex w-[calc(100%-30px)] max-w-[460px] -translate-x-1/2 items-start gap-[11px] rounded-[12px] border border-brand-line bg-white p-[14px] text-brand-ink shadow-[0_16px_45px_#21140f2e]"
          role="status"
          aria-live="polite"
        >
          <span className="grid h-[32px] w-[32px] shrink-0 place-items-center rounded-full bg-[#fff0e8] text-brand-orange">
            <RefreshIcon />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block text-[11px] font-bold">
              Couldn't enable offline updates.
            </strong>
            <p className="m-0 mt-[2px] text-[10px] leading-[1.5] text-brand-muted">
              Check your connection and try again.
            </p>
            <div className="mt-[8px] flex items-center gap-[8px]">
              <button
                type="button"
                className="rounded-[7px] border border-brand-line bg-white px-[11px] py-[7px] text-[10px] font-bold text-brand-ink [transition:.2s] hover:bg-[#faf4ee]"
                onClick={() => setRegisterErrorDismissed(true)}
              >
                Dismiss
              </button>
              <button
                type="button"
                className="rounded-[7px] border-0 bg-brand-ink px-[12px] py-[7px] text-[10px] font-bold text-white [transition:.2s] hover:bg-[#49362e]"
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}

      {showInstall && (
        <div className="pwa-install-pill fixed bottom-[20px] left-[20px] z-[14] flex items-center gap-[2px] rounded-full border border-brand-line bg-white p-[4px] pl-[8px] text-brand-ink shadow-[0_10px_28px_#21140f26] bp600:bottom-[16px] bp600:left-[15px]">
          <button
            type="button"
            className="flex items-center gap-[7px] border-0 bg-transparent p-[4px] text-[10px] font-bold text-brand-ink"
            onClick={handleInstallClick}
          >
            <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-[#fff0e8] text-brand-orange">
              <InstallIcon className="h-[15px] w-[15px]" />
            </span>
            Install Comida
          </button>
          <button
            type="button"
            className="grid h-[28px] w-[28px] place-items-center rounded-full border-0 bg-transparent text-[#93867d] [transition:.2s] hover:bg-[#f6f0e9] hover:text-brand-ink"
            onClick={handleDismissInstall}
            aria-label="Dismiss install prompt"
            title="Not now"
          >
            <CloseIcon className="h-[14px] w-[14px]" />
          </button>
        </div>
      )}

      {iosSheetOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-[#21140f80] p-[16px] bp600:p-[12px]"
          role="presentation"
          onClick={closeIosSheet}
        >
          <div
            className="w-full max-w-[420px] rounded-[16px] border border-brand-line bg-brand-cream p-[20px] text-brand-ink shadow-[0_20px_60px_#21140f40]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="comida-ios-install-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-[12px]">
              <div>
                <h2
                  id="comida-ios-install-title"
                  className="m-0 font-heading text-[18px] font-extrabold leading-[1.25]"
                >
                  Install Comida on your iPhone
                </h2>
                <p className="m-0 mt-[4px] text-[11px] leading-[1.55] text-brand-muted">
                  Add Comida to your Home Screen for a full-screen app
                  experience.
                </p>
              </div>
              <button
                type="button"
                className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-brand-line bg-white text-brand-ink"
                onClick={closeIosSheet}
                aria-label="Close install instructions"
              >
                <CloseIcon className="h-[14px] w-[14px]" />
              </button>
            </div>

            <ol className="m-0 mt-[18px] grid list-none gap-[12px] p-0 text-[11px] leading-[1.55]">
              <li className="flex items-start gap-[10px]">
                <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full bg-white text-brand-orange shadow-[0_2px_8px_#e965321a]">
                  <ShareIcon className="h-[15px] w-[15px]" />
                </span>
                <span>
                  Tap the <strong>Share</strong> button in Safari&apos;s
                  toolbar.
                </span>
              </li>
              <li className="flex items-start gap-[10px]">
                <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full bg-white text-[11px] font-extrabold text-brand-orange shadow-[0_2px_8px_#e965321a]">
                  2
                </span>
                <span>
                  Scroll and tap <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-[10px]">
                <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full bg-white text-[11px] font-extrabold text-brand-orange shadow-[0_2px_8px_#e965321a]">
                  3
                </span>
                <span>
                  Tap <strong>Add</strong>. Comida will open like an app.
                </span>
              </li>
            </ol>

            <button
              type="button"
              className="mt-[18px] w-full rounded-[9px] border-0 bg-brand-ink px-[16px] py-[12px] text-[11px] font-bold text-white [transition:.2s] hover:bg-[#49362e]"
              onClick={closeIosSheet}
              autoFocus
            >
              Got it
            </button>
            <button
              type="button"
              className="mt-[4px] w-full rounded-[9px] border-0 bg-transparent px-[16px] py-[10px] text-[10px] font-bold text-brand-muted [transition:.2s] hover:text-brand-ink"
              onClick={handleDismissInstall}
            >
              Not now
            </button>
          </div>
        </div>
      )}
    </>
  );
}
