# Comida SAD — Phase 4 Current-State Technical Audit

**Audit date:** 24 December 2026  
**Project inspected:** `/home/micheal1717/comida-mvp`  
**Connected Supabase project ref:** `epmlivecrrrptpxbexqr` (identified from `opencode.json` and inspected read-only through the connected Supabase MCP; publishable key material is never reproduced here)  
**Purpose:** Provide an evidence-based current-state technical audit to feed the Comida System Architecture Document (SAD).  
**Change boundary:** **Read-only audit.** No application source, dependency, database object, SQL, migration, Supabase configuration, Edge Function, environment file, or deployment setting was modified. Only this document and its companion findings register were created (`docs/phase-4/`).

> **Companion document:** Detailed finding register, exact runtime test records, requirement traceability, and evidence limits are in [`sad-current-state-findings.md`](./sad-current-state-findings.md). Finding IDs `F-01`–`F-33` are defined there.

---

## 0. Reference baseline, classification model, and method

### 0.1 Reference documents

| Reference | Location / provenance | Use in this audit |
|---|---|---|
| **Comida BRD v1.0** | **UNRESOLVED — not located.** Searched the project tree, `docs/`, `/home/micheal1717/Downloads`, shallow home directories, and the available OpenCode session record. | **Not cited as a source.** Recorded as an unresolved source dependency (`F-27`). No BRD wording was invented. Approved requirements below are sourced from Phase 3A and the approved Phase 3B reconciliation record. |
| **Phase 3A Architecture Discovery Report, Revision 4.1** | `docs/phase-3/architecture-discovery.md` (SHA-256 `5b914faae7e1a9f497aaecee8f9f8c154154908abe73d74f1fd3a71c2bfc0ad9`) | Approved requirements **R1–R18** and the prior verified baseline; database and frontend facts were re-verified live on 24 December 2026. |
| **Phase 3B Decision Reconciliation and Approval Record (approved 23 Dec 2026)** | `/home/micheal1717/Downloads/comida-phase-3b-decision-reconciliation-record-approved.md` (SHA-256 `5f903cdbb7e4f5b00e9fa7ba92753c70f2a9d0dd8685989c04a54f62957d647c`) | Current approved outcomes for **D3B-01–D3B-08** and explicit outstanding items. Historical Phase 3B documents/ADRs remain missing (`F-28`). |
| **Phase 3C Architecture Source Inventory, Revision 3** | `/home/micheal1717/Downloads/comida-phase-3c-architecture-source-inventory-revision-3.md` (SHA-256 `fa17b05c2cd5a9e8c6f7b50cb3293da6de54929a4aff36b8bbf3af69fa2bf5ac`) | Approved source-inventory baseline; Revision 2/3 addenda supersede the workspace `docs/phase-3/architecture-source-inventory.md` Revision 1 copy (SHA-256 `659346f9462cfc7efb30f7c468c2e9f18de546b1538e0c237b702acaf9015c1b`), which was not modified. |

### 0.2 Classification model

Every finding, statement of current state, and recommendation is labelled with one of four classes:

| Class | Meaning in this audit |
|---|---|
| **VERIFIED** | Confirmed directly against inspected source/configuration (definition-level) or executed read-only/rollback-only tests (runtime/simulated). The method is stated explicitly; definition-level inspection is never described as runtime verification. |
| **INFERRED** | A reasoned conclusion from verified evidence that was not itself directly observed. Used sparingly and marked as inference. |
| **PROPOSED** | A recommended technical direction or design taken from Phase 3A/3C proposals or suggested here for investigation. **Not approved and not implemented.** |
| **UNRESOLVED** | A baseline decision, external dependency, platform capability, or evidence gap that remains open. No outcome is assumed. |

**Runtime evidence convention:** Each executed test identifies the effective role and conditions (for example, “REST as `anon` publishable-key client”, “simulated DB role `authenticated` with synthetic non-existent `sub` claim, read-only transaction”, “simulated DB role `authenticated` with existing admin UUID claim, read-only transaction”, or “`service_role` in rollback-only transaction with zero-row DML probe”). None of these tests is an authenticated end-user application session.

### 0.3 Method and evidence sources

1. **Frontend inspection:** read all application source, configuration, PWA assets, `package.json`/`package-lock.json`, `index.html`, `README.md`, `.gitignore`, and `.env` **variable names only**. No secret value was printed or copied.
2. **Database inspection:** read-only catalog queries against the connected Supabase project (`pg_class`, `information_schema`, `pg_policies`, `pg_proc`, `pg_constraint`, `pg_indexes`, `role_table_grants`, `pg_extension`, `storage.*`, `auth.*` aggregate counts, Supabase advisors, migrations list, Edge Functions/branches list).
3. **Runtime read-only REST tests:** HTTP `GET`/`HEAD` and a read-only RPC call through PostgREST using the workspace's publishable client key (never reproduced). Results contain only status codes and counts.
4. **Simulated DB role/claims tests:** `BEGIN READ ONLY` transactions with `SET LOCAL ROLE` and synthetic or existing-role `request.jwt.claims` for aggregate counts, plus rollback-only zero-row DML privilege probes for `service_role`. No rows changed and no schema/object changed.
5. **Not performed:** authenticated browser/application login, admin CRUD via UI, creation of users/sessions, provisioning of bucket/functions, Edge Function invocation, Paystack calls, network pen-testing, or any write/migration/deployment action.

### 0.4 Evidence limits at a glance

- No credentials for the existing admin account or any customer/rider were used; no `service_role` secret was used. Authenticated **application** flows are not runtime-verified (`F-26`).
- Auth settings beyond `/auth/v1/settings` output (for example OAuth redirect allowlist, email template/SMTP details, JWT expiry, rate limits, MFA enforcement) were not exposed by the read-only tools used and remain **UNRESOLVED**.
- Database RLS tests cover role visibility for aggregate counts and the admin `is_current_user_admin()` path; they did not construct inactive/mismatched branch fixture rows to empirically demonstrate the public-catalog leak, which is **VERIFIED at definition level** from policy SQL (`F-18`) (`F-25`, `F-26`).
- No local SQL migrations or Supabase CLI configuration exist in the workspace; live database state is the only schema evidence. The three entries in `supabase_migrations.schema_migrations` are the only local-to-remote migration-history evidence available (`F-07`).
- The BRD v1.0 file is unavailable; Phase 3A/approved Phase 3B/approved Phase 3C are the operative baseline (`F-27`).

---

## 1. Executive summary

### 1.1 What exists today (all VERIFIED)

- **A React 18 + Vite 6 PWA prototype** with a polished public storefront and a small admin area. The public storefront uses six hard-coded meals and three hard-coded vendors with local `useState` search, cart, location, and toast; checkout is a demo toast, not an order flow (`src/pages/Storefront.jsx`; `F-02`, `F-03`).
- **Admin authentication** via Supabase Auth email/password and Google OAuth. `AuthContext` calls `getUser()` and `rpc("is_current_user_admin")`; `/admin/*` is guarded client-side by `ProtectedAdminRoute` and renders `AdminApp` with `login`, `dashboard`, and `vendors` routes (`src/context/AuthContext.jsx`, `src/components/admin/*`, `src/App.jsx`; `F-04`, `F-05`).
- **One live Supabase data integration:** `src/pages/admin/Vendors.jsx` lists `vendors` with nested `vendor_branches`, creates a vendor (`draft`) and one branch (`Imo`, `Nigeria`, active) in two separate requests with a client-side compensating delete, and toggles vendor `status` between `active` and `paused` (`F-06`, `F-17`).
- **A production-oriented PWA/service-worker setup:** Workbox `injectManifest`, explicit precache whitelist, network-only rules for Supabase/sensitive paths and non-GET requests, online-only admin navigation with `admin-offline.html` fallback, bounded `CacheFirst` for allowlisted Unsplash images, and prompt-based service-worker updates (`src/sw.js`, `vite.config.js`, `src/components/PwaManager.jsx`; `F-09`).
- **A substantial Supabase/PostgreSQL 17.12 schema** in project `epmlivecrrrptpxbexqr`: **15 public tables** plus `private.user_roles`, **7 enums**, **4 functions**, **7 `updated_at` triggers**, an `ensure_rls` DDL event trigger, **29 public RLS policies**, and RLS enabled on all 15 public tables. There are **no views**, no storage buckets, no Edge Functions, no PostGIS, no `api` schema, and no realtime publication (`F-11`; §4).
- **One admin role assignment** in `private.user_roles` and **one Supabase Auth user** with two identities (`email`, `google`). Only one draft vendor and one branch exist; **all order/payment/delivery/menu/category/rider tables are empty** (`F-17`, `F-23`).
- **Explicit demo/prototype scope in `README.md`** stating that order persistence, delivery operations, and real payments are not connected; this matches the inspected code (`F-02`; Appendix A).

### 1.2 What is incomplete (all VERIFIED gaps against the approved baseline)

- **No guest checkout or order creation:** no checkout form/contact/delivery capture, no `create_order` RPC or Edge Function, no guest retrieval mechanism, no idempotency/rate-limiting, and `orders.customer_id` is `NOT NULL` referencing `auth.users` with no `customer_email` (`F-02`, `F-12`, `F-15`; R10, D3B-01/D3B-02).
- **No real payment path:** no Paystack SDK/keys/initialization/webhook/verification/refund code, no `payment_events`/`refunds`/idempotency ledger. `payments` is only an empty table with a `provider_reference` unique constraint (`F-10`, `F-15`; R1, R7, R9, R16; PAY-01/PAY-04).
- **No operational menus, categories, schedules, or overrides UI/API path:** the admin sidebar links to `/admin/menu`, `/admin/orders`, `/admin/dispatch`, `/admin/customers`, and `/admin/analytics` are advertised but have no routes/components; only vendors/branches are partially managed (`F-04`, `F-06`).
- **Branch-specific menu integrity is not enforced:** `menu_items.branch_id` is nullable with its own FK independent of `vendor_id`; schedules carry no branch identity; overrides allow branch-only or item-only rows without precedence/timezone logic; uniqueness is per vendor slug, not branch (`F-13`; R14, D3B-03/D3B-07).
- **Geospatial discovery/serviceability/delivery-fee configuration is absent:** no PostGIS, no `geography`/`geometry`, no GiST index, no radius/service-zone or branch-fee columns/tables, no delivery coordinates on `orders` (`F-16`; R11–R13, D3B-08).
- **Delivery-fee collection model is incomplete for D3B-06:** `delivery_fee_collections` has no `delivery_id` index, no rider/collector attribution column, no status/verification-evidence fields, and no cap/reconciliation enforcement; only `confirmed_by_rider` boolean and notes exist (`F-14`; R3, R17, D3B-06).
- **Financial/settlement/audit objects are absent:** no vendor payable ledger, payouts, financial adjustments, refunds, reconciliation history, notification outbox, audit log, platform settings, or delivery zones (`F-15`, `F-16`; R15–R18).
- **Admin security/governance gaps:** no admin MFA, no admin audit table/UI, `auth_leaked_password_protection` disabled per advisor, public signup enabled with no onboarding flow, no migration baseline in workspace, and no test/lint scripts (`F-08`, `F-22`, `F-23`, `F-24`).

### 1.3 Critical blockers (must be resolved before dependent implementation)

| Blocker | Classification | Evidence | Why it blocks |
|---|---|---|---|
| **`service_role` has no DML grants** despite `BYPASSRLS = true`; no `private` schema `USAGE`; no DML on any public table | **VERIFIED** (catalog + simulated runtime rollback probes) `F-20`, SEC-01/PAY-03 | `has_table_privilege` false for SELECT/INSERT/UPDATE/DELETE on `public.vendors`; `SELECT public.vendors` and zero-row INSERT/UPDATE/DELETE as `service_role` all fail `42501`; only `TRUNCATE, REFERENCES, TRIGGER`; `private.has_role` fails on schema permission | Approved **D3B-05** Edge Functions for Paystack/webhooks/refunds/notifications cannot read/write tables via the service-role key as configured. No remedy is approved (`U-T08`). |
| **Orders schema blocks mandatory guest checkout** | **VERIFIED** definition `F-12`, SEC-05 | `orders.customer_id uuid NOT NULL` FK `auth.users(id)`; no `customer_email`; no delivery coordinates; no guest token; no create-order function | Guests cannot place orders without creating an artificial auth user, which is prohibited by D3B-01/R10. Schema/API redesign is **PROPOSED** only. |
| **Public catalog RLS allows inactive/mismatched-branch items and schedules and exposes whole vendor/branch rows** | **VERIFIED** definition `F-18`, `F-19`, SEC-02 | Public `menu_items` policy checks `is_active` + vendor active only; `menu_item_schedules` checks active item + active vendor only; `anon` has table `SELECT` on 6 catalog tables; `vendors` exposes phone/WhatsApp and `vendor_branches` exposes exact coordinates | Violates branch-specific integrity (R14/D3B-03) and leaks operational/contact/location data. Proposed curated-view/RLS redesign is untested (`F-30`, SEC-03/U-T17). |
| **Paystack integration, merchant confirmation, and refund/financial policy are absent/unverified** | **VERIFIED** absence `F-10`, `F-15`; **UNRESOLVED** external approval `F-29` | No Paystack SDK/keys/endpoints/Edge Functions; no `refunds`/`payment_events`/ledger; Phase 3B record outstanding item 6 | Real payments, receipts, manual payout model, refunds, and reconciliation cannot proceed until design/policy and Paystack confirmation exist. |
| **No runtime verification of authenticated application flows; BRD v1.0 missing; several platform capabilities untested** | **VERIFIED evidence limit / UNRESOLVED** `F-25`–`F-31` | Only anonymous REST and simulated DB-role claims tested; no admin app login; no PostGIS/`api` schema/`NOLOGIN` view-owner capability test; BRD not found | Current state is verified at definition level for authenticated paths; proposed catalog/PostGIS designs remain unverified and must not be treated as working. |

### 1.4 What can be reused

- **Frontend foundation:** React/Vite/Tailwind setup, `BrowserRouter` routing shell, lazy admin loading, brand/logo components, and existing visual storefront presentation can be reused as the UI base (R18 preserve accepted Phase 1/2 UI/PWA/performance/security; `F-01`, `F-09`).
- **PWA infrastructure:** custom Workbox service worker, precache whitelist, online-only admin/offline fallbacks, image caching restrictions, and update-prompt UX are strong foundations and should be extended rather than replaced; however `api.paystack.co` network-only handling and checkout offline behavior remain **PROPOSED** (`F-09`; Phase 3A §6.13).
- **Admin auth pattern:** Supabase Auth session verification via `getUser()` plus server-side `is_current_user_admin()` is a reusable guard pattern once admin MFA/audit hardening is designed (`F-05`, `F-21`).
- **Existing schema foundation:** the 15-table domain model, 7 enums, `private.user_roles` + `private.has_role` with empty `search_path`, profile/order/payment/delivery naming, and `set_updated_at` triggers provide a baseline to migrate incrementally rather than replace (`F-11`, `F-21`; Phase 3A §2, §6).
- **Admin vendor create/list pattern:** `Vendors.jsx` demonstrates the Supabase browser client and nested branch select, but its non-atomic two-step write and missing branch editing must be reworked before reuse in broader admin CRUD (`F-06`).
- **Not reusable as-is:** demo storefront arrays/cart, hard-coded ₦500 service-fee UI constant plus DB default without configuration table, client-only admin route guard as the sole authorization control, and any assumption that `service_role` can bypass table grants (`F-02`, `F-20`, `F-22`).

### 1.5 Recommended next technical investigations (PROPOSED — no fixes implemented)

1. **Security/RLS baseline and test harness (Step 0):** build repeatable role/claims tests for `anon`, authenticated customer, admin, and `service_role`; specifically add negative tests with inactive/mismatched branch fixtures for catalog policies and test direct base-table denial once curated views are designed. Keep `service_role` remedy as an explicit evaluated choice (explicit grants vs dedicated least-privilege role vs security-definer RPC), not an assumed grant.
2. **Resolve the guest checkout/order data model and exposure path:** decide technical design for nullable `customer_id`, `customer_email`, order snapshot fields, delivery location coordinates, guest retrieval, idempotency, and abuse controls; validate against R10, D3B-01/D3B-02 and `SEC-05`.
3. **Design and test the public catalog boundary:** verify platform support for the proposed owner-executed curated views (`NOLOGIN` owner role, `api` schema PostgREST exposure, column-level grants, `security_barrier` semantics) before relying on it, and define the branch/schedule/override availability resolution.
4. **Verify platform capabilities before financial work:** confirm PostGIS availability/enablement, then design branch service areas/delivery fees; confirm Paystack manual-payout permission and webhook secret ownership; design `service_role` least-privilege access; define refund/payment-event/idempotency/reconciliation data model.
5. **Close source and governance gaps:** locate/confirm BRD v1.0 or explicitly record its unavailability for the SAD; preserve Phase 3B provenance limitation; resolve or carry forward open business/technical items U-B01–U-B11 and U-T01–U-T18; establish a migration baseline/CI schema diff and test/lint scripts.
6. **Harden admin operations before expanding admin UI:** design admin MFA/audit trail, atomic vendor+branch management, and branch/menu/order CRUD with server-side validation and role checks; ensure no vendor/staff accounts or branch-scoped permissions are introduced as MVP prerequisites (D3B-04/R18).

---

## 2. Current-state architecture

### 2.1 System context and containers

```mermaid
flowchart LR
    subgraph Clients["Clients (browser)"]
        PUB["Customer browser<br/>Public PWA route /"]
        ADM["Admin browser<br/>/admin/*"]
    end

    subgraph App["Comida frontend (React 18 + Vite 6)"]
        UI["Storefront.jsx<br/>hard-coded demo catalog,<br/>local cart/search/toast"]
        ADMIN["AdminApp<br/>login, dashboard, vendors"]
        AUTH["AuthContext +<br/>ProtectedAdminRoute"]
        SW["Service Worker<br/>Workbox injectManifest"]
    end

    subgraph SB["Supabase project epmlivecrrrptpxbexqr"]
        AUTHAPI["Supabase Auth<br/>email/password + Google"]
        REST["PostgREST<br/>public schema"]
        PG["PostgreSQL 17.12<br/>15 public tables + private.user_roles<br/>RLS enabled"]
        EDGE["Edge Functions<br/>NONE DEPLOYED"]
    end

    UNSPLASH["Unsplash image host<br/>(allowlisted CacheFirst)"]
    PAYSTACK["Paystack<br/>ABSENT / NOT INTEGRATED"]
    NOTIFY["Email/SMS providers<br/>ABSENT"]
    MAPS["Maps/geocoding<br/>ABSENT"]
    PUSH["Browser install/PWA<br/>manifest + icons"]

    PUB --> UI
    ADM --> AUTH --> ADMIN
    UI --> SW
    ADMIN --> SW
    SW --> UNSPLASH
    SW -.->|"online navigation/assets"| App
    AUTH --> AUTHAPI
    AUTH --> REST
    ADMIN -->|"Vendors.jsx only live data path"| REST
    UI -.->|"no Supabase calls"| REST
    REST --> PG
    AUTHAPI --> PG
    PG -.->|"contains auth.users FK and private.user_roles"| AUTHAPI
    EDGE -.->|"approved D3B-05 target, unavailable due to privilege gap"| PG
    PAYSTACK -.->|"planned only"| EDGE
    NOTIFY -.->|"planned only"| EDGE
    MAPS -.->|"planned only"| UI
    PUSH -.->|"manifest/sw"| SW
```

**Reading the diagram:** solid arrows are implemented connections verified in source/catalog. Dashed arrows are absent or planned aspects; none of the Paystack/notification/geocoding arrows exist in code (`F-10`, `F-20`). The only live browser-to-database data path is `Vendors.jsx` → PostgREST → PostgreSQL (`F-06`).

### 2.2 Frontend component and routing view

```mermaid
flowchart TD
    MAIN["src/main.jsx<br/>StrictMode + BrowserRouter + Suspense"] --> APP["App routes"]
    APP -->|"/"| SF["Storefront.jsx<br/>6 meals, 3 vendors hard-coded<br/>local useState"]
    APP -->|"/admin/*" lazy| ADMIN["AdminApp.jsx"]
    ADMIN --> GUARD["ProtectedAdminRoute<br/>client-side guard"]
    GUARD -->|"not signed in/admin"| LOGIN["AdminLogin.jsx<br/>email/password + Google OAuth"]
    GUARD -->|"loading"| SPIN["Loading state"]
    GUARD -->|"admin"| LAYOUT["AdminLayout.jsx<br/>sidebar + outlet"]
    LAYOUT --> DASH["AdminDashboard.jsx"]
    LAYOUT --> VEND["Vendors.jsx<br/>live Supabase reads/writes"]
    LAYOUT -.->|"sidebar links, no routes/pages"| MISSING["/admin/menu<br/>/admin/orders<br/>/admin/dispatch<br/>/admin/customers<br/>/admin/analytics"]
    APP --> PWA["PwaManager / OfflineNotice<br/>lazy + failure tolerant"]
    SF --> HERO["heroImage.js + BrandLogo.jsx"]
    SF --> ONLINE["useOnlineStatus.js"]
    PWA --> SWREG["virtual:pwa-register/react"]
```

**Verified route inventory (`src/App.jsx`, `src/main.jsx`, `src/components/admin/*`):** public `/` → `Storefront`; `/admin/*` → lazy `AdminApp`; nested admin `login`, `dashboard`, `vendors`; no `/admin` index route, no 404 route. Sidebar advertises five unbuilt admin destinations (`F-04`).

### 2.3 Frontend file and dependency inventory

| File / area | Role | Key verified facts |
|---|---|---|
| `src/main.jsx` | React entry | Creates root in `StrictMode`, wraps `BrowserRouter`, renders `App`; imports `index.css`. |
| `src/App.jsx` (routes; see `src/main.jsx`/component inspection) | App shell | `/` storefront; `/admin/*` lazy `AdminApp`; PWA components. |
| `src/lib/supabase.js` | Supabase browser client | Reads only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; throws if missing; no service-role/secret key. |
| `src/context/AuthContext.jsx` | Auth/session state | Exposes `user`, `isAdmin`, `loading`, `login`, `logout`; `getUser()`; `rpc("is_current_user_admin")`; listens to auth state changes. |
| `src/components/admin/ProtectedAdminRoute.jsx` | Route guard | Client-side redirect based on auth/admin state; not a server authorization boundary. |
| `src/components/admin/AdminLayout.jsx` | Admin chrome | Sidebar links to login/dashboard/vendors plus five unbuilt routes; logout. |
| `src/components/admin/AdminApp.jsx` | Admin routes | `login`, `dashboard`, `vendors`; lazy-loaded chunk excluded from PWA precache. |
| `src/components/admin/AdminLogin.jsx` | Admin sign-in | Email/password `signInWithPassword`; Google `signInWithOAuth({ provider: "google", redirectTo: origin + "/admin/login" })`. |
| `src/components/admin/AdminDashboard.jsx` | Admin landing | Static/summary UI, no live metrics query (inspection). |
| `src/pages/admin/Vendors.jsx` | Vendor admin | Live Supabase: select `vendors` with nested `vendor_branches(address, city)`; insert vendor `draft` then branch (`state: "Imo"`, `country: "Nigeria"`, `is_active: true`); compensating delete on branch failure; update vendor status active/paused; no branch edit/delete; no branch-scoped staff. |
| `src/pages/Storefront.jsx` | Public storefront | Hard-coded 6 meals, 3 vendors; local search/category/location/cart/toast; fixed ₦500 service-fee display; delivery fee note “paid directly to your rider on delivery (cash or bank transfer)”; demo checkout toast “Demo checkout — payment integration comes in a later milestone.”; no Supabase/order/payment/address/contact capture; cart not persisted and can mix vendors. |
| `src/components/PwaManager.jsx` | PWA update/install | Prompt-based update (`SKIP_WAITING`), install prompt hidden on admin routes, lazy/error-tolerant. |
| `src/components/OfflineNotice.jsx` | Offline indicator | Uses `useOnlineStatus`. |
| `src/components/BrandLogo.jsx`, `src/lib/heroImage.js`, `src/lib/useOnlineStatus.js` | Shared utilities | Brand asset helper; Unsplash URL builder; connectivity probe `/manifest.webmanifest?comida_probe=...`. |
| `src/sw.js` | Custom service worker | Workbox `injectManifest`; 15-entry precache whitelist (`index.html`, `offline.html`, `admin-offline.html`, `assets/index-*.js`, `assets/index-*.css`, fonts, icons, two logo WebPs); admin chunks excluded; non-GET and Supabase/sensitive paths (`auth/v1`, `rest/v1`, `rpc`, `storage/v1`, `realtime/v1`, `functions/v1`, Supabase hosts) `NetworkOnly`; admin navigations online-only with `admin-offline.html` fallback; public navigations offline fallback `offline.html`; Unsplash allowlisted params `CacheFirst` max 80 entries / 30 days with response checks; no API response caching; explicit `SKIP_WAITING`; `api.paystack.co` not yet listed. |
| `src/index.css` | Tailwind/theme styles | Tailwind 4 via `@tailwindcss/vite`; custom breakpoints. |
| `public/offline.html`, `public/admin-offline.html` | Offline fallbacks | Static fallback pages. |
| `public/icons/*`, `public/*.webp` | PWA/brand assets | Icons and logo images precached per whitelist. |
| `index.html` | HTML entry | Root div, `/src/main.jsx`, self-hosted font preloads, PWA/Apple meta and icons. |
| `vite.config.js` | Build/PWA config | React + Tailwind plugins; `VitePWA` with `strategies: injectManifest`, `srcDir`/filename `src/sw.js`, `registerType: "prompt"`, `injectRegister: null`, dev SW disabled, manifest metadata. |
| `package.json`, `package-lock.json` | Dependencies/scripts | Only scripts `dev`, `build`, `preview`; no test/lint/typecheck; Node engine `>=20.19.0`; lockfile v3. |
| `README.md` | Prototype docs | Describes demo scope; explicitly notes order persistence, delivery operations, and real payments not connected. |
| `.env` | Local env (names only) | Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; values not recorded. No `.env.example`. |
| `dist/` | Production build | Built assets, `sw.js`, `manifest.webmanifest`; build present in workspace, no git repository. |

| Dependency | Declared / resolved | Use |
|---|---|---|
| `react` / `react-dom` | `18.3.1` | UI runtime |
| `vite` | declared `^6.0.5`, resolved `6.4.6` | Build/dev server |
| `@vitejs/plugin-react` | resolved with Vite toolchain | JSX transform |
| `tailwindcss` + `@tailwindcss/vite` | `4.3.5` | Styling |
| `react-router-dom` | `7.18.8` | Client routing |
| `@supabase/supabase-js` | `2.120.1` | Auth + PostgREST browser client |
| `lucide-react` | `0.468.0` | Icons |
| `vite-plugin-pwa` | `2.0.0` | PWA manifest/service worker build |
| `workbox-*` | `7.4.1` | Service-worker runtime/caching |

**Build/PWA build evidence:** `dist/index.html` references hashed `assets/index-*.js` and `assets/index-*.css`; `dist/sw.js` and `dist/manifest.webmanifest` exist; timestamps show build after latest `src/sw.js`/`Storefront.jsx` edits (`F-08`; Appendix A). No deployment configuration (Vercel/Netlify/GitHub Actions/Docker) or SQL/migration directory exists in the workspace (`F-07`).

---

## 3. Authentication and authorization flow

### 3.1 Current identity/authentication configuration (VERIFIED via Auth settings API + aggregate catalog counts)

| Item | Verified state | Classification / note |
|---|---|---|
| Email provider | Enabled (`external.email = true`) | VERIFIED via `/auth/v1/settings` as publishable/anon client. |
| Google provider | Enabled (`external.google = true`) | VERIFIED via settings API; app requests `provider: "google"` with `redirectTo: origin + "/admin/login"`. |
| Phone provider | Disabled | VERIFIED via settings API (`phone: false`, `phone_autoconfirm: false`; `sms_provider: "twilio"` configured but phone auth off). |
| Anonymous users | Disabled | VERIFIED via settings API (`anonymous_users: false`). Important for guest checkout: guests must not be implemented by silently enabling anonymous auth users (D3B-01/R10). |
| Passkeys / SAML | Disabled | VERIFIED via settings API. |
| Signup | Enabled (`disable_signup: false`) | VERIFIED; public signup is open although no customer signup/login UI exists (F-23). |
| Email confirmation | Required (`mailer_autoconfirm: false`) | VERIFIED via settings API. Note approved D3B-02 says email verification is **not required for checkout**; current checkout does not exist, and no conflict needs resolving now. |
| Existing auth users / identities | 1 user; 2 identities (`email`, `google`); 1 admin role row in `private.user_roles` | VERIFIED aggregate only; no user UUID/email/row printed. The single user has `email_confirmed`; no phone confirmed; no anonymous/banned users (catalog aggregate inspection). |
| Admin MFA / sessions | No MFA factors found in catalog inspection; app has no MFA UI/flow; auth settings API exposes `passkeys_enabled: false`, `saml_enabled: false` | VERIFIED absence in inspected surfaces; admin MFA hardening is PROPOSED (SEC-06). |
| Password protection advisor | `auth_leaked_password_protection` disabled warning | VERIFIED from Supabase advisor output (F-23/F-24). |
| OAuth redirect allowlist, JWT expiry, SMTP/email templates, rate limits | Not exposed by the read-only tools used | **UNRESOLVED** evidence limit (F-26). |

### 3.2 Database roles and privilege model (VERIFIED catalog)

| DB role / schema object | Key verified attributes | Effect |
|---|---|---|
| `anon` | Has `USAGE` on `public`, `extensions`, `storage`; table `SELECT` on 6 catalog tables (`vendors`, `vendor_branches`, `vendor_hours`, `food_categories`, `menu_items`, `menu_item_schedules`); no write grants; no `private` schema usage; no execute on `is_current_user_admin` or `private.has_role` | Public catalog reads go through RLS public SELECT policies; all other public tables denied at privilege layer (`42501`). |
| `authenticated` | Has table DML (`DELETE, INSERT, SELECT, UPDATE`) on 14 public tables and `INSERT, SELECT, UPDATE` on `profiles`; `USAGE` on `public`, `extensions`, `storage`, `private`; execute on `private.has_role` and `public.is_current_user_admin`; no direct `SELECT` grant on `private.user_roles` | Effective access is narrowed by RLS; admin role check is `private.has_role('admin')`; customer role only has SELECT policies on own order-related rows and own profile. |
| `service_role` | `BYPASSRLS = true`; **not** superuser, no login, no createrole/createdb; table privileges only `REFERENCES, TRIGGER, TRUNCATE` on all 15 public tables; **no SELECT/INSERT/UPDATE/DELETE**; `USAGE` on `public`, `extensions`, `storage`, **not** `private`; no execute on `is_current_user_admin`/`has_role` | Despite `BYPASSRLS`, cannot read or write application tables and cannot call the role helper; blocks Edge Function service-role data access (SEC-01/F-20). |
| `authenticator` (platform login role) | `login = true`; not `bypassrls` | PostgREST authenticator switches into `anon`/`authenticated`. |
| `postgres` | Owner/superuser-like platform owner (`BYPASSRLS = true`) | Owns objects/functions; not available to browser clients. |
| `PUBLIC` function execute | `set_updated_at`, `rls_auto_enable` have default/public execute ACL (`acl = null` on `set_updated_at`; `rls_auto_enable` postgres-only); trigger functions cannot be called directly (`0A000` runtime) | `set_updated_at` is trigger-only in practice; not an exposed application RPC. `has_role`/`is_current_user_admin` restricted to `postgres`/`authenticated`. |

**Function security summary (all VERIFIED definition; runtime where noted):**

- `private.has_role(required_role user_role)` — `SECURITY DEFINER`, `STABLE`, `search_path = ""`, result `boolean`, execute only `postgres`/`authenticated`. Reads `private.user_roles`; admin claim test returns `true` for the existing admin row and `false` for a non-admin synthetic claim. `service_role` denied on schema; `anon` denied on schema/execute.
- `public.is_current_user_admin()` — `SECURITY INVOKER`, `STABLE`, `search_path = ""`, calls `private.has_role('admin')`; execute only `postgres`/`authenticated`; runtime REST call as `anon` returns `401`/`42501`; simulated admin SQL returns `true`; synthetic customer returns `false`; `service_role` denied.
- `public.set_updated_at()` — `SECURITY INVOKER` trigger function, `search_path = ""`; attached `BEFORE UPDATE` on `deliveries`, `menu_items`, `orders`, `payments`, `profiles`, `vendor_branches`, `vendors`. Direct execution fails at runtime with `0A000` (trigger-only).
- `public.rls_auto_enable()` — `SECURITY DEFINER` event-trigger function, `search_path = pg_catalog`, execute only `postgres`; used by `ensure_rls` DDL event trigger to auto-enable RLS on newly created public tables (F-21). Not directly callable by client roles.

### 3.3 Current admin sign-in and route protection flow

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin user (browser)
    participant UI as AdminLogin.jsx
    participant AC as AuthContext.jsx
    participant SB as Supabase Auth
    participant REST as PostgREST RPC
    participant PG as PostgreSQL private.has_role
    participant PR as ProtectedAdminRoute / AdminApp
    participant V as Vendors.jsx

    Admin->>UI: Open /admin/login
    UI->>AC: login(email, password) OR signInWithOAuth(google)
    AC->>SB: signInWithPassword / OAuth redirect
    SB-->>AC: session access token (browser storage)
    AC->>SB: getUser() on session init/change
    SB-->>AC: auth user object
    AC->>REST: rpc("is_current_user_admin")
    REST->>PG: SECURITY INVOKER wrapper calls has_role('admin')
    PG->>PG: SELECT from private.user_roles using auth.uid()
    PG-->>REST: boolean
    REST-->>AC: isAdmin true/false (or 401 if unauthenticated)
    AC-->>PR: {user, isAdmin, loading}
    alt isAdmin true
        PR->>V: render admin route
        V->>REST: SELECT vendors + nested vendor_branches
        REST->>PG: RLS "Public can view active vendors" OR "Admins can manage vendors"
    else not admin / signed out
        PR-->>Admin: redirect /admin/login or /
    end
```

**Verified nuances:**

- `ProtectedAdminRoute` and admin redirects are **client-side only**; actual data authorization depends on RLS policies and the `is_current_user_admin()`/`has_role` check. Server RLS is the authoritative boundary for database access (`F-04`, `F-21`).
- `is_current_user_admin()` is `SECURITY INVOKER` and calls `private.has_role`, which is `SECURITY DEFINER`; the wrapper requires the caller (`authenticated`) to execute both and relies on `auth.uid()` from JWT claims.
- The `authenticated` database role holds broad DML grants on 14 tables, but RLS policies restrict customers to read-only own-order rows and restrict write operations to admins via `private.has_role('admin')`. **Direct customer INSERT/UPDATE/DELETE into orders/payments is not permitted by policy** (definition-level; F-22).
- Admin management policies exist for 14 of 15 public tables via `FOR ALL` policies: `vendors`, `vendor_branches`, `vendor_hours`, `food_categories`, `menu_items`, `menu_item_schedules`, `availability_overrides`, `orders`, `order_items`, `order_events`, `payments`, `riders`, `deliveries`, and `delivery_fee_collections`; `profiles` has **no admin policy** (own-row only) (F-22).
- `private.user_roles` has RLS enabled with **zero policies** and no `anon`/`authenticated` table grants; access is only indirectly through `private.has_role` (`SECURITY DEFINER`). The Supabase advisor reports `rls_enabled_no_policy` (info). Direct admin read of `private.user_roles` as simulated `authenticated` fails `42501` (runtime simulated; F-21/F-24).

### 3.4 Database RLS policy inventory (29 public policies, VERIFIED catalog)

| Table | Policy count | Policies (command, roles) and predicate summary |
|---|---:|---|
| `vendors` | 2 | `Public can view active vendors` SELECT `{anon,authenticated}`: `status = 'active'`. `Admins can manage vendors` ALL `{authenticated}`: `private.has_role('admin')`. |
| `vendor_branches` | 2 | `Public can view active branches` SELECT `{anon,authenticated}`: `is_active AND vendor.status = 'active'`. `Admins can manage branches` ALL via admin. |
| `vendor_hours` | 2 | `Public can view vendor hours` SELECT `{anon,authenticated}`: branch active + vendor active. `Admins can manage vendor hours` ALL via admin. |
| `food_categories` | 2 | `Public can view active categories` SELECT `{anon,authenticated}`: `is_active`. `Admins can manage categories` ALL via admin. |
| `menu_items` | 2 | `Public can view active menu items` SELECT `{anon,authenticated}`: `is_active AND vendor.status='active'` — **omits branch activity and vendor-branch equality**. `Admins can manage menu items` ALL via admin. |
| `menu_item_schedules` | 2 | `Public can view item schedules` SELECT `{anon,authenticated}`: item active + vendor active — **omits branch activity/vendor-branch equality**. `Admins can manage item schedules` ALL via admin. |
| `availability_overrides` | 1 | Admin ALL only; **no public/customer SELECT policy**. |
| `orders` | 2 | `Customers can view own orders` SELECT `{authenticated}`: `customer_id = auth.uid()`. Admin ALL via admin. No customer insert/update/delete policy. |
| `order_items` | 2 | Customer own via EXISTS orders.customer_id = auth.uid(); Admin ALL. |
| `order_events` | 2 | Customer own via EXISTS orders.customer_id = auth.uid(); Admin ALL. |
| `payments` | 2 | Customer own via EXISTS orders.customer_id = auth.uid(); Admin ALL. |
| `deliveries` | 2 | Customer own via EXISTS orders.customer_id = auth.uid(); Admin ALL. |
| `delivery_fee_collections` | 2 | Customer own via deliveries→orders.customer_id = auth.uid(); Admin ALL. |
| `riders` | 1 | Admin ALL only; **no rider self-service policy**. |
| `profiles` | 3 | `Users can view own profile` SELECT, `Users can insert own profile` INSERT, `Users can update own profile` UPDATE, all `id = auth.uid()`; **no admin policy, no delete policy**. |
| `private.user_roles` | 0 | RLS enabled, no policies; no `anon`/`authenticated` table grants. |

**Total public policies = 29:** 14 admin ALL + 6 public catalog SELECT + 6 customer-owned SELECT + 3 profile own-row policies. No policy grants writes to `anon` or non-admin `authenticated` roles; no `vendor_staff` or rider policies exist (`F-21`, `F-22`).

### 3.5 Authorization decision path for a database request

```mermaid
flowchart TD
    REQ["Client request with JWT (or anon key)"] --> SWITCH["PostgREST authenticator -> SET ROLE anon or authenticated"]
    SWITCH --> PRIV{"Table/function privilege granted to role?"}
    PRIV -->|"No"| DENY1["42501 permission denied<br/>(e.g. anon on orders, service_role on vendors)"]
    PRIV -->|"Yes"| RLS{"RLS enabled and policy matches?"}
    RLS -->|"No matching permissive policy"| DENY2["0 rows for SELECT; 42501 for write"]
    RLS -->|"Admin ALL policy"| ADMIN{"private.has_role('admin')"}
    ADMIN -->|"true"| ALLOW["Full DML on managed tables<br/>(profiles excepted)"]
    ADMIN -->|"false"| DENY3["No admin access"]
    RLS -->|"Public catalog SELECT"| PUBLIC["Rows matching active predicates<br/>(branch defect in menu_items/schedules)"]
    RLS -->|"Customer own SELECT"| OWN["Rows where customer_id = auth.uid()"]
    RLS -->|"Profile own row"| PROFILE["id = auth.uid()"]
```

**Important:** `service_role` with `BYPASSRLS` would skip the RLS predicate, but it fails the earlier **privilege** step because it has no SELECT/INSERT/UPDATE/DELETE grants on the tables (`F-20`; runtime rollback probes confirmed `42501`). The diagram applies to PostgREST/DB sessions; Edge Functions using a `service_role` JWT would currently fail at the privilege step as well.

---

## 4. Data flows and diagrams

### 4.1 Current public storefront flow (no persistence)

```mermaid
flowchart LR
    U["Customer opens /"] --> SF["Storefront.jsx"]
    SF --> DATA["Hard-coded arrays:<br/>6 meals, 3 vendors"]
    SF --> ST["Local useState:<br/>search, category, location, cart, toast"]
    ST --> CART["Cart drawer<br/>subtotal + fixed ₦500 service fee<br/>delivery fee note: pay rider on delivery"]
    CART --> CO["Checkout button"]
    CO --> TOAST["Toast: Demo checkout — payment integration comes in a later milestone."]
    SF --> IMG["Unsplash URLs via heroImage util"]
    SF --> PROBE["useOnlineStatus probe:<br/>/manifest.webmanifest?comida_probe=..."]
    SF -.->|"no calls"| SB["Supabase / Paystack / maps"]
```

No customer identity, name, email, phone, delivery address/coordinates, or order row is collected or transmitted (`F-02`, `F-03`; §1). The service fee display is a UI constant ₦500, matching DB default `orders.service_fee_kobo = 50000`; no fee-configuration table exists (`F-16`; R1/R4).

### 4.2 Current admin vendor creation/update flow (the only live write path)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin user
    participant V as Vendors.jsx
    participant REST as PostgREST
    participant PG as PostgreSQL

    Admin->>V: Fill vendor + branch form
    V->>REST: INSERT INTO vendors (status = 'draft', ...)
    REST->>PG: RLS check "Admins can manage vendors" via has_role('admin')
    PG-->>V: inserted vendor id (returned)
    V->>REST: INSERT INTO vendor_branches (vendor_id, state='Imo', country='Nigeria', is_active=true, ...)
    REST->>PG: RLS check "Admins can manage branches"
    alt branch insert succeeds
        PG-->>V: inserted branch
    else branch insert fails
        PG-->>V: error
        V->>REST: DELETE vendor by id (client-side compensating action)
        REST->>PG: RLS admin delete
        Note over V,PG: Non-atomic: failure between requests or delete failure can orphan a draft vendor (F-06)
    end
    Admin->>V: Toggle vendor status active/paused
    V->>REST: UPDATE vendors SET status = ...
    REST->>PG: RLS admin update
```

**Verified:** vendor creation is two independent browser requests with a compensating delete; branch creation is limited to initial branch fields; branch edit/delete and additional branch management are not present in the inspected admin code. `Vendors.jsx` also reads nested `vendor_branches(address, city)`; the only admin role recognized is `private.has_role('admin')` (F-06).

### 4.3 Current PWA caching and offline routing

```mermaid
flowchart TD
    REQ["Browser request"] --> TYPE{"Request type / URL"}
    TYPE -->|"Non-GET (POST/PUT/PATCH/DELETE)"| NET["NetworkOnly"]
    TYPE -->|"Supabase/sensitive: auth/v1, rest/v1, rpc,<br/>storage/v1, realtime/v1, functions/v1, supabase hosts"| NET
    TYPE -->|"Unsplash image with allowlisted params"| IMG{"Cache match?"}
    IMG -->|"Yes"| CACHE["Return cached response<br/>(max 80 entries, 30 days)"]
    IMG -->|"No"| FETCHI["Fetch, validate response headers,<br/>cache if valid"]
    TYPE -->|"Navigation /admin/*"| ADMINNAV{"Online?"}
    ADMINNAV -->|"Yes"| NETWORKADMIN["Network"]
    ADMINNAV -->|"No"| ADMINOFF["admin-offline.html fallback"]
    TYPE -->|"Precached whitelist asset"| PRE["Precache (index.html, offline.html,<br/>admin-offline.html, index JS/CSS, fonts, icons, logos)"]
    TYPE -->|"Other public navigation"| PUBNAV{"Online?"}
    PUBNAV -->|"Yes"| NETWORKPUB["Network"]
    PUBNAV -->|"No"| PUBOFF["offline.html fallback"]
    NET --> SWUPDATE["Service worker update:<br/>registerType 'prompt'; activation requires SKIP_WAITING"]
```

**Verified:** admin JS chunks are intentionally excluded from precache; no API responses are cached; non-GET/Supabase paths never cached; PWA update is user-prompted; install prompt hidden on admin routes; dev service worker disabled (`F-09`). **Gap:** `api.paystack.co` is not yet in the `NetworkOnly` list and no route-aware checkout offline handling exists (Phase 3A §6.13 proposed additions; F-09).

### 4.4 Required end-to-end flow vs current state (conceptual; technical mechanisms PROPOSED/UNRESOLVED)

This diagram aligns approved business requirements and D3B decisions with the current-state gaps. It intentionally does **not** prescribe unapproved table/RPC/Edge Function details; labels distinguish approved requirements from proposed technical direction.

```mermaid
flowchart TD
    DISC["Public discovery<br/>R6 Owerri, R11 geospatial direction<br/>CURRENT: hard-coded demo"] --> CARTB["Select branch-specific cart items<br/>R5, R14, D3B-03<br/>CURRENT: vendor-mixed local cart"]
    CARTB --> CHK["Guest checkout<br/>R10, D3B-01, D3B-02<br/>name, email, Nigerian phone, address, delivery coordinates,<br/>optional instructions; no auth user creation<br/>CURRENT: ABSENT; orders.customer_id NOT NULL blocks"]
    CHK --> VAL["Server-side validation<br/>branch/item/price/availability/serviceability/fee<br/>D3B-02, D3B-03, D3B-07, D3B-08<br/>CURRENT: no functions; schema gaps"]
    VAL --> PAYINIT["Paystack initialize<br/>food subtotal + flat ₦500 service fee only; no delivery fee<br/>R1, R4, R7, R9, D3B-05<br/>CURRENT: ABSENT; service_role blocked"]
    PAYINIT --> PAYWEB["Paystack webhook/verify + idempotency<br/>R7, D3B-05<br/>CURRENT: ABSENT; no payment_events/idempotency"]
    PAYWEB --> ORDER["Order + snapshot + order_events<br/>R3, R5, R10-R12, D3B-02<br/>CURRENT: tables empty; no create/transition functions"]
    ORDER --> FULFIL["Admin fulfilment/dispatch + rider assignment<br/>R8, R15, R18<br/>CURRENT: no admin order/dispatch UI; riders table exists"]
    FULFIL --> DELIV["Delivery + rider collects fee offline<br/>cash or bank transfer; multiple partials allowed<br/>R2, R3, R17, D3B-06<br/>CURRENT: schema lacks attribution/status/evidence; no UI/RPC"]
    DELIV --> SETTLE["Manual vendor payout recording/reconciliation<br/>R15, R16, no commission; payable basis food_subtotal_kobo<br/>CURRENT: no ledger/payout/refund/reconciliation tables"]
    SETTLE --> NOTIFY["Customer receipts + operational notifications<br/>R18, D3B-05<br/>CURRENT: ABSENT; no outbox/provider"]
```

**Relevant approved constraints preserved:** delivery fee is never part of the Paystack online total (R2/R17); online total generated column `orders.online_total_kobo = food_subtotal_kobo + service_fee_kobo` excludes delivery fee by design; no automatic Paystack split at checkout (R15); default vendor payable is eligible `food_subtotal_kobo` (R16); partial delivery-fee collections are approved by D3B-06 with concurrency/correction/reconciliation design still unresolved; service zone/fee geometry and schedule timezone semantics remain unresolved (`F-31`).

### 4.5 Data sensitivity and flow notes

| Data | Current location / exposure | Verified status |
|---|---|---|
| Vendor contact details (`phone`, `whatsapp_phone`) | `vendors` public SELECT by `anon`/`authenticated` returning whole rows when vendor is active | VERIFIED definition (F-18/F-19). No active vendors currently exist (1 draft), so runtime anonymous response is 0 rows. |
| Branch exact coordinates (`latitude`, `longitude`) and address/delivery notes | `vendor_branches` public SELECT predicate active branch + active vendor; whole rows returned | VERIFIED definition (F-19). 0 runtime rows today because vendor is draft. |
| Admin/user identity | `auth.users` + `private.user_roles`; user count 1, roles 1 admin | VERIFIED aggregate only; no PII emitted in this audit. |
| Guest contact/delivery PII | No guest order flow exists; future order snapshot fields approved (D3B-02); retention/privacy policy unresolved (U-B07) | Approved requirement + UNRESOLVED design (F-31). |
| Payment provider references/raw responses | `payments` table empty; `provider_reference` unique nullable; `raw_provider_response jsonb`; no provider data exists | VERIFIED (F-15). |
| Service secrets | None in repository traversal other than two publishable frontend env names; no Edge Functions or service-role key in workspace | VERIFIED absence of payment secrets; values not printed. |
| PWA caches | Only precached app shell/assets + allowlisted Unsplash images; API responses not cached; non-GET never cached | VERIFIED from `src/sw.js` (F-09). |

---

## 5. Database inventory (connected Supabase project `epmlivecrrrptpxbexqr`, VERIFIED catalog 24 Dec 2026)

### 5.1 Environment and catalog summary

| Item | Verified value |
|---|---|
| Database engine | PostgreSQL `17.12` |
| Schemas present | `public`, `private`, `storage`, `auth`, `extensions`, `graphql_public`, `supabase_migrations`. **No `api` schema** (the proposed curated-view schema does not exist). |
| Public tables | **15** (all with RLS enabled; `FORCE ROW LEVEL SECURITY` false on all) |
| Private tables | **1** (`private.user_roles`; RLS enabled, zero policies) |
| Enums | **7** |
| Application functions | **4** (`private.has_role`, `public.is_current_user_admin`, `public.set_updated_at`, `public.rls_auto_enable`) |
| Triggers | **7** `BEFORE UPDATE` triggers calling `public.set_updated_at()` |
| Event triggers | `ensure_rls` (DDL command end) invoking `public.rls_auto_enable()`; Supabase platform event triggers also present |
| RLS policies | **29 public** (14 admin ALL, 6 public catalog SELECT, 6 customer own SELECT, 3 profile own-row); **0 private**; **0 storage** |
| Views / materialized views | **0 / 0** |
| Publications / realtime tables | **0** (`pg_publication_tables` empty; realtime schema exists) |
| Extensions | `pg_stat_statements 1.11`, `pgcrypto 1.3`, `supabase_vault 0.3.2`, `uuid-ossp 1.1`, plus default `plpgsql 1.0`. **No PostGIS/`postgis_topology`.** |
| Migrations recorded (`supabase_migrations.schema_migrations`) | 3 entries: `20261216134814 comida_initial_schema`, `20261219064928 enable_rls_on_private_user_roles`, `20261219110817 add_current_user_admin_check` |
| Edge Functions deployed | **0** (`functions: []`) |
| Development branches | **0** (`branches: []`) |
| Storage buckets / objects | **0 / 0** (`storage.buckets` empty) |
| Vault secrets | 0 in inspected `vault` surface |
| Auth users / identities | 1 user / 2 identities (`email`, `google`); 0 anonymous; 0 banned; 1 email confirmed; 0 phone confirmed |
| Application data | `vendors`: 1 (status `draft`); `vendor_branches`: 1; all other 14 public tables: 0; `private.user_roles`: 1 row (`admin`) |
| Realtime / publications | No publication tables; no app realtime usage in frontend |
| Supabase advisors | No critical/error-level issues reported. Security warning: leaked-password protection disabled. Performance warnings: 12 tables with multiple permissive policies for `authenticated` SELECT (admin + public/customer). Info: `rls_enabled_no_policy` on `private.user_roles`. Performance info: 6 unindexed FKs (`availability_overrides.branch_id`, `delivery_fee_collections.delivery_id`, `menu_items.branch_id`, `order_events.actor_user_id`, `order_items.menu_item_id`, `orders.branch_id`); 9 unused indexes reported. |

### 5.2 Database relationship diagrams

**Catalog, identity, and availability tables (as-is):**

```mermaid
erDiagram
    auth_users ||--o| profiles : "id = id (FK cascade)"
    auth_users ||--o{ private_user_roles : "user_id (FK cascade)"
    auth_users ||--o{ riders : "user_id (nullable unique)"
    vendors ||--o{ vendor_branches : "vendor_id (FK cascade)"
    vendors ||--o{ menu_items : "vendor_id (FK cascade)"
    vendor_branches ||--o{ menu_items : "branch_id (nullable FK SET NULL)"
    food_categories ||--o{ menu_items : "category_id (nullable FK SET NULL)"
    menu_items ||--o{ menu_item_schedules : "menu_item_id (FK cascade)"
    menu_items ||--o{ availability_overrides : "menu_item_id (nullable FK cascade)"
    vendor_branches ||--o{ availability_overrides : "branch_id (nullable FK cascade)"
    vendor_branches ||--o{ vendor_hours : "branch_id (FK cascade)"

    auth_users {
        uuid id PK
        bool email_confirmed
    }
    profiles {
        uuid id PK
        text full_name
        text phone
    }
    private_user_roles {
        uuid user_id PK
        user_role role PK
    }
    riders {
        uuid id PK
        uuid user_id
        text full_name
        text phone
        bool is_active
    }
    vendors {
        uuid id PK
        text name
        text slug
        text phone
        text whatsapp_phone
        vendor_status status
    }
    vendor_branches {
        uuid id PK
        uuid vendor_id FK
        text name
        text address
        text city
        text state
        text country
        float latitude
        float longitude
        text delivery_notes
        bool is_active
    }
    food_categories {
        uuid id PK
        text name
        text slug
        int sort_order
        bool is_active
    }
    menu_items {
        uuid id PK
        uuid vendor_id FK
        uuid branch_id "nullable FK"
        uuid category_id "nullable FK"
        text name
        text slug
        int price_kobo
        bool is_active
        int sort_order
    }
    menu_item_schedules {
        uuid id PK
        uuid menu_item_id FK
        smallint weekday
        time starts_at
        time ends_at
    }
    availability_overrides {
        uuid id PK
        uuid menu_item_id "nullable FK"
        uuid branch_id "nullable FK"
        availability_override_type override_type
        timestamptz starts_at
        timestamptz ends_at
        text reason
    }
    vendor_hours {
        uuid id PK
        uuid branch_id FK
        smallint weekday
        time opens_at
        time closes_at
        bool is_closed
    }
```

*Diagram name mapping: Mermaid entity `auth_users` represents `auth.users` and `private_user_roles` represents `private.user_roles`; schema prefix dots are omitted for Mermaid identifier compatibility.*

**Order, payment, and delivery tables (as-is):**

```mermaid
erDiagram
    auth_users ||--o{ orders : "customer_id NOT NULL"
    vendors ||--o{ orders : "vendor_id"
    vendor_branches ||--o{ orders : "branch_id"
    orders ||--o{ order_items : "order_id FK cascade"
    menu_items ||--o{ order_items : "menu_item_id nullable FK SET NULL"
    orders ||--o{ order_events : "order_id FK cascade"
    auth_users ||--o{ order_events : "actor_user_id nullable FK SET NULL"
    orders ||--o{ payments : "order_id"
    orders ||--|| deliveries : "order_id unique"
    riders ||--o{ deliveries : "rider_id nullable FK SET NULL"
    deliveries ||--o{ delivery_fee_collections : "delivery_id"

    orders {
        uuid id PK
        bigint order_number "unique"
        uuid customer_id FK "NOT NULL"
        uuid vendor_id FK
        uuid branch_id FK
        order_status status
        text customer_name
        text customer_phone
        text delivery_address
        text delivery_instructions
        int food_subtotal_kobo
        int service_fee_kobo "default 50000"
        int delivery_fee_kobo
        int online_total_kobo "generated subtotal+service"
        char currency "default NGN"
        timestamptz created_at
        timestamptz updated_at
    }
    order_items {
        uuid id PK
        uuid order_id FK
        uuid menu_item_id "nullable FK"
        text item_name
        int unit_price_kobo
        int quantity
        int line_total_kobo "generated unit*qty"
    }
    order_events {
        uuid id PK
        uuid order_id FK
        uuid actor_user_id "nullable FK auth.users"
        text event_type
        text from_status
        text to_status
        text note
        timestamptz created_at
    }
    payments {
        uuid id PK
        uuid order_id FK
        text provider "default paystack"
        text provider_reference "unique nullable"
        payment_status status
        int amount_kobo "> 0"
        char currency "default NGN"
        timestamptz paid_at
        jsonb raw_provider_response
        timestamptz created_at
        timestamptz updated_at
    }
    deliveries {
        uuid id PK
        uuid order_id FK "unique"
        uuid rider_id "nullable FK"
        delivery_status status
        int delivery_fee_kobo "nullable >= 0"
        timestamptz assigned_at
        timestamptz picked_up_at
        timestamptz delivered_at
        timestamptz created_at
        timestamptz updated_at
    }
    delivery_fee_collections {
        uuid id PK
        uuid delivery_id FK
        int amount_kobo ">= 0"
        delivery_payment_method method
        timestamptz collected_at
        bool confirmed_by_rider "default false"
        text notes
        timestamptz created_at
    }
```

*Diagram keys: `PK` principal key, `FK` foreign key; cardinalities show verified FK nullability/unique constraints, not hidden business rules. `auth_users` = `auth.users`.*

### 5.3 Table inventory (15 public + 1 private)

| Table | Columns (type / nullability / defaults) | Constraints and indexes (verified) | Rows |
|---|---|---|---:|
| `vendors` | `id uuid PK default gen_random_uuid()`; `name text NOT NULL`; `slug text NOT NULL`; `description text`; `logo_url text`; `cover_image_url text`; `phone text`; `whatsapp_phone text`; `status vendor_status NOT NULL default 'draft'`; `created_at timestamptz NOT NULL default now()`; `updated_at timestamptz NOT NULL default now()` | PK `id`; UNIQUE `slug`; trigger `set_updated_at`. | 1 (draft) |
| `vendor_branches` | `id uuid PK default gen_random_uuid()`; `vendor_id uuid NOT NULL`; `name text NOT NULL`; `address text NOT NULL`; `city text NOT NULL default 'Owerri'`; `state text NOT NULL default 'Imo'`; `country text NOT NULL default 'Nigeria'`; `latitude double precision`; `longitude double precision`; `delivery_notes text`; `is_active bool NOT NULL default true`; `created_at`, `updated_at timestamptz NOT NULL default now()` | PK `id`; FK `vendor_id → vendors(id) ON DELETE CASCADE`; checks latitude −90..90 / longitude −180..180; index `idx_vendor_branches_vendor(vendor_id)`; trigger `set_updated_at`. | 1 |
| `vendor_hours` | `id uuid PK`; `branch_id uuid NOT NULL`; `weekday smallint NOT NULL`; `opens_at time`; `closes_at time`; `is_closed bool NOT NULL default false`; `created_at timestamptz NOT NULL default now()` | PK `id`; FK `branch_id → vendor_branches(id) ON DELETE CASCADE`; CHECK weekday 0..6; CHECK `is_closed OR (opens_at IS NOT NULL AND closes_at IS NOT NULL)`; UNIQUE `(branch_id, weekday)`. | 0 |
| `food_categories` | `id uuid PK`; `name text NOT NULL`; `slug text NOT NULL`; `image_url text`; `sort_order int NOT NULL default 0`; `is_active bool NOT NULL default true`; `created_at timestamptz NOT NULL default now()` | PK; UNIQUE `name`; UNIQUE `slug`. | 0 |
| `menu_items` | `id uuid PK`; `vendor_id uuid NOT NULL`; `branch_id uuid` (nullable); `category_id uuid`; `name text NOT NULL`; `slug text NOT NULL`; `description text`; `image_url text`; `price_kobo int NOT NULL`; `is_active bool NOT NULL default true`; `sort_order int NOT NULL default 0`; `created_at`, `updated_at timestamptz NOT NULL default now()` | PK; FK `vendor_id → vendors(id) ON DELETE CASCADE`; FK `branch_id → vendor_branches(id) ON DELETE SET NULL`; FK `category_id → food_categories(id) ON DELETE SET NULL`; CHECK `price_kobo >= 0`; UNIQUE `(vendor_id, slug)`; indexes `idx_menu_items_category(category_id)`, `idx_menu_items_vendor_active(vendor_id, is_active)`; **no branch index**; trigger `set_updated_at`. | 0 |
| `menu_item_schedules` | `id uuid PK`; `menu_item_id uuid NOT NULL`; `weekday smallint NOT NULL`; `starts_at time NOT NULL`; `ends_at time NOT NULL`; `created_at timestamptz NOT NULL default now()` | PK; FK `menu_item_id → menu_items(id) ON DELETE CASCADE`; CHECK weekday 0..6; UNIQUE `(menu_item_id, weekday, starts_at, ends_at)`; index `idx_item_schedules_item_weekday(menu_item_id, weekday)`; no branch_id/timezone. | 0 |
| `availability_overrides` | `id uuid PK`; `menu_item_id uuid`; `branch_id uuid`; `override_type availability_override_type NOT NULL`; `starts_at timestamptz NOT NULL`; `ends_at timestamptz`; `reason text`; `created_at timestamptz NOT NULL default now()` | PK; FK `menu_item_id → menu_items(id) ON DELETE CASCADE`; FK `branch_id → vendor_branches(id) ON DELETE CASCADE`; CHECK at least one of `menu_item_id`/`branch_id` non-null; CHECK `ends_at IS NULL OR ends_at > starts_at`; index `idx_availability_overrides_item_window(menu_item_id, starts_at, ends_at)`; **no branch index, no precedence constraint**. | 0 |
| `orders` | `id uuid PK`; `order_number bigint NOT NULL`; `customer_id uuid NOT NULL`; `vendor_id uuid NOT NULL`; `branch_id uuid NOT NULL`; `status order_status NOT NULL default 'pending_payment'`; `customer_name text NOT NULL`; `customer_phone text NOT NULL`; `delivery_address text NOT NULL`; `delivery_instructions text`; `food_subtotal_kobo int NOT NULL`; `service_fee_kobo int NOT NULL default 50000`; `delivery_fee_kobo int`; `online_total_kobo int GENERATED ALWAYS AS (food_subtotal_kobo + service_fee_kobo)`; `currency char NOT NULL default 'NGN'`; `created_at`, `updated_at timestamptz NOT NULL default now()` | PK; UNIQUE `order_number`; FK `customer_id → auth.users(id)` **NOT NULL**; FK `vendor_id → vendors(id)`; FK `branch_id → vendor_branches(id)`; checks subtotal/service/delivery fee ≥ 0; indexes `idx_orders_customer_created(customer_id, created_at DESC)`, `idx_orders_vendor_status(vendor_id, status, created_at DESC)`; **no branch index, no customer_email, no delivery coordinates, no guest token**; trigger `set_updated_at`. | 0 |
| `order_items` | `id uuid PK`; `order_id uuid NOT NULL`; `menu_item_id uuid`; `item_name text NOT NULL`; `unit_price_kobo int NOT NULL`; `quantity int NOT NULL`; `line_total_kobo int GENERATED ALWAYS AS (unit_price_kobo * quantity)`; `created_at timestamptz NOT NULL default now()` | PK; FK `order_id → orders(id) ON DELETE CASCADE`; FK `menu_item_id → menu_items(id) ON DELETE SET NULL`; CHECK quantity > 0; CHECK unit price ≥ 0; index `idx_order_items_order(order_id)`; `menu_item_id` unindexed per advisor. | 0 |
| `order_events` | `id uuid PK`; `order_id uuid NOT NULL`; `actor_user_id uuid`; `event_type text NOT NULL`; `from_status text`; `to_status text`; `note text`; `created_at timestamptz NOT NULL default now()` | PK; FK `order_id → orders(id) ON DELETE CASCADE`; FK `actor_user_id → auth.users(id) ON DELETE SET NULL`; index `idx_order_events_order_created(order_id, created_at)`; `actor_user_id` unindexed; no actor_type. | 0 |
| `payments` | `id uuid PK`; `order_id uuid NOT NULL`; `provider text NOT NULL default 'paystack'`; `provider_reference text`; `status payment_status NOT NULL default 'pending'`; `amount_kobo int NOT NULL`; `currency char NOT NULL default 'NGN'`; `paid_at timestamptz`; `raw_provider_response jsonb`; `created_at`, `updated_at timestamptz NOT NULL default now()` | PK; FK `order_id → orders(id)`; UNIQUE `provider_reference`; CHECK `amount_kobo > 0`; index `idx_payments_order(order_id)`; trigger `set_updated_at`. | 0 |
| `riders` | `id uuid PK default gen_random_uuid()`; `user_id uuid`; `full_name text NOT NULL`; `phone text NOT NULL`; `is_active bool NOT NULL default true`; `created_at timestamptz NOT NULL default now()` | PK; FK `user_id → auth.users(id) ON DELETE SET NULL`; UNIQUE `user_id`. | 0 |
| `deliveries` | `id uuid PK`; `order_id uuid NOT NULL`; `rider_id uuid`; `status delivery_status NOT NULL default 'unassigned'`; `delivery_fee_kobo int`; `assigned_at`, `picked_up_at`, `delivered_at`, `created_at`, `updated_at timestamptz` (`created_at`/`updated_at` NOT NULL default now()) | PK; FK `order_id → orders(id)`; UNIQUE `order_id`; FK `rider_id → riders(id) ON DELETE SET NULL`; CHECK delivery fee ≥ 0; index `idx_deliveries_rider_status(rider_id, status)`; trigger `set_updated_at`. | 0 |
| `delivery_fee_collections` | `id uuid PK`; `delivery_id uuid NOT NULL`; `amount_kobo int NOT NULL`; `method delivery_payment_method NOT NULL`; `collected_at timestamptz`; `confirmed_by_rider bool NOT NULL default false`; `notes text`; `created_at timestamptz NOT NULL default now()` | PK; FK `delivery_id → deliveries(id)`; CHECK `amount_kobo >= 0`; **only PK index — no `delivery_id` index/unique**; no rider/collector attribution column; no status/verification evidence fields; no cap constraint. | 0 |
| `profiles` | `id uuid PK`; `full_name text`; `phone text`; `created_at`, `updated_at timestamptz NOT NULL default now()` | PK; FK `id → auth.users(id) ON DELETE CASCADE`; trigger `set_updated_at`; RLS own-row only. | 0 |
| `private.user_roles` | `user_id uuid NOT NULL`; `role user_role NOT NULL default 'customer'`; `created_at timestamptz NOT NULL default now()` | PK `(user_id, role)`; FK `user_id → auth.users(id) ON DELETE CASCADE`; RLS enabled with zero policies; 0 grants to `anon`/`authenticated`. | 1 (`admin`) |

**Index observations (VERIFIED):** no index on `orders.branch_id`, `delivery_fee_collections.delivery_id`, `availability_overrides.branch_id`, `menu_items.branch_id`, `order_events.actor_user_id`, or `order_items.menu_item_id` (advisor unindexed FKs). `deliveries.order_id` is unique (1 delivery per order). `delivery_fee_collections.delivery_id` is intentionally non-unique (multiple partial collections approved by D3B-06; final concurrency/correction design unresolved). Nine unused indexes were reported by advisor, reflecting the empty operational tables rather than proving they are unnecessary.

### 5.4 Enum inventory (VERIFIED exact labels)

| Enum | Labels |
|---|---|
| `availability_override_type` | `available`, `unavailable` |
| `delivery_payment_method` | `cash`, `bank_transfer` |
| `delivery_status` | `unassigned`, `assigned`, `accepted`, `picked_up`, `delivered`, `failed`, `cancelled` |
| `order_status` | `pending_payment`, `paid`, `accepted`, `preparing`, `ready_for_pickup`, `picked_up`, `delivered`, `cancelled`, `refunded` |
| `payment_status` | `pending`, `successful`, `failed`, `partially_refunded`, `refunded` |
| `user_role` | `customer`, `admin`, `vendor_staff`, `rider` |
| `vendor_status` | `draft`, `active`, `paused`, `suspended` |

### 5.5 Functions and triggers (VERIFIED catalog)

| Object | Definition summary | ACL / runtime evidence |
|---|---|---|
| `private.has_role(required_role user_role) → boolean` | `SECURITY DEFINER`, `STABLE`, `search_path = ""`; queries `private.user_roles`. | Execute: `postgres`, `authenticated` only. Runtime simulated: admin claim → `true`; synthetic customer claim → `false`; `service_role`/`anon` denied (schema permission). |
| `public.is_current_user_admin() → boolean` | `SECURITY INVOKER`, `STABLE`, `search_path = ""`; calls `private.has_role('admin')`. | Execute: `postgres`, `authenticated` only. Runtime REST as `anon`: `401`/`42501`; simulated admin = `true`; synthetic customer = `false`; `service_role` denied. |
| `public.set_updated_at() → trigger` | `SECURITY INVOKER`, `VOLATILE`, `search_path = ""`; sets `NEW.updated_at = now()`; attached `BEFORE UPDATE` on `deliveries`, `menu_items`, `orders`, `payments`, `profiles`, `vendor_branches`, `vendors`. | ACL default (PUBLIC execute), but runtime direct call fails `0A000` trigger-functions-only-as-triggers. |
| `public.rls_auto_enable() → event_trigger` | `SECURITY DEFINER`, `VOLATILE`, `search_path = pg_catalog`; runs `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`; invoked by `ensure_rls` DDL event trigger. | Execute: `postgres` only. |

**Triggers:** `set_updated_at` `BEFORE UPDATE` on 7 tables (`deliveries`, `menu_items`, `orders`, `payments`, `profiles`, `vendor_branches`, `vendors`). No trigger writes `order_events`; no trigger maintains `auth.users`/`profiles` sync; no trigger on `order_items`, `order_events`, `delivery_fee_collections`, `vendor_hours`, `food_categories`, `menu_item_schedules`, `availability_overrides`, or `riders` (those tables have no `updated_at` column). **Event trigger:** `ensure_rls` after DDL commands automatically enables RLS on newly created public tables (`F-21`).

### 5.6 Migrations and absent database objects (VERIFIED)

- **Migration history present only in the live database:** `20261216134814 comida_initial_schema`; `20261219064928 enable_rls_on_private_user_roles`; `20261219110817 add_current_user_admin_check`. No matching SQL migration files or `supabase/` config directory exist in the workspace (`F-07`).
- **No views or materialized views**, **no `api` schema**, no owner-executed curated catalog views (`F-16`, `F-30`).
- **No geospatial objects:** no PostGIS extension, no `geography`/`geometry` columns, no GiST index; only `vendor_branches.latitude`/`longitude` `double precision` with range checks; `orders` has no delivery coordinates (`F-16`; UNVERIFIED extension availability per Phase 3A/3C; live catalog shows not installed).
- **No financial/operations objects:** no `refunds`, `payment_events`, `idempotency_keys`/idempotency table, vendor payable ledger/balances, payouts, financial adjustments, reconciliation history, notifications/outbox, audit logs, delivery zones/service areas, platform settings, or guest access token table/column (`F-15`, `F-16`).
- **No order/payment RPCs or Edge Functions:** no `create_order`, `place_order`, `transition_order`, `assign_rider`, `verify_payment`, `handle_paystack_webhook`, `get_catalog`, or `search_vendors`; 0 deployed Edge Functions; no storage buckets (`F-10`, `F-15`, `F-20`).
- **No realtime publication tables** and no realtime client usage; no storage policies/buckets.

---

## 6. Integrations, infrastructure, and configuration

### 6.1 Integration inventory (VERIFIED; absence confirmed by source/config/catalog inspection)

| Integration / capability | Current state | Classification / evidence |
|---|---|---|
| Supabase Auth | **Implemented** in frontend for admin only: email/password + Google OAuth; session via `getUser()`; admin check via `rpc("is_current_user_admin")`. | VERIFIED (`src/context/AuthContext.jsx`, `src/components/admin/AdminLogin.jsx`; F-05). Auth settings as §3.1. |
| Supabase PostgREST (database) | **Implemented** only for `Vendors.jsx` reads/writes (`vendors`, `vendor_branches`); public storefront makes no Supabase calls. | VERIFIED (`src/lib/supabase.js`, `src/pages/admin/Vendors.jsx`; F-02, F-06). |
| Supabase Storage | Not used; 0 buckets, 0 objects; no storage code in frontend or policies. | VERIFIED (`storage.buckets` empty; F-20). Image URLs are either hard-coded remote Unsplash or vendor logo/cover URL fields (unused in live UI beyond storage of URL values). |
| Supabase Realtime | Not used; no publication tables; no client realtime code. | VERIFIED (`pg_publication_tables` empty; F-20). |
| Supabase Edge Functions | **Approved target for Paystack/refunds/notifications (D3B-05)** but **0 deployed**; no `supabase/functions` directory/config in workspace. | VERIFIED absent; D3B-05 approved; service_role gap blocks data access (F-10, F-20, SEC-01). |
| Paystack | No SDK, no keys, no endpoint, no initialization/webhook/verify/refund code, no Edge Function, no payment secrets in frontend. `payments.provider` defaults to text `'paystack'` only. | VERIFIED absent (F-10, F-15; PAY-01). R1/R7/R9 constraints preserved: no payment secret in frontend; online total excludes delivery fee. |
| Email/SMS/WhatsApp notifications | No provider code, keys, templates, outbox, or worker. | VERIFIED absent (F-10, F-16; R18/U-B06). |
| Maps/geocoding/location services | No maps SDK, geocoding provider, or distance calculation; storefront "location" is local UI state only; branch lat/long exist as plain numeric columns. | VERIFIED absent (F-10, F-16; U-T03). |
| External images | Unsplash images used by public storefront via `heroImage` URL builder; service worker caches only allowlisted Unsplash responses with caps/expiry and response checks. | VERIFIED (`src/pages/Storefront.jsx`, `src/lib/heroImage.js`, `src/sw.js`; F-09). |
| Fonts | Self-hosted font files in `public/fonts` preloaded by `index.html` and precached by service worker. | VERIFIED (F-09). |
| Analytics/monitoring/error tracking | None in source/config. | VERIFIED absent (F-10, F-16). |
| Deployment / hosting / CI | No Vercel/Netlify/GitHub Actions/Docker/other deployment config; no `.github`; no CI scripts. | VERIFIED absent (F-07, F-08). |
| Source control | Working directory is **not a git repository** (no `.git`); `dist/` build artifacts are present in workspace; no branch/commit history to verify provenance. | VERIFIED (F-08). |
| Migration source of truth | No SQL migration files, no `supabase/config.toml` or CLI directory in workspace; live DB has 3 migration-history rows. | VERIFIED absent in workspace (F-07). |
| Backup/DR, DB region, log retention, platform config | Not exposed by read-only tools used. | **UNRESOLVED** evidence limit (F-26). |

### 6.2 Network and secret boundary

- **Browser network destinations in source:** Supabase Auth/REST URL (from `VITE_SUPABASE_URL`), Unsplash image host via hard-coded image URLs, same-origin `/manifest.webmanifest?comida_probe=...` connectivity probe, and static asset/font loads. No calls to Paystack, maps, email/SMS, analytics, or arbitrary third parties exist (`F-10`).
- **Environment variables:** `.env` exists locally with only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` names. Values were not printed, copied into docs, or committed into any output. Both are Vite client-exposed `VITE_` variables; the publishable key is intended for client use but is still not reproduced here. No `.env.example` exists (`F-07`).
- **No payment secret / service-role key in workspace:** R9 compliant currently because no payment integration exists; `src/lib/supabase.js` only knows the publishable key and throws if either env var is missing. The existing Edge Function/service-role role gap is database-side (`F-20`); no `service_role` key was located or used (`F-26`).
- **Service worker security:** non-GET requests and Supabase/sensitive paths are `NetworkOnly`; no API responses are cached; admin chunks excluded from precache; admin offline navigation fallback is static `admin-offline.html`; cached content is limited to app shell/assets and bounded Unsplash images (`F-09`). Proposed additions: add `api.paystack.co` to `NetworkOnly` and define checkout offline UX (PROPOSED, not implemented; Phase 3A §6.13).

---

## 7. Security and integrity assessment (summary)

Detailed evidence and dispositions are in `sad-current-state-findings.md` (`F-18`–`F-26`). This section summarizes verified security posture, positive controls, and gaps.

### 7.1 Positive controls already present (VERIFIED)

| Control | Verified evidence |
|---|---|
| RLS enabled on every public table and `private.user_roles` | Catalog `pg_class.relrowsecurity` true for all 15 public tables; RLS enabled on private table. `FORCE ROW LEVEL SECURITY` false on all public tables (owner can bypass; normal app roles are not table owners). |
| Admin role check centralized through `private.has_role('admin')` | 14 admin ALL policies call the helper; 29 policy count; helper is `SECURITY DEFINER`, `STABLE`, `search_path = ""`, execute restricted to `postgres`/`authenticated`; wrapper `is_current_user_admin` is invoker. |
| No `anon` write privileges/policies | `anon` has SELECT only on 6 catalog tables; no INSERT/UPDATE/DELETE grants; no anon write policies. Runtime REST reads on 9 protected tables returned `401`/`42501`. |
| `service_role` least privilege at privilege layer | Only `TRUNCATE, REFERENCES, TRIGGER` on public tables; no DML; not superuser; no login. This is currently a blocker for Edge Functions but is a least-privilege starting point that should not be casually replaced with broad grants (D3B-05). |
| Auto-RLS event trigger | `ensure_rls` / `rls_auto_enable()` automatically enables RLS on new public tables. |
| No payment secret in client code | Only publishable key env var used; no Paystack keys/secret/service-role key found (values not printed). |
| PWA network-only/sensitive-path discipline | Supabase/sensitive paths and non-GET requests NetworkOnly; no API cache; bounded image cache; explicit SW update activation. |
| Client route guard is not the only DB control | Admin actions additionally enforced by RLS admin policies at the database; client guard is UX only. |

### 7.2 Verified security and integrity gaps

| # | Gap / finding | Classification | Baseline / blocker | Audit finding |
|---|---|---|---|---|
| 1 | Public `menu_items` and `menu_item_schedules` policies omit branch activity and vendor–branch equality; inactive-branch or mismatched-branch rows could be exposed; `menu_items.branch_id` nullable with independent FKs; no branch-scoped uniqueness | **VERIFIED** definition | SEC-02; R14; D3B-03; C-06 | F-13, F-18 |
| 2 | `anon` base-table SELECT on 6 catalog tables returns whole rows, exposing vendor `phone`/`whatsapp_phone`, branch `latitude`/`longitude`, address/delivery notes when rows are publicly visible; `availability_overrides` has no public policy so availability must be server-mediated | **VERIFIED** definition | SEC-02; R11, R14 | F-18, F-19 |
| 3 | `service_role` has `BYPASSRLS=true` but **no DML grants** on any public table, no `private` schema usage, and no execute on helpers; `SELECT public.vendors` and zero-row INSERT/UPDATE/DELETE as `service_role` fail `42501` | **VERIFIED** catalog + simulated runtime | SEC-01, PAY-03; D3B-05; U-T08 | F-20 |
| 4 | Guest checkout schema incompatible: `orders.customer_id NOT NULL → auth.users`; no `customer_email`, delivery coordinates, guest retrieval token, or `create_order`/idempotency/rate limits | **VERIFIED** definition | SEC-05; R10, R12; D3B-01, D3B-02; C-07 | F-12 |
| 5 | No admin MFA, no admin audit table/log, open public signup (`disable_signup:false`) with no onboarding, leaked-password protection disabled; `profiles` has own-row policies only (no admin policy or delete policy) | **VERIFIED** settings/catalog/advisor | SEC-06, SEC-08; F-22, F-23, F-24 | F-22, F-23, F-24 |
| 6 | `delivery_fee_collections` lacks `delivery_id` index, rider/collector attribution, collection status, bank-transfer verification evidence, and total-cap concurrency enforcement; no correction/reversal/reconciliation model; partial collections approved by D3B-06 but details unresolved | **VERIFIED** schema gaps + **UNRESOLVED** policy | SEC-09; R3, R17; D3B-06; U-B01/U-T12/U-T13 | F-14, F-31 |
| 7 | Financial/audit/notification objects absent: no `refunds`, `payment_events`, idempotency ledger, payable ledger, payouts, adjustments, reconciliation history, outbox, audit log, platform settings, delivery zones | **VERIFIED** absence | PAY-01, PAY-04, PAY-05, PAY-08; R15–R18 | F-15, F-16 |
| 8 | No Paystack integration and no manual-payout confirmation from Paystack; no refund policy | **VERIFIED** absence + **UNRESOLVED** external approval | PAY-02; R16; U-B02/U-B03 | F-10, F-15, F-29, F-31 |
| 9 | Proposed catalog-view owner/RLS arrangement + `api` schema + `NOLOGIN` role + `security_barrier` semantics are untested; PostGIS availability/enablement is unverified | **PROPOSED / UNRESOLVED** | SEC-03; C-11/C-14; U-T04/U-T17; F-30 | F-30, F-31 |
| 10 | Non-atomic admin vendor creation (two browser requests + client compensating delete); only admin role enforced; no branch-scoped staff permissions (intentionally excluded MVP by D3B-04) | **VERIFIED** source/DB | R8, D3B-04; F-06 | F-06 |
| 11 | Advisors: 12 tables with multiple permissive policies for `authenticated` SELECT; 6 unindexed FKs; 9 unused indexes; private no-policy info; leaked-password protection warning | **VERIFIED** advisor output | F-24 | F-24 |
| 12 | Evidence limits: authenticated browser/app tests not run; inactive/mismatched branch leak not runtime-demonstrated due to no fixture rows; BRD absent; external platform settings opaque | **VERIFIED** evidence limit / **UNRESOLVED** | SEC-04; F-25–F-28 | F-25, F-26, F-27, F-28 |

### 7.3 Runtime tests executed (detail and results in companion `sad-current-state-findings.md` §2)

- **Anonymous REST (publishable key as `anon`):** 6 catalog table requests (`vendors`, `vendor_branches`, `vendor_hours`, `food_categories`, `menu_items`, `menu_item_schedules`) returned `200` with `Content-Range: */0`; 9 protected tables (`profiles`, `availability_overrides`, `orders`, `order_items`, `order_events`, `payments`, `riders`, `deliveries`, `delivery_fee_collections`) returned `401` with PostgREST code `42501 permission denied for table`; `POST /rpc/is_current_user_admin` returned `401/42501 permission denied for function`; `POST /rpc/has_role` returned `404/PGRST202` (not exposed in public schema cache); REST root returned `401`.
- **Simulated DB `anon` (read-only transaction):** counts of `vendors`, `vendor_branches`, `vendor_hours`, `food_categories`, `menu_items`, `menu_item_schedules` all `0` (predicate filters draft vendor; duty to note no active rows exist); `SELECT public.orders` and `SELECT public.profiles` fail `42501`; `public.is_current_user_admin()` denied; `private.has_role` denied on schema.
- **Simulated DB `authenticated` with synthetic non-existent customer `sub` / role claim (read-only):** `is_current_user_admin() = false`; visible rows 0 on orders/order_items/payments/profiles/riders/vendors; no error; demonstrates customer claim has read-only RLS path and sees no other data in empty DB. This is not an authenticated app session.
- **Simulated DB `authenticated` with existing admin role's UUID claim (read-only):** `private.has_role('admin') = true`, `is_current_user_admin() = true`; sees 1 vendor, 1 branch, 0 orders/profiles/overrides; direct `SELECT private.user_roles` fails `42501 permission denied for table user_roles` (helper-only access works). No PII or user id printed.
- **Simulated DB `service_role`:** `SELECT public.vendors` fails `42501`; zero-row `INSERT`/`UPDATE`/`DELETE` probes in explicit rollback-only transactions fail `42501` on `public.vendors` (no rows changed); `public.is_current_user_admin()` denied; `private.has_role` denied on schema; `has_table_privilege` confirms only `TRUNCATE = true` among tested privileges. `set_updated_at()` direct call fails `0A000` (trigger-only).

### 7.4 Integrity and data-model risks

- **Branch/menu integrity** cannot be enforced by current schema: `menu_items.branch_id` nullable + independent `vendor_id` FK allows vendor/branch mismatch; schedules inherit item only; overrides may be branch-only or item-only; no precedence logic/timezone field; `vendor_hours` has one row per weekday per branch (`UNIQUE(branch_id, weekday)`) with no explicit timezone; schedule/override timezone and overlap resolution remain **UNRESOLVED** (D3B-07; F-13, F-31).
- **Order totals:** `orders.online_total_kobo` generated as `food_subtotal_kobo + service_fee_kobo` correctly excludes `delivery_fee_kobo` (consistent with R1/R2/R4/R17); `service_fee_kobo` default `50000` has no fee-configuration table; `order_items.line_total_kobo` generated as `unit_price_kobo * quantity`; `orders` has no branch-specific price snapshot beyond order item `unit_price_kobo`/`item_name` and no menu item branch id. Server-side validation of vendor/branch/item/price/availability at order creation is absent (no create function) (F-12, F-13, F-15).
- **Payment/order state integrity:** enums contain full statuses, but no transition function/constraints restrict transitions; `order_events` exists but nothing writes it automatically; no `actor_type`; no idempotency/replay ledger beyond `payments.provider_reference` unique (nullable) and no webhook table (F-15).
- **Delivery data:** one delivery per order enforced by UNIQUE `deliveries.order_id`; delivery fee totals only compare per-collection amount ≥ 0; no sum ≤ delivery fee enforcement, no concurrency-safe cap, no correction/reversal, no attribution; `confirmed_by_rider` boolean default false and free-text `notes` only (F-14; D3B-06).
- **Hard-coded/prototype values:** storefront ₦500 service fee display matches DB default `50000` but both are hard-coded/static until `platform_settings` (PROPOSED) exists; storefront demo data (6 meals, 3 vendors) is not sourced from DB (F-02, F-03, F-16).

---

## 8. Technical debt and baseline incompatibilities

### 8.1 Baseline compatibility snapshot (approved R1–R18 and D3B-01–D3B-08; full traceability in findings doc §3)

| Baseline item | Current-state assessment | Classification of gap |
|---|---|---|
| R1 online total = food subtotal + flat ₦500 service fee only | UI displays ₦500; DB generated `online_total_kobo = food_subtotal_kobo + service_fee_kobo`; no online payment flow | Structure partially aligned; payment flow absent (VERIFIED gaps) |
| R2 delivery fee offline, cash/bank transfer | UI note and enum `delivery_payment_method` align; no recording flow in UI/API; schema partial | Aligned requirement; implementation absent (VERIFIED) |
| R3 delivery fee recorded after collection with method/amount/timestamp/rider confirmation | Table has method/amount/collected_at/confirmed_by_rider; no rider attribution, status, evidence, UI/RPC | Partial schema; gap VERIFIED |
| R4 flat service fee per order, currently ₦500 | DB default and UI constant; no settings table | Gap VERIFIED |
| R5 order belongs to one vendor and one branch | `orders.vendor_id` + `branch_id` both NOT NULL; no DB constraint tying branch to vendor; no order creation | Partial schema; gap VERIFIED |
| R6 initial market Owerri, Imo, Nigeria | Branch defaults city Owerri/state Imo/country Nigeria; no enforcement | Mostly aligned (VERIFIED) |
| R7 Paystack payment provider | No integration; only `payments.provider` default text `'paystack'` | Implementation absent (VERIFIED) |
| R8 admin-operated vendor onboarding | `Vendors.jsx` admin create/toggle only; no branches editing; client guard + RLS admin policies | Partial implementation (VERIFIED) |
| R9 no payment secret in frontend | Only publishable key env var; no Paystack integration/secrets | Compliant currently (VERIFIED) |
| R10 guest checkout mandatory; no artificial auth users | No checkout; `orders.customer_id NOT NULL`; no email field | Incompatible/absent (VERIFIED; blocker) |
| R11 geospatial discovery; PostGIS recommended | No PostGIS/geospatial columns/index/RPC; plain lat/long only | Implementation absent; platform availability UNRESOLVED |
| R12 discovery vs delivery location separate; delivery point confirmed at checkout & stored | No coordinates or delivery location on orders; no checkout | Implementation absent; schema PROPOSED/UNRESOLVED |
| R13 serviceability independent of proximity; branch radius/zone + delivery fee | No radius/zone/fee-config schema or validation | Implementation absent; model UNRESOLVED |
| R14 branch-specific menu support/DB-enforced integrity | `menu_items.branch_id` nullable/independent FK; public policy omits branch; schedules/overrides branch gaps | Incompatible/incomplete (VERIFIED; blocker) |
| R15 manual vendor settlement; no auto split | No ledger/payout/reconciliation objects or UI | Implementation absent (VERIFIED) |
| R16 auditable financial records; no commission; payable basis food subtotal; refunds/adjustments; Paystack confirmation | No financial objects; no refund policy; Paystack confirmation not obtained | Absent + UNRESOLVED external/policy |
| R17 delivery fee collection offline, cash/bank transfer, rider records, bank transfer verified against actual credit, partials possible | No rider capture path; no verification evidence; partials allowed by schema (no unique); D3B-06 resolves multiple partials but concurrency/corrections unresolved | Partial schema + policy UNRESOLVED |
| R18 MVP scope/exclusions | Storefront/PWA/admin vendor slice exist; checkout/Paystack/dispatch/payout/notifications absent; deferred vendor dashboards/staff/rider app/tracking not built | Baseline-aligned gaps (VERIFIED) |
| D3B-01 guest checkout mandatory, contact details retained, no artificial auth users; secure retrieval unresolved | Blocked by schema; no checkout; retrieval UNRESOLVED | Gap + UNRESOLVED |
| D3B-02 required contact/delivery fields, snapshot, separate discovery/delivery coords, server validation, no email verification at checkout | No checkout; `orders` has name/phone/address/instructions but no email/coords; email confirm setting applies to auth only; validation absent | Gap |
| D3B-03 branch-specific menu, branch pricing/availability/stock, cart branch identity, server validation | Cart can mix vendors/no branch; schema/policy gaps; no server validation | Incompatible (VERIFIED) |
| D3B-04 branch-scoped staff permissions post-MVP, excluded MVP | No vendor membership/policy; `vendor_staff` enum label exists unused; no vendor dashboards | Aligned (extension point only; VERIFIED) |
| D3B-05 Edge Functions approved for Paystack/webhooks/refunds/notifications; service_role DML gap unresolved, no broad grant/workaround approved | 0 Edge Functions; service_role no DML/private usage | Implementation absent + blocker (VERIFIED) |
| D3B-06 multiple partial delivery-fee collections, mixed methods, fields/cap/bank verification, concurrency/corrections unresolved | Table allows multiple rows (no unique; `delivery_id` unindexed) but lacks required fields/enforcement | Partial schema + UNRESOLVED design |
| D3B-07 weekly branch schedule + overrides precedence, item availability, server validation; timezone/overlap/race unresolved | `vendor_hours` exists (unique branch+weekday); schedules per item no branch/timezone; overrides exist no precedence; no resolution RPC | Partial schema + UNRESOLVED |
| D3B-08 branch radius/service zone/fee config; proximity not eligibility; server revalidation before payment; geometry/fee model unresolved | No zone/radius/fee schema or validation; plain coordinates | Absent + UNRESOLVED |

### 8.2 Technical debt inventory (VERIFIED unless noted)

| Area | Debt / gap | Impact |
|---|---|---|
| Frontend structure | `Storefront.jsx` is a large single component with hard-coded data and all cart/search/toast state local; no API/service layer, no state persistence beyond memory; no TypeScript | Rework needed before real catalog/checkout; reuse UI patterns only. |
| Frontend admin | Only vendors/branches partial CRUD; five sidebar links unbuilt; client-only guard; no error/loading patterns evidenced across larger admin surface | Admin MVP workflows (menu, orders, dispatch, payout) absent. |
| Dependencies | Caret ranges (`vite ^6.0.5` resolved `6.4.6`); no lockfile-driven verification in CI; no npm audit/SBOM evidence; `workbox` transitive | Routine dependency hygiene; no CI. |
| Tooling | Only `dev`, `build`, `preview` scripts; no test, lint, typecheck, format scripts; no test files found | No automated regression/RLS test harness (SEC-04). |
| Source/deploy | Not a git repository; `dist/` artifacts checked into workspace (not git); no deployment config; no `.env.example`; no SQL migrations/`supabase/` config in workspace | Reproducibility/provenance/drift risk; live DB only source of schema. |
| Database schema evolution | 3 migrations recorded live but no local migration files; no schema diff baseline; `FORCE RLS` false; `profiles` no admin policy; multiple permissive SELECT policies warned by advisor; 6 unindexed FKs | Drift and security-review friction; additive migrations required for approved changes (none implemented). |
| Data model debt | `orders.customer_id NOT NULL`; no `customer_email`; no delivery coords; nullable `menu_items.branch_id`; independent vendor/branch FKs; schedules no branch/timezone; overrides no precedence; delivery_fee_collections missing attribution/status/evidence; payments no event/idempotency ledger; no financial/audit tables | Blocks multiple approved requirements/decisions; detailed in §5/§7. |
| PWA future gap | `api.paystack.co` not in NetworkOnly list; no checkout-specific offline handling; update UX prompt-based requires explicit activation | PROPOSED additions; not yet implemented. |
| Admin security | No MFA, no admin audit trail; open signup; leaked-password protection disabled; admin role assignment only via DB (`private.user_roles`) with no admin UI/provisioning | Hardening required before production. |
| Testing/evidence | No automated RLS tests; runtime verified only for anonymous REST + simulated DB roles/claims; no authenticated app session tests | SEC-04 evidence limit; recommend Step 0 harness. |

### 8.3 Scope guardrails preserved (do not reopen approved decisions)

- **D3B-04 approved 23 Dec 2026:** branch-scoped staff permissions/vendor staff accounts are **post-MVP and excluded from MVP requirements**; `user_role` enum's `vendor_staff` value and the absence of membership tables/policies are extension points, not a mandate to implement staff accounts now.
- **D3B-05 approved 23 Dec 2026:** Edge Functions are the approved execution environment for Paystack initialization/webhooks/refunds/notifications, but the `service_role` privilege gap is **unresolved** and **no broad DML grant or particular workaround is approved**.
- **Approved constraints:** guest checkout mandatory; no artificial auth users; discovery vs delivery coordinates separate; no vendor commission; manual settlement; no auto Paystack split at checkout; delivery fee excluded from Paystack; flat ₦500 service fee; no payment secret in frontend; Owerri market; preserve accepted PWA/UI/performance/security behavior (R1–R18, D3B-01–D3B-08; Phase 3C Rev 3 R3.1).
- **Approved baseline document status:** Phase 3C Revision 3 approval does **not** promote proposed schemas, SQL, RPCs, role/privilege designs, PostGIS designs, or other technical proposals to approved implementation specifications, and does not authorize implementation (Phase 3C Rev 3 R3.1). Historical Phase 3B provenance limitation remains explicit (`F-28`).

---

## 9. Reuse recommendations (PROPOSED — no implementation performed)

### 9.1 Reuse as-is or with minimal extension

| Component / asset | Recommendation | Rationale / guardrail |
|---|---|---|
| React/Vite/Tailwind/React Router foundation (`src/main.jsx`, `index.html`, `vite.config.js`, build pipeline) | **Reuse** | Current toolchain builds; preserve accepted PWA/performance behavior; add tests/lint and lockfile discipline separately. |
| `BrandLogo`, `heroImage`, layout/theme CSS, visual storefront presentation | **Reuse** | Presentation layer is polished and does not embed business logic beyond demo content; replace hard-coded data bindings. |
| PWA service worker architecture (`src/sw.js`, `PwaManager`, offline fallbacks, Workbox config) | **Reuse and extend** | Strong cache boundaries (Supabase/sensitive NetworkOnly, no API cache, admin online-only, bounded Unsplash). Add `api.paystack.co` NetworkOnly and checkout offline handling as PROPOSED when payment work starts; preserve explicit update prompt. |
| Supabase browser client pattern (`src/lib/supabase.js`) using only publishable env key | **Reuse** | Correctly avoids service-role/payment secrets in browser; continue no-secret frontend rule (R9). |
| Admin auth pattern (`AuthContext` `getUser()` + `rpc("is_current_user_admin")`, `ProtectedAdminRoute` as UX guard) | **Reuse with hardening** | Server RLS is the real boundary; add admin MFA/audit and test authenticated app flows; do not treat client guard as authorization. |
| Existing schema domain model (15 public tables, 7 enums, `private.user_roles`/`has_role`, `set_updated_at`, auto-RLS trigger) | **Reuse as migration baseline** | Preserve approved naming/role structure; add constraints/tables/grants only via reviewed migrations; do not discard existing enums/relationships. |
| `Vendors.jsx` Supabase query pattern (nested branch select, admin RLS use) | **Reuse selectively** | Reuse data-access shape, but replace non-atomic vendor+branch creation and expand branch management with server-validated atomic operations. |

### 9.2 Reuse only after redesign

| Component / behavior | Current limitation | Proposed direction (PROPOSED; not approved implementation) |
|---|---|---|
| `Storefront.jsx` data/cart/checkout | Hard-coded 6 meals/3 vendors, vendor-mixing cart, no branch identity/persistence, demo checkout toast | Keep visual components, replace data with branch-aware catalog boundary; build guest checkout with server validation; do not create guest auth users. |
| Admin CRUD surface | Only vendor create/status toggle; non-atomic two-step write; unbuilt menu/order/dispatch routes | Expand admin workflows only after RLS/privilege baseline, atomic vendor+branch operations, and audit/MFA design. |
| Public catalog exposure | Base-table `anon` SELECT + branch-policy defect + whole-row sensitive fields | Evaluate curated view/API boundary with branch-correct predicates and minimal columns; test platform capability and negative cases before reliance (PROPOSED, untested). |
| Delivery/payment/admin schema | Missing guest fields, branch integrity, delivery attribution, payment events, ledger, refunds, notifications, settings | Additive schema/migration design and constraints per approved baseline and open-decision outcomes; keep partial collections possible pending final D3B-06 concurrency design. |
| `service_role` usage for Edge Functions | No DML/private access; `BYPASSRLS` does not grant privileges | Evaluate least-privilege remedy options explicitly (dedicated role, explicit grants, security-definer RPC) with security review; broad DML grant not approved. |

### 9.3 Do not reuse or assume

- Do **not** reuse demo storefront arrays/fee constant as production data/configuration; do not rely on a UI constant or DB default as fee-configuration source (`F-02`, `F-16`).
- Do **not** use `ProtectedAdminRoute` as the only admin authorization control (`F-04`).
- Do **not** bypass/disable RLS or grant broad `service_role` DML as an undocumented workaround; D3B-05 explicitly rejects broad grant/workaround approval (`F-20`).
- Do **not** enable anonymous Supabase Auth users to simulate guest checkout; D3B-01/R10 prohibits artificial auth users (`F-23`).
- Do **not** implement vendor staff accounts, branch-scoped staff permissions, vendor dashboards, rider app, customer tracking, native apps, automated dispatch/settlement, or Paystack split at checkout in MVP (R18, D3B-04, PAY-06).
- Do **not** cache API/payment responses in the service worker or remove non-GET/sensitive-path `NetworkOnly` protections (`F-09`).

---

## 10. Unresolved questions, dependencies, and open items

### 10.1 Source and provenance dependencies

| ID | Item | Status / required action |
|---|---|---|
| F-27 | **Comida BRD v1.0 not located** in workspace, docs, Downloads, shallow home search, or available session record | **UNRESOLVED.** Locate and supply/confirm the approved BRD v1.0 before the SAD is finalised, or explicitly record its unavailability. No BRD wording invented in this audit. |
| F-28 | Historical formal Phase 3B documents/ADRs/approval records remain missing; approved Phase 3B Decision Reconciliation and Approval Record (23 Dec 2026) and approved Phase 3C Revision 3 are the current baseline | **RESOLVED AS BASELINE, PROVENANCE LIMITATION REMAINS.** Do not claim historical Phase 3B sources recovered; preserve provenance statement. |
| — | Workspace `docs/phase-3/architecture-source-inventory.md` is Phase 3C Revision 1; Revision 2/3 approved copies are in `/home/micheal1717/Downloads/` | Recorded as reference-baseline fact; workspace file not modified. |

### 10.2 External and platform verifications required before implementation (UNRESOLVED / PROPOSED)

- **Paystack manual vendor-payout approval** under Comida's merchant arrangement; account/currency/webhook secret ownership; refund policy/approval workflow (U-B02, U-B03; PAY-02; R16). Not verified in this audit (`F-29`).
- **PostGIS availability/enablement** on target Supabase instance; geography/GiST/schema design (C-11; U-T04; R11–R13). Live catalog shows PostGIS absent; enabling is PROPOSED and not performed (`F-30`).
- **Target-platform catalog-view capability:** dedicated `NOLOGIN` view-owner role, owner-role RLS policies, `api` schema PostgREST exposure, column grants, `security_barrier` behavior, and negative tests (SEC-03; C-14; U-T17). Proposed design untested (`F-30`).
- **Least-privilege `service_role`/Edge Function database access strategy:** explicit grants vs dedicated role vs security-definer RPC; no broad DML grant/workaround approved (D3B-05; SEC-01; U-T08; F-20).
- **Authenticated application runtime verification:** login/role tests, admin MFA/audit configuration, OAuth redirect allowlist/rate limits/SMTP settings (SEC-04; F-26).
- **Supabase backup/DR, region, log retention, platform configuration**; no read-only evidence collected. Treat as UNRESOLVED SAD dependencies.

### 10.3 Approved baseline open business/technical items preserved (from Phase 3C Rev 3 §7; status remains UNRESOLVED)

| ID | Open item | Relevance to current state |
|---|---|---|
| U-B01 | Partial delivery-fee collections permitted vs single collection (D3B-06 now explicitly permits multiple partials; concurrency/correction/reconciliation still open) | Current `delivery_fee_collections` non-unique `delivery_id` is consistent with partials, but attribution/status/evidence/cap enforcement missing. |
| U-B02 | Refund policy/approval workflow/full vs partial/allocation/reconciliation | No refunds table/policy/UI; `payment_status` includes refund states but no refund record. |
| U-B03 | Paystack approval manual payout; account/currency/webhook secret ownership | No Paystack integration; external blocker. |
| U-B04 | Vendor verification documents/approval criteria/evidence retained | No vendor verification fields/documents/storage buckets. |
| U-B05 | Serviceability rules: radius vs polygons; default radii; flat vs distance-band fee | No zones/radius/fee-config schema. |
| U-B06 | Notification channels/providers and receipt template content | No notification/outbox/provider code. |
| U-B07 | Data retention/privacy policy for orders, guest contact, phone, addresses, coordinates; deletion/export/anonymisation; consent wording; legacy rows | No retention/privacy implementation; guest PII flow absent. |
| U-B08 | Whether vendor-wide menu items required (`branch_id NOT NULL` recommendation conditional) | Current `menu_items.branch_id` nullable; independent FKs; delete semantics `SET NULL`; unresolved. |
| U-B09 | Admin sub-roles needed beyond `admin` | Single admin role policy model; no sub-role tables/policies. |
| U-B10 | Rider payment model beyond recording collected delivery fees | No rider ledger/commission model; `riders` table only. |
| U-B11 | Minimal MVP analytics scope | No analytics tables/code; admin dashboard static. |
| U-T01 | Guest access/retrieval mechanism if needed (token design/hash/expiry; not order id/number) | No guest token/table; D3B-01 retrieval unresolved. |
| U-T02 | Guest checkout exposure path (`anon` RPC vs Edge Function), rate limiting/abuse/bot mitigation | No create-order path/function/Edge Function. |
| U-T03 | Branch radius/fee schema and coordinate capture/map pin/provider/legacy rows | No maps/geocoding or delivery coordinate capture. |
| U-T04 | PostGIS migration mechanics and availability | PostGIS not installed; existing lat/long plain numeric. |
| U-T05 | Composite FK delete semantics for branch menu vs `ON DELETE SET NULL` | Current `menu_items.branch_id` `ON DELETE SET NULL`; `branch_id` nullable. |
| U-T06 | Availability resolution combining schedules/overrides/branch activity server-side | No availability RPC/view; `availability_overrides` no public policy; schedules lack branch/timezone. |
| U-T07 | Vendor payable ledger design/append-only vs balance/adjustment/reconciliation/admin trail | No ledger/payout/adjustment/reconciliation tables. |
| U-T08 | Production `service_role`/Edge Function privilege design | Current `service_role` lacks DML/private usage; unresolved blocker. |
| U-T09 | Idempotency storage/key retention | No idempotency table; only `payments.provider_reference` unique nullable. |
| U-T10 | Refund data model/partial refund reconciliation | No refunds table; payment enum has refund states only. |
| U-T11 | Notification outbox/worker/retry/logging | No outbox/worker/notifications. |
| U-T12 | Rider collection capture mechanism (admin vs rider-facing path); rider attribution | No capture UI/RPC; no attribution column. |
| U-T13 | Bank-transfer verification evidence/notes when rider verifies actual account credit | Only free-text `notes` and `confirmed_by_rider` boolean; no structured evidence/verifier/timestamp. |
| U-T14 | Menu modifier/options need and concurrency (`orders.version` etc.) | No modifiers/options tables; no version columns. |
| U-T15 | Storage/upload moderation and analytics storage/query approach | No storage buckets; no analytics. |
| U-T16 | Native/BFF strategy (post-MVP) | Not started; out of MVP scope. |
| U-T17 | Catalog view owner role/privileges/PostgREST `api` exposure tests | Proposed only; no `api` schema/views/owner role. |
| U-T18 | Delivery-location storage/validation/precision/zone geometry/retention/backfill | No order delivery coordinates/location column; unresolved design. |
| D3B-05 outstanding | Least-privilege database access for Edge Functions; no broad DML grant approved | Service-role gap verified. |
| D3B-06 outstanding | Concurrency-safe cap, corrections/reversals, reconciliation | Schema lacks required fields/enforcement; approved rule is multiple partials. |
| D3B-07 outstanding | Schedule timezone, overlapping override precedence, checkout race handling | Schema lacks timezone/precedence/race controls. |
| D3B-08 outstanding | Service-zone geometry/default radii/fee formula/bands/exceptions | No schema/config/validation. |
| Phase 3A remaining | Remaining open business/technical questions incl. refund policy and Paystack manual payout confirmation | Unresolved; see §10.2/10.3. |

### 10.4 Technical design proposals not approved (do not treat as baseline)

The following are **PROPOSED** (from Phase 3A Revision 4.1/Phase 3C Rev 3 or suggested here) and are **not implemented** in the current state: owner-executed curated `api.v1_*` views with dedicated `NOLOGIN` owner role/column grants/owner-role RLS/`security_barrier`; nullable `orders.customer_id` and `orders.customer_email`; guest access token; `create_order`/`transition_order`/delivery-fee-collection/payout RPCs and illustrative SQL; PostGIS installation, `vendor_branches.location geography(Point,4326)` + GiST, branch radius/service-zone/fee schema, discovery/serviceability RPCs; `orders.delivery_location`; `menu_items.branch_id NOT NULL`/composite FK/delete semantics; vendor payable ledger/payout/refunds/payment_events/adjustments/reconciliation tables; `delivery_fee_collections` attribution/index/verification fields; notifications outbox; `platform_settings`; admin MFA/audit implementation; PWA `api.paystack.co` `NetworkOnly` and checkout offline handling; any specific `service_role` privilege remedy; RLS test harness implementation. A Phase 3C approval does not promote these to approved implementation specifications (Phase 3C Rev 3 R3.1).

---

## 11. Evidence register and change boundary

### 11.1 Primary evidence paths

| Area | Evidence path / method |
|---|---|
| Frontend source/config | `/home/micheal1717/comida-mvp/src/main.jsx`, `src/lib/supabase.js`, `src/context/AuthContext.jsx`, `src/components/admin/ProtectedAdminRoute.jsx`, `src/components/admin/AdminLayout.jsx`, `src/components/admin/AdminApp.jsx`, `src/components/admin/AdminLogin.jsx`, `src/components/admin/AdminDashboard.jsx`, `src/pages/admin/Vendors.jsx`, `src/pages/Storefront.jsx`, `src/components/PwaManager.jsx`, `src/components/OfflineNotice.jsx`, `src/components/BrandLogo.jsx`, `src/lib/useOnlineStatus.js`, `src/lib/heroImage.js`, `src/sw.js`, `src/index.css`, `public/offline.html`, `public/admin-offline.html`, `index.html`, `vite.config.js`, `README.md` |
| Dependencies/build | `package.json`, `package-lock.json`, `dist/` build output (index, sw.js, manifest) |
| Environment names only | `.env` (contains only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; no values recorded); no `.env.example` |
| Connected project reference | `opencode.json` (Supabase MCP project ref `epmlivecrrrptpxbexqr`) |
| Live database catalog | Supabase MCP read-only SQL against project `epmlivecrrrptpxbexqr`: schemas/tables/columns/constraints/indexes/enums/functions/triggers/policies/grants/extensions/migrations/auth aggregate counts/advisors (`pg_catalog`, `information_schema`, `pg_policies`, `role_table_grants`, `storage.buckets`, `auth.users` counts, `get_issues`) |
| Runtime REST/DB tests | Anonymous publishable-key REST `GET`/`HEAD`/RPC probes; read-only + rollback-only simulated DB role/claims SQL tests; results summarized in §7.3 and detailed in `sad-current-state-findings.md` §2 |
| Approved references | `docs/phase-3/architecture-discovery.md` (Phase 3A Rev 4.1); `/home/micheal1717/Downloads/comida-phase-3b-decision-reconciliation-record-approved.md`; `/home/micheal1717/Downloads/comida-phase-3c-architecture-source-inventory-revision-3.md`; workspace `docs/phase-3/architecture-source-inventory.md` (Rev 1, unmodified) |

### 11.2 Reference document hashes verified before authoring

| Document | SHA-256 |
|---|---|
| `docs/phase-3/architecture-discovery.md` | `5b914faae7e1a9f497aaecee8f9f8c154154908abe73d74f1fd3a71c2bfc0ad9` |
| `docs/phase-3/architecture-source-inventory.md` (workspace Rev 1, unchanged) | `659346f9462cfc7efb30f7c468c2e9f18de546b1538e0c237b702acaf9015c1b` |
| `/home/micheal1717/Downloads/comida-phase-3c-architecture-source-inventory-revision-3.md` | `fa17b05c2cd5a9e8c6f7b50cb3293da6de54929a4aff36b8bbf3af69fa2bf5ac` |
| `/home/micheal1717/Downloads/comida-phase-3b-decision-reconciliation-record-approved.md` | `5f903cdbb7e4f5b00e9fa7ba92753c70f2a9d0dd8685989c04a54f62957d647c` |

### 11.3 Evidence classification summary

- **VERIFIED (definition-level source/config/catalog):** frontend stack/inventory/routes/demo storefront; PWA rules; admin auth implementation; Vendors.jsx live path/non-atomic creation; env var names and absence of payment secrets; schema objects, enums, functions, triggers, policies, grants, constraints/indexes, migrations, extensions, empty storage/Edge Functions, aggregate auth counts, data counts, advisors, absence of PostGIS/`api` schema/views/financial objects.
- **VERIFIED (runtime read-only / simulated DB role):** anonymous REST reads on 6 catalog tables `200`/count 0; 9 protected public tables `401/42501`; `is_current_user_admin` RPC as `anon` `401/42501`; simulated `anon` counts/denials; simulated customer claim `is_admin=false` and zero visible rows; simulated admin claim `is_admin=true` and visible 1 vendor/1 branch, private roles direct read denied; `service_role` SELECT/zero-row DML/helper denials; trigger function direct call `0A000`.
- **INFERRED:** current in-memory demo cart/checkout and client-only guard implications for production readiness; risk that broad `authenticated` grants would matter if RLS is misconfigured; unused-index advisor output reflects empty tables. No runtime claim inferred beyond tests.
- **PROPOSED:** all recommended next investigation directions, architecture designs from Phase 3A/3C (§9, §10.4), reuse-with-modification directions; none approved/implemented.
- **UNRESOLVED:** BRD v1.0 location; historical Phase 3B provenance; platform capabilities (PostGIS, view-owner/RLS/PostgREST exposure); Paystack manual payout confirmation/account/currency/webhook ownership; auth configuration details not exposed; backup/DR/log/platform settings; open business/technical decision items U-B01–U-B11/U-T01–U-T18 and D3B outstanding technical details.

### 11.4 Change boundary and deliverables

**Created (only these two files):**

1. `docs/phase-4/sad-current-state-audit.md` (this document)
2. `docs/phase-4/sad-current-state-findings.md` (companion detailed findings register)

**Not changed:** all application source files, `package.json`/`package-lock.json`, `.env`, environment/config/deployment files, Supabase project objects/rows/migrations/policies/grants/Edge Functions/storage, documentation under `docs/phase-3/`, and reference files under `/home/micheal1717/Downloads/`. No fix, migration, or implementation was performed.

---

*End of Phase 4 Current-State Technical Audit.*
