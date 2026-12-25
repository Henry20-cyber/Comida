import {
  cleanupOutdatedCaches,
  matchPrecache,
  precacheAndRoute,
} from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { CacheFirst, NetworkOnly } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";
import { CacheableResponsePlugin } from "workbox-cacheable-response";

const PUBLIC_SHELL = "/index.html";
const PUBLIC_OFFLINE_PAGE = "/offline.html";
const ADMIN_OFFLINE_PAGE = "/admin-offline.html";

const PUBLIC_IMAGE_ORIGIN = "https://images.unsplash.com";
const PUBLIC_IMAGE_CACHE_PREFIX = "comida-public-images-";
const PUBLIC_IMAGE_CACHE = `${PUBLIC_IMAGE_CACHE_PREFIX}v1`;
const PUBLIC_IMAGE_MAX_ENTRIES = 80;
const PUBLIC_IMAGE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
const PUBLIC_IMAGE_MIN_DIMENSION = 40;
const PUBLIC_IMAGE_MAX_DIMENSION = 1600;
const PUBLIC_IMAGE_ALLOWED_QUERY_KEYS = new Set([
  "auto",
  "fit",
  "w",
  "h",
  "q",
]);

const SENSITIVE_PATH_ROOTS = [
  "auth/v1",
  "rest/v1",
  "rpc",
  "storage/v1",
  "realtime/v1",
  "functions/v1",
];

const OFFLINE_IMAGE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
  <rect width="400" height="300" fill="#F1E6DC"/>
  <path d="M60 180c8-74 82-132 164-132 34 0 66 10 92 28" fill="none" stroke="#E96532" stroke-width="18" stroke-linecap="round" opacity="0.22"/>
  <g fill="none" stroke="#E96532" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
    <path d="M120 190a80 80 0 0 1 160 0"/>
    <path d="M100 200h200"/>
    <path d="M200 110v-18"/>
  </g>
  <circle cx="200" cy="84" r="9" fill="#E96532" opacity="0.9"/>
</svg>`;

function isAdminPath(pathname) {
  const path = pathname.toLowerCase();
  return path === "/admin" || path.startsWith("/admin/");
}

function isSensitiveRequest(url) {
  const hostname = url.hostname.toLowerCase();
  if (
    hostname === "supabase.co" ||
    hostname.endsWith(".supabase.co") ||
    hostname.endsWith(".supabase.in")
  ) {
    return true;
  }

  const path = url.pathname.replace(/^\/+/, "").toLowerCase();
  return SENSITIVE_PATH_ROOTS.some(
    (root) => path === root || path.startsWith(`${root}/`),
  );
}

function isAllowedPublicImageUrl(url) {
  if (url.protocol !== "https:") return false;
  if (url.origin !== PUBLIC_IMAGE_ORIGIN) return false;
  if (!/^\/photo-[A-Za-z0-9_-]+$/.test(url.pathname)) return false;
  if (url.username || url.password) return false;

  for (const key of url.searchParams.keys()) {
    if (!PUBLIC_IMAGE_ALLOWED_QUERY_KEYS.has(key)) return false;
  }

  if (url.searchParams.get("auto") !== "format") return false;
  if (url.searchParams.get("fit") !== "crop") return false;
  if (url.searchParams.get("q") !== "60") return false;

  const width = Number(url.searchParams.get("w"));
  const height = Number(url.searchParams.get("h"));
  if (!Number.isInteger(width) || !Number.isInteger(height)) return false;
  if (
    width < PUBLIC_IMAGE_MIN_DIMENSION ||
    height < PUBLIC_IMAGE_MIN_DIMENSION ||
    width > PUBLIC_IMAGE_MAX_DIMENSION ||
    height > PUBLIC_IMAGE_MAX_DIMENSION
  ) {
    return false;
  }

  return true;
}

function isPublicMarketplaceImage({ request, url }) {
  if (request.method !== "GET") return false;
  if (request.destination !== "image") return false;
  if (request.headers.has("authorization")) return false;
  return isAllowedPublicImageUrl(url);
}

function createOfflineImageResponse() {
  return new Response(OFFLINE_IMAGE_SVG, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

// The update prompt sends SKIP_WAITING only after an explicit user action.
// There is no unconditional skipWaiting() in this worker.
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      // Claim clients only after activation (which, for updates, requires the
      // explicit SKIP_WAITING message handled above).
      self.clients.claim(),
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith(PUBLIC_IMAGE_CACHE_PREFIX) &&
                key !== PUBLIC_IMAGE_CACHE,
            )
            .map((key) => caches.delete(key)),
        ),
      ),
    ]),
  );
});

// Non-GET requests and everything Supabase or sensitive is always network-only.
// Register these before precache/navigation routes so no cache handler can match.
for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
  registerRoute(() => true, new NetworkOnly(), method);
}
registerRoute(({ url }) => isSensitiveRequest(url), new NetworkOnly());

precacheAndRoute(self.__WB_MANIFEST, { directoryIndex: "index.html" });
cleanupOutdatedCaches();

async function handleNavigation({ request, url }) {
  if (isAdminPath(url.pathname)) {
    // Admin is online-only. Never answer an admin navigation with the cached
    // public shell, even if the browser is offline.
    try {
      return await fetch(request, { cache: "no-store" });
    } catch {
      return (await matchPrecache(ADMIN_OFFLINE_PAGE)) || Response.error();
    }
  }

  if (url.pathname === "/" || url.pathname === "/index.html") {
    const cachedShell = await matchPrecache(PUBLIC_SHELL);
    if (cachedShell) return cachedShell;

    try {
      return await fetch(request, { cache: "no-store" });
    } catch {
      return (await matchPrecache(PUBLIC_OFFLINE_PAGE)) || Response.error();
    }
  }

  try {
    return await fetch(request, { cache: "no-store" });
  } catch {
    return (await matchPrecache(PUBLIC_OFFLINE_PAGE)) || Response.error();
  }
}

registerRoute(
  ({ request }) => request.mode === "navigate",
  handleNavigation,
);

const publicImageStrategy = new CacheFirst({
  cacheName: PUBLIC_IMAGE_CACHE,
  plugins: [
    new CacheableResponsePlugin({ statuses: [200] }),
    {
      cacheWillUpdate: async ({ response }) => {
        // URL allowlisting alone is not enough: only cache a CORS-readable,
        // successful, image response that is explicitly not private/no-store.
        if (!response || response.type !== "cors" || !response.ok) return null;
        const contentType = (
          response.headers.get("content-type") || ""
        ).toLowerCase();
        const cacheControl = (
          response.headers.get("cache-control") || ""
        ).toLowerCase();
        if (!contentType.startsWith("image/")) return null;
        if (
          cacheControl.includes("private") ||
          cacheControl.includes("no-store")
        ) {
          return null;
        }
        return response;
      },
    },
    new ExpirationPlugin({
      maxEntries: PUBLIC_IMAGE_MAX_ENTRIES,
      maxAgeSeconds: PUBLIC_IMAGE_MAX_AGE_SECONDS,
      purgeOnQuotaError: true,
    }),
  ],
  fetchOptions: {
    mode: "cors",
    credentials: "omit",
    cache: "no-store",
  },
});

registerRoute(isPublicMarketplaceImage, async (options) => {
  try {
    return await publicImageStrategy.handle(options);
  } catch {
    try {
      // Storage or CORS handling can fail even while online; try a direct,
      // credential-free image fetch rather than replacing a live image.
      return await fetch(options.request, { credentials: "omit" });
    } catch {
      return createOfflineImageResponse();
    }
  }
});
