# Comida MVP

Customer-facing discovery website prototype for Comida, initially focused on Owerri.

## Included
- Responsive landing page and brand styling
- Meal discovery with category filters and search
- Sample vendor listings
- Interactive cart with quantity controls
- Transparent checkout breakdown:
  - Food subtotal
  - ₦500 Comida service fee
  - Delivery fee paid directly to rider by cash or bank transfer on delivery
- Checkout is deliberately a demo; no real payment is processed.

## Run locally
Requires Node.js 20.19.0 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The service worker is disabled in development and is only generated for production builds.

## Progressive Web App (production)
```bash
npm run build
npm run preview
```

- The production build generates a web app manifest (`/manifest.webmanifest`) and a custom Workbox service worker (`/sw.js`) with a restricted precache list. Development mode does not register a service worker.
- The storefront shell, self-hosted fonts, PWA icons and branded offline pages are precached. The offline storefront explains that live marketplace data needs a connection and that no order or payment can complete while offline.
- `/admin/*` is online-only. Offline admin navigations show a branded reconnect notice and never fall back to the public app shell or cache admin/auth data.
- Supabase Auth, REST/RPC and other non-GET requests are always network-only. Public Unsplash marketplace images may be cached on-device with entry limits and expiry; no API responses are cached.
- When an update is available, Comida shows a “New version of Comida available.” prompt with **Reload now** and **Later**. Nothing reloads or activates automatically.
- Chrome/Android install uses the browser’s install prompt from the Comida install control; iOS Safari shows Share → Add to Home Screen instructions. The install control is hidden when installation is unavailable or already installed.

## Build check
```bash
npm run build
```

## Important implementation notes
- All menu items, vendors, ratings, prices, and food photos are illustrative demo data.
- Replace demo data with vendor-approved information before public launch.
- Images currently load from Unsplash and therefore require internet access.
- Supabase authentication and admin vendor management are connected. Order persistence, delivery operations, and real payments (Paystack) are not connected yet; checkout remains a demo.
- No payment keys or secrets belong in frontend code.
