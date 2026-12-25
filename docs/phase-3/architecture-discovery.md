# Comida Phase 3A — Architecture Discovery Report

**Date:** 2026-12-22
**Revision:** 4.1 (Revision 4 plus corrections to public-catalog view privileges, vendor payable calculation, and delivery-location schema)

**Revision 4.1 corrections:**

- **Public catalog views (§6.4).** Revision 4 said to use `security_invoker` views and revoke all `anon` `SELECT` from base tables. That is contradictory: a `security_invoker` view runs with the caller's privileges, so the caller needs the underlying table privileges. The corrected PROPOSED design uses owner-executed curated views (`security_invoker = false`, `security_barrier = true`) with a dedicated non-login view-owner role, column-level `SELECT` grants, RLS policies for that owner role, and `anon` base-table `SELECT` revoked; for catalog reads, `anon` receives only `USAGE` on the `api` schema and `SELECT` on the views. The design is untested and not implemented.
- **Vendor payable (§6.9).** The approved **no-vendor-commission** model is preserved. Default vendor payable for an eligible fulfilled/delivered order is the eligible **food subtotal** (`orders.food_subtotal_kobo`), not `online_total_kobo`; only documented refunds or explicitly authorized financial adjustments may change it. No unspecified vendor fees, commissions, or deductions are introduced. Ledger descriptions, flow, risks, sequence, open questions, and appendices are aligned.
- **Delivery location (§6.7).** Temporary discovery coordinates remain ephemeral and are never assumed to be delivery coordinates. The final delivery location is stored on the order as `orders.delivery_location geography(Point, 4326)` alongside the existing `orders.delivery_address`; coordinates are mandatory for new orders (nullable only for legacy rows during backfill), validated server-side against branch serviceability before payment, and subject to privacy/retention controls.

**Revision 4 summary:**

- **Guest checkout is mandatory and approved.** Orders collect full name, email, Nigerian phone, delivery address, and optional delivery instructions. No account is required; email verification is not required for the MVP; email is needed for Paystack initialization and receipts; artificial Supabase Auth users for guests are rejected. `orders.customer_id` is currently `NOT NULL` and references `auth.users(id)`, which is **incompatible** with this decision; a nullable `customer_id` plus `orders.customer_email` and a guest-safe `create_order` path are PROPOSED (§2.2, §5.1, §6.6).
- **Geospatial discovery** via PostGIS is PROPOSED, not installed: `geography(Point, 4326)`, GiST indexing, distance-ordered nearby branches, consent-based location access, separation of **discovery location** from **delivery location**, and serviceability independent of proximity via branch delivery radius/zones and branch-specific delivery fees (§2.2, §5.12, §6.7).
- **Branch-specific menu integrity** is the MVP direction: make `menu_items.branch_id` explicit (`NOT NULL`) if vendor-wide items are not required, and enforce vendor/branch consistency with a composite foreign key or equivalent (PROPOSED, §6.8).
- **Vendor settlement is manual.** No automatic Paystack split at checkout in the MVP. Comida records customer payments, admin coordinates acceptance/fulfilment, admin confirms fulfilment, and manual vendor payouts are recorded and reconciled against a payable balance. Paystack must confirm the arrangement is permitted under Comida's merchant arrangement before live deployment; it is not assumed to be legally permissible escrow (§5.11, §6.9).
- **Delivery-fee collection** remains direct-to-rider (cash or bank transfer), excluded from the online total. `delivery_fee_collections` already exists; its missing `delivery_id` index, non-unique `delivery_id` (partial collections remain possible), and missing collector/rider attribution are documented, with attribution and indexing PROPOSED (§2.2, §6.10).
- **MVP scope narrowed**; vendor self-service, staff accounts, rider app, automated dispatch, live GPS, automated settlement, customer tracking, and native apps are deferred to a post-MVP roadmap (§8).
- The **`service_role` privilege gap** is preserved as a verified finding, distinguished from proposed remedies (§2.7, §7).

**Revision 3 corrections:**

- The proposed `menu_items` public predicate now requires `b.vendor_id = menu_items.vendor_id`, and `menu_item_schedules` inherits the same item/vendor/branch integrity check (§2.7, §6.4).
- §6.5 now scopes the `STABLE`/read-only/boolean rules to **authorization helpers** and adds §6.5.1 for **transactional** `SECURITY DEFINER` functions (`create_order`, `transition_order`, fee collection), which are `VOLATILE` and write by design.
- §2.7 and Appendix A now state the policy breakdown as **14 admin + 6 public + 6 customer-owned + 3 profile = 29** (previously mislabelled 8 customer/own-row).

**Scope:** Read-only discovery of the Comida frontend, Supabase database, authentication/authorization, business workflows, and Phase 3 requirements.

**Status:** Documentation only. No application source, package file, database object, RLS policy, auth setting, migration, or Edge Function was created or modified. The only file written is this report.

## Revision history

**Revision 4.1 (current)** is a corrections revision over Revision 4: it resolves the public-catalog privilege contradiction (§6.4), states the approved no-vendor-commission vendor-payable basis (§6.9), and defines the distinction and storage/validation/privacy rules for discovery versus delivery coordinates (§6.7). No verified database finding or approved business requirement was changed.

**Revision 4** reconciled the report with the approved product decisions: mandatory guest checkout, PostGIS-based discovery, branch-specific menu integrity, manual vendor settlement without automatic splits, delivery-fee collection by riders, narrowed MVP scope, and preserved `service_role` privilege finding.

**Revision 3** corrected the branch-integrity predicate, split the `SECURITY DEFINER` standards into authorization helpers and transactional functions, and corrected the policy count to 29.

**Revision 2** relied on a read-only inspection of the PostgreSQL catalog (`pg_catalog` / `information_schema`) and corrected Revision 1's publishable-key PostgREST probing errors. Revision 1 could not read DDL, policies, or function bodies; it made several false "absent" claims and one false "no role system" claim. Corrections:

- Table count corrected from 12 to **15 public tables plus 1 `private` table**.
- `order_events.actor_user_id`, `order_items.item_name`, `order_items.line_total_kobo`, `orders.online_total_kobo`, `orders.delivery_instructions`, `delivery_fee_collections`, `vendor_hours`, and `availability_overrides` were previously reported absent. They exist.
- The claim that admin authorization was an opaque function with no role system was wrong. `private.user_roles`, `private.has_role()`, and `public.is_current_user_admin()` are catalog-verified.
- The public-catalog exposure analysis is now built from the actual `pg_policies` predicates, including a previously unreported defect in the `menu_items` public policy.
- Proposed schema additions that duplicated existing objects were removed.
- Proposed `SECURITY DEFINER` examples were corrected; the earlier `search_path = public, pg_temp` pattern is unsafe and is now documented as such.
- Business questions already answered by established Comida requirements were removed from the open-questions list.

## Evidence labels

- **VERIFIED (definition)** — read directly from repository code/config, or from the PostgreSQL catalog (`pg_catalog`, `information_schema`, `pg_policies`, `pg_proc`, `pg_constraint`, `pg_indexes`).
- **VERIFIED (runtime)** — directly observed by executing a request. Runtime evidence in this report exists **only for the `anon` role** through PostgREST.
- **INFERRED** — logically derived from verified evidence but not directly observed.
- **PROPOSED** — a Phase 3 recommendation; not implemented.
- **UNVERIFIED** — not observable with the evidence available.

## Method and evidence limits

Three evidence tiers were used, and they must not be conflated:

1. **Repository inspection (VERIFIED).** `src/`, `index.html`, `vite.config.js`, `package.json`, `README.md`, `public/`, and `.env` variable *names* only. The repository contains no SQL files, no migrations, and no `supabase/config.toml`.
2. **Publishable-key PostgREST probes (VERIFIED runtime, `anon` only).** Used to observe actual `anon` grant outcomes. This tier produced the `200`/`401 42501` results quoted in §2.7. It could not enumerate the catalog.
3. **Privileged catalog inspection (VERIFIED definition).** Read-only `SELECT` against system catalogs. This produced columns, types, nullability, defaults, generated expressions, constraints, indexes, policies, grants, and function bodies.

**Critical limit:** Tier 3 establishes what the definitions *are*, not how they *behave* for real users. No customer, vendor, rider, or admin JWT was exercised. Statements about authenticated-role enforcement are therefore **definition-level**, and are labelled accordingly. Only the `anon` outcomes in §2.7 are runtime-observed.

**Other limits:** No writes, migrations, user creation, or auth changes were performed. `auth.users` rows were not queried. Storage buckets, Edge Functions, and external services were not inspected.

---

# 1. Verified current-state architecture

## 1.1 Runtime and toolchain

| Item | Finding | Status |
|---|---|---|
| UI framework | React `18.3.1`, JSX, no TypeScript | VERIFIED (definition) |
| Build tool | Vite `6.4.6` with `@vitejs/plugin-react` | VERIFIED (definition) |
| Styling | Tailwind CSS `4.3.5` via `@tailwindcss/vite`; breakpoints `bp1050`, `bp820`, `bp800`, `bp760`, `bp600`, `bp520`, `bp380` | VERIFIED (definition) |
| Routing | React Router DOM `7.18.8`, `BrowserRouter` | VERIFIED (definition) |
| Backend SDK | `@supabase/supabase-js` `2.120.1` | VERIFIED (definition) |
| PWA | `vite-plugin-pwa` `2.0.0`, Workbox `7.4.1`, `injectManifest` service worker | VERIFIED (definition) |
| Package metadata | npm lockfile v3; Node engine `>=20.19.0` | VERIFIED (definition) |
| Payments | Paystack planned only; no SDK, keys, endpoint, or code | VERIFIED (definition) |

## 1.2 Application entry points

| Entry | Finding | Status |
|---|---|---|
| HTML entry | `index.html` loads `/src/main.jsx`, preloads two self-hosted fonts, sets PWA/Apple meta and icons | VERIFIED (definition) |
| React entry | `src/main.jsx` creates the root, wraps in `StrictMode`, `BrowserRouter`, `Suspense` | VERIFIED (definition) |
| Public route | `/` renders `src/pages/Storefront.jsx` | VERIFIED (definition) |
| Admin route | `/admin/*` lazily renders `src/pages/admin/AdminApp.jsx` | VERIFIED (definition) |
| PWA UI | `src/components/PwaManager.jsx` lazy-loaded outside the route tree | VERIFIED (definition) |
| Early install capture | `beforeinstallprompt` captured in `main.jsx` before the lazy PWA chunk mounts | VERIFIED (definition) |

## 1.3 Public routing and storefront

| Finding | Status |
|---|---|
| The only public route is `/`. No `/vendors/:slug`, `/meals/:id`, `/checkout`, `/account`, `/orders`, or customer-auth routes. | VERIFIED (definition) |
| The storefront is a single ~983-line component with hard-coded arrays: 6 meals, 3 vendors. | VERIFIED (definition) |
| Search, category filter, location toggle, cart drawer, quantity controls, toast are local component state. | VERIFIED (definition) |
| The cart is `useState` only; not persisted to storage or Supabase; lost on reload. | VERIFIED (definition) |
| The cart can mix vendors; the order model cannot (§2.2). | VERIFIED (definition) |
| Checkout is a demo: `checkoutDemo()` shows a "payment integration comes in a later milestone" toast. | VERIFIED (definition) |
| No address, phone, email, or customer identity is collected at checkout. The approved MVP guest checkout requires full name, email, Nigerian phone, delivery address, and optional instructions; none of those fields exist in the current demo form. | VERIFIED (definition) / approved requirement |
| No guest checkout form, order-creation path, or customer-facing tracking route exists. Guest checkout is approved for the MVP; customer-facing tracking is deferred. | VERIFIED (definition) |
| The displayed online total is food subtotal + ₦500 service fee; delivery fee is stated as paid directly to the rider. | VERIFIED (definition) |
| The ₦500 service fee is a UI constant in the storefront. A matching database default exists (`orders.service_fee_kobo DEFAULT 50000`), but there is **no fee-configuration table**, so the amount cannot be changed without a code or DDL change. | VERIFIED (definition) |
| Ratings, prep times, cuisine labels, meal counts, and vendor areas are hard-coded demo values with no database column. | VERIFIED (definition) |
| Images come from Unsplash with explicit width/height/quality parameters. | VERIFIED (definition) |
| An offline notice and an offline checkout guard exist. | VERIFIED (definition) |

## 1.4 Admin routing and route protection

| Finding | Status |
|---|---|
| `AdminApp` nests `AuthProvider`; routes are `login`, `dashboard`, `vendors`. | VERIFIED (definition) |
| `ProtectedAdminRoute` wraps `dashboard` and `vendors`; waits for `loading`, redirects unauthenticated to `/admin/login`, redirects non-admins to `/`. | VERIFIED (definition) |
| `AdminLayout` lists Overview, Vendors, Menu Management, Orders, Dispatch, Customers, Analytics. Only Overview and Vendors have routes; the rest match nothing. | VERIFIED (definition) |
| `/admin` has no index route, so it matches no child route. | VERIFIED (definition) |
| Admin login supports email/password and Google OAuth. | VERIFIED (definition) |
| After login, `AdminLogin` navigates to `/admin/dashboard`; a non-admin is bounced to `/` by the guard. | VERIFIED (definition) |
| No 404 route exists for unknown public or admin paths. | VERIFIED (definition) |
| Admin route protection is entirely client-side. | VERIFIED (definition) |

## 1.5 Authentication context

| Finding | Status |
|---|---|
| `AuthContext` exposes `{ user, isAdmin, loading, login, logout }`. | VERIFIED (definition) |
| Subscribes to `onAuthStateChange`; handles `INITIAL_SESSION`, `SIGNED_IN`, `SIGNED_OUT`, `USER_UPDATED`. | VERIFIED (definition) |
| Calls `supabase.auth.getUser()` then `supabase.rpc("is_current_user_admin")`. | VERIFIED (definition) |
| Uses a generation counter and cached verification promise to avoid stale results. | VERIFIED (definition) |
| `login()` calls `signInWithPassword` then re-verifies admin status. | VERIFIED (definition) |
| `logout()` calls `signOut()` and clears state. | VERIFIED (definition) |
| There is no customer, vendor, or rider auth context; admin login is the only auth UI. | VERIFIED (definition) |

## 1.6 Supabase client configuration

| Finding | Status |
|---|---|
| `createClient(url, publishableKey)` with default options. | VERIFIED (definition) |
| No custom `auth.storage`, `auth.flowType`, schema, global headers, or realtime config. | VERIFIED (definition) |
| URL and key come from `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. | VERIFIED (definition) |
| No service-role key or Paystack secret in the frontend environment. | VERIFIED (definition) |
| The app throws at startup if either public env var is missing. | VERIFIED (definition) |

## 1.7 Components and pages

| File | Purpose | Status |
|---|---|---|
| `src/components/BrandLogo.jsx` | Brand logo variants | VERIFIED (definition) |
| `src/components/OfflineNotice.jsx` | Storefront/admin offline banner with Retry | VERIFIED (definition) |
| `src/components/PwaManager.jsx` | Update banner, install prompt, iOS install sheet, registration error UI | VERIFIED (definition) |
| `src/components/admin/AdminLayout.jsx` | Admin shell, sidebar, topbar, logout, offline notice | VERIFIED (definition) |
| `src/components/admin/ProtectedAdminRoute.jsx` | Client-side admin route guard | VERIFIED (definition) |
| `src/pages/Storefront.jsx` | Public landing, discovery, vendors, cart, demo checkout | VERIFIED (definition) |
| `src/pages/admin/AdminApp.jsx` | Admin route tree and auth provider | VERIFIED (definition) |
| `src/pages/admin/AdminLogin.jsx` | Email/password + Google admin login | VERIFIED (definition) |
| `src/pages/admin/AdminDashboard.jsx` | Placeholder overview | VERIFIED (definition) |
| `src/pages/admin/Vendors.jsx` | Vendor list, create vendor + first branch, activate/pause | VERIFIED (definition) |
| `src/lib/supabase.js` | Supabase client singleton | VERIFIED (definition) |
| `src/lib/heroImage.js` | Hero image URL/srcset/preload helpers | VERIFIED (definition) |
| `src/hooks/useOnlineStatus.js` | Online/offline external store + connectivity probe | VERIFIED (definition) |
| `src/context/AuthContext.jsx` | Admin auth state and verification | VERIFIED (definition) |

## 1.8 State management and data fetching

| Finding | Status |
|---|---|
| No Redux, Zustand, Jotai, MobX, React Query, SWR, or Apollo. | VERIFIED (definition) |
| State is local `useState`/`useMemo`; auth is React Context. | VERIFIED (definition) |
| The only persistent client state is the PWA install-dismissal timestamp in `localStorage`. | VERIFIED (definition) |
| The only live database reads/writes are in `Vendors.jsx` (`vendors`, `vendor_branches`). | VERIFIED (definition) |
| `Vendors.jsx` uses `AbortController`, request IDs, and a mutation version to avoid stale loads. | VERIFIED (definition) |
| Vendor creation is two non-transactional requests (vendor insert, then branch insert) with a best-effort client-side delete on failure. | VERIFIED (definition) |
| Vendor listing selects all vendors with no pagination and embeds only the first branch. | VERIFIED (definition) |
| Vendor status toggle only switches `active` ↔ `paused`; `suspended` cannot be toggled. | VERIFIED (definition) |
| Duplicate slug is handled via PostgreSQL `23505`, which matches the verified `vendors_slug_key` unique constraint (§2.8). | VERIFIED (definition) |
| No realtime subscriptions, no optimistic concurrency beyond the local version counter, no retry/backoff. | VERIFIED (definition) |

## 1.9 PWA and service worker

| Finding | Status |
|---|---|
| `injectManifest`, `src/sw.js`, `registerType: "prompt"`, `devOptions.enabled: false`. | VERIFIED (definition) |
| Precache is an explicit 15-entry whitelist: HTML entry, storefront JS/CSS, two fonts, five icons, two light logos, manifest, two offline pages. | VERIFIED (definition) |
| Admin chunks, `PwaManager`, `workbox-window`, `sw.js`, dark/PNG logos, and the brand board are excluded from precache. | VERIFIED (definition) |
| Supabase/sensitive paths and all non-GET methods are `NetworkOnly`. | VERIFIED (definition) |
| Public Unsplash images use `CacheFirst` with URL allowlisting, response validation, 80-entry cap, 30-day expiry, quota purge. | VERIFIED (definition) |
| `/admin/*` offline navigations return `admin-offline.html`, never the public shell. | VERIFIED (definition) |
| Other offline navigations return `offline.html`. | VERIFIED (definition) |
| The update prompt activates a waiting worker only on "Reload now". | VERIFIED (definition) |
| Development registers no service worker. | VERIFIED (definition) |
| New Phase 3 hosts (e.g. `api.paystack.co`) are not in the sensitive list. | VERIFIED (definition) / PROPOSED (change) |

## 1.10 Reuse assessment

| Asset | Reuse recommendation | Status |
|---|---|---|
| `src/lib/supabase.js` | Reuse as the single client; add typed query helpers. | VERIFIED (definition) |
| `AuthContext` race-safe verification | Reuse for admin auth in the MVP; customer/vendor/rider auth contexts are deferred post-MVP. | VERIFIED (definition) |
| `ProtectedAdminRoute` | Reuse for admin routes; no customer/vendor/rider guards are required for the MVP. | VERIFIED (definition) |
| `AdminLayout` | Reuse shell; add real MVP admin routes. | VERIFIED (definition) |
| `Vendors.jsx` loading/error/abort patterns | Reuse; replace the two-step create with a transactional RPC. | VERIFIED (definition) |
| `OfflineNotice` | Reuse as-is for the MVP; role variants are post-MVP. | VERIFIED (definition) |
| `PwaManager` | Reuse; preserve the existing install/update flow. | VERIFIED (definition) |
| `src/sw.js` | Reuse; extend route-aware offline handling and NetworkOnly rules (including Paystack). | VERIFIED (definition) |
| Storefront visual shell | Preserve; replace hard-coded data with catalog reads. | VERIFIED (definition) |
| Phase 1/2 performance and PWA work | Preserve; do not regress. | VERIFIED (definition) |

---

# 2. Complete existing database inventory

## 2.1 Inventory summary

**VERIFIED (definition):** 15 tables in `public` and 1 table in `private`.

| # | Table | RLS | Rows at inspection |
|---|---|---|---|
| 1 | `profiles` | enabled | 0 |
| 2 | `vendors` | enabled | 1 |
| 3 | `vendor_branches` | enabled | 1 |
| 4 | `vendor_hours` | enabled | 0 |
| 5 | `food_categories` | enabled | 0 |
| 6 | `menu_items` | enabled | 0 |
| 7 | `menu_item_schedules` | enabled | 0 |
| 8 | `availability_overrides` | enabled | 0 |
| 9 | `orders` | enabled | 0 |
| 10 | `order_items` | enabled | 0 |
| 11 | `order_events` | enabled | 0 |
| 12 | `payments` | enabled | 0 |
| 13 | `riders` | enabled | 0 |
| 14 | `deliveries` | enabled | 0 |
| 15 | `delivery_fee_collections` | enabled | 0 |
| — | `private.user_roles` | not exposed | — |

**VERIFIED (definition):** No views exist in `public`, `private`, or any other application schema (only `extensions.pg_stat_statements*` and `vault.decrypted_secrets` exist as views, both outside application scope).

**VERIFIED (definition):** `private.user_roles` is `(user_id uuid NOT NULL, role public.user_role NOT NULL DEFAULT 'customer', created_at timestamptz NOT NULL DEFAULT now())` with primary key `(user_id, role)` and FK `user_id → auth.users(id) ON DELETE CASCADE`. A user may hold multiple roles.

**VERIFIED (definition):** Only four functions exist in `public`/`private` (§2.6). No `create_order`, `place_order`, `transition_order`, `assign_rider`, `verify_payment`, `handle_paystack_webhook`, `get_catalog`, or `search_vendors` function exists.

## 2.2 Table details

### `profiles`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | — |
| `full_name` | text | YES | — |
| `phone` | text | YES | — |
| `created_at` | timestamptz | NO | `now()` |
| `updated_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `id → auth.users(id) ON DELETE CASCADE` — VERIFIED (definition).
- **Notable absence:** no `email`, `role`, `is_admin`, `avatar_url`, address, or status column — VERIFIED (definition).
- **No admin policy exists on this table.** Admins cannot read other users' profiles through RLS; only own-row access is granted (§2.7) — VERIFIED (definition).
- **Trigger** `profiles_set_updated_at` — VERIFIED (definition).
- **No trigger on `auth.users` creates a profile row** — VERIFIED (definition) for the inspected schemas. Whether a profile is created by application code at signup is UNVERIFIED.

### `vendors`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `name` | text | NO | — |
| `slug` | text | NO | — |
| `description` | text | YES | — |
| `logo_url` | text | YES | — |
| `cover_image_url` | text | YES | — |
| `phone` | text | YES | — |
| `whatsapp_phone` | text | YES | — |
| `status` | `vendor_status` | NO | `'draft'` |
| `created_at` | timestamptz | NO | `now()` |
| `updated_at` | timestamptz | NO | `now()` |

- **PK** `id`; **UNIQUE** `slug` (`vendors_slug_key`) — VERIFIED (definition).
- **Notable absence:** no `owner_id`, `user_id`, `email`, `rating`, `cuisine`, `is_verified`, or `deleted_at` — VERIFIED (definition).
- **Trigger** `vendors_set_updated_at` — VERIFIED (definition).
- **Public exposure:** `anon` holds table-level `SELECT` on all columns; row visibility is filtered by RLS to `status = 'active'` (§2.7), which means `phone` and `whatsapp_phone` of active vendors are publicly readable — VERIFIED (definition).

### `vendor_branches`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `vendor_id` | uuid | NO | — |
| `name` | text | NO | — |
| `address` | text | NO | — |
| `city` | text | NO | `'Owerri'` |
| `state` | text | NO | `'Imo'` |
| `country` | text | NO | `'Nigeria'` |
| `latitude` | double precision | YES | — |
| `longitude` | double precision | YES | — |
| `delivery_notes` | text | YES | — |
| `is_active` | boolean | NO | `true` |
| `created_at` | timestamptz | NO | `now()` |
| `updated_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `vendor_id → vendors(id) ON DELETE CASCADE`; **CHECK** latitude ∈ [−90, 90], longitude ∈ [−180, 180] — VERIFIED (definition).
- **Index** `idx_vendor_branches_vendor(vendor_id)` — VERIFIED (definition).
- **Opening hours are not on this table**; they live in `vendor_hours` (§ below). The revision-1 statement that no opening-hours structure existed was wrong — VERIFIED (definition).
- **Trigger** `vendor_branches_set_updated_at` — VERIFIED (definition).
- The `city`/`state`/`country` defaults confirm the established Owerri, Imo, Nigeria launch market — VERIFIED (definition).
- **Coordinates are plain `double precision`** with range checks; no `geography`/`geometry` column and no spatial index exists — VERIFIED (definition). PostGIS `geography(Point, 4326)` and a GiST index are PROPOSED (§6.7). Existing coordinate values can be preserved by backfilling a new geography column; the legacy `latitude`/`longitude` columns need not be dropped prematurely.
- **No delivery radius, service-zone, or branch-specific delivery-fee columns exist** — VERIFIED (definition); these are PROPOSED (§6.7).

### `vendor_hours`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `branch_id` | uuid | NO | — |
| `weekday` | smallint | NO | — |
| `opens_at` | time | YES | — |
| `closes_at` | time | YES | — |
| `is_closed` | boolean | NO | `false` |
| `created_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `branch_id → vendor_branches(id) ON DELETE CASCADE`; **UNIQUE** `(branch_id, weekday)`; **CHECK** `weekday` 0–6; **CHECK** `is_closed OR (opens_at IS NOT NULL AND closes_at IS NOT NULL)` — VERIFIED (definition).
- **No `updated_at` and no update trigger** — VERIFIED (definition).
- Recurring weekly branch hours only; no holiday/date exceptions (those live in `availability_overrides`) — VERIFIED (definition).

### `food_categories`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `name` | text | NO | — |
| `slug` | text | NO | — |
| `image_url` | text | YES | — |
| `sort_order` | integer | NO | `0` |
| `is_active` | boolean | NO | `true` |
| `created_at` | timestamptz | NO | `now()` |

- **PK** `id`; **UNIQUE** `name`; **UNIQUE** `slug` — VERIFIED (definition).
- Global scope; no `vendor_id` — VERIFIED (definition).
- **No `updated_at`, no `description`, no `parent_id`** — VERIFIED (definition).

### `menu_items`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `vendor_id` | uuid | NO | — |
| `branch_id` | uuid | **YES** | — |
| `category_id` | uuid | **YES** | — |
| `name` | text | NO | — |
| `slug` | text | NO | — |
| `description` | text | YES | — |
| `image_url` | text | YES | — |
| `price_kobo` | integer | NO | — |
| `is_active` | boolean | NO | `true` |
| `sort_order` | integer | NO | `0` |
| `created_at` | timestamptz | NO | `now()` |
| `updated_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `vendor_id → vendors(id) ON DELETE CASCADE`; **FK** `branch_id → vendor_branches(id) ON DELETE SET NULL`; **FK** `category_id → food_categories(id) ON DELETE SET NULL`; **UNIQUE** `(vendor_id, slug)`; **CHECK** `price_kobo >= 0` — VERIFIED (definition).
- **Indexes** `idx_menu_items_vendor_active(vendor_id, is_active)`, `idx_menu_items_category(category_id)` — VERIFIED (definition).
- **`branch_id` is nullable**, so an item may be vendor-wide (`NULL`) or branch-specific — VERIFIED (definition). **Approved MVP direction:** the platform must support branch-specific menu items; making branch ownership explicit (`branch_id NOT NULL`) is PROPOSED for the MVP if vendor-wide items are not required (§6.8).
- **Vendor/branch integrity gap:** `vendor_id` and `branch_id` are independent foreign keys; nothing enforces that a referenced branch belongs to the same vendor as `menu_items.vendor_id` — VERIFIED (definition). A composite foreign key or equivalent is PROPOSED (§6.8).
- **Notable absence:** no `is_available`, `deleted_at`, `prep_time_minutes`, `compare_at_price_kobo`, calories, tags, or stock column — VERIFIED (definition).
- **Trigger** `menu_items_set_updated_at` — VERIFIED (definition).

### `menu_item_schedules`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `menu_item_id` | uuid | NO | — |
| `weekday` | smallint | NO | — |
| `starts_at` | time | NO | — |
| `ends_at` | time | NO | — |
| `created_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `menu_item_id → menu_items(id) ON DELETE CASCADE`; **UNIQUE** `(menu_item_id, weekday, starts_at, ends_at)`; **CHECK** `weekday` 0–6 — VERIFIED (definition).
- **Index** `idx_item_schedules_item_weekday(menu_item_id, weekday)` — VERIFIED (definition).
- **`weekday` is constrained to 0–6.** The revision-1 "0–6 vs 1–7 unknown" question is resolved — VERIFIED (definition). Which day 0 represents (Sunday vs Monday) is still UNVERIFIED.
- **No `is_active`, no timezone, no branch column** — VERIFIED (definition). Times are naive `time`, so the business timezone is implicit.
- Schedules attach only to `menu_item_id`; they inherit branch ownership and branch activity through the item and must respect both (§6.8).

### `availability_overrides`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `menu_item_id` | uuid | YES | — |
| `branch_id` | uuid | YES | — |
| `override_type` | `availability_override_type` | NO | — |
| `starts_at` | timestamptz | NO | — |
| `ends_at` | timestamptz | YES | — |
| `reason` | text | YES | — |
| `created_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `menu_item_id → menu_items(id) ON DELETE CASCADE`; **FK** `branch_id → vendor_branches(id) ON DELETE CASCADE`; **CHECK** `menu_item_id IS NOT NULL OR branch_id IS NOT NULL`; **CHECK** `ends_at IS NULL OR ends_at > starts_at` — VERIFIED (definition).
- **Index** `idx_availability_overrides_item_window(menu_item_id, starts_at, ends_at)` — VERIFIED (definition).
- **Admin-only.** There is no `anon` or customer policy, so overrides are not publicly readable (§2.7) — VERIFIED (definition).
- An override may target a `menu_item_id`, a `branch_id`, or both; when both are set, nothing enforces that the item belongs to the branch's vendor — VERIFIED (definition). The same branch-ownership/activity integrity rule applies (§6.8).

### `orders`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `order_number` | bigint | NO | **IDENTITY** |
| `customer_id` | uuid | NO | — |
| `vendor_id` | uuid | NO | — |
| `branch_id` | uuid | NO | — |
| `status` | `order_status` | NO | `'pending_payment'` |
| `customer_name` | text | NO | — |
| `customer_phone` | text | NO | — |
| `delivery_address` | text | NO | — |
| `delivery_instructions` | text | YES | — |
| `food_subtotal_kobo` | integer | NO | — |
| `service_fee_kobo` | integer | NO | `50000` |
| `delivery_fee_kobo` | integer | YES | — |
| `online_total_kobo` | integer | YES | **GENERATED** |
| `currency` | character(3) | NO | `'NGN'` |
| `created_at` | timestamptz | NO | `now()` |
| `updated_at` | timestamptz | NO | `now()` |

- **PK** `id`; **UNIQUE** `order_number`; **FK** `customer_id → auth.users(id)`; **FK** `vendor_id → vendors(id)`; **FK** `branch_id → vendor_branches(id)`; **CHECK** each fee/subtotal `>= 0` and `delivery_fee_kobo IS NULL OR delivery_fee_kobo >= 0` — VERIFIED (definition).
- **`order_number` is an identity column** and is generated automatically; it needs no application-supplied value. Revision 1 left this unverified — VERIFIED (definition).
- **`online_total_kobo` is a stored generated column:** `GENERATED ALWAYS AS (food_subtotal_kobo + service_fee_kobo)`. It is therefore derived, not client-writable, and it **deliberately excludes the delivery fee**. Revision 1's "whether it is derived or persisted is undecided" was wrong — VERIFIED (definition).
- **`customer_id` is `NOT NULL` and references `auth.users`, not `profiles`.** This is **incompatible with the approved mandatory guest checkout**: a guest order has no auth user and cannot be inserted without a schema change or an artificial auth user (the latter is rejected). The PROPOSED model is a nullable `customer_id` (NULL = guest) plus required contact fields stored on the order (§6.6) — VERIFIED (definition) for the incompatibility; PROPOSED for the fix.
- **Approved guest checkout contact fields:** full name, email, Nigerian phone, delivery address, optional delivery instructions. `customer_name`, `customer_phone`, `delivery_address`, and `delivery_instructions` already exist; **`customer_email` does not** — VERIFIED (definition). No email-verification column exists; verification is not required for the MVP.
- **Indexes** `idx_orders_customer_created(customer_id, created_at DESC)`, `idx_orders_vendor_status(vendor_id, status, created_at DESC)` — VERIFIED (definition).
- **Notable absence:** no `customer_email`, `idempotency_key`, guest access token, `cancelled_at`, `completed_at`, `payment_id`, `rider_id`, or delivery coordinate/geography column — VERIFIED (definition). Only `delivery_address` text exists; `orders.delivery_location` is PROPOSED (§6.7). No order-to-payout link exists; vendor settlement is manual/out-of-band and its ledger is PROPOSED (§6.9).
- **Trigger** `orders_set_updated_at` — VERIFIED (definition).

### `order_items`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `order_id` | uuid | NO | — |
| `menu_item_id` | uuid | YES | — |
| `item_name` | text | NO | — |
| `unit_price_kobo` | integer | NO | — |
| `quantity` | integer | NO | — |
| `line_total_kobo` | integer | YES | **GENERATED** |
| `created_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `order_id → orders(id) ON DELETE CASCADE`; **FK** `menu_item_id → menu_items(id) ON DELETE SET NULL`; **CHECK** `quantity > 0`; **CHECK** `unit_price_kobo >= 0` — VERIFIED (definition).
- **`line_total_kobo` is a stored generated column:** `GENERATED ALWAYS AS (unit_price_kobo * quantity)` — VERIFIED (definition). It must not be inserted or updated.
- **Price and name snapshots already exist** as `item_name`, `unit_price_kobo`, `quantity`. Revision 1's "no snapshot columns" was wrong — VERIFIED (definition).
- **Notable absence:** no options/modifiers, notes, or tax column — VERIFIED (definition).
- **Index** `idx_order_items_order(order_id)` — VERIFIED (definition).

### `order_events`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `order_id` | uuid | NO | — |
| `actor_user_id` | uuid | YES | — |
| `event_type` | text | NO | — |
| `from_status` | text | YES | — |
| `to_status` | text | YES | — |
| `note` | text | YES | — |
| `created_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `order_id → orders(id) ON DELETE CASCADE`; **FK** `actor_user_id → auth.users(id) ON DELETE SET NULL` — VERIFIED (definition).
- **`actor_user_id` exists.** Revision 1's "no actor column, status changes are unattributable" was wrong — VERIFIED (definition).
- **`from_status`/`to_status` are `text`, not `order_status`** — VERIFIED (definition).
- **Notable absence:** no `actor_type` (the role at time of action is not recorded) and no structured `metadata` — VERIFIED (definition).
- **Index** `idx_order_events_order_created(order_id, created_at)` — VERIFIED (definition).
- **No trigger** writes events automatically; event insertion must be done by the application or an RPC — VERIFIED (definition).

### `payments`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `order_id` | uuid | NO | — |
| `provider` | text | NO | `'paystack'` |
| `provider_reference` | text | YES | — |
| `status` | `payment_status` | NO | `'pending'` |
| `amount_kobo` | integer | NO | — |
| `currency` | character(3) | NO | `'NGN'` |
| `paid_at` | timestamptz | YES | — |
| `raw_provider_response` | jsonb | YES | — |
| `created_at` | timestamptz | NO | `now()` |
| `updated_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `order_id → orders(id)`; **UNIQUE** `provider_reference`; **CHECK** `amount_kobo > 0` — VERIFIED (definition).
- **`provider_reference` is unique**, which provides natural idempotency for Paystack references. Because it is nullable, multiple `NULL` values are still allowed — VERIFIED (definition). Revision 1's "unverified" label contradicted §2.7 of the same document and is corrected.
- **Notable absence:** no refund amount/timestamp, authorization URL, access code, channel, or failure reason. Provider payloads are stored in `raw_provider_response` — VERIFIED (definition).
- **Index** `idx_payments_order(order_id)` — VERIFIED (definition).
- **Trigger** `payments_set_updated_at` — VERIFIED (definition).

### `riders`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `user_id` | uuid | YES | — |
| `full_name` | text | NO | — |
| `phone` | text | NO | — |
| `is_active` | boolean | NO | `true` |
| `created_at` | timestamptz | NO | `now()` |

- **PK** `id`; **UNIQUE** `user_id`; **FK** `user_id → auth.users(id) ON DELETE SET NULL` — VERIFIED (definition).
- **Notable absence:** no status, vehicle type/plate, rating, current delivery, or location column — VERIFIED (definition).
- **No rider-facing policy exists**; only admins can manage riders (§2.7) — VERIFIED (definition).

### `deliveries`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `order_id` | uuid | NO | — |
| `rider_id` | uuid | YES | — |
| `status` | `delivery_status` | NO | `'unassigned'` |
| `delivery_fee_kobo` | integer | YES | — |
| `assigned_at` | timestamptz | YES | — |
| `picked_up_at` | timestamptz | YES | — |
| `delivered_at` | timestamptz | YES | — |
| `created_at` | timestamptz | NO | `now()` |
| `updated_at` | timestamptz | NO | `now()` |

- **PK** `id`; **UNIQUE** `order_id` (one delivery per order); **FK** `order_id → orders(id)`; **FK** `rider_id → riders(id) ON DELETE SET NULL`; **CHECK** `delivery_fee_kobo IS NULL OR delivery_fee_kobo >= 0` — VERIFIED (definition).
- **Index** `idx_deliveries_rider_status(rider_id, status)` — VERIFIED (definition).
- **Fee-collection data is not on this table**; it is in `delivery_fee_collections` (§ below). Revision 1's "no fee-collection fields, therefore no collection model" was wrong — VERIFIED (definition).
- **Notable absence:** no proof-of-delivery, failure reason, distance/ETA, or rider notes — VERIFIED (definition).
- **Trigger** `deliveries_set_updated_at` — VERIFIED (definition).

### `delivery_fee_collections`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | NO | `gen_random_uuid()` |
| `delivery_id` | uuid | NO | — |
| `amount_kobo` | integer | NO | — |
| `method` | `delivery_payment_method` | NO | — |
| `collected_at` | timestamptz | YES | — |
| `confirmed_by_rider` | boolean | NO | `false` |
| `notes` | text | YES | — |
| `created_at` | timestamptz | NO | `now()` |

- **PK** `id`; **FK** `delivery_id → deliveries(id)`; **CHECK** `amount_kobo >= 0` — VERIFIED (definition).
- **No unique constraint on `delivery_id`**, so multiple collection rows per delivery are permitted. **Approved direction:** do not assume only one collection per delivery; partial collections remain possible unless a product decision explicitly prohibits them (§9). The missing unique constraint is therefore acceptable, but an index on `delivery_id` is still required — VERIFIED (definition) for the catalog; PROPOSED for the index.
- **No collector/rider attribution column exists.** `confirmed_by_rider` is a boolean, not an identity. An auditable attribution mechanism (e.g. a `collected_by_rider_id` FK to `riders`, recorded with the collection) is PROPOSED (§6.10) — VERIFIED (definition) for the gap.
- `method` is the `delivery_payment_method` enum: `cash`, `bank_transfer`. For bank transfer the rider must verify actual account credit, not a screenshot alone (approved operational requirement) — VERIFIED (definition) for the enum; approved requirement for verification.
- This table implements the established requirement that the delivery fee is collected by the rider on delivery — VERIFIED (definition).

## 2.3 Database enums

| Enum | Labels (complete) | Status |
|---|---|---|
| `vendor_status` | `draft`, `active`, `paused`, `suspended` | VERIFIED (definition) |
| `order_status` | `pending_payment`, `paid`, `accepted`, `preparing`, `ready_for_pickup`, `picked_up`, `delivered`, `cancelled`, `refunded` | VERIFIED (definition) |
| `payment_status` | `pending`, `successful`, `failed`, `refunded`, `partially_refunded` | VERIFIED (definition) |
| `delivery_status` | `unassigned`, `assigned`, `accepted`, `picked_up`, `delivered`, `failed`, `cancelled` | VERIFIED (definition) |
| `availability_override_type` | `available`, `unavailable` | VERIFIED (definition) |
| `delivery_payment_method` | `cash`, `bank_transfer` | VERIFIED (definition) |
| `user_role` | `customer`, `admin`, `vendor_staff`, `rider` | VERIFIED (definition) |

- These are complete label sets read from `pg_enum`, not sampled guesses. Revision 1 treated them as partially probed — VERIFIED (definition).
- **`user_role` is the existing role vocabulary.** Any Phase 3 role design must extend this enum rather than introduce a parallel one (§3.6).
- `order_events.from_status`/`to_status` are `text`, not `order_status` — VERIFIED (definition).

## 2.4 Functions

| Function | Security | `search_path` | Owner | EXECUTE | Status |
|---|---|---|---|---|---|
| `private.has_role(required_role public.user_role)` → boolean | **DEFINER** | `''` (empty) | `postgres` | `authenticated` only | VERIFIED (definition) |
| `public.is_current_user_admin()` → boolean | **INVOKER** | `''` (empty) | `postgres` | `authenticated` only | VERIFIED (definition) |
| `public.set_updated_at()` → trigger | INVOKER | `''` (empty) | `postgres` | `anon`, `authenticated` (trigger function; not exposed as RPC) | VERIFIED (definition) |
| `public.rls_auto_enable()` → event_trigger | **DEFINER** | `pg_catalog` | `postgres` | none (event trigger only) | VERIFIED (definition) |

Bodies as stored:

```sql
-- private.has_role: the actual role-check implementation
CREATE FUNCTION private.has_role(required_role public.user_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO ''
AS $fn$
  select exists (
    select 1 from private.user_roles
    where user_id = (select auth.uid()) and role = required_role
  );
$fn$;

-- public.is_current_user_admin: thin invoker wrapper
CREATE FUNCTION public.is_current_user_admin()
RETURNS boolean LANGUAGE sql STABLE
SET search_path TO ''
AS $fn$
  select private.has_role('admin'::public.user_role);
$fn$;
```

- **This is the reference implementation pattern for the project:** empty `search_path`, fully qualified objects (`private.user_roles`, `auth.uid()`, `public.user_role`), no dynamic SQL, `STABLE`, and `EXECUTE` restricted to `authenticated`. §6.5–§6.5.1 documents why this is correct, what a new helper must repeat, and where the rules differ for transactional functions.
- `is_current_user_admin()` is deliberately `SECURITY INVOKER`; it works because `authenticated` also holds `EXECUTE` on `private.has_role`. An `anon` caller fails both checks, which is the observed `401 42501` — VERIFIED (runtime, anon).
- `set_updated_at()` is executable by `anon` in the ACL, but it returns `trigger`, so PostgREST does not expose it as an RPC — VERIFIED (definition).
- `rls_auto_enable()` is an event trigger that enables RLS on newly created `public` tables. It is not client-callable — VERIFIED (definition).

## 2.5 Triggers

Seven `BEFORE UPDATE` triggers call `set_updated_at()`:

`deliveries`, `menu_items`, `orders`, `payments`, `profiles`, `vendor_branches`, `vendors`.

- **VERIFIED (definition).** `vendor_hours`, `menu_item_schedules`, `availability_overrides`, `food_categories`, `order_items`, `order_events`, `riders`, and `delivery_fee_collections` have no `updated_at` column and no update trigger.
- **No trigger exists on `auth.users`** in the inspected schemas, and no trigger writes `order_events` — VERIFIED (definition).

## 2.6 Relationships

All relationships below are read from `pg_constraint`, so they are definition-verified rather than inferred.

| Child column | Parent | On delete | Status |
|---|---|---|---|
| `profiles.id` | `auth.users.id` | CASCADE | VERIFIED (definition) |
| `vendor_branches.vendor_id` | `vendors.id` | CASCADE | VERIFIED (definition) |
| `vendor_hours.branch_id` | `vendor_branches.id` | CASCADE | VERIFIED (definition) |
| `menu_items.vendor_id` | `vendors.id` | CASCADE | VERIFIED (definition) |
| `menu_items.branch_id` | `vendor_branches.id` | SET NULL | VERIFIED (definition) |
| `menu_items.category_id` | `food_categories.id` | SET NULL | VERIFIED (definition) |
| `menu_item_schedules.menu_item_id` | `menu_items.id` | CASCADE | VERIFIED (definition) |
| `availability_overrides.menu_item_id` | `menu_items.id` | CASCADE | VERIFIED (definition) |
| `availability_overrides.branch_id` | `vendor_branches.id` | CASCADE | VERIFIED (definition) |
| `orders.customer_id` | `auth.users.id` | — | VERIFIED (definition) |
| `orders.vendor_id` | `vendors.id` | — | VERIFIED (definition) |
| `orders.branch_id` | `vendor_branches.id` | — | VERIFIED (definition) |
| `order_items.order_id` | `orders.id` | CASCADE | VERIFIED (definition) |
| `order_items.menu_item_id` | `menu_items.id` | SET NULL | VERIFIED (definition) |
| `order_events.order_id` | `orders.id` | CASCADE | VERIFIED (definition) |
| `order_events.actor_user_id` | `auth.users.id` | SET NULL | VERIFIED (definition) |
| `payments.order_id` | `orders.id` | — | VERIFIED (definition) |
| `deliveries.order_id` | `orders.id` | — | VERIFIED (definition) |
| `deliveries.rider_id` | `riders.id` | SET NULL | VERIFIED (definition) |
| `delivery_fee_collections.delivery_id` | `deliveries.id` | — | VERIFIED (definition) |
| `riders.user_id` | `auth.users.id` | SET NULL | VERIFIED (definition) |
| `private.user_roles.user_id` | `auth.users.id` | CASCADE | VERIFIED (definition) |

**Important:** `orders.customer_id` and `order_events.actor_user_id` reference `auth.users` directly. `profiles` is a standalone profile table and is **not** referenced by any order. Revision 1's inference that `orders.customer_id → profiles.id` was wrong. Because `orders.customer_id` is `NOT NULL`, the FK also makes guest orders impossible until the column is nullable and contact fields (including email) are stored on the order (§6.6).

## 2.7 Grants and RLS

### Table-level grants

| Table | `anon` | `authenticated` |
|---|---|---|
| `vendors` | SELECT | SELECT, INSERT, UPDATE, DELETE |
| `vendor_branches` | SELECT | SELECT, INSERT, UPDATE, DELETE |
| `vendor_hours` | SELECT | SELECT, INSERT, UPDATE, DELETE |
| `food_categories` | SELECT | SELECT, INSERT, UPDATE, DELETE |
| `menu_items` | SELECT | SELECT, INSERT, UPDATE, DELETE |
| `menu_item_schedules` | SELECT | SELECT, INSERT, UPDATE, DELETE |
| `availability_overrides` | — | SELECT, INSERT, UPDATE, DELETE |
| `orders` | — | SELECT, INSERT, UPDATE, DELETE |
| `order_items` | — | SELECT, INSERT, UPDATE, DELETE |
| `order_events` | — | SELECT, INSERT, UPDATE, DELETE |
| `payments` | — | SELECT, INSERT, UPDATE, DELETE |
| `deliveries` | — | SELECT, INSERT, UPDATE, DELETE |
| `delivery_fee_collections` | — | SELECT, INSERT, UPDATE, DELETE |
| `riders` | — | SELECT, INSERT, UPDATE, DELETE |
| `profiles` | — | INSERT, SELECT, UPDATE |
| `private.user_roles` | — | — (no grant) |

- **VERIFIED (definition):** six tables carry an `anon` SELECT grant; nine carry none. The earlier count of five was wrong.
- **VERIFIED (definition):** `authenticated` holds write grants on fourteen tables, but RLS predicates — not grants — decide which rows may be written.
- **VERIFIED (definition):** `private.user_roles` has no `anon`/`authenticated` grant. Roles are readable only through `private.has_role()`, which is the correct design.
- **VERIFIED (definition):** `service_role` holds only `TRUNCATE, REFERENCES, TRIGGER, MAINTAIN` on these tables and has no `SELECT`/`INSERT`/`UPDATE`/`DELETE` grant, and is not a member of any other role. It has `BYPASSRLS = true`, but **bypassing RLS does not bypass PostgreSQL table privileges**. **Confirmed privilege gap:** an Edge Function using the service-role key cannot read or write these tables as currently configured; this must be resolved before implementing the relevant Edge Function operations such as Paystack webhooks (§7). This finding does **not** show that every Edge Function architecture is impossible — explicit grants, a dedicated role, or security-definer RPCs are possible remedies (PROPOSED, §9).

### Runtime grant observations (`anon` only)

| Request | Result | Interpretation | Status |
|---|---|---|---|
| `GET vendors` | `200` | anon SELECT allowed and RLS admitted a row | VERIFIED (runtime) |
| `GET order_events` | `401 42501` | no anon grant; denied before RLS | VERIFIED (runtime) |
| `POST rpc/is_current_user_admin` | `401 42501` | anon lacks EXECUTE | VERIFIED (runtime) |

No `authenticated`, customer, vendor, rider, or admin request was executed. All statements about those roles below are **definition-level**.

### Complete policy catalog (29 policies)

`USING` filters visible/target rows; `WITH CHECK` validates written rows.

| Table | Policy | Cmd | Roles | `USING` | `WITH CHECK` |
|---|---|---|---|---|---|
| `availability_overrides` | Admins can manage availability overrides | ALL | authenticated | `private.has_role('admin')` | same |
| `deliveries` | Admins can manage deliveries | ALL | authenticated | `private.has_role('admin')` | same |
| `deliveries` | Customers can view own deliveries | SELECT | authenticated | `EXISTS(orders o WHERE o.id = deliveries.order_id AND o.customer_id = auth.uid())` | — |
| `delivery_fee_collections` | Admins can manage delivery fee collections | ALL | authenticated | `private.has_role('admin')` | same |
| `delivery_fee_collections` | Customers can view own delivery collections | SELECT | authenticated | `EXISTS(deliveries d JOIN orders o ON o.id = d.order_id WHERE d.id = delivery_fee_collections.delivery_id AND o.customer_id = auth.uid())` | — |
| `food_categories` | Admins can manage categories | ALL | authenticated | `private.has_role('admin')` | same |
| `food_categories` | Public can view active categories | SELECT | anon, authenticated | `is_active` | — |
| `menu_item_schedules` | Admins can manage item schedules | ALL | authenticated | `private.has_role('admin')` | same |
| `menu_item_schedules` | Public can view item schedules | SELECT | anon, authenticated | `EXISTS(menu_items m JOIN vendors v ON v.id = m.vendor_id WHERE m.id = menu_item_schedules.menu_item_id AND m.is_active AND v.status = 'active')` | — |
| `menu_items` | Admins can manage menu items | ALL | authenticated | `private.has_role('admin')` | same |
| `menu_items` | Public can view active menu items | SELECT | anon, authenticated | `is_active AND EXISTS(vendors v WHERE v.id = menu_items.vendor_id AND v.status = 'active')` | — |
| `order_events` | Admins can manage order events | ALL | authenticated | `private.has_role('admin')` | same |
| `order_events` | Customers can view own order events | SELECT | authenticated | `EXISTS(orders o WHERE o.id = order_events.order_id AND o.customer_id = auth.uid())` | — |
| `order_items` | Admins can manage order items | ALL | authenticated | `private.has_role('admin')` | same |
| `order_items` | Customers can view own order items | SELECT | authenticated | `EXISTS(orders o WHERE o.id = order_items.order_id AND o.customer_id = auth.uid())` | — |
| `orders` | Admins can manage orders | ALL | authenticated | `private.has_role('admin')` | same |
| `orders` | Customers can view own orders | SELECT | authenticated | `customer_id = auth.uid()` | — |
| `payments` | Admins can manage payments | ALL | authenticated | `private.has_role('admin')` | same |
| `payments` | Customers can view own payments | SELECT | authenticated | `EXISTS(orders o WHERE o.id = payments.order_id AND o.customer_id = auth.uid())` | — |
| `profiles` | Users can insert own profile | INSERT | authenticated | — | `id = auth.uid()` |
| `profiles` | Users can update own profile | UPDATE | authenticated | `id = auth.uid()` | `id = auth.uid()` |
| `profiles` | Users can view own profile | SELECT | authenticated | `id = auth.uid()` | — |
| `riders` | Admins can manage riders | ALL | authenticated | `private.has_role('admin')` | same |
| `vendor_branches` | Admins can manage branches | ALL | authenticated | `private.has_role('admin')` | same |
| `vendor_branches` | Public can view active branches | SELECT | anon, authenticated | `is_active AND EXISTS(vendors v WHERE v.id = vendor_branches.vendor_id AND v.status = 'active')` | — |
| `vendor_hours` | Admins can manage vendor hours | ALL | authenticated | `private.has_role('admin')` | same |
| `vendor_hours` | Public can view vendor hours | SELECT | anon, authenticated | `EXISTS(vendor_branches b JOIN vendors v ON v.id = b.vendor_id WHERE b.id = vendor_hours.branch_id AND b.is_active AND v.status = 'active')` | — |
| `vendors` | Admins can manage vendors | ALL | authenticated | `private.has_role('admin')` | same |
| `vendors` | Public can view active vendors | SELECT | anon, authenticated | `status = 'active'` | — |

**Counts (VERIFIED, definition):** 29 policies, broken down as **14 admin `ALL`**, **6 public `SELECT`**, **6 customer-owned `SELECT`**, and **3 profile (own-row) policies**. The six customer-owned policies are `orders`, `order_items`, `order_events`, `payments`, `deliveries`, and `delivery_fee_collections`; each scopes to `customer_id = auth.uid()` either directly or through an `EXISTS` join to `orders`. The three profile policies are the `profiles` `SELECT`/`INSERT`/`UPDATE` own-row policies. `14 + 6 + 6 + 3 = 29`. No `vendor_staff`, `rider`, or `anon`-write policy exists.

### Public catalog exposure — analysis against the actual predicates

Row filtering is enforced, but the predicates are not uniform. Reading them literally:

| Catalog table | Public predicate enforces | Gap |
|---|---|---|
| `vendors` | `status = 'active'` | Correct. No column filtering, so `phone`/`whatsapp_phone` of active vendors are public. |
| `vendor_branches` | `is_active` **and** parent vendor active | Correct. Exposes `latitude`/`longitude`/`delivery_notes`. Discovery needs branch coordinates; curated views should limit fields and must not confuse them with a customer's delivery location. |
| `vendor_hours` | parent branch `is_active` **and** vendor active | Correct. |
| `food_categories` | `is_active` | Correct. Global table, no vendor scoping needed. |
| `menu_items` | own `is_active` **and** parent vendor active | **Missing branch condition** — see below. |
| `menu_item_schedules` | own item `is_active` **and** parent vendor active | **Missing branch condition** — see below. |

**Defect — `menu_items` public policy omits branch activity.** The predicate is:

```sql
is_active
and exists (
  select 1 from vendors v
  where v.id = menu_items.vendor_id and v.status = 'active'
)
```

It never references `vendor_branches`, even though `menu_items.branch_id` exists and is nullable. Consequences:

1. A menu item assigned to a **deactivated branch** (`vendor_branches.is_active = false`) of an otherwise active vendor remains publicly readable, because only the vendor's status is checked.
2. `menu_item_schedules` has the same omission, so schedules for items on inactive branches are also public.
3. This is inconsistent with the two sibling policies (`vendor_branches`, `vendor_hours`) which *do* check `is_active`.

Because `branch_id` is nullable, the correct predicate must allow vendor-wide items. A corrected form (PROPOSED, not applied):

```sql
is_active
and exists (
  select 1 from public.vendors v
  where v.id = menu_items.vendor_id
    and v.status = 'active'::public.vendor_status
)
and (
  menu_items.branch_id is null
  or exists (
    select 1 from public.vendor_branches b
    where b.id = menu_items.branch_id
      and b.is_active
      and b.vendor_id = menu_items.vendor_id
  )
);
```

**Why `b.vendor_id = menu_items.vendor_id` is required.** Checking `b.is_active` alone proves the branch is active, not that it is *this item's* branch. `menu_items.branch_id` is a plain FK with no composite constraint tying it to `menu_items.vendor_id`, so a row could reference an active branch owned by a different vendor. Without the vendor equality the predicate would publish an item whenever *any* active branch happened to match its `branch_id`. The equality makes the check self-consistent: the branch must be active **and** belong to the same vendor as the item.

**`menu_item_schedules` must inherit the same integrity check.** A schedule is public only if its item is active, the item's vendor is active, and the item is either vendor-wide or attached to an active branch **of that same vendor**:

```sql
-- PROPOSED, for menu_item_schedules
exists (
  select 1
  from public.menu_items m
  join public.vendors v
    on v.id = m.vendor_id
   and v.status = 'active'::public.vendor_status
  where m.id = menu_item_schedules.menu_item_id
    and m.is_active
    and (
      m.branch_id is null
      or exists (
        select 1 from public.vendor_branches b
        where b.id = m.branch_id
          and b.is_active
          and b.vendor_id = m.vendor_id
      )
    )
);
```

The vendor equality also belongs in the curated views in §6.4. `vendor_hours` already satisfies it: its public predicate joins `vendor_branches b` to `vendors v` on `v.id = b.vendor_id` and checks both `b.is_active` and `v.status = 'active'`, so no predicate change is needed there. The defect is confined to `menu_items` and `menu_item_schedules`. Revision 4.1 selects both corrective steps: amend those two base policies in place and route public catalog reads through owner-executed curated views (§6.4).

**Second exposure finding:** `availability_overrides` has no public policy at all. Clients cannot read "unavailable today" overrides, so any "available now" computation must be server-mediated (RPC/view) rather than assembled from public tables.

**Third exposure finding:** public reads return **whole rows**, not selected columns. `vendors` and `vendor_branches` therefore publish business phone numbers and exact coordinates to any anonymous caller. PostGIS discovery (§6.7) is PROPOSED on top of the existing `latitude`/`longitude` columns; no spatial type or spatial index exists in the verified catalog.

### Write-path observations (definition-level)

- No `INSERT` policy exists for `orders`, `order_items`, `order_events`, `payments`, `deliveries`, or `delivery_fee_collections` for customers. `authenticated` holds the grant but RLS has no permissive insert predicate for non-admins, so a customer cannot create an order by direct table insert. Order creation must be an RPC or Edge Function — **INFERRED** from definitions (not runtime-tested).
- **Guest checkout path (approved):** guests have no JWT. Guest checkout therefore needs a narrowly scoped `anon`-executable RPC or an Edge Function; it must not rely on direct `anon` table privileges (none exist for `orders`/`order_items`), must not create artificial auth users, and needs rate-limiting/abuse controls (PROPOSED, §6.6).
- `order_events` has an admin `ALL` policy only. No customer or vendor can append an event.
- **`vendor_staff` and `rider` appear in the `user_role` enum but no policy references either role.** The role vocabulary exists; the authorization graph does not. Vendor and rider self-service are deferred post-MVP (§3.6, §5.4, §8).
- `profiles` has no admin policy, so admins cannot enumerate customer profiles through RLS.

## 2.8 Constraints and indexes

**Unique constraints (VERIFIED, definition):**

`vendors(slug)`; `food_categories(name)`, `food_categories(slug)`; `menu_items(vendor_id, slug)`; `menu_item_schedules(menu_item_id, weekday, starts_at, ends_at)`; `vendor_hours(branch_id, weekday)`; `orders(order_number)`; `payments(provider_reference)`; `deliveries(order_id)`; `riders(user_id)`; `private.user_roles(user_id, role)`.

**Check constraints (VERIFIED, definition):**

`menu_items.price_kobo >= 0`; `orders.food_subtotal_kobo >= 0`, `orders.service_fee_kobo >= 0`, `orders.delivery_fee_kobo IS NULL OR >= 0`; `order_items.quantity > 0`, `order_items.unit_price_kobo >= 0`; `payments.amount_kobo > 0`; `deliveries.delivery_fee_kobo IS NULL OR >= 0`; `delivery_fee_collections.amount_kobo >= 0`; `menu_item_schedules.weekday` 0–6; `vendor_hours.weekday` 0–6; `vendor_hours.is_closed OR (opens_at AND closes_at)`; `vendor_branches` latitude/longitude bounds; `availability_overrides` requires item or branch and `ends_at > starts_at`.

**Indexes (VERIFIED, definition):**

`idx_vendor_branches_vendor(vendor_id)`; `idx_menu_items_vendor_active(vendor_id, is_active)`; `idx_menu_items_category(category_id)`; `idx_item_schedules_item_weekday(menu_item_id, weekday)`; `idx_availability_overrides_item_window(menu_item_id, starts_at, ends_at)`; `idx_orders_customer_created(customer_id, created_at DESC)`; `idx_orders_vendor_status(vendor_id, status, created_at DESC)`; `idx_order_items_order(order_id)`; `idx_order_events_order_created(order_id, created_at)`; `idx_payments_order(order_id)`; `idx_deliveries_rider_status(rider_id, status)`.

- **No partial indexes** exist for active-catalog filtering — VERIFIED (definition).
- **`delivery_fee_collections` has no index on `delivery_id`** beyond the PK, so lookups by delivery are unindexed — VERIFIED (definition). Adding such an index is PROPOSED (§6.10). No unique constraint on `delivery_id` exists, consistent with allowing partial collections.
- **No spatial index** (GiST or otherwise) and no `geography`/`geometry` column exists — VERIFIED (definition); PostGIS is PROPOSED (§6.7).
- **No composite unique constraint** on `vendor_branches(id, vendor_id)` or composite FK tying `menu_items.branch_id` to `menu_items.vendor_id` exists — VERIFIED (definition); PROPOSED (§6.8).

## 2.9 Objects absent from the inspected schemas

**VERIFIED (definition) absent** — listed as Phase 3 candidates, not assumptions of necessity:

`admin_users`, `public.user_roles`, `roles`, `permissions`, `vendor_members`, `vendor_staff`, `vendor_member_branches`, `customers`, `addresses`, `carts`, `cart_items`, `order_groups`, `order_access_tokens`, `refunds`, `payment_events`, `idempotency_keys`, `rider_locations`, `rider_payouts`, `notifications`, `notification_logs`, `push_tokens`, `audit_logs`, `delivery_zones`, `platform_settings`, `reviews`, `favorites`, `vendor_documents`, `vendor_bank_accounts`, `payouts`, `commissions`, `ledger_entries`, `vendor_payables`, `vendor_payouts`, `financial_adjustments`, `reconciliation_events`.

`private.user_roles` **does exist**; only `public.user_roles` is absent. Do not describe the role system as missing.

**PostGIS status:** no `geography`/`geometry` columns and no GiST spatial indexes appear in the verified catalog; existing branch coordinates are plain `double precision` — VERIFIED (definition). Whether the PostGIS extension is available or enabled on the instance is **UNVERIFIED**. PostGIS is treated as PROPOSED and must not be described as installed until a migration confirms it (§6.7).

---

# 3. Current authentication and authorization model

## 3.1 Auth configuration

| Setting | Value | Status |
|---|---|---|
| Email provider | Enabled | VERIFIED (definition) |
| Google provider | Enabled | VERIFIED (definition) |
| Phone provider | Disabled | VERIFIED (definition) |
| Anonymous users | Disabled | VERIFIED (definition) |
| Signup | Enabled (`disable_signup: false`) | VERIFIED (definition) |
| Email confirmation | Required (`mailer_autoconfirm: false`) | VERIFIED (definition) |
| Passkeys | Disabled | VERIFIED (definition) |
| SAML | Disabled | VERIFIED (definition) |
| SMS provider | Twilio configured at project level | VERIFIED (definition) |
| MFA | No app-level MFA flow | VERIFIED (definition) |

**VERIFIED (definition):** public signup is open at the auth server although the app exposes only an admin login. Anyone can create an auth user; they receive no role row and therefore no privileges, because every non-public policy requires `private.has_role(...)` or row ownership.

**Guest checkout and auth:** the approved guest flow does not use Supabase Auth. Guests must not be created as auth users and anonymous sign-in remains disabled; guest checkout is a data path on the order, not an authentication path (§6.6).

## 3.2 Profile model

- `profiles` = `id` (FK `auth.users`), `full_name`, `phone`, timestamps. No email, role, or avatar — VERIFIED (definition).
- Email lives only in `auth.users` and is reachable by the signed-in client via `supabase.auth.getUser()` — VERIFIED (definition).
- No admin policy on `profiles`, so admins cannot list customer emails/names through RLS — VERIFIED (definition).
- No `auth.users` trigger creates a profile row — VERIFIED (definition). Profile creation is the client's responsibility (the `Users can insert own profile` policy exists for that purpose).

**Implication:** guest customers have no `profiles` row and no auth identity; their contact details (name, email, phone, delivery address) must live on the order itself. Any admin screen needing a customer email should read it from the order (PROPOSED `orders.customer_email`), not from `profiles` or `auth.users`. Customer accounts are deferred post-MVP; `profiles` remains the table for authenticated users.

## 3.3 Administrator role assignment — reconciled

The existing system is complete and is **not** opaque:

1. `public.user_role` enum defines `customer`, `admin`, `vendor_staff`, `rider`.
2. `private.user_roles(user_id, role)` assigns roles; PK `(user_id, role)` allows multiple roles per user; FK to `auth.users` with `ON DELETE CASCADE`.
3. `private.has_role(required_role user_role)` is `SECURITY DEFINER`, `STABLE`, `search_path = ''`, reads `private.user_roles` filtered by `auth.uid()`.
4. `public.is_current_user_admin()` is a `SECURITY INVOKER` wrapper returning `private.has_role('admin')`.
5. All 14 admin policies call `private.has_role('admin'::user_role)`.

**Therefore:** revision 1's claims that admin authorization was an opaque function, that no role table existed, and that a new `admin_users` table was required are all **withdrawn**. There is nothing to replace; there is a role system to extend.

**What is genuinely missing** is not admin identity but the *other* roles' wiring:

- `vendor_staff` exists in the enum but has no table linking a user to a vendor or branch, and no policy references it.
- `rider` exists in the enum; `riders.user_id` provides the identity link, but no policy lets a rider read their assigned deliveries.
- No admin sub-roles exist. Whether `admin` alone is sufficient is an open product question (§9).

## 3.4 How the application protects admin routes

1. `ProtectedAdminRoute` blocks rendering until `AuthContext` finishes loading — VERIFIED (definition).
2. Unauthenticated users are redirected to `/admin/login` — VERIFIED (definition).
3. Authenticated non-admins are redirected to `/` — VERIFIED (definition).
4. The guard is client-side only; the same user can call PostgREST directly with their JWT — VERIFIED (definition).
5. Server-side enforcement for admin writes is provided by the 14 `private.has_role('admin')` policies — VERIFIED (definition), not runtime-tested.

**Conclusion:** the client guard is a UX control; the database is the authorization boundary. That boundary is correctly shaped for admin-only writes and customer-own reads, but it has no vendor or rider dimension.

## 3.5 What must change for customer, vendor, and rider identities (MVP-scoped)

| Requirement | Current state | Needed change | MVP? | Status |
|---|---|---|---|---|
| Guest checkout | No form; `orders.customer_id NOT NULL` blocks guest orders | Public guest checkout path (narrow RPC or Edge Function), nullable `customer_id`, order contact fields including `customer_email`; no artificial auth users | **Yes** | VERIFIED (definition) gap / PROPOSED |
| Customer accounts | No customer auth UI | Deferred post-MVP; ordering must not require an account | No | PROPOSED |
| Customer order access | Policies scope to `customer_id = auth.uid()` | No customer-facing order tracking in MVP; optional guest access mechanism only if needed internally/future (§9) | No | VERIFIED (definition) / PROPOSED |
| Vendor login | No vendor identity | Deferred post-MVP; MVP vendor onboarding and management are admin-operated | No | PROPOSED |
| Vendor membership/branch scope | No user→vendor table | Deferred post-MVP extension point (§3.6) | No | PROPOSED |
| Rider identity | `riders.user_id` unique FK exists | Rider app/auth deferred post-MVP; MVP records delivery-fee collections via an admin/rider workflow (capture mechanism §9) | Deferred | PROPOSED |
| Rider policies | None | Deferred with rider app; not an MVP prerequisite | No | PROPOSED |
| Admin roles | `user_role.admin` works via `private.has_role` | No role-model change needed; add admin MFA and audit in hardening | **Yes** | VERIFIED (definition) / PROPOSED |

## 3.6 Extending the existing role model (post-MVP extension point)

**Design constraint:** `user_role` already contains `vendor_staff` and `rider`, and `private.has_role()` already resolves a role for the current user. Phase 3 must build on these, not create a parallel `admin_users` / `vendor_role` vocabulary.

**MVP scope note:** vendor self-service dashboards, vendor/staff accounts and invitation flows, and the rider app are **deferred post-MVP** (§8). Vendor membership and branch scoping below are therefore an **extension point, not an MVP prerequisite**. Do not build them before the MVP is complete.

**Deferred extension — vendor membership.** `private.user_roles` records *that* a user is `vendor_staff`, but not *which* vendor or branch. That dimension genuinely does not exist and cannot be derived, so one mapping table is justified when vendor self-service is implemented:

```sql
-- PROPOSED. Justification: private.user_roles has no vendor dimension.
create table private.vendor_members (
  vendor_id  uuid not null references public.vendors(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (vendor_id, user_id)
);

-- PROPOSED. Optional: only needed if staff are restricted to specific branches.
create table private.vendor_member_branches (
  vendor_id uuid not null,
  user_id   uuid not null,
  branch_id uuid not null references public.vendor_branches(id) on delete cascade,
  primary key (vendor_id, user_id, branch_id),
  foreign key (vendor_id, user_id)
    references private.vendor_members(vendor_id, user_id) on delete cascade
);
```

Semantics: a member with no `vendor_member_branches` rows is vendor-wide; a member with rows is branch-scoped. Membership rows live in `private` so they are not exposed through PostgREST, mirroring `private.user_roles`.

**Explicitly rejected as duplicates:**

| Revision-1 proposal | Why removed |
|---|---|
| `admin_users` table | Duplicates `private.user_roles` + `user_role.admin`. |
| `admin_role` enum (`super_admin`, `operations`, …) | No requirement yet; `admin` suffices. Add only if sub-roles are agreed. |
| `vendor_role` enum (`owner`, `manager`, `staff`) | Duplicates `user_role.vendor_staff`. Extend `user_role` instead if distinct vendor ranks are required. |
| `public.is_admin()` helper | Duplicates `private.has_role('admin')`. |

**Role checks to add later (post-MVP; all must copy the `has_role` security pattern in §6.5):**

- `private.has_vendor_access(p_vendor_id uuid)` — membership test.
- `private.has_branch_access(p_branch_id uuid)` — branch-scoped test, honoring vendor-wide members.
- Rider checks need no helper: `exists (select 1 from public.riders r where r.id = deliveries.rider_id and r.user_id = auth.uid())` is sufficient and avoids a new function (deferred with the rider app).

**Provisioning:** role rows and membership rows are written by admins through an RPC or by migrations, never by a client-callable endpoint. `private.user_roles` has no `authenticated` grant, which already prevents self-assignment. Admin role grants remain MVP-relevant; vendor/rider membership provisioning is post-MVP.

---

# 4. Existing business workflows: implemented vs demo

| Area | What exists | What is demo/missing | Status |
|---|---|---|---|
| Vendor onboarding | Admin-only form creates vendor in `draft` plus first branch; activate/pause | No self-service, KYC, document upload, or approval workflow; create is non-transactional | VERIFIED (definition) |
| Vendor branches | Schema supports many branches; UI creates one and shows the first | No branch list/edit/disable UI; hours tables unused | VERIFIED (definition) |
| Vendor hours | `vendor_hours` with weekday, open/close, `is_closed` | No UI, no seeding, no enforcement | VERIFIED (definition) |
| Menu and categories | `food_categories`, `menu_items`, `menu_item_schedules`, `availability_overrides` exist | No UI, no seed data, no image upload, no category management | VERIFIED (definition) |
| Availability | `is_active`, weekly schedules, dated overrides | No UI; overrides not publicly readable; no "available now" resolver | VERIFIED (definition) |
| Shopping cart | Client-side `useState` cart | Not persisted, not per-vendor, no price/stock validation | VERIFIED (definition) |
| Checkout | Demo toast; offline guard; totals shown | Approved MVP guest checkout collects full name, email, Nigerian phone, delivery address, optional instructions (no email verification; no auth user); no form, no order creation, no payment | VERIFIED (definition) / approved requirement |
| Customer identity | None | MVP requires no customer accounts; guest contact data belongs on the order (PROPOSED `orders.customer_email` etc.). Accounts, history, and tracking are deferred post-MVP | VERIFIED (definition) / approved requirement |
| Orders | `orders`, `order_items`, `order_events` with generated totals and snapshots | No guest-order support (`customer_id NOT NULL`, no `customer_email`); no admin order/fulfilment UI; no transition enforcement | VERIFIED (definition) |
| Payments | `payments` with provider, unique reference, raw response | No Paystack SDK/keys, initialize, webhook, verify, refund, receipts; no automatic vendor split by design; manual vendor payout ledger absent | VERIFIED (definition) |
| Vendor settlement | None | No payable balances, payout records, outstanding balances, financial adjustments, or reconciliation history; Paystack arrangement approval for manual payouts UNVERIFIED | VERIFIED (definition) / UNVERIFIED (approval) |
| Geospatial discovery | `vendor_branches.latitude`/`longitude` only | No PostGIS/geography column/GiST index, distance-ordered nearby search, consent handling, discovery-vs-delivery separation, branch delivery radius/zones, or branch-specific delivery fee | VERIFIED (definition) / PROPOSED |
| Delivery | `deliveries`, `riders`, `delivery_fee_collections` | No manual dispatch UI/RPC; no rider app (deferred); collection table lacks `delivery_id` index and collector/rider attribution; bank-transfer verification is manual; no tracking/GPS | VERIFIED (definition) |
| Notifications | None | No customer email receipts, operational notifications, or outbox | VERIFIED (definition) |
| Admin operations | Login, placeholder dashboard, vendor list/create/status | No verification workflow, branch/menu/order/fulfilment/dispatch/payout pages; nav links unresolved | VERIFIED (definition) |

## 4.1 Established Comida requirements (previously open questions)

These are settled by the README and are corroborated by the schema. They are **not** open questions.

| ID | Requirement | Evidence |
|---|---|---|
| R1 | The online payment covers **food subtotal + a flat ₦500 Comida service fee only**. | README; `orders.online_total_kobo` generated as `food_subtotal_kobo + service_fee_kobo`; `service_fee_kobo DEFAULT 50000`. |
| R2 | The **delivery fee is not paid online**. It is paid directly to the rider on delivery, by **cash or bank transfer**. | README; `delivery_payment_method` enum = `cash`, `bank_transfer`; `delivery_fee_kobo` excluded from `online_total_kobo`. |
| R3 | The delivery fee is **recorded** after collection, with method, amount, timestamp, and rider confirmation. | `delivery_fee_collections(amount_kobo, method, collected_at, confirmed_by_rider, notes)`. |
| R4 | The service fee is **flat per order**, not a percentage, and currently ₦500. | `service_fee_kobo` integer default `50000`; no percentage column anywhere. |
| R5 | Each order belongs to **exactly one vendor and one branch**. | `orders.vendor_id NOT NULL`, `orders.branch_id NOT NULL`. |
| R6 | The initial market is **Owerri, Imo State, Nigeria**. | `vendor_branches` defaults `'Owerri'`, `'Imo'`, `'Nigeria'`; README. |
| R7 | **Paystack** is the online payment provider. | `payments.provider DEFAULT 'paystack'`; README. |
| R8 | Vendor onboarding is **admin-operated**; vendors do not self-serve. | README; `Vendors.jsx`; admin-only policies. |
| R9 | No payment secret may exist in frontend code. | README; `.env` contains only URL and publishable key. |
| R10 | **Guest checkout is mandatory.** Customers do not need an account. Checkout collects full name, email, Nigerian phone, delivery address, and optional delivery instructions. Email verification is not required for the MVP. Email is required for Paystack initialization and receipts. No artificial Supabase Auth users are created for guests. | Approved product decision (Revision 4). |
| R11 | **Geospatial discovery uses PostgreSQL geospatial capabilities; PostGIS is recommended** for `geography(Point, 4326)`, GiST indexing, distance-ordered nearby branch discovery, and multiple branches per vendor. Location access only with customer consent. | Approved product decision (Revision 4); not installed. |
| R12 | **Discovery location and delivery location are separate concepts** and must not be conflated. Discovery location is the customer's current/selected location for finding branches; delivery location is the final address and coordinates supplied at checkout. | Approved product decision (Revision 4). |
| R13 | **Delivery serviceability is independent of proximity.** Each branch supports configurable delivery radius or service zones and a branch-specific delivery fee. | Approved product decision (Revision 4). |
| R14 | **Branch-specific menu items are supported.** Recommend explicit branch ownership for the MVP if vendor-wide items are not required; vendor/branch consistency must be database-enforced; schedules and overrides must respect branch ownership and activity. | Approved product decision (Revision 4). |
| R15 | **Vendor settlement is manual.** Customer pays Paystack → Comida receives/records online payment → admin coordinates vendor acceptance/fulfilment → admin confirms fulfilment → manual vendor payout after confirmation → payout recorded and reconciled against vendor payable balance. No automatic Paystack split at checkout in the MVP; automated settlement is a future enhancement. | Approved product decision (Revision 4). |
| R16 | **Auditable financial records are required:** vendor payable balances, payout records, outstanding balances, refunds, financial adjustments, and reconciliation history. The arrangement is **not assumed to be legally permissible escrow**; Paystack must confirm manual vendor payouts after fulfilment are permitted under Comida's approved merchant arrangement before live deployment. | Approved product decision (Revision 4); Paystack confirmation UNVERIFIED. |
| R17 | **Delivery fee collection:** delivery fee is excluded from Paystack; customer pays the rider directly; accepted methods are cash and bank transfer; rider records amount and method; bank transfer must be verified by the rider against actual account credit, not a screenshot alone. Partial collections remain possible unless a product decision prohibits them. | Approved product decision (Revision 4); README; `delivery_fee_collections`. |
| R18 | **MVP scope:** storefront + nearby branch discovery, guest checkout, Paystack, admin vendor onboarding/verification, admin branch/menu management, admin order management, manual fulfilment coordination, manual rider assignment/dispatch, rider delivery-fee collection records, manual vendor payout recording/reconciliation, essential customer email receipts and operational notifications. Vendor dashboards, staff accounts, rider app, automated dispatch, live GPS, automated settlement, customer-facing tracking, and native apps are deferred. | Approved product decision (Revision 4); roadmap in §8. |

**Vendor payable clarification (Revision 4.1, preserving the approved no-vendor-commission model):** Comida does not charge vendors commission. Default vendor payable for an eligible fulfilled/delivered order is the eligible food subtotal (`orders.food_subtotal_kobo`); the Comida service fee and the rider-collected delivery fee are not part of it. Only documented refunds or explicitly authorized financial adjustments may alter vendor payable (§6.9).

**Consequences for the report:** revision 1 asked whether the delivery fee is paid online or to the rider, who sets it, and whether ₦500 is per order or a percentage. R1–R4 answer those. Revision 4's approved decisions answer whether guest checkout is required, whether email is collected/verified, whether vendor splits are automatic, and whether PostGIS is used (R10–R18). Those questions are removed from §9.

## 4.2 Remaining workflow conflicts

1. **`orders.customer_id NOT NULL` blocks the approved guest checkout.** A guest order has no auth user; the column must become nullable (or an equivalent approved model applied) and contact fields including `customer_email` stored on the order. This is the primary schema incompatibility for MVP checkout — VERIFIED (definition).
2. **No `customer_email` on `orders`**, but guest checkout and Paystack initialization require it (R10) — VERIFIED (definition).
3. **Branch/menu integrity is not enforced.** `menu_items.branch_id` is nullable, `vendor_id` and `branch_id` are independent FKs, schedules inherit only the item, and overrides can mix item/branch without vendor consistency; public predicates also omit branch activity/vendor equality (§2.7) — VERIFIED (definition).
4. **No geospatial discovery or serviceability.** Coordinates are plain `double precision`; no PostGIS geography column, GiST index, distance search, discovery/delivery separation, delivery radius/service zones, or branch-specific delivery fee exists (R11–R13) — VERIFIED (definition) for the gap; PROPOSED for the changes.
5. **The cart can mix vendors, but orders cannot** (R5). The cart must be partitioned per vendor before checkout, or the requirement must change — VERIFIED (definition).
6. **Admin vendor creation is not atomic** (two requests, best-effort rollback) — VERIFIED (definition).
7. **`service_role` has no DML grants.** Bypassing RLS does not bypass table privileges, so an Edge Function using the service key cannot write `payments`/`orders` as currently configured — VERIFIED (definition).
8. **Delivery-fee collection gaps.** `delivery_fee_collections` lacks an index on `delivery_id` and any collector/rider attribution column; partial collections remain permitted (no unique constraint); bank-transfer verification has no recorded evidence field — VERIFIED (definition) for the catalog gaps; PROPOSED for the additions.
9. **No financial records for manual vendor settlement.** No vendor payable balances, payout records, outstanding-balance view, financial adjustments, or reconciliation history exist; Paystack approval of the manual payout arrangement is UNVERIFIED (R15–R16) — VERIFIED (definition) for absent objects.
10. **Storefront displays ratings and prep times that have no database column** — VERIFIED (definition).

---

# 5. Architecture gaps

## 5.1 Checkout and order creation

**Required (approved):** mandatory guest checkout — no account required. Collect full name, email, Nigerian phone, delivery address, and optional delivery instructions. Email verification is not required for the MVP. Email is required for Paystack initialization and receipts. Do not create artificial Supabase Auth users for guests (R10).

**Gaps:**
- No checkout route or form — VERIFIED (definition).
- No order-creation RPC or Edge Function — VERIFIED (definition).
- `orders.customer_id` is `NOT NULL` referencing `auth.users`; **incompatible with guest checkout** — VERIFIED (definition). Proposed nullable model in §6.6.
- No `customer_email` column — VERIFIED (definition).
- No delivery coordinate/geography column on `orders` for serviceability validation; only `delivery_address` text exists — VERIFIED (definition); `orders.delivery_location` is PROPOSED (§6.7).
- No non-admin `INSERT` policy on `orders`/`order_items`, so direct inserts are not a supported path; guest checkout must be a narrow RPC/Edge Function — VERIFIED (definition).
- No idempotency key — VERIFIED (definition).
- `online_total_kobo` is generated server-side, which prevents client tampering with the total, but `food_subtotal_kobo` and `service_fee_kobo` are still client-supplied columns that must be validated server-side — VERIFIED (definition).
- No rate-limiting/abuse design for an unauthenticated checkout path — PROPOSED gap.

## 5.2 Customer account and history (deferred post-MVP)

**MVP decision:** customer accounts are not required for ordering; guest checkout is mandatory. There is no customer-facing order tracking in the MVP (R10, R18).

**Gaps (not MVP blockers):** no customer auth UI; `profiles` has no email or address; no addresses table; no order-history/tracking routes; no favorites/reviews tables — all VERIFIED (definition). Existing own-order read policies already exist (§2.7) and can be reused if accounts are introduced post-MVP.

## 5.3 Vendor dashboard (deferred post-MVP)

**MVP decision:** vendor onboarding and verification, branches, menus, orders, fulfilment coordination, and payouts are **admin-managed** (R18). Vendor self-service is post-MVP.

**Gaps (for the post-MVP roadmap):**
- No user→vendor mapping — VERIFIED (definition).
- No policy references `vendor_staff` — VERIFIED (definition).
- No vendor routes, no vendor auth — VERIFIED (definition).
- No payout/commission model exists in the catalog — VERIFIED (definition); the approved model has no vendor commission (§6.9).
- Vendor CRUD is currently admin-only; a vendor cannot read its own orders — VERIFIED (definition).

## 5.4 Vendor staff and branch scope (deferred post-MVP)

**MVP decision:** vendor/staff accounts and invitation flows are deferred (R18). Keep `user_role` and the `has_role` pattern as extension points; do not build this infrastructure as an MVP prerequisite.

**Gaps (for later):**
- `vendor_staff` exists in `user_role` but is inert — VERIFIED (definition).
- No branch-scope table — VERIFIED (definition).
- No invitation flow, no audit — VERIFIED (definition).

## 5.5 Administrator management

**MVP admin responsibilities:** vendor onboarding and verification, branch and menu management, order management, manual fulfilment coordination, manual dispatch, manual vendor payout recording/reconciliation, and operational notifications (R18).

**Gaps:**
- Admin identity and checks are implemented (`private.user_roles` + `has_role`) — VERIFIED (definition).
- No admin sub-roles — UNVERIFIED whether required.
- No admin audit log — VERIFIED (definition).
- No admin policy on `profiles`, so admins cannot list authenticated users' profiles — VERIFIED (definition). Guest contact details are intended to live on orders (§6.6).
- No MFA flow — VERIFIED (definition).
- No admin management UI for granting roles — VERIFIED (definition).
- No admin pages for verification, branches, menus, orders, fulfilment, dispatch, or payout recording; nav links unresolved — VERIFIED (definition).

## 5.6 Public catalog contract

**Gaps:**
- Public reads are raw table reads with row filters but no column filtering — VERIFIED (definition).
- Branch-activity and vendor–branch equality defects in `menu_items`/`menu_item_schedules` — VERIFIED (definition).
- `availability_overrides` is not publicly readable, so "available now" cannot be computed client-side — VERIFIED (definition).
- No view/RPC contract, no pagination/search, no versioned DTO, no cache strategy — VERIFIED (definition).
- No spatial/nearby discovery query, consent-based location handling, branch serviceability check, or branch-specific delivery fee — VERIFIED (definition) for the gap; PROPOSED for the changes (§6.7).

## 5.7 Order state transitions

**Gaps:**
- No transition function; `order_status` is an enum but nothing constrains movement — VERIFIED (definition).
- `order_events` is not written automatically; no trigger — VERIFIED (definition).
- `actor_user_id` exists but `actor_type` does not, so the *role* of the actor is not recorded — VERIFIED (definition).
- No optimistic concurrency column — VERIFIED (definition).
- MVP workflow requires admin-coordinated vendor acceptance and manual fulfilment confirmation transitions; no admin UI or RPC exists — VERIFIED (definition).

## 5.8 Paystack integration

**Gaps:**
- No SDK, keys, endpoint, webhook, receipts, or reconciliation — VERIFIED (definition).
- `payments.provider_reference` is unique, which supports idempotency, but there is no event-log table for replay protection — VERIFIED (definition).
- No refunds table; `payment_status` includes `refunded`/`partially_refunded`, but no amount/timestamp is stored — VERIFIED (definition).
- `service_role` lacks DML grants; bypassing RLS does not bypass table privileges — VERIFIED (definition).
- No automatic vendor split at checkout is **intentional**; manual payout recording/reconciliation is required (R15) and is missing — VERIFIED (definition).
- Paystack confirmation that collecting customer payments and paying vendors after fulfilment is permitted under Comida's merchant arrangement is **UNVERIFIED** and required before live deployment (R16).

## 5.9 Dispatch and delivery-fee collection

**MVP scope:** manual rider assignment and dispatch coordination, rider delivery-fee collection records (capture mechanism unresolved, §9), and admin reconciliation. Rider mobile application and live GPS are deferred (R18).

**Gaps:**
- `delivery_fee_collections` exists but nothing writes it — VERIFIED (definition).
- No index on `delivery_fee_collections.delivery_id` and no collector/rider attribution column; partial collections remain permitted — VERIFIED (definition).
- No rider policies; a rider cannot see assigned deliveries — VERIFIED (definition); rider app/policies deferred.
- No assignment RPC/UI — VERIFIED (definition).
- No proof of delivery, failure reason, or rider location — VERIFIED (definition); live GPS deferred.
- No recorded verification of bank-transfer collection against actual account credit (operational requirement; no field/evidence exists) — VERIFIED (definition).

## 5.10 Native clients (deferred post-MVP)

**Gaps:** no versioned API, no OpenAPI contract, no mobile auth/deep-link strategy, no push-token table — VERIFIED (definition). Direct table coupling would make schema changes breaking — INFERRED. Native apps are post-MVP (R18).

## 5.11 Vendor settlement and financial records

**Required (approved):** manual vendor settlement — customer pays Paystack, Comida records the online payment, admin coordinates vendor acceptance/fulfilment, admin confirms fulfilment, manual vendor payout after confirmation, payout recorded and reconciled against the vendor's payable balance. No automatic split at checkout. Auditable vendor payable balances, payout records, outstanding balances, refunds, financial adjustments, and reconciliation history are required (R15–R16). **Approved no-vendor-commission model:** default vendor payable is the eligible food subtotal (`orders.food_subtotal_kobo`); only documented refunds or explicitly authorized financial adjustments may change it; no unspecified vendor fees, commissions, or deductions (§6.9).

**Gaps:**
- No vendor payable balance, payout, adjustment, or reconciliation tables exist; existing `payments` records only customer payments against orders — VERIFIED (definition).
- No refund model (amount/timestamp/approver) exists — VERIFIED (definition).
- No admin payout-recording UI or RPC — VERIFIED (definition).
- Whether the arrangement is legally permissible escrow is **not assumed**; Paystack must confirm it under Comida's approved merchant arrangement before live deployment — UNVERIFIED.
- Automated vendor settlement is a future enhancement, not an MVP requirement — approved decision.

## 5.12 Geospatial discovery

**Required (approved):** PostGIS recommended; `geography(Point, 4326)`; GiST indexing; nearby branch discovery ordered by distance; multiple branches per vendor; location access only with customer consent; discovery location separate from delivery location; delivery serviceability independent of proximity; configurable branch delivery radius/service zones and branch-specific delivery fee (R11–R13).

**Gaps:**
- Existing branch coordinates are plain `double precision`; no geography column, no spatial index, no distance query — VERIFIED (definition).
- Whether PostGIS is available/enabled on the instance is UNVERIFIED; it must not be described as installed.
- No consent-based location UX, no discovery-vs-delivery separation in the schema, no delivery coordinate storage on orders for serviceability validation, no serviceability check, no delivery radius/service zones, and no branch-specific delivery fee — VERIFIED (definition) for the gap; PROPOSED for the design (§6.7).

---

# 6. Proposed target architecture

## 6.1 Principles

1. **PROPOSED:** Keep Supabase (Postgres + Auth + Storage + Edge Functions). No unmet requirement justifies Laravel or another backend.
2. **PROPOSED:** Postgres remains the source of truth for identity, roles, prices, totals, delivery serviceability, and transitions.
3. **PROPOSED:** Reuse `private.user_roles` + `user_role` + `private.has_role()`; extend, do not fork. Vendor/rider membership is a post-MVP extension point.
4. **PROPOSED:** Use generated columns where a value is purely arithmetic (`online_total_kobo`, `line_total_kobo` already do this).
5. **PROPOSED:** Never trust client-supplied prices, fees, vendor IDs, roles, statuses, or customer identity.
6. **PROPOSED:** Guest checkout is first-class: no account requirement, no artificial auth users, contact details stored with the order, email verified only as required by Paystack (not by email verification flow).
7. **PROPOSED:** Use PostGIS for geospatial discovery; keep **discovery location** and **delivery location** distinct, and evaluate serviceability independently from proximity.
8. **PROPOSED:** Keep vendor settlement manual and auditable; no automatic Paystack split at checkout in the MVP, and do not assume the arrangement is legally permissible escrow until Paystack confirms it.
9. **PROPOSED:** Scope discipline — do not design or build deferred features (vendor dashboards, staff accounts, rider app, automated dispatch, live GPS, automated settlement, customer tracking, native apps) as MVP prerequisites; keep clean extension points.
10. **PROPOSED:** Preserve Phase 1/2 UI, PWA, performance, and security behaviour.

## 6.2 Backend choice

**PROPOSED:** continue with Supabase. Auth, JWT issuance, RLS, generated columns, and Edge Functions already exist and are in use. The gaps are schema wiring, server functions, and policies — not a missing framework.

## 6.3 Operation matrix (MVP-scoped)

| Operation | Execution | Reason | MVP? | Status |
|---|---|---|---|---|
| Browse public catalog | Owner-executed curated `api` views + narrow RPCs with `anon` | Column minimization, no `anon` base-table access, fix branch/vendor integrity centrally | Yes | PROPOSED |
| Nearby branch discovery | PostGIS-backed RPC with consented discovery location | Distance ordering, discovery/delivery separation | Yes | PROPOSED |
| Delivery serviceability check | RPC/view evaluating branch radius/zones and branch fee | Independent of proximity; branch-specific fee | Yes | PROPOSED |
| Guest checkout / create order | Narrow `anon`-executable RPC or Edge Function (plus authenticated path) | No account required; server recomputes prices/fees, atomic writes, idempotency, rate limits | Yes | PROPOSED |
| Customer accounts / history | Supabase Auth + `profiles` | Deferred; not required for ordering | No | PROPOSED |
| Read own orders | Existing `orders` policy (`customer_id = auth.uid()`) | Reusable when accounts exist; no guest tracking in MVP | No | VERIFIED (definition) |
| Transition order status | Admin RPC `transition_order` | State machine + actor + event; manual fulfilment coordination | Yes | PROPOSED |
| Vendor self-service menu/orders | Client + new vendor policies | Deferred post-MVP; admin manages in MVP | No | PROPOSED |
| Rider read assigned deliveries | Client + new rider policy | Deferred with rider app | No | PROPOSED |
| Admin CRUD catalog | Client + existing `has_role('admin')` policies | Already correct | Yes | VERIFIED (definition) |
| Grant admin roles | RPC or migration, admin-only | `private.user_roles` has no client grant | Yes | PROPOSED |
| Payment initialize | Edge Function | Secret key + server amount + customer email | Yes | PROPOSED |
| Paystack webhook | Edge Function | HMAC verify + idempotency + privilege fix | Yes | PROPOSED |
| Refund | Edge Function + RPC | Secret key + audit + approval workflow | Yes (policy TBD) | PROPOSED |
| Delivery fee collection record | RPC writing existing `delivery_fee_collections` | Rider attribution, partials allowed, bank-transfer verification | Yes | PROPOSED |
| Manual vendor payout recording | Admin RPC + payout ledger | Payable balance, payout record, reconciliation | Yes | PROPOSED |
| Essential notifications | Edge Function + outbox | Receipts + operational messages, retries | Yes | PROPOSED |

## 6.4 Correcting the public catalog (branch defect)

**Privilege correction (Revision 4.1).** A `security_invoker` view executes with the privileges of the **calling role**, and RLS is evaluated as that caller. It does not grant access to base tables. Therefore granting `anon` `SELECT` on a `security_invoker` view while revoking all `anon` `SELECT` from the underlying base tables does not work: queries through the view fail with a permission error instead of returning filtered rows. That earlier proposal was internally contradictory. The standard PostgreSQL behavior is the basis of this correction; the proposed arrangement below is **not implemented or runtime-tested** in this project.

**Selected least-privilege design (PROPOSED, not implemented or verified): owner-executed curated views.** Use an `api` schema of curated views that execute with the privileges of a dedicated view-owner role rather than the caller (`security_invoker = false`, the PostgreSQL default; `security_barrier = true`). This lets `anon` read only the curated rows/columns without granting any base-table access.

1. **Dedicated view-owner role.** Create a `NOLOGIN` role (for example `catalog_view_owner`) that is not a member of `anon`, `authenticated`, or `service_role`, cannot be assumed by clients, is not a table owner, and has neither `BYPASSRLS` nor superuser. Grant it only column-level `SELECT` on the columns the views need — for example omit `vendors.phone`, `vendors.whatsapp_phone`, and `vendor_branches.delivery_notes` from its grants. Column-level grants require revoking any table-level `SELECT` from that role first.
2. **RLS for the view-owner role.** For an owner-executed view, RLS is evaluated against the **view owner**, not the caller. Because the existing public policies are scoped to `anon` and `authenticated`, the dedicated owner role would see no rows unless it is covered. Add permissive `SELECT` policies on the six catalog tables `TO catalog_view_owner` using the corrected active/vendor/branch predicates below (or, if the platform forbids adding that role/policies, own the views with an owner that bypasses RLS and treat the view predicates as the sole row filter — a weaker, explicitly documented tradeoff). The view bodies repeat the same predicates as defense in depth. The verified current policy count remains 29; these owner-role policies are PROPOSED additions that would raise the count when implemented.
3. **Curated views.** Create the views with explicit column lists and `WITH (security_barrier = true)`. The security barrier restricts unsafe predicate pushdown across the view boundary: non-leakproof caller expressions must not be evaluated ahead of the view's security conditions. PostgreSQL may still evaluate leakproof functions ahead of the barrier. `security_barrier` is therefore an additional protection, not a substitute for correct ownership, column privileges, RLS policies, and runtime security testing:
   - `api.v1_vendors` — exclude `phone`, `whatsapp_phone`.
   - `api.v1_vendor_branches` — expose only discovery-safe fields (e.g. branch id, vendor id, name, area/address summary, coordinates for discovery, active status); keep exact coordinates or delivery notes out if not required for discovery.
   - `api.v1_menu_items` — `is_active` **and** vendor active **and** (`branch_id IS NULL` or the branch is active **and** `b.vendor_id = menu_items.vendor_id`); once branch ownership is mandatory for MVP (§6.8), the `branch_id IS NULL` branch can be removed.
   - `api.v1_menu_item_schedules` — the same item/vendor/branch integrity check as `api.v1_menu_items`, resolved through its `menu_item_id`.
   - `api.v1_vendor_hours` — unchanged from the base policy semantics: branch active **and** `b.vendor_id = v.id` **and** vendor active (the existing policy already enforces all three).
   - `api.v1_catalog` — aggregated JSON for a single round trip.
4. **Caller grants.** Revoke `SELECT` on all six base catalog tables from `anon`. For catalog reads, grant `anon` only `USAGE` on schema `api` and `SELECT` on the `api.v1_*` views (narrow RPC `EXECUTE` grants are separate, per §6.7). `anon` then has no direct base-table access, and `authenticated` keeps its existing base grants and policies for admin operations (grant view `SELECT` to `authenticated` only if the storefront uses the same safe projection).
5. **Fix the two base policies as well.** Independently of the views, amend the `menu_items` and `menu_item_schedules` public policies to include branch activity and `b.vendor_id = menu_items.vendor_id` (§2.7). This keeps direct `authenticated` reads from bypassing branch integrity; the views remain the public contract for `anon`.
6. **Discovery/serviceability RPCs.** Nearby-branch discovery and the serviceability/fee check remain narrow RPCs (§6.7) rather than broad views: fixed `search_path`, explicit input validation, minimal result fields, restricted `EXECUTE`, and no base-table grants to `anon`. They do not replace the catalog views.
7. **Exposure and verification.** PostgREST must be configured to expose the `api` schema (or the views placed in an exposed schema) — a PROPOSED configuration change, not verified. Before relying on this design, test as `anon` that views succeed, direct base-table reads are denied, inactive-branch and mismatched vendor/branch rows are absent, and sensitive columns are absent; test `authenticated` and admin paths for no regression. Do not describe this arrangement as implemented or verified until those tests pass.

**Alternative considered (smaller change):** fix the two base policies in place, revoke table-level `anon` `SELECT`, and grant `anon` only column-level `SELECT` on safe columns. `security_invoker` views can then work because the caller holds the underlying column privileges. This is coherent and simpler, but `anon` can still query the base tables directly for the granted columns, and the views do not remove that surface. The owner-executed view design above is selected because it removes direct `anon` base-table access entirely.

## 6.5 Review of `SECURITY DEFINER` usage — required controls

The existing `private.has_role()` is the correct pattern. Any new helper must match it. The revision-1 examples used `set search_path = public, pg_temp` with unqualified table names; **that is unsafe and is withdrawn.**

**Why the old pattern was unsafe:** putting `pg_temp` on the `search_path` of a `SECURITY DEFINER` function lets a caller create a temporary object that shadows an unqualified reference. Putting `public` first has the same class of risk if any role can create objects there. Because the function runs with the owner's privileges, shadowing an unqualified table name can redirect the read to an attacker-controlled object.

**Scope of the two standards.** `SECURITY DEFINER` is used for two different jobs, and one set of rules cannot cover both:

| Class | Examples | Shape | Volatility | Returns |
|---|---|---|---|---|
| **Authorization helper** | `private.has_role`, proposed `has_vendor_access`, `has_branch_access` | Predicate only — answers "may this caller do X?" | `STABLE`, no writes | `boolean` (or a narrow scalar) |
| **Transactional function** | proposed `create_order`, `transition_order`, delivery-fee collection | Performs one atomic business operation | `VOLATILE`, writes | A narrow result (id/status), never a foreign row set |

Controls 1–10 below are the standard for **authorization helpers**, because those functions are invoked inside RLS `USING`/`WITH CHECK` predicates and are client-callable. §6.5.1 gives the separate standard for transactional functions. Applying "read-only and `STABLE`" to `create_order` would be wrong: PostgreSQL rejects writes inside a `STABLE` function, so that rule must be scoped rather than stated globally.

**Required controls for every new `SECURITY DEFINER` authorization helper:**

1. **Empty `search_path`.** Use `SET search_path = ''` exactly as `private.has_role` does.
2. **Fully qualify every object.** `private.user_roles`, `private.vendor_members`, `public.vendors`, `auth.uid()`, `public.user_role`. Never rely on resolution order.
3. **Typed parameters, never identifier strings.** Accept `uuid`/enum values. Never accept a table or schema name; if a name is unavoidable, reject it or use `format('%I')` with validation.
4. **No dynamic SQL.** `has_role` contains none. Avoid `EXECUTE` in any client-reachable definer function.
5. **`STABLE`, not `VOLATILE`, and no writes.** A helper must not be usable as a write primitive, and `STABLE` is required for correct planning when the helper is called from an RLS predicate. (Transactional functions are the documented exception — §6.5.1.)
6. **Return only a boolean or a narrow scalar.** Never return rows from a helper callable by clients.
7. **Explicit privilege revocation.** `PUBLIC` receives `EXECUTE` by default on new functions, so revoke it:

```sql
revoke all on function private.has_vendor_access(uuid) from public, anon;
grant execute on function private.has_vendor_access(uuid) to authenticated;
```

8. **Owner discipline.** Keep the owner as a role that cannot be assumed by clients (here `postgres`, which is `BYPASSRLS` but not superuser). Do not let the owner be a role with `CREATE` on `public`.
9. **Place helpers in `private`,** not `public`, so PostgREST does not expose them as RPC endpoints. `private.has_role` is correctly placed; `public.is_current_user_admin` is a deliberate, minimal public wrapper.
10. **Wrapper rule.** If a `public` invoker wrapper is exposed, confirm the caller also holds `EXECUTE` on the definer helper — exactly the dependency `is_current_user_admin` → `has_role` relies on.

### 6.5.1 Separate standard for transactional `SECURITY DEFINER` functions

`create_order`, `transition_order`, and a delivery-fee-collection RPC must write `orders`, `order_items`, `order_events`, and `delivery_fee_collections`. They cannot be `STABLE` and cannot be read-only. They are still `SECURITY DEFINER`, because the caller has no `INSERT`/`UPDATE` policy on those tables (§2.7) and pricing must be computed from base tables the client must not control. The following standard replaces controls 5 and 6 for this class; controls 1–4 and 7–10 still apply unchanged.

1. **`VOLATILE` (the default), never `STABLE` or `IMMUTABLE`.** PostgreSQL rejects data-modifying statements in non-volatile functions, so marking `create_order` `STABLE` would fail at runtime rather than merely being poor style.
2. **One transaction, all-or-nothing.** Use a `plpgsql` body (or a single `sql` statement with CTEs). Every write — order row, item rows, the `created` event — commits together or not at all. Never split an order across multiple client calls.
3. **Verify caller identity, or explicitly handle guest requests.** The owner is `postgres`, which is `BYPASSRLS`, so RLS does **not** filter the function's own statements. For authenticated-only functions, assert `(select auth.uid()) is not null` and any required role/membership before writing, and scope writes to that caller. For guest checkout, do **not** require `auth.uid()`; instead treat the request as guest (`customer_id = NULL`), enforce guest-specific validation and rate limiting, and never treat supplied contact fields as authenticated identity (§6.6).
4. **Never accept identity, price, fee, or status from the client.** For an authenticated caller, derive `customer_id` from `auth.uid()`; for a guest caller, set `customer_id = NULL` and store the supplied contact data as order fields — never accept a client-supplied `customer_id`. Re-read `menu_items.price_kobo`, recompute `food_subtotal_kobo` and the ₦500 `service_fee_kobo` server-side (R1, R4), and set the initial status to `'pending_payment'` inside the function. Reject items that are inactive, belong to another vendor/branch, or sit on an inactive branch — the same integrity check as §2.7 and §6.8, applied at write time. Validate the confirmed delivery coordinates against the selected branch's serviceability rule before creating the order/payment and never accept a client-computed deliverable flag or branch fee (§6.7).
5. **Validate every transition against an explicit allow-list.** `order_status` is an enum but nothing constrains movement (§5.7), so `transition_order` must reject illegal edges and write the `order_events` row (`from_status`, `to_status`, `actor_user_id = auth.uid()`, or NULL for system) in the same transaction.
6. **Return a narrow result.** Return the new `orders.id`, `order_number`, and status — not `SETOF` rows that could leak other customers' data. `RETURNS TABLE` is acceptable only when every returned row is provably the caller's. A guest checkout response must not include an order-access token unless the approved guest-access design requires one (§6.6).
7. **Idempotency is a function concern.** Accept a caller-supplied idempotency key, store it under a unique constraint, and return the original result on replay instead of creating a second order (§5.8).
8. **Raise typed errors, do not swallow them.** Use `RAISE EXCEPTION` with a deliberate `SQLSTATE` (e.g. `P0001` or a custom class) and a generic message; never surface internal identifiers or table names to the client (§7).
9. **Restrict `EXECUTE` grants to the minimum caller role.** Authenticated-only functions grant to `authenticated` and never to `anon`. Guest checkout is approved and must be callable without a session: expose it either as a narrow `anon`-executable RPC (with rate limiting and abuse controls) or through an Edge Function, granting `EXECUTE` only on that specific function and never table privileges to `anon`. If a dedicated least-privilege role can be used, prefer it over broad `anon`.
10. **Same owner and placement discipline.** Keep the owner as `postgres`; place the function where PostgREST exposure is intentional (`public` for callable RPCs, `private` for internal helpers) and revoke the default `PUBLIC` `EXECUTE` explicitly.

**Illustrative transactional shape (PROPOSED, NOT production-ready):**

```sql
-- ILLUSTRATIVE ONLY. Not production-ready: the item loop, price/fee
-- recomputation, idempotency, rate limiting, and order_events write are omitted.
-- Supports both authenticated and guest callers. Assumes the PROPOSED PostGIS
-- delivery_location column and serviceability rules (§6.7).
create or replace function public.create_order(
  p_vendor_id uuid,
  p_branch_id uuid,
  p_items     jsonb,
  p_customer_name  text,
  p_customer_email text,      -- required for Paystack + receipts (R10)
  p_customer_phone text,      -- Nigerian phone, validated server-side
  p_delivery_address text,
  p_delivery_lat double precision,  -- confirmed delivery point (mandatory for new orders)
  p_delivery_lng double precision,
  p_delivery_instructions text default null,
  p_idempotency_key uuid default null
)
returns table (order_id uuid, order_number bigint, status public.order_status)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_customer_id uuid;
begin
  -- Authenticated path: derive identity from the JWT. Guest path: no auth user.
  -- The client never supplies customer_id; guest contact fields are order data.
  v_customer_id := (select auth.uid());

  if v_customer_id is null then
    if p_customer_name is null or p_customer_email is null
       or p_customer_phone is null or p_delivery_address is null then
      raise exception 'contact details required' using errcode = '22023';
    end if;
  end if;

  if p_delivery_lat is null or p_delivery_lng is null
     or p_delivery_lat not between -90 and 90
     or p_delivery_lng not between -180 and 180 then
    raise exception 'valid delivery coordinates required' using errcode = '22023';
  end if;

  insert into public.orders (
    customer_id, vendor_id, branch_id, status,
    customer_name, customer_email, customer_phone,
    delivery_address, delivery_location, delivery_instructions,
    food_subtotal_kobo, service_fee_kobo
  )
  values (
    v_customer_id, p_vendor_id, p_branch_id, 'pending_payment',
    p_customer_name, p_customer_email, p_customer_phone,
    p_delivery_address,
    -- Illustrative only: qualify PostGIS functions to the extension's actual
    -- installed schema (UNVERIFIED) and validate branch serviceability first.
    extensions.st_setsrid(extensions.st_makepoint(p_delivery_lng, p_delivery_lat), 4326)::extensions.geography,
    p_delivery_instructions,
    0, 50000            -- subtotal recomputed from base prices; never trusted
  )
  returning id into v_order_id;

  -- TODO before use: validate items and recompute prices from public.menu_items;
  -- verify item active + vendor/branch integrity + branch active;
  -- validate delivery_location against the branch's delivery radius/service zone
  -- and reject if not serviceable; insert order_items;
  -- insert order_events; enforce idempotency; apply rate limiting for guest calls.

  return query
    select o.id, o.order_number, o.status
    from public.orders o
    where o.id = v_order_id;
end;
$$;

revoke all on function public.create_order(uuid, uuid, jsonb, text, text, text, text, double precision, double precision, text, uuid)
  from public;
grant execute on function public.create_order(uuid, uuid, jsonb, text, text, text, text, double precision, double precision, text, uuid)
  to authenticated;
-- Guest checkout additionally requires a controlled anon path (narrow anon
-- EXECUTE grant on this function or an Edge Function) plus rate limiting;
-- do not grant anon table privileges. Exact production design is unresolved (§9).
```

The example is intentionally skeletal and assumes the PROPOSED `orders.customer_id` nullable change, `orders.customer_email` column, and `orders.delivery_location` column (§6.6, §6.7). The PostGIS schema qualification is illustrative and must match the actual extension installation. It is shown to fix the *shape* (volatile, transactional, guest-aware caller handling, delivery-location validation placeholder, revoked default grant), not as finished SQL. The `grant ... to authenticated` line above is only the authenticated half; the guest half must be completed deliberately with the §9 decision on the guest checkout exposure path (and guest access mechanism if one is needed).

**Compliant authorization-helper example (PROPOSED):**

```sql
create or replace function private.has_vendor_access(p_vendor_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.vendor_members vm
    where vm.vendor_id = p_vendor_id
      and vm.user_id = (select auth.uid())
      and vm.is_active
  );
$$;

revoke all on function private.has_vendor_access(uuid) from public, anon;
grant execute on function private.has_vendor_access(uuid) to authenticated;
```

**Branch-scoped variant (PROPOSED):**

```sql
create or replace function private.has_branch_access(p_branch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.vendor_branches vb
    join private.vendor_members vm
      on vm.vendor_id = vb.vendor_id
     and vm.user_id = (select auth.uid())
     and vm.is_active
    where vb.id = p_branch_id
      and (
        not exists (
          select 1 from private.vendor_member_branches scoped
          where scoped.vendor_id = vm.vendor_id
            and scoped.user_id = vm.user_id
        )
        or exists (
          select 1 from private.vendor_member_branches scoped
          where scoped.vendor_id = vm.vendor_id
            and scoped.user_id = vm.user_id
            and scoped.branch_id = p_branch_id
        )
      )
  );
$$;

revoke all on function private.has_branch_access(uuid) from public, anon;
grant execute on function private.has_branch_access(uuid) to authenticated;
```

**Rider policy needs no definer function** — an inline `EXISTS` against `riders` is both cheaper and safer:

```sql
-- PROPOSED
create policy "Riders can view own deliveries"
on public.deliveries for select to authenticated
using (
  exists (
    select 1 from public.riders r
    where r.id = deliveries.rider_id
      and r.user_id = (select auth.uid())
  )
);
```

## 6.6 Guest checkout and order creation (PROPOSED)

**Approved decision (R10):** guest checkout is mandatory. Customers order without an account. Checkout collects full name, email, Nigerian phone, delivery address, and optional delivery instructions. Email verification is not required for the MVP. Email is required for Paystack initialization and customer receipts. No artificial Supabase Auth users may be created for guests.

**Verified incompatibility:** `orders.customer_id` is `NOT NULL` and references `auth.users(id)` (§2.2). A guest order has no auth user, so it cannot be inserted today.

**Recommended guest-order model (PROPOSED; details remain to be finalized):**

1. **Make `orders.customer_id` nullable**; `NULL` denotes a guest order. Authenticated orders keep `customer_id = auth.uid()`. The FK to `auth.users` stays for non-null values.
2. **Store required contact data on the order.** Existing `customer_name`, `customer_phone`, `delivery_address`, and `delivery_instructions` cover most fields; add `customer_email text` (required at checkout for Paystack and receipts; enforce `NOT NULL` for guest rows or validate in the RPC). Add `delivery_location geography(Point, 4326)` for the confirmed delivery coordinates (§6.7). No email-verification flag or flow is required for the MVP.
3. **No artificial auth users.** Do not create rows in `auth.users` or use Supabase anonymous sign-in for guests.
4. **Guest access mechanism (only if needed):** the MVP has **no customer-facing order tracking**, so a guest access token is not required for that purpose. If internal or future access needs an unguessable handle, use a high-entropy random token (e.g. ≥256 bits) stored hashed, never derived from `order_number`/`id`. The exact mechanism is unresolved (§9).
5. **Authenticated vs guest paths without trusting client identity:**
   - If a request carries a valid JWT, the server derives identity from `auth.uid()` and sets `customer_id` to it. A client-supplied `customer_id` is never accepted.
   - If there is no JWT, the server treats the request as guest: `customer_id = NULL`; name/email/phone/address/instructions are order *contact data*, not authenticated identity, and confer no authorization to read or modify orders.
   - Guest checkout is exposed either as a narrowly scoped `anon`-executable RPC or via an Edge Function, with rate limiting/abuse controls and idempotency. `anon` never receives direct table privileges.
   - An authenticated user may check out as themselves; a guest order must not be silently attached to an existing auth account, to avoid account-takeover/enumeration.
6. **Same server-side validation for both paths:** recompute prices/fees from base tables, validate branch/vendor integrity and activity, validate the confirmed delivery coordinates against the branch's serviceability rule, set status to `pending_payment` inside the function, and write `order_events` atomically. Discovery coordinates are never accepted as delivery coordinates without explicit confirmation at checkout (§6.7).
7. **Paystack initialization** uses `orders.customer_email`; the customer receipt is sent to that email.

**No customer-facing tracking in the MVP:** do not build `/orders/:id` tracking, order lookup by email/phone, or a customer order portal. Revisit post-MVP (§8).

## 6.7 Geospatial discovery, serviceability, branch delivery fees and delivery location (PROPOSED)

**Approved direction (R11–R13). PostGIS is PROPOSED, not installed; availability is UNVERIFIED.**

- **PostGIS extension:** enable via migration. Do not describe it as installed until a migration confirms it.
- **Branch-level geography:** add `vendor_branches.location geography(Point, 4326)` (nullable initially). Existing `latitude`/`longitude double precision` columns and range checks already exist — VERIFIED (definition). **Migration path:** enable PostGIS → add `location` → backfill from existing valid coordinates → create a GiST index (`create index ... using gist (location)`) → update readers/writers → keep legacy columns until all consumers migrate (optionally maintain them via trigger/generated expression) rather than dropping them prematurely, preserving existing data.
- **Nearby discovery:** a public RPC accepting the customer's temporary discovery coordinates and returning active branches of active vendors ordered by distance (e.g. `order by location <-> point`), supporting multiple branches per vendor as separate rows. No PostGIS type/index exists today — VERIFIED (definition). Discovery coordinates are query input only; they are not persisted as order data.
- **Consent:** browser geolocation is requested only after explicit customer consent; manual area/address selection must remain available. Do not silently store discovery location.
- **Discovery location vs delivery location (must not be conflated):**
  - *Discovery location* is temporary UI/query context: the customer's current or manually selected point used only to find and order nearby branches. It is ephemeral, is not written to `orders`, `deliveries`, or other persistent tables, and must not be logged in analytics or reused silently.
  - *Delivery location* is the final destination supplied and explicitly confirmed at checkout. It is persisted with the order and used for branch serviceability validation and delivery coordination.
  - **No automatic promotion:** discovery coordinates never automatically become delivery coordinates. If the customer is ordering to their current location, checkout must still ask them to confirm that point (or supply/confirm a different delivery address and point) as the delivery location.
- **Delivery location storage (PROPOSED):**
  - Keep existing `orders.delivery_address text NOT NULL` as the human-readable delivery address (VERIFIED (definition) that it exists).
  - Add `orders.delivery_location geography(Point, 4326)` for the confirmed delivery point. It is **nullable only for legacy rows during backfill**; for new MVP orders it is **mandatory** and enforced in `create_order`. A table-level `NOT NULL` constraint may be added only after legacy rows are backfilled or otherwise handled. Optional metadata such as `delivery_location_source` (e.g. map pin, consented device location, geocoded address) and `delivery_location_accuracy_m` may be recorded to support verification.
  - No separate delivery-address table is required for the MVP: one order has one delivery destination. If saved customer addresses are introduced post-MVP, they can live in a related customer-address record while the order keeps its immutable delivery address/location snapshot. `deliveries` remains one-per-order and does not need a duplicate address column.
  - The existing nullable `orders.delivery_fee_kobo` may snapshot the branch delivery fee quoted at checkout; actual rider collection remains in `delivery_fee_collections` (§6.10). Neither the delivery fee nor coordinates are part of `online_total_kobo`.
- **Mandatory coordinates and validation against branch serviceability (PROPOSED):**
  - For new MVP orders, checkout must capture or confirm a delivery point with coordinates (map pin, consented device location, or a manually entered address that is geocoded and confirmed by the customer). The customer must always be able to enter/select an address manually; device geolocation is optional. Exact capture UX and geocoding provider are unresolved (§9).
  - `create_order` / the serviceability RPC validates coordinate ranges (valid latitude/longitude) and evaluates the selected branch's configured service rule server-side: for a radius rule, `ST_DWithin(branch.location, delivery_location, branch.delivery_radius_m)`; for service zones, `ST_Covers(zone.geography, delivery_location)` or equivalent. It returns deliverable/not-deliverable plus the branch-specific delivery fee.
  - Reject order creation before payment if the branch is inactive, does not own the selected items/branch, or the delivery location is outside the branch's service area. Proximity/distance ordering from discovery never substitutes for this check. The client must not supply a precomputed deliverable flag or fee.
- **Serviceability independent of proximity:** proximity does not imply deliverability. Each branch should support a configurable delivery radius or service zones (PROPOSED: `vendor_branches.delivery_radius_m`, or a `branch_service_zones` table for polygon/area rules) and a **branch-specific delivery fee** (PROPOSED: `vendor_branches.delivery_fee_kobo` or fee-rule table). A serviceability RPC returns deliverable/not-deliverable plus the branch fee.
- **Location-data privacy and retention (PROPOSED):**
  - Delivery addresses and coordinates are personal data. Collect them with a clear checkout notice, use them only for order fulfilment/serviceability/dispatch and related support, and never expose them through public catalog views or public RPC results.
  - Discovery coordinates are not persisted; any client-side caching should be session-only and cleared when no longer needed. Do not log full addresses or coordinates in application/analytics logs.
  - Restrict access to delivery location via RLS and least-privilege grants (admin/operations as needed; guest orders are not publicly readable). Display only the minimum needed in admin lists; full details only where fulfilment requires them.
  - Retain delivery address/coordinates only as long as needed for fulfilment, disputes, refunds, accounting, and legal obligations, then delete or anonymise them. The exact retention period, deletion/export process, consent wording, and applicable Nigerian privacy-law obligations (e.g. NDPA) are unresolved business/legal decisions (§9).
- **Online vs offline amounts:** the branch delivery fee is excluded from Paystack (`online_total_kobo` covers food + ₦500 service fee, R1/R2); the customer pays the rider directly and the collection is recorded in `delivery_fee_collections` (§6.10).
- All schema and extension changes in this section are **PROPOSED**; none exist in the verified catalog.

## 6.8 Branch-specific menu integrity (PROPOSED)

**Current state (VERIFIED definition):** `menu_items.branch_id` is nullable; `vendor_id` and `branch_id` are independent foreign keys with no constraint that the branch belongs to the same vendor; schedules reference only the item; overrides can target an item and/or branch without vendor consistency.

**Approved direction (R14):**
- Support branch-specific menu items. **Recommend making branch ownership explicit for the MVP** by making `menu_items.branch_id NOT NULL` if vendor-wide items are not required. This is a PROPOSED change, not existing behavior; if vendor-wide items are required, keep the nullable model and enforce the conditional rules below.
- **Database-enforced vendor/branch integrity:** add `UNIQUE (id, vendor_id)` on `vendor_branches` and a composite FK `menu_items (branch_id, vendor_id) REFERENCES vendor_branches (id, vendor_id)` (or an equivalent validated mechanism). Note the current `ON DELETE SET NULL` on `menu_items.branch_id` conflicts with `NOT NULL`; choose delete semantics deliberately (e.g. restrict or cascade policy) as part of the migration.
- **Schedules:** `menu_item_schedules` inherit the item's branch and vendor; public/availability resolution must require the item active, vendor active, and the item's branch active **and** owned by the same vendor (the §2.7 predicate update).
- **Overrides:** when an override has both `menu_item_id` and `branch_id`, enforce that the item's branch belongs to the same vendor as the override branch (composite validation); branch-level overrides apply only to that active branch; item-level overrides inherit item branch scope. Availability resolution should consider branch activity and overrides server-side (§9).
- **Public exposure:** curated views/policies must exclude inactive branches and mismatched vendor/branch rows (§2.7, §6.4).

## 6.9 Manual vendor settlement and financial records (PROPOSED)

**Approved direction (R15–R16), including the approved no-vendor-commission model:**

1. Customer pays through Paystack.
2. Comida receives and records the online payment (`payments` against the order).
3. Admin coordinates vendor acceptance and fulfilment.
4. Admin confirms fulfilment.
5. Vendor payout is processed **manually** after fulfilment confirmation.
6. Payout is recorded and reconciled against the vendor's payable balance.

There is **no automatic vendor payment splitting at checkout** in the MVP. Automated vendor settlement is a future enhancement.

**Vendor payable calculation (approved no-vendor-commission model):**

- **No vendor commission or vendor fees.** Comida does not charge vendors commission in the approved model. No unspecified vendor fee, commission, or deduction may be applied to a vendor's payable.
- **Default payable = eligible food subtotal.** For an eligible paid, fulfilled/delivered order, the vendor payable accrues at `orders.food_subtotal_kobo` (the food subtotal attributable to the vendor), **not** `online_total_kobo`. `online_total_kobo` includes Comida's flat ₦500 `service_fee_kobo` (R1/R4), which is retained by Comida and is not part of vendor payable. `delivery_fee_kobo` is excluded from the online payment and collected directly by the rider (R2/R17); it is not part of vendor payable.
- **Adjustments are limited.** Vendor payable may be changed only by (a) a **documented refund** recorded against the order and allocated to the vendor's food subtotal under the approved refund workflow, or (b) an **explicitly authorized financial adjustment** recorded with reason, amount, approver, and audit trail. No other deductions or additions (for example undisclosed fees, penalties, or commissions) are permitted unless the business model is explicitly changed through an approved decision.
- **Illustrative example (PROPOSED, not implemented):** an order has `food_subtotal_kobo = 1,000,000` (₦10,000), `service_fee_kobo = 50,000` (₦500), and `online_total_kobo = 1,050,000` (₦10,500); the delivery fee is collected offline by the rider. Default vendor payable = **₦10,000** (food subtotal). If a documented refund of ₦2,000 is approved and allocated to the vendor's food subtotal, vendor payable becomes **₦8,000**. Comida's ₦500 service fee is not part of payable, and no commission is deducted. If the refund is not allocated to reduce vendor payable, the payable remains ₦10,000; refund policy/allocation is unresolved (§9).

**Required auditable records (PROPOSED; schema details unresolved):**

- Vendor payable ledger/balance: accrual per eligible fulfilled/delivered order equal to `orders.food_subtotal_kobo`; adjustments only from documented refunds or explicitly authorized financial adjustments; **no vendor commission or unspecified vendor-fee deductions**.
- Payout records (vendor, amount, method, reference, paid date, recorded-by admin, status).
- Outstanding balance queries/views.
- Refunds (amount, timestamp, reason, approver, provider reference, allocation to vendor payable).
- Financial adjustments (reason, amount, approver, audit trail; explicitly authorized only).
- Reconciliation history (payout vs payable balance, unmatched/outstanding items).

Prefer append-only/auditable ledger semantics, with entries recording the order/refund/adjustment source, entry type, amount, and actor. Do not assume this arrangement is legally permissible escrow: **Paystack must confirm that collecting customer payments and subsequently paying vendors after fulfilment is permitted under Comida's approved merchant arrangement before live deployment** (UNVERIFIED). Existing `orders`/`payments` remain the customer-payment source; payout tables are new because none exist (§2.9).

## 6.10 Order, payment, delivery-fee collection and payout flow (aligned to R1–R18)

```text
cart (client, partitioned per vendor — R5)
  → checkout form (guest or authenticated: full name, email, Nigerian phone,
        delivery address, confirmed delivery coordinates, optional instructions;
        no email verification; discovery coordinates never auto-filled as delivery)
  → serviceability check for the selected branch and confirmed delivery point
        (server-side; branch radius/service zone; returns deliverable + branch fee)
  → create_order RPC/Edge Function (guest: customer_id NULL; authenticated:
        customer_id = auth.uid(); server recomputes prices/fees, validates
        branch/vendor integrity and activity and delivery serviceability,
        idempotent, rate-limited for guest)
      → orders row (vendor_id, branch_id, customer_id nullable, customer_email,
            delivery_address, delivery_location, status 'pending_payment')
      → order_items rows (item_name, unit_price_kobo, quantity; line_total generated)
      → order_events row (event_type 'created', actor_user_id null for guest/system)
  → payments row ('pending', provider 'paystack', unique provider_reference)
  → Paystack initialize (email = orders.customer_email, amount = online_total_kobo)
  → webhook verified → payments.status 'successful' → orders.status 'paid'
      → order_events row (actor_user_id null for system, event_type 'payment')
      → customer email receipt to orders.customer_email
  → admin coordinates vendor acceptance/fulfilment and confirms transitions:
        accepted → preparing → ready_for_pickup (manual fulfilment coordination)
  → admin manually assigns rider → deliveries row 'unassigned' → 'assigned'
  → rider/delivery transitions: accepted → picked_up → delivered
  → customer pays rider delivery fee directly (cash or bank_transfer);
      rider records amount and method in delivery_fee_collections
      (rider attribution; partial collections allowed; bank transfer verified
      against actual account credit, not screenshot alone)
  → admin confirms fulfilment/delivery
  → admin records manual vendor payout against vendor payable balance
      (default payable = eligible food_subtotal_kobo; adjustments only from
      documented refunds or explicitly authorized financial adjustments;
      no vendor commission or unspecified vendor fees);
      payout recorded and reconciled; no automatic Paystack split
  → essential customer email receipts + operational notifications at key transitions
```

**Delivery-fee collection records (MVP):** keep the existing `delivery_fee_collections` table and do not recreate it. Add an index on `delivery_id` (lookups by delivery are currently unindexed). Do **not** add a unique constraint on `delivery_id`: partial collections (e.g. part cash, part transfer) remain possible unless a product decision prohibits them (§9). Add auditable rider attribution — e.g. `collected_by_rider_id uuid references public.riders(id)` — because `confirmed_by_rider` is only a boolean and does not identify who collected the fee. `method` is already `cash` or `bank_transfer`; for bank transfer the rider must verify actual account credit rather than trusting a screenshot, and any verification evidence/notes should be recorded (field design §9). The fee stays excluded from Paystack (`online_total_kobo` covers food + service fee only, R1/R2), and admin reconciles recorded collections.

**Only these additions are required** — everything else already exists:

| Need | Existing object | Verdict |
|---|---|---|
| Order total | `orders.online_total_kobo` (generated) | Exists — do not add `total_kobo` |
| Line total | `order_items.line_total_kobo` (generated) | Exists — do not add |
| Item snapshot | `order_items.item_name` | Exists — do not add `name_snapshot` |
| Event actor | `order_events.actor_user_id` | Exists — do not add `actor_id` |
| Fee collection | `delivery_fee_collections` | Exists — do not recreate; add attribution + index only |
| Order number | `orders.order_number` (identity) | Exists — do not add a sequence |
| Customer contact | `orders.customer_name`, `customer_phone`, `delivery_address`, `delivery_instructions` | Exist — only `customer_email` is missing |
| Delivery location | `orders.delivery_address` exists; no coordinate/geography column | Add `orders.delivery_location` (§6.7); keep discovery coordinates ephemeral |
| Online vs offline fee | `orders.online_total_kobo` excludes `delivery_fee_kobo` | Already correct (R1/R2) |

Genuinely new columns/tables/objects (all PROPOSED):

- **Guest checkout:** nullable `orders.customer_id`; `orders.customer_email`; optional hashed guest-access token/table only if the §9 mechanism needs one; checkout idempotency mechanism.
- **Geospatial and delivery location:** PostGIS extension; `vendor_branches.location geography(Point, 4326)` + GiST index; branch delivery radius/service zones; branch-specific delivery fee; `orders.delivery_location geography(Point, 4326)` (mandatory for new orders, nullable for legacy backfill) plus optional source/accuracy metadata (§6.7).
- **Branch menu integrity:** composite FK/unique constraint on `(branch_id, vendor_id)`; `menu_items.branch_id NOT NULL` if vendor-wide items are not required.
- **Payments/settlement:** `refunds`; `payment_events` (provider event id unique); vendor payable ledger/balance accruing at eligible `food_subtotal_kobo`; payout records; financial adjustments (documented refunds or explicitly authorized adjustments only); reconciliation history. No vendor commission or unspecified vendor-fee deductions.
- **Delivery-fee collection:** collector/rider attribution column (e.g. `collected_by_rider_id`); index on `delivery_fee_collections.delivery_id`; do **not** add a unique constraint on `delivery_id` unless partial collections are explicitly prohibited (§9).
- **Optional:** `order_events.actor_type`; item option/modifier snapshots; `deliveries.proof_url`, `deliveries.failure_reason` (post-MVP unless required).
- **Notifications:** outbox/notification log for essential customer email receipts and operational notifications.

**Explicitly not proposed:** `order_groups`, `orders.order_group_id`, `orders.total_kobo`, `order_items.name_snapshot`, `order_events.actor_id`, any new `delivery_fee_collections` definition, automatic split-payment fields, vendor commission or unspecified vendor-fee/deduction fields, automatic promotion of discovery coordinates to delivery coordinates, or artificial auth-user/guest identity tables. R5 fixes one vendor per order; the other items duplicate existing columns or contradict approved decisions.

## 6.11 API boundaries

| Caller | Allowed | Must not access |
|---|---|---|
| `anon` | Auth endpoints (admin login); owner-executed curated catalog views; nearby discovery RPC with temporary consented coordinates; serviceability/fee check using confirmed delivery coordinates; narrow guest-checkout RPC/Edge Function with rate limiting | Any direct base catalog/order/payment/profile/delivery/rider/payout table; discovery coordinates as order data; guest order tracking (not MVP); admin data |
| Authenticated customer | Own profile, own orders/items/events/payments/deliveries/collections (existing policies; accounts UI post-MVP) | Other customers, vendor internals, admin data |
| Vendor member (post-MVP) | Own vendor's branches, menu, schedules, hours, orders (new policies) | Other vendors, platform payments, admin data |
| Rider (post-MVP app) | Own `riders` row, assigned deliveries (new policy) | Other riders, unrelated orders |
| Admin | MVP operations via `private.has_role('admin')` policies: vendors, branches, menus, orders, dispatch, collections, payouts, refunds | Payment secrets, service-role key |
| `service_role` | Edge Functions only — **requires resolving the confirmed privilege gap (§2.7); not automatically usable** | Never shipped to a client |

## 6.12 Native client strategy (post-MVP)

**Deferred.** When native apps are revisited: freeze an `api.v1` contract (views/RPC or Edge Function), publish OpenAPI, use PKCE with universal/app links, add `device_tokens`, support deep links to order tracking (post-MVP), and keep the service worker treating all API hosts as `NetworkOnly`. Do not build this infrastructure as an MVP prerequisite (R18).

## 6.13 PWA implications

**PROPOSED:** add `NetworkOnly` for `api.paystack.co`; add route-aware offline handling for the MVP checkout route; keep `/admin/*` online-only; never precache authenticated or guest order data; preserve the Phase 2 update prompt, install flow, image-cache validation, and admin/public separation. Additional role/account routes (`/account/*`, `/orders/*`, `/vendor/*`, `/rider/*`) are post-MVP and should not be pre-built.

---

# 7. Security risks and recommendations

| # | Risk | Evidence | Severity | Recommendation | Status |
|---|---|---|---|---|---|
| 1 | Menu items on deactivated branches remain publicly readable | `menu_items` public policy omits `vendor_branches.is_active` and any vendor–branch equality | High | Fix base predicate (branch active **and** `b.vendor_id = menu_items.vendor_id`) and expose owner-executed curated views | VERIFIED (definition) / PROPOSED |
| 2 | `menu_item_schedules` has the same branch omission | Policy predicate never references `vendor_branches` | Medium | Fix with the same branch-active **and** vendor-equality condition, resolved through its item | VERIFIED (definition) / PROPOSED |
| 3 | `vendor_staff` and `rider` roles exist but no policy uses them | `user_role` enum vs `pg_policies` | Low (post-MVP) | Defer policies with vendor/rider features; preserve enum and role pattern as extension points | VERIFIED (definition) / PROPOSED |
| 4 | `service_role` has no DML grants | `relacl` = `Dxtm` only; `BYPASSRLS = true` does not bypass table privileges | High | Resolve before relevant Edge Function work: explicit grants, dedicated role, or security-definer RPC; not proof every Edge Function architecture is impossible | VERIFIED (definition) / PROPOSED |
| 5 | Public catalog returns whole rows | `anon` SELECT on all columns | Medium | Owner-executed curated views omitting `phone`, `whatsapp_phone`, delivery notes and non-discovery columns; limit coordinates to discovery needs; revoke `anon` base-table SELECT (§6.4) | VERIFIED (definition) / PROPOSED |
| 6 | Admins cannot read authenticated users' profiles | No admin policy on `profiles` | Low/Medium | Guest contact data belongs on orders; add admin `profiles` policy or RPC when customer accounts arrive | VERIFIED (definition) / PROPOSED |
| 7 | Order creation/pricing not implemented | No RPC; no non-admin insert policy | High | `create_order` supporting guest + authenticated paths with server-side price/fee validation under §6.5.1 | VERIFIED (definition) / PROPOSED |
| 8 | No order state machine | Enum only; no transition function | High | Admin `transition_order` + event write in one transaction (§6.5.1); manual fulfilment coordination | VERIFIED (definition) / PROPOSED |
| 9 | No payment verification or receipts | No Paystack code/keys; no email receipt path | High | Edge Functions with HMAC verification, idempotency, and customer email receipts | VERIFIED (definition) / PROPOSED |
| 10 | No refund model | No `refunds` table; no amount/timestamp/approver | Medium | Add `refunds` + approval workflow (§9); reconcile against Paystack | VERIFIED (definition) / PROPOSED |
| 11 | No idempotency for checkout | No key column/table | Medium | Idempotency key per checkout attempt | VERIFIED (definition) / PROPOSED |
| 12 | `orders.customer_id NOT NULL` incompatible with approved guest checkout | Column definition + FK to `auth.users` | High | Make `customer_id` nullable for guests; store contact fields on order; no artificial auth users (§6.6) | VERIFIED (definition) / PROPOSED |
| 13 | No `customer_email` on orders | `orders` columns; required for guest checkout, Paystack, receipts | High | Add `customer_email`; validate server-side at checkout | VERIFIED (definition) / PROPOSED |
| 14 | Public signup open with no onboarding controls | Auth settings | Medium | Rate limits, verification, monitoring; guest checkout does not require signup | VERIFIED (definition) / PROPOSED |
| 15 | No MFA for admins | No MFA flow | High | Enforce Supabase MFA for admin accounts | VERIFIED (definition) / PROPOSED |
| 16 | No admin audit log | No audit table | Medium | Add audit table for admin actions (payouts, refunds, fulfilment) | VERIFIED (definition) / PROPOSED |
| 17 | No schema migrations in the repository | No SQL/migration files | Medium | Commit a migration baseline; CI schema diff | VERIFIED (definition) / PROPOSED |
| 18 | Policies are definition-verified but not runtime-tested | No JWT exercised | High | Add automated RLS tests per role, including guest/anon checkout path and catalog view/base-table privilege separation | VERIFIED (definition) / PROPOSED |
| 19 | Paystack host not covered by `NetworkOnly` | `src/sw.js` | Medium | Add explicit rule | VERIFIED (definition) / PROPOSED |
| 20 | Multi-vendor cart conflicts with single-vendor orders | Cart code + `orders.vendor_id` | Medium | Partition cart per vendor (R5) | VERIFIED (definition) / PROPOSED |
| 21 | No fee-configuration table and no branch delivery fee | `service_fee_kobo` default only; no branch fee/radius columns | Medium | Add `platform_settings` if service fee must change without DDL; add branch delivery radius/service zones and branch-specific delivery fee (§6.7) | VERIFIED (definition) / PROPOSED |
| 22 | Delivery-fee collection not wired; no rider attribution | `delivery_fee_collections` unused; no collector column | Medium | Implement collection recording RPC + admin reconciliation; add auditable rider attribution (§6.10) | VERIFIED (definition) / PROPOSED |
| 23 | No notifications | No tables/code | Medium | Outbox + worker for essential customer email receipts and operational notifications | VERIFIED (definition) / PROPOSED |
| 24 | `delivery_fee_collections.delivery_id` unindexed and non-unique | Index/constraint catalog | Low | Add index on `delivery_id`; keep non-unique because partial collections remain possible unless prohibited (§9) | VERIFIED (definition) / PROPOSED |
| 25 | `order_events` lacks `actor_type` | Column list | Low | Add if role attribution is required | VERIFIED (definition) |
| 26 | Guest checkout is unauthenticated and open to abuse | No rate-limit design | High | Rate limiting/abuse controls, idempotency, narrow `anon` RPC or Edge Function; no direct table grants | PROPOSED |
| 27 | Guest order access token could leak or be guessable (if used) | No guest access mechanism exists | Medium | High-entropy (≥256-bit) token stored hashed, never derived from order id/number; no customer tracking in MVP | PROPOSED |
| 28 | Discovery and delivery locations conflated | No schema/UX separation; `orders` has only `delivery_address` text | Medium | Keep discovery coordinates ephemeral; never auto-promote to delivery; store confirmed `orders.delivery_location` alongside `delivery_address` and validate serviceability at checkout (§6.7) | VERIFIED (definition) / PROPOSED |
| 29 | Serviceability assumed from proximity | No radius/zone/fee model | High | Evaluate branch delivery radius/service zones independently of distance; return deliverable + branch fee (§6.7) | PROPOSED |
| 30 | No PostGIS/geography/GiST spatial support | Verified catalog: only `double precision` lat/long, no spatial index | Medium | Enable PostGIS via migration; add `geography(Point,4326)` + GiST; backfill preserving existing data (§6.7) | VERIFIED (definition) / PROPOSED |
| 31 | `menu_items.vendor_id` and `branch_id` can refer to different vendors | Independent FKs; nullable `branch_id` | High | Composite FK / unique `(id, vendor_id)` on `vendor_branches`; make `branch_id` explicit for MVP if vendor-wide items not required (§6.8) | VERIFIED (definition) / PROPOSED |
| 32 | No vendor payable balance/payout ledger/reconciliation | Absent tables | High | Add auditable payable ledger/balance accruing at eligible `food_subtotal_kobo`, payout records, outstanding balances, adjustments only from documented refunds/authorized adjustments, reconciliation history; no vendor commission (§6.9) | VERIFIED (definition) / PROPOSED |
| 33 | Paystack may not permit manual vendor payout arrangement | Approved direction not legally assumed to be escrow | High | Obtain Paystack confirmation under Comida's merchant arrangement before live deployment (§6.9) | UNVERIFIED |
| 34 | Bank-transfer delivery fee could be faked with a screenshot | Operational requirement | Medium | Rider verifies actual account credit before recording; retain evidence/notes as appropriate (§6.10) | Approved requirement / PROPOSED |
| 35 | No customer email receipts | No notification code/tables | Medium | Send essential receipts to `orders.customer_email` via Edge Function/outbox | VERIFIED (definition) / PROPOSED |
| 36 | Customer accounts/tracking or vendor/rider features could creep into MVP | Approved MVP scope (R18) | Medium | Enforce MVP scope; defer to post-MVP roadmap (§8) | Approved decision |
| 37 | Catalog view privilege arrangement could fail or leak | Revision 4 contradiction: `security_invoker` views require caller base-table privileges; owner-executed views evaluate RLS as owner | High | Use dedicated NOLOGIN view owner with column-level SELECT and owner-role RLS policies, `security_barrier = true`, revoke `anon` base-table SELECT, grant only view SELECT/USAGE; test as `anon`/`authenticated` before claiming success (§6.4) | PROPOSED |
| 38 | Unapproved vendor fees/commissions could reduce payable | Approved no-vendor-commission model; ledger design not built | High | Accrue payable at eligible `food_subtotal_kobo`; allow only documented refunds or explicitly authorized financial adjustments; no unspecified vendor fees/commissions/deductions in ledger or UI (§6.9) | Approved requirement / PROPOSED |
| 39 | Delivery address/coordinates are personal data with undefined retention | No retention policy or coordinate storage exists | Medium | Consent notice at checkout; keep discovery coordinates ephemeral; restrict access; define retention/deletion/anonymisation for order address and coordinates (§6.7, §9) | PROPOSED |

**Withdrawn risks from revision 1:** "admin authorization depends on an opaque function" and "RLS policies for authenticated writes are unverified." Both are resolved by §2.4 and §2.7.

---

# 8. Implementation sequence (MVP-first)

The sequence is organized around the approved MVP scope (R18). Deferred capabilities are listed separately and must not be built as prerequisites.

## Step 0 — Database baseline, security review and RLS test harness

- Commit a migration baseline derived from the verified catalog (§2), since the repository has none.
- Add automated RLS tests for `anon`/guest and admin first (customer/vendor/rider roles when they exist).
- Fix the `menu_items` / `menu_item_schedules` branch-activity and vendor-equality defects (§2.7) as the first schema change.
- Resolve the `service_role` privilege gap (§2.7) before Edge Function work; choose explicit grants vs dedicated role vs security-definer RPC.
- Review admin MFA/audit requirements; obtain Paystack confirmation on the manual vendor-payout merchant arrangement before live deployment (R16).

**Exit:** reproducible schema; passing RLS tests; branch defects closed; privilege path decided and proven; Paystack arrangement cleared for live use.

## Step 1 — Catalog exposure and branch integrity

- Add owner-executed `api.v1_*` curated views with corrected predicates and minimal columns; create the dedicated NOLOGIN view owner with column-level `SELECT` grants and owner-role RLS policies, set `security_barrier = true`, revoke `anon` base-table `SELECT`, grant only schema `USAGE` and view `SELECT`, and test as `anon` (§6.4; PROPOSED, untested). Also fix the two base policies in place.
- Make branch ownership explicit for menu items if vendor-wide items are not required: `menu_items.branch_id NOT NULL`; add composite FK/unique `(branch_id, vendor_id)`; align schedules/overrides and delete semantics (§6.8).
- Seed categories/menu; ensure active-branch/vendor integrity for schedules and availability overrides.
- Replace storefront demo arrays with live catalog reads.

**Exit:** storefront renders live data; inactive branches and internal columns are not public; vendor/branch mismatch is impossible.

## Step 2 — PostGIS and branch-based discovery

- Enable PostGIS via migration (PROPOSED; verify availability).
- Add `vendor_branches.location geography(Point, 4326)`; backfill from existing `latitude`/`longitude`; add GiST index; keep legacy columns until migration completes (§6.7).
- Add nearby-branch discovery RPC ordered by distance using temporary, consented discovery coordinates; add consent-based location UX and manual area selection.
- Add branch delivery radius/service zones and branch-specific delivery fee; add serviceability/fee RPC separate from proximity ordering; preserve discovery vs delivery location separation.
- Add `orders.delivery_location geography(Point, 4326)` (nullable for legacy rows, mandatory for new orders); backfill/flag legacy rows; define delivery-coordinate capture/validation and privacy/retention controls (§6.7).

**Exit:** customers can discover nearby branches with consent; serviceability and branch fee are evaluated independently of distance; existing coordinates preserved; discovery coordinates are never persisted as delivery coordinates; delivery-location validation and retention are defined.

## Step 3 — Admin vendor, branch and menu management

- Admin vendor onboarding and verification workflow (documents/criteria per §9), with transactional vendor+branch creation replacing the two-step client insert.
- Admin branch CRUD, hours, delivery radius/service zones, branch delivery fee.
- Admin menu/category/schedules/availability-override management with branch integrity enforced.
- Image storage/upload rules as needed (buckets §9).

**Exit:** admins can onboard/verify vendors and fully manage branches and menus; all writes pass RLS and integrity constraints.

## Step 4 — Guest checkout and transactional order creation

- Schema: nullable `orders.customer_id`, `orders.customer_email`, `orders.delivery_location`; guest-safe order creation (no artificial auth users; no email verification).
- Implement `create_order` (guest + authenticated paths) under §6.5.1: server-side price/fee recomputation, branch/vendor validation, delivery-coordinate serviceability validation, atomic order+items+event creation, idempotency, guest rate limiting; narrow `anon` RPC or Edge Function path.
- Build checkout form (full name, email, Nigerian phone, delivery address, confirmed delivery coordinates, optional instructions); discovery coordinates are never auto-promoted to delivery; cart partitioned per vendor (R5).
- No customer-facing tracking and no customer accounts in the MVP.

**Exit:** guests can place orders without an account; totals are server-computed; invalid items/branches rejected; idempotency and abuse controls verified.

## Step 5 — Paystack initialization, webhook verification and reconciliation

- Edge Functions for initialize, webhook, verify (privilege design per Step 0); add `payment_events` for replay protection and `refunds` (policy per §9).
- Initialize with `orders.customer_email` and `online_total_kobo` (food + ₦500 service fee only; no delivery fee).
- HMAC verification, idempotency, amount/currency checks, state reconciliation; test success, failure, duplicate webhook, amount mismatch.
- Send essential customer email receipts.

**Exit:** payment state is trustworthy and idempotent; receipts delivered; reconciliation against Paystack possible.

## Step 6 — Admin order and fulfilment management

- Admin order list/detail with guest contact details and payment status.
- Implement `transition_order` under §6.5.1 with explicit transition allow-list and `order_events`.
- Admin coordinates vendor acceptance and fulfilment; admin confirms fulfilment transitions (`accepted`, `preparing`, `ready_for_pickup`, etc.).

**Exit:** admins can manage the full order lifecycle manually with auditable events; invalid transitions are rejected.

## Step 7 — Manual dispatch and delivery-fee collection

- Manual rider management and assignment UI/RPC; `deliveries` lifecycle transitions.
- Delivery-fee collection recording (capture mechanism per §9) writing existing `delivery_fee_collections`; add collector/rider attribution and index on `delivery_id`; partial collections allowed; bank transfer verified against actual account credit, not screenshot alone.
- Admin reconciliation of collections; no live GPS or rider app in the MVP.

**Exit:** riders can be assigned manually; collections are attributed, indexed, recorded, and reconcilable.

## Step 8 — Manual vendor payout recording and reconciliation

- Add auditable vendor payable ledger/balance, payout records, outstanding balances, financial adjustments, and reconciliation history (§6.9).
- Accrue default vendor payable at eligible `orders.food_subtotal_kobo` (not `online_total_kobo`); allow adjustments only from documented refunds or explicitly authorized financial adjustments; do not add vendor commission or unspecified vendor fees/deductions.
- Admin UI/RPC to record manual payouts after fulfilment confirmation and reconcile against payable balances; no automatic Paystack split.
- Refund/adjustment handling integrated with the ledger under the approved refund workflow.

**Exit:** every fulfilled order accrues a payable equal to its eligible food subtotal; every manual payout is recorded and reconciled; outstanding balances are visible and auditable; no unapproved deductions exist.

## Step 9 — Essential notifications and production hardening

- Email receipt + operational notification outbox/worker (providers per §9), retry and delivery logs.
- RLS penetration tests including guest path and catalog view/base-table privilege separation; rate limits; PII review and delivery-location retention/deletion runbook; admin MFA and audit coverage; load tests; PWA regression; backup/restore runbooks; production Paystack keys only after approval.
- Resolve all admin nav routes in scope; analytics minimal/optional.

**Exit:** MVP is operable, auditable, and hardened; all approved MVP scope works end to end.

## Post-MVP roadmap (explicitly deferred)

- Vendor self-service dashboard, vendor/staff accounts, invitation flows, and branch-scoped staff permissions (`private.vendor_members` etc., §3.6).
- Rider mobile application, rider auth policies, proof-of-delivery features, and live rider GPS tracking.
- Automated dispatch engine.
- Automated vendor settlement / Paystack splits (requires separate approval).
- Customer accounts, order history, and customer-facing order tracking.
- Native mobile applications, versioned public API/OpenAPI, push notifications.
- Advanced analytics, reviews/favorites, and other growth features.

Do not design extensive infrastructure for these deferred features as an MVP prerequisite; preserve the extension points described in §3.6, §6.7, and §6.9.

---

# 9. Unresolved questions and assumptions

## Answered by established and approved decisions (removed from open questions)

| Former question | Answer | Source |
|---|---|---|
| Is the delivery fee paid online or to the rider? | To the rider, on delivery, cash or bank transfer | R2, R17 |
| Who collects and how is it recorded? | Rider collects; recorded in `delivery_fee_collections` with amount/method; bank transfer verified against actual account credit | R2, R3, R17 |
| Is ₦500 per order, per vendor, or a percentage? | Flat per order, ₦500 | R1, R4 |
| Should one payment cover multiple vendor orders? | No — one vendor per order | R5 |
| Which city/market first? | Owerri, Imo, Nigeria | R6 |
| Which payment provider? | Paystack | R7 |
| Does admin auth need replacing? | No — `private.user_roles` + `has_role` already work | §3.3 |
| Are RLS policies known? | Yes — all 29 are catalog-verified | §2.7 |
| Are enum label sets known? | Yes — complete from `pg_enum` | §2.3 |
| Is guest checkout required? | **Yes — mandatory; no account required** | R10 |
| Is email collected at checkout? | **Yes — required for Paystack and receipts** | R10 |
| Is email verification mandatory for the MVP? | **No** | R10 |
| Should guest customers get Supabase Auth accounts? | **No artificial auth users** | R10 |
| Are vendor splits/settlement automatic at checkout? | **No — manual payout after admin-confirmed fulfilment; no auto split in MVP** | R15, R16 |
| Is the manual payout arrangement legally permissible escrow? | **Not assumed; Paystack confirmation required before live** | R16 |
| Should PostGIS be used for nearby discovery? | **Yes — recommended; PROPOSED, not installed** | R11 |
| Is the delivery fee excluded from Paystack? | **Yes** | R1, R2, R17 |
| Is customer-facing order tracking in the MVP? | **No — deferred** | R18 |
| Are vendor dashboards/rider app/native apps in the MVP? | **No — deferred** | R18 |
| Does Comida charge vendors commission? | **No — approved no-vendor-commission model; default payable = eligible food subtotal; adjustments only documented refunds or explicitly authorized adjustments** | R15–R16, §6.9 |
| Do discovery coordinates automatically become delivery coordinates? | **No — delivery point must be explicitly confirmed at checkout and stored on the order** | R12, §6.7 |

## Genuinely unresolved implementation decisions

### Business/product decisions still open

1. **Partial delivery-fee collections.** Approved direction says partial collections remain possible unless a product decision prohibits them. Confirm whether partial cash + bank-transfer collections are operationally permitted or a single collection per delivery is required (do not add a unique constraint until decided).
2. **Refund policy and approval workflow.** Who approves refunds, under what conditions, full vs partial, and how documented refunds are allocated to reduce vendor payable (only documented refunds or explicitly authorized adjustments can change payable; no vendor commission) and reconciled with manual payouts.
3. **Paystack approval of the manual vendor payout arrangement.** Paystack must confirm that collecting customer payments and subsequently paying vendors after fulfilment is permitted under Comida's approved merchant arrangement before live deployment; also confirm account/currency and webhook secret ownership.
4. **Vendor verification documents and approval criteria.** Which documents are required (e.g. business registration, ID, bank details), who approves, and what evidence is retained.
5. **Delivery serviceability business rules.** Whether branches use radius, polygons/service zones, or both; default radius values; how branch-specific delivery fees are set (flat per branch vs distance bands).
6. **Notification channels/providers.** Which channels (email required for receipts; SMS/WhatsApp/push later) and which providers; receipt template content.
7. **Data retention and privacy policy.** Retention for orders, guest contact data, phone numbers, delivery addresses, and delivery coordinates; deletion/export/anonymisation policy; customer consent wording and notice for discovery geolocation and delivery-location collection; handling of legacy orders without coordinates.
8. **Whether vendor-wide menu items are required.** MVP recommendation is explicit branch ownership (`branch_id NOT NULL`); confirm whether any vendor-wide items must exist, which would change the constraint design.
9. **Admin sub-roles.** Is `user_role.admin` sufficient for the MVP, or are `operations`/`finance`/`support` distinctions needed? (Only extend `user_role` if required.)
10. **Rider payment model (post-MVP/ops).** How and when riders are paid for deliveries, and whether any commission/ledger applies beyond recording collected delivery fees.
11. **MVP analytics scope.** Which minimal metrics (if any) are required at launch.

### Technical implementation decisions still open

1. **Exact guest access mechanism, if one is needed.** No customer-facing tracking exists in the MVP; if an internal/future access handle is needed, choose the high-entropy token design, hashing/storage, and expiry. Do not reuse `order_number`/`id` as the secret.
2. **Guest checkout exposure path.** Narrow `anon`-executable `create_order` RPC vs Edge Function; exact rate-limiting/abuse-control design and CAPTCHA/bot-mitigation choice.
3. **Branch-specific delivery radius/fee configuration schema and coordinate capture.** Radius column on `vendor_branches` vs separate `branch_service_zones`/fee-rules tables; exact delivery-coordinate capture UX (map pin, device location, geocoding provider) and how manually entered addresses are geocoded/confirmed; backfill/flagging of legacy rows lacking `delivery_location`.
4. **PostGIS migration mechanics.** Whether to keep `latitude`/`longitude` in sync via trigger or generated expression, or retire them after backfill; PostGIS availability/enablement on the target instance (UNVERIFIED).
5. **Composite FK delete semantics for branch menu.** Resolve the conflict between `menu_items.branch_id NOT NULL` and the current `ON DELETE SET NULL`.
6. **Availability resolution.** Should `availability_overrides` be exposed through a server RPC/view (rather than public table access), and how schedules + overrides + branch activity combine for "available now".
7. **Vendor payable ledger design.** Append-only ledger vs balance table (or both); adjustment/reconciliation workflow; how documented refunds and explicitly authorized financial adjustments are posted; admin approval trail. Default accrual is the eligible food subtotal; no vendor commission or unspecified fee lines.
8. **Exact production `service_role`/Edge Function privilege design.** Explicit DML grants vs dedicated least-privilege role vs security-definer RPC; the verified gap (§2.7) must be resolved, but multiple remedies are possible.
9. **Idempotency storage.** Dedicated idempotency table vs unique key column on orders; retention of keys.
10. **Refund data model.** `refunds` table shape, provider reference linkage, and partial-refund reconciliation.
11. **Notification implementation.** Outbox/worker design, retry/backoff, and delivery logging.
12. **Rider collection capture mechanism in the MVP.** Admin-entered collection records vs a constrained rider-facing capture path (rider app is deferred); how rider identity is attributed in `delivery_fee_collections`.
13. **Bank-transfer verification evidence.** What evidence/notes are stored when the rider verifies actual account credit (not screenshot alone).
14. **Menu item options/modifiers and concurrency.** Whether modifiers are needed at launch; whether `orders.version` is needed for concurrent admin updates.
15. **Storage and analytics implementation details.** Buckets/upload moderation rules for vendor/menu images; analytics storage/query approach.
16. **Native/BFF strategy (post-MVP).** Platforms/timeline and whether a mobile BFF is required later.
17. **Catalog view owner role and privileges.** Confirm whether a dedicated `NOLOGIN` role and owner-role RLS policies can be created on the target platform; verify `api` schema exposure in PostgREST; test `anon` view access, denied direct base-table access, and absence of inactive/mismatched rows and sensitive columns (§6.4). The proposed arrangement is untested.
18. **Delivery-location storage and validation details.** Confirm `orders.delivery_location` geography column/index needs, coordinate precision, service-zone geometry type, retention period, and whether any legacy orders can be backfilled; none of these schema changes exist today (§6.7).

## Assumptions

- **VERIFIED:** the inspected project is the one referenced by `.env`; no other environment was inspected.
- **VERIFIED:** catalog inspection was read-only `SELECT`; no writes, migrations, or user creation occurred.
- **VERIFIED:** runtime behaviour was exercised only for `anon`. Authenticated-role statements are definition-level.
- **VERIFIED:** `auth.users` contents and Auth provider internals were not inspected beyond public settings.
- **INFERRED:** the existing schema was originally designed around registered-customer orders (`customer_id NOT NULL`), Paystack payments, rider-collected delivery fees, and scheduled availability; Revision 4's approved guest-checkout decision supersedes that assumption and requires schema change (§6.6).
- **INFERRED:** direct customer inserts into `orders` are not a supported path, because no non-admin insert policy exists.
- **VERIFIED (definition):** no PostGIS geography columns or GiST spatial indexes exist in the inspected catalog; PostGIS extension availability is UNVERIFIED and treated as PROPOSED.
- **UNVERIFIED:** Paystack's approval of Comida's manual vendor-payout arrangement under its merchant agreement.
- **PROPOSED:** Phase 1/2 behaviour remains accepted and must not regress; Phase 3 work should be additive, migration-driven, and MVP-scoped.
- **PROPOSED (not implemented or verified):** the owner-executed catalog view design and its view-owner role/RLS policies (§6.4), the no-vendor-commission payable ledger accruing at eligible food subtotal (§6.9), and `orders.delivery_location` with mandatory confirmed delivery coordinates and retention controls (§6.7). None exist in the inspected catalog.

---

## Appendix A — Evidence summary

| Evidence | Result | Status |
|---|---|---|
| Repository SQL/migration files | None | VERIFIED (definition) |
| `supabase/config.toml` | Not present | VERIFIED (definition) |
| Public tables | 15, RLS enabled on all | VERIFIED (definition) |
| Private tables | 1 (`private.user_roles`) | VERIFIED (definition) |
| Public views / catalog views | None (no `api.v1_*` curated views or view grants exist) | VERIFIED (definition) |
| Enums | 7, complete label sets | VERIFIED (definition) |
| Functions | 4 (`is_current_user_admin`, `has_role`, `set_updated_at`, `rls_auto_enable`) | VERIFIED (definition) |
| RLS policies | 29 (14 admin, 6 public, 6 customer-owned, 3 profile) | VERIFIED (definition) |
| `anon` SELECT grants | 6 tables granted, 9 denied | VERIFIED (definition) |
| `anon` runtime reads | `vendors` → `200`; `order_events` → `401 42501`; admin RPC → `401 42501` | VERIFIED (runtime) |
| `service_role` DML grants | None (`Dxtm` only), while `BYPASSRLS = true` | VERIFIED (definition) |
| PostGIS / spatial columns | No geography/geometry column or GiST index; branch coords are `double precision`; extension availability not inspected | VERIFIED (definition) / UNVERIFIED (extension) |
| Guest checkout schema compatibility | `orders.customer_id NOT NULL` → `auth.users`; no `customer_email`; incompatible with approved guest checkout | VERIFIED (definition) |
| Delivery coordinate storage | No coordinate/geography column on `orders`; `delivery_address` text only | VERIFIED (definition) |
| Vendor settlement / payout tables | Absent (no payable balance, payout, adjustment, or reconciliation tables) | VERIFIED (definition) |
| Vendor commission/fee tables | Absent (no commission or vendor-fee table) | VERIFIED (definition) |
| Vendor payable basis | Approved no-vendor-commission model: eligible food subtotal; adjustments only from documented refunds or explicitly authorized financial adjustments | Approved requirement (Revision 4.1 clarification, §6.9) |
| Auth providers | Email + Google enabled; phone/anonymous disabled | VERIFIED (definition) |
| Signup / confirmation | Signup enabled; confirmation required | VERIFIED (definition) |
| Frontend DB usage | Only `vendors`, `vendor_branches` | VERIFIED (definition) |
| Frontend order/payment/delivery usage | None | VERIFIED (definition) |
| Paystack code/keys | None | VERIFIED (definition) |
| PWA precache / admin isolation | Implemented in Phase 2 | VERIFIED (definition) |
| Phase 1/2 source changes in Phase 3A | None | VERIFIED (definition) |

## Appendix B — Proposed additions (de-duplicated)

Only objects that do **not** already exist.

| Area | Proposed objects | Justification |
|---|---|---|
| Guest checkout | `orders.customer_id` nullable; `orders.customer_email`; optional hashed guest-access token/table only if needed; checkout idempotency mechanism | Approved guest checkout is incompatible with `customer_id NOT NULL`; Paystack/receipts need email; no artificial auth users (R10) |
| Transactional RPCs | `public.create_order(...)` (guest + authenticated paths), `public.transition_order(...)`, delivery-fee-collection RPC, payout-recording RPC — under the separate §6.5.1 standard | Writes are required; `VOLATILE`, single transaction, caller-derived identity/guest handling |
| Geospatial | PostGIS extension; `vendor_branches.location geography(Point, 4326)`; GiST index; nearby discovery RPC; serviceability RPC; branch delivery radius/service zones; branch-specific delivery fee | Approved discovery/serviceability decisions (R11–R13); none exist today |
| Delivery location | `orders.delivery_location geography(Point, 4326)` (mandatory for new orders, nullable for legacy backfill); optional source/accuracy metadata; retain `orders.delivery_address`; discovery coordinates remain ephemeral and never auto-promoted | Approved separation of discovery vs delivery location (R12); serviceability validation and privacy/retention (§6.7) |
| Branch menu integrity | `vendor_branches UNIQUE (id, vendor_id)` + composite FK from `menu_items(branch_id, vendor_id)`; `menu_items.branch_id NOT NULL` for MVP if vendor-wide items not required; schedule/override validation | Approved branch-specific menu integrity (R14); current independent FKs allow mismatches |
| Delivery-fee collection | Collector/rider attribution column (e.g. `collected_by_rider_id`); index on `delivery_fee_collections.delivery_id`; keep `delivery_id` non-unique unless partials prohibited | Existing table is retained; no recreation; partial collections remain possible (R17) |
| Financial records | Vendor payable ledger/balance accruing at eligible `orders.food_subtotal_kobo`; payout records; outstanding balances; financial adjustments (documented refunds or explicitly authorized adjustments only); reconciliation history; `refunds`; `payment_events` | Approved manual vendor settlement, auditable records and no-vendor-commission model (R15–R16, §6.9); no auto split; no replay protection today |
| Notifications | `notifications`/outbox, `notification_logs`; `device_tokens` post-MVP | Essential customer email receipts and operational notifications required in MVP |
| Platform config | `platform_settings` | Service fee is currently a column default; branch delivery fee config also needed |
| Admin (optional/MVP hardening) | Audit log; admin `profiles` read policy (when accounts exist); MFA | No audit trail; admins cannot list profiles; MFA missing |
| Public catalog views | Owner-executed `api.v1_*` views with dedicated NOLOGIN view-owner role, column-level `SELECT` grants, owner-role RLS policies, `security_barrier = true`; revoke `anon` base-table `SELECT`; grant only schema `USAGE` + view `SELECT`; narrow discovery/serviceability RPCs | Corrects branch defect, removes `anon` direct base-table access, controls column exposure; untested PROPOSED design (§6.4) |
| Access control | Resolve `service_role` privilege gap via explicit grants, dedicated role, or security-definer RPC | Required before relevant Edge Functions; remedies are alternatives, not a claim that all designs are impossible |
| **Post-MVP (not MVP prerequisite)** | `private.vendor_members`, optional `private.vendor_member_branches`, `private.has_vendor_access(uuid)`, `private.has_branch_access(uuid)` (authorization helpers under §6.5 controls), vendor/rider policies, customer accounts/addresses (`profiles.email` etc.), native API/versioning | Deferred features (§8); preserve enum/role pattern as extension points |

**Deliberately excluded as duplicates or contradictions:** `admin_users`, `admin_role`, `vendor_role`, `public.is_admin()`, `order_groups`, `orders.total_kobo`, `order_items.name_snapshot`, `order_events.actor_id`, any new `delivery_fee_collections` definition, automatic split-payment fields, vendor commission or unspecified vendor-fee/deduction fields, automatic promotion of discovery coordinates to delivery coordinates, and artificial auth-user tables for guests.

**End of report.**
