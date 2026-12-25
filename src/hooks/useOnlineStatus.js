import { useSyncExternalStore } from "react";

const listeners = new Set();

let online =
  typeof navigator === "undefined" ? true : navigator.onLine !== false;

function emit() {
  for (const listener of listeners) listener();
}

function setOnline(next) {
  const value = Boolean(next);
  if (online === value) return;
  online = value;
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => setOnline(true));
  window.addEventListener("offline", () => setOnline(false));
}

function subscribe(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getSnapshot() {
  return online;
}

function getServerSnapshot() {
  return true;
}

export function useOnlineStatus() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// navigator.onLine can be wrong on captive portals, lie-fi connections and
// some emulators. Only called after a network-dependent chunk fails, so it
// adds no request to the normal online storefront load.
export async function checkConnectivity() {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    setOnline(false);
    return false;
  }

  try {
    await fetch(`/manifest.webmanifest?comida_probe=${Date.now()}`, {
      cache: "no-store",
      credentials: "omit",
    });
    setOnline(true);
    return true;
  } catch {
    setOnline(false);
    return false;
  }
}
