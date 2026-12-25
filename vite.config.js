import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // A custom service worker is required so admin navigations can never be
      // answered with the public app shell and so public marketplace images
      // can be validated by response headers rather than URL patterns alone.
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.js",
      registerType: "prompt",
      // Registration happens in the lazy PWA manager via virtual:pwa-register/react.
      injectRegister: null,
      devOptions: {
        enabled: false,
      },
      manifest: {
        id: "/",
        name: "Comida — Discover. Order. Enjoy.",
        short_name: "Comida",
        description:
          "Discover food from local kitchens around you, then order with ease.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        lang: "en",
        theme_color: "#FFF8F0",
        background_color: "#FFFAF5",
        icons: [
          {
            src: "/icons/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icons/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icons/pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      injectManifest: {
        // An explicit whitelist keeps admin chunks, Supabase-dependent code,
        // unused brand artwork and the service worker itself out of precache.
        globPatterns: [
          "index.html",
          "offline.html",
          "admin-offline.html",
          "assets/index-*.js",
          "assets/index-*.css",
          "fonts/*.woff2",
          "icons/*.png",
          "brand/comida-logo-light-185.webp",
          "brand/comida-logo-light-370.webp",
        ],
        maximumFileSizeToCacheInBytes: 1024 * 1024,
        rollupFormat: "iife",
      },
      // The plugin adds manifest.webmanifest to the manifest entries itself;
      // icon entries are already covered by the whitelist above.
      includeManifestIcons: false,
    }),
  ],
});
