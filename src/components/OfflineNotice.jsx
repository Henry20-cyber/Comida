import React from "react";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

function WifiOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 8.8a16 16 0 0 1 4.2-2.6" />
      <path d="M6.5 12.2a11 11 0 0 1 2.6-1.5" />
      <path d="M10.7 15.7a6 6 0 0 1 2.6-.6" />
      <path d="M2 2l20 20" />
      <path d="M8.5 16.9a5 5 0 0 1 7 0" />
      <path d="M12 20h.01" />
      <path d="M16.9 10.7a11 11 0 0 0-2.4-1.5" />
      <path d="M20 8.8a16 16 0 0 0-5.2-3" />
    </svg>
  );
}

function RetryIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 0 0-15-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 15 6.7L21 16" />
      <path d="M21 21v-5h-5" />
    </svg>
  );
}

export default function OfflineNotice({ variant = "storefront" }) {
  const online = useOnlineStatus();
  if (online) return null;

  const isAdmin = variant === "admin";

  return (
    <div
      className="offline-notice border-b border-[#f2d8c8] bg-[#fff3e9] text-brand-ink"
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto flex max-w-[1180px] items-center gap-[12px] px-6 py-[11px] bp600:flex-wrap bp600:gap-[9px] bp600:px-[17px]">
        <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-white text-brand-orange shadow-[0_2px_8px_#e965321f]">
          <WifiOffIcon />
        </span>
        <div className="min-w-0 flex-1">
          <strong className="block text-[11px] font-bold">
            {isAdmin ? "Admin is online-only." : "You're offline."}
          </strong>
          <p className="m-0 mt-[2px] text-[10px] leading-[1.5] text-[#6f6259]">
            {isAdmin
              ? "Reconnect to continue. No admin data is stored on this device."
              : "Comida needs an internet connection to load live marketplace data. No order or payment can be completed while you're offline."}
          </p>
        </div>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-[6px] rounded-[7px] border border-brand-orange bg-white px-[13px] py-[8px] text-[10px] font-bold text-brand-orange [transition:.2s] hover:bg-brand-orange hover:text-white bp600:w-full bp600:justify-center"
          onClick={() => window.location.reload()}
        >
          <RetryIcon />
          Retry
        </button>
      </div>
    </div>
  );
}
