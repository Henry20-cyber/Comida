# Comida SAD — Phase 4 Current-State Findings Register

**Audit date:** 24 December 2026  
**Project:** `/home/micheal1717/comida-mvp` (connected Supabase project `epmlivecrrrptpxbexqr`)  
**Companion document:** [`sad-current-state-audit.md`](./sad-current-state-audit.md)  
**Change boundary:** Read-only audit; only this file and the companion audit document were created. No fixes, migrations, configuration changes, or application/database edits were made. No secret values, publishable keys, user UUIDs, emails, or personal data are reproduced in this register.

## Classification legend

Each finding has exactly one primary classification:

- **VERIFIED** — directly confirmed from source/configuration/catalog (definition-level) or executed read-only/rollback-only tests (runtime/simulated; role and conditions stated).
- **INFERRED** — reasoned conclusion from verified evidence not directly observed; labelled as inference.
- **PROPOSED** — recommended design/investigation direction; not approved and not implemented.
- **UNRESOLVED** — open baseline decision, external dependency, platform capability, or evidence gap; no result assumed.

Runtime tests in §2 identify the effective role and conditions. Definition-level inspection is not described as runtime verification. Simulated DB role tests are not authenticated application sessions.

---

## 1. Finding register

### 1.1 Summary table

| ID | Area | Finding (short title) | Classification | Baseline / blocker link |
|---|---|---|---|---|
| F-01 | Frontend | React/Vite/Tailwind/Supabase JS/PWA stack and dependency state verified | VERIFIED | R18/PWA preservation |
| F-02 | Frontend | Public storefront is a hard-coded demo with no persistence or backend integration | VERIFIED | R10, R18; checkout gap |
| F-03 | Frontend | Cart state is local, not persisted, can mix vendors, lacks branch identity | VERIFIED | R5, R14, D3B-03 |
| F-04 | Frontend | Admin routes/guard partially built; client-side guard only; five sidebar links unbuilt | VERIFIED | R8, R18 |
| F-05 | Frontend/Auth | Admin auth uses Supabase email/password + Google OAuth and `is_current_user_admin` RPC | VERIFIED | R8; admin security |
| F-06 | Frontend/DB | Only live DB integration is `Vendors.jsx`; vendor+branch creation is non-atomic and partial | VERIFIED | R8, R14 |
| F-07 | Config/Infra | Env vars minimal; no `.env.example`, deployment config, or local SQL migrations/Supabase config | VERIFIED | Reproducibility/SEC-06 |
| F-08 | Tooling/SCM | No test/lint/typecheck scripts, no git repo, `dist/` build present | VERIFIED | SEC-04 hardening |
| F-09 | PWA | PWA caching/offline controls verified; `api.paystack.co` NetworkOnly and checkout offline handling not implemented | VERIFIED | Phase 3A §6.13; R18 |
| F-10 | Integrations | Paystack, email/SMS, maps/geocoding, analytics, Edge Functions absent | VERIFIED | R7, R18, PAY-01, D3B-05 |
| F-11 | Database | 15 public tables + `private.user_roles`, 7 enums, 4 functions, 7 triggers, 29 policies verified | VERIFIED | Baseline inventory |
| F-12 | Database | `orders` schema incompatible with mandatory guest checkout/contact/delivery snapshot | VERIFIED | R10, R12, D3B-01/02, SEC-05 |
| F-13 | Database | Branch-menu/schedule/override integrity not enforced; no branch/timezone/precedence | VERIFIED | R14, D3B-03/07, C-06/C-12 |
| F-14 | Database | Delivery-fee collection schema lacks index/attribution/status/evidence/cap; delivery model gaps | VERIFIED | R3, R17, D3B-06, SEC-09 |
| F-15 | Database | Payments/refunds/ledger/payout/reconciliation/idempotency/audit schema incomplete or absent | VERIFIED | R15–R17, PAY-01/04/05 |
| F-16 | Database | Geospatial, platform settings, zones, views/API schema, notifications/outbox absent | VERIFIED | R11–R13, R18, PAY-08 |
| F-17 | Database | Seed state: 1 draft vendor + 1 branch; all operational tables empty; 1 admin role | VERIFIED | Current-state facts |
| F-18 | Security/RLS | Public catalog policies omit branch activity/vendor-branch equality | VERIFIED | R14, D3B-03, SEC-02, C-06 |
| F-19 | Security/RLS | `anon` base-table SELECT exposes whole catalog rows incl. vendor contact/coordinates | VERIFIED | SEC-02 |
| F-20 | Security/DB | `service_role` has no DML grants and no `private` usage despite `BYPASSRLS` | VERIFIED | SEC-01/PAY-03, D3B-05, U-T08 |
| F-21 | Security/DB | RLS baseline/helper hygiene mostly sound; private roles table RLS no-policy; `FORCE RLS` false | VERIFIED | SEC-04 |
| F-22 | Security/DB | Broad `authenticated` DML grants governed by RLS; `profiles` no admin policy; no staff/rider policies | VERIFIED | R14, D3B-04, SEC-06 |
| F-23 | Security/Auth | Auth settings open signup, email confirmation, no anonymous auth; admin MFA/audit absent; leaked-password protection off | VERIFIED | SEC-06, SEC-08 |
| F-24 | Security/Advisor | Advisor warnings: multiple permissive policies, 6 unindexed FKs, 9 unused indexes, private no-policy info | VERIFIED | Security/performance review |
| F-25 | Runtime | Executed read-only REST and simulated DB-role/claims tests (role/conditions recorded) | VERIFIED | SEC-04 evidence |
| F-26 | Evidence limits | Authenticated application sessions, external platform auth settings, backup/DR not verified | UNRESOLVED | SEC-04; BRD/SAD evidence limit |
| F-27 | Source | Comida BRD v1.0 not located in inspected locations | UNRESOLVED | Source dependency for SAD |
| F-28 | Provenance | Historical Phase 3B documents/ADRs missing; approved reconciliation record/Rev 3 are current baseline | UNRESOLVED | Provenance limitation |
| F-29 | External | Paystack approval of manual vendor payout, account/currency/webhook ownership unverified | UNRESOLVED | R16, PAY-02, U-B03 |
| F-30 | Platform | Proposed PostGIS, curated-view owner role, `api` schema/PostgREST exposure, `security_barrier` untested | UNRESOLVED | SEC-03, C-11/C-14, U-T04/U-T17 |
| F-31 | Baseline decisions | Open business/technical decision and detailed design items remain unresolved | UNRESOLVED | U-B01–U-B11, U-T01–U-T18, D3B-04/05/06/07/08 items |
| F-32 | Recommendations | Proposed technical investigation/reuse directions (Step 0–5, design options) are not approved or implemented | PROPOSED | SAD next steps |
| F-33 | Inference | Branch-exposure defect is latent today because seed vendor is draft/operational tables are empty; unused-index advisor noise reflects empty tables | INFERRED | F-17, F-18, F-19, F-24 |

### 1.2 Detailed findings — frontend and integration (F-01–F-10)

#### F-01 — Frontend stack and dependency state
- **Classification:** VERIFIED (definition-level).
- **Evidence:** `package.json`, `package-lock.json`, `vite.config.js`, `index.html`, `src/main.jsx` (dependency versions: React/React DOM `18.3.1`, Vite declared `^6.0.5` resolved `6.4.6`, Tailwind `4.3.5`, React Router DOM `7.18.8`, Supabase JS `2.120.1`, lucide-react `0.468.0`, vite-plugin-pwa `2.0.0`, Workbox `7.4.1`; Node engine `>=20.19.0`; JSX, no TypeScript; npm lockfile v3).
- **Current state:** a React 18/Vite 6/Tailwind 4 PWA with Supabase JS, React Router 7, and Workbox `injectManifest`. Scripts only `dev`, `build`, `preview`. Accepted UI/PWA foundation exists and builds (`dist/` present).
- **Baseline / impact:** usable frontend base under R18 preserve-existing behavior; technical debt is absent test/lint/typecheck and caret-resolved Vite version, not a functional blocker. `F-08` covers tooling/SCM.
- **Disposition (PROPOSED only):** retain stack for MVP; add verification/lint/test workflow during later implementation planning, not in this audit.

#### F-02 — Public storefront is a hard-coded demo
- **Classification:** VERIFIED (definition-level).
- **Evidence:** `src/pages/Storefront.jsx` (hard-coded 6 meals/3 vendors; local `useState` for search/category/location/cart/toast; fixed ₦500 service fee display; delivery-fee note “paid directly to your rider on delivery (cash or bank transfer)”; checkout toast “Demo checkout — payment integration comes in a later milestone.”; no Supabase/order/address/contact/payment calls); `README.md` states order persistence, delivery operations, real payments not connected.
- **Current state:** customers can browse demo presentation and manipulate a local cart only. No guest contact capture (name, email, Nigerian phone), delivery address/coordinates, order creation, payment initialization, or order persistence.
- **Baseline / impact:** blocks R10/D3B-01/D3B-02 mandatory guest checkout and all order/payment flows; README accurately describes prototype scope. R1/R2/R4 display constraints are consistent in presentation but not backed by runtime order logic.
- **Disposition (PROPOSED only):** reuse presentation/branding, replace data/cart/checkout bindings in later authorized implementation; no code changed here.

#### F-03 — Cart state and vendor/branch identity
- **Classification:** VERIFIED (definition-level).
- **Evidence:** `src/pages/Storefront.jsx` local cart `useState`; cart is not persisted and can mix vendors; displays subtotal + fixed ₦500 service fee; no branch identity retained; search/category/location are local UI state.
- **Current state:** cart does not enforce single-vendor/single-branch composition and cannot carry selected branch identity into checkout.
- **Baseline / impact:** conflicts conceptually with R5 (order belongs to one vendor and one branch), R14, and D3B-03 (cart items retain selected branch identity; backend validates vendor/branch/item/price/availability). Not currently a security defect because no order is created, but unusable for approved flow.
- **Disposition (PROPOSED only):** branch-aware cart model and server validation design required; no implementation performed.

#### F-04 — Admin routes, sidebar, and client-side guard
- **Classification:** VERIFIED (definition-level; guard behavior inspected, not exercised in browser).
- **Evidence:** `src/components/admin/AdminApp.jsx` (`login`, `dashboard`, `vendors`), `src/components/admin/AdminLayout.jsx` (sidebar links `/admin/menu`, `/admin/orders`, `/admin/dispatch`, `/admin/customers`, `/admin/analytics` without matching routes/components), `src/components/admin/ProtectedAdminRoute.jsx` (client-side redirect to `/admin/login` or `/`), `src/components/admin/AdminDashboard.jsx` (no live metrics query), `src/main.jsx` (lazy `AdminApp`).
- **Current state:** admin area exposes working UI routes for login/dashboard/vendors only; five advertised destinations are unbuilt; no `/admin` index route or 404 route. Route protection is client-side UX only; server-side RLS remains actual data boundary.
- **Baseline / impact:** incomplete R8/R18 admin workflows (menus, orders, dispatch, payouts). Minor integrity/UX debt; not a server authorization bypass by itself because admin DB policies enforce `has_role('admin')`, but client guard alone must not be treated as authorization.
- **Disposition (PROPOSED only):** later build admin workflows against server-validated/RLS-protected APIs; keep client guard as UX.

#### F-05 — Admin authentication implementation
- **Classification:** VERIFIED (definition-level source; auth settings via read-only API; simulated admin DB claim via SQL, not app login).
- **Evidence:** `src/context/AuthContext.jsx` (`getUser()`, `rpc("is_current_user_admin")`, auth state subscription, `login`/`logout`), `src/components/admin/AdminLogin.jsx` (`signInWithPassword`, `signInWithOAuth({ provider: "google", redirectTo: origin + "/admin/login" })`), `src/lib/supabase.js` (only publishable key env vars), Auth settings API (`external.email: true`, `external.google: true`, `external.phone: false`, `external.anonymous_users: false`; `disable_signup:false`, `mailer_autoconfirm:false`), aggregate auth counts (1 user, 2 identities `email`/`google`, 0 anonymous, 1 admin role row).
- **Current state:** admin login supports email/password and Google OAuth; role determination calls `is_current_user_admin()` which wraps `private.has_role('admin')`; errors redirect out of admin.
- **Baseline / impact:** reusable admin auth pattern for R8, but lacks MFA/audit/rate-limit evidence (F-23/F-26). No customer login/signup UI is present.
- **Disposition (PROPOSED only):** preserve pattern; plan admin MFA/audit and automated auth tests separately.

#### F-06 — Vendor admin is the only live data integration and is partial/non-atomic
- **Classification:** VERIFIED (definition-level source + catalog policies; no admin UI runtime test).
- **Evidence:** `src/pages/admin/Vendors.jsx` (reads `vendors` with nested `vendor_branches(address, city)`; inserts `vendors` with status `draft` then inserts `vendor_branches` with state `Imo`, country `Nigeria`, `is_active:true`; on branch failure deletes newly inserted vendor client-side; updates `vendors.status` active/paused; no branch edit/delete or additional branch management), `src/lib/supabase.js`; DB admin policies via `private.has_role('admin')`; no order/menu/category/rider admin UI.
- **Current state:** limited vendor onboarding/toggle exists; vendor+branch creation spans two independent HTTP requests with client-side compensating delete; if the second insert or compensating delete fails, a draft vendor or missing branch can remain. Only admin role is checked; no branch-scoped staff permissions (post-MVP per D3B-04).
- **Baseline / impact:** partial R8 admin-operated onboarding; non-atomic write is an integrity/technical-debt risk (see audit §7.2 item 10). Admin RLS is the enforcement boundary; client UI is not.
- **Disposition (PROPOSED only):** later replace with atomic server-validated operation/transaction or RPC; add branch/menu/order admin flows only after baseline and privilege design.

#### F-07 — Environment, deployment, and migration-source configuration gaps
- **Classification:** VERIFIED (definition-level; `.env` variable names only).
- **Evidence:** `.env` contains only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` names (values not read out); no `.env.example`; no Vercel/Netlify/GitHub Actions/Docker/deployment config; no `supabase/` directory, `config.toml`, SQL migration files, or scripts directory in workspace; live DB `supabase_migrations.schema_migrations` has 3 rows (`comida_initial_schema`, `enable_rls_on_private_user_roles`, `add_current_user_admin_check`); `opencode.json` references project ref; no Paystack/other service env vars.
- **Current state:** local-to-Supabase config is minimal and works for the two-client-variable frontend; live database schema is not represented by local migration files; no deployment pipeline/config is present.
- **Baseline / impact:** schema drift/reproducibility risk and SEC-06 migration-baseline gap; no payment secret present is correct for R9. Lack of deployment config means production topology is unresolved.
- **Disposition (PROPOSED only):** later establish migration baseline/CI schema diff and `.env.example`; no config changed.

#### F-08 — Tooling, source control, and build artifact debt
- **Classification:** VERIFIED (definition-level filesystem/config inspection).
- **Evidence:** `package.json` scripts only `dev`, `build`, `preview`; no test/lint/typecheck scripts or test files found; working directory not a git repository (no `.git`); `dist/` exists with hashed assets, `sw.js`, `manifest.webmanifest` (timestamps after latest source edits); no `.github` CI; no npm audit/SBOM evidence.
- **Current state:** no automated regression/RLS harness; no source history in this workspace; built artifacts are present untracked by git; dependency hygiene not automated.
- **Baseline / impact:** SEC-04 (no automated role tests), SEC-06 (no migration baseline), and general maintenance risk. Not a runtime feature gap.
- **Disposition (PROPOSED only):** later add test/lint/typecheck and RLS harness, wire CI, and establish migration/source baseline.

#### F-09 — PWA caching discipline verified; future payment/checkout PWA gaps
- **Classification:** VERIFIED (definition-level; current browser SW network behavior not exercised in this audit). Future additions are **PROPOSED** and identified separately below.
- **Evidence:** `src/sw.js` (precache whitelist: `index.html`, `offline.html`, `admin-offline.html`, `assets/index-*.js`, `assets/index-*.css`, fonts, icons, two logo WebPs; admin chunks excluded; non-GET and Supabase/sensitive paths `auth/v1`, `rest/v1`, `rpc`, `storage/v1`, `realtime/v1`, `functions/v1` plus supabase hosts `NetworkOnly`; admin navigations online-only with `admin-offline.html`; public offline fallback `offline.html`; Unsplash allowlisted-params images `CacheFirst` max 80 entries/30 days with response header checks; no API response caching; update requires explicit `SKIP_WAITING`); `vite.config.js` (`injectManifest`, `registerType:"prompt"`, `injectRegister:null`, dev SW disabled); `src/components/PwaManager.jsx` (install prompt hidden on admin routes; lazy/failure-tolerant); `src/lib/useOnlineStatus.js` (`/manifest.webmanifest?comida_probe=...` probe).
- **Current state:** strong cache-boundary controls appropriate to current scope; admin chunks and API responses are not cached; service worker updates require user action.
- **Baseline / impact:** preserves accepted PWA behavior (R18/Phase 3A §1.9, §6.13). **PROPOSED gap:** `api.paystack.co` is not yet in `NetworkOnly` list and no route-aware checkout offline handling exists; those are Phase 3A §6.13 proposed additions, not implemented.
- **Disposition (PROPOSED only):** later add Paystack host to NetworkOnly and checkout offline UX; do not weaken existing non-GET/sensitive-path protections.

#### F-10 — External integrations absent
- **Classification:** VERIFIED (definition-level source/config/catalog absence).
- **Evidence:** source traversal (no Paystack/maps/notification/analytics code), `package.json` (no Paystack/maps/email SDKs), env names (only Supabase URL/publishable key), catalog (0 Edge Functions, 0 storage buckets, no vault secrets; `payments` empty; `payments.provider` default text `'paystack'` only), no `supabase/functions` directory.
- **Current state:** only external runtime dependencies are Supabase Auth/REST and Unsplash images (plus self-hosted fonts). Paystack initialization/webhooks/refunds, customer email receipts, operational notifications, maps/geocoding, and analytics are not implemented.
- **Baseline / impact:** PAY-01, PAY-04, PAY-05, PAY-08; R7, R15–R18, D3B-05. R9 (no payment secret in frontend) is preserved because no payment integration exists.
- **Disposition (PROPOSED only):** later implement via approved Edge Functions after resolving `service_role` least-privilege gap and external confirmations; no integration added here.

### 1.3 Detailed findings — database and data (F-11–F-17)

#### F-11 — Database inventory
- **Classification:** VERIFIED (catalog inspection 24 Dec 2026).
- **Evidence:** read-only catalog queries against Supabase project `epmlivecrrrptpxbexqr`: `pg_class`/`information_schema` (15 public tables + `private.user_roles`), `pg_type`/enum labels (7 enums), `pg_proc` (4 functions), `pg_trigger` (7 `set_updated_at` triggers), `pg_event_trigger` (`ensure_rls`), `pg_policies` (29 public, 0 private/storage), `role_table_grants`, `pg_extension` (`pg_stat_statements 1.11`, `pgcrypto 1.3`, `supabase_vault 0.3.2`, `uuid-ossp 1.1`, `plpgsql 1.0`; no PostGIS), `pg_views`/`pg_matviews` (0), `pg_publication_tables` (0), `storage.buckets` (0), `supabase_migrations.schema_migrations` (3 entries), PostgreSQL `17.12`, schemas `public`, `private`, `storage`, `auth`, `extensions`, `graphql_public`, `supabase_migrations` (no `api` schema). Full inventory in audit §5.
- **Current state:** substantial domain schema exists (profiles, vendors/branches/hours, categories, menu items/schedules/overrides, orders/items/events, payments, riders, deliveries, delivery-fee collections, private roles) with RLS enabled on all public tables and private roles table; operational/financial/geospatial extension objects absent.
- **Baseline / impact:** reusable migration baseline; verified gaps enumerated in F-12–F-16, F-18–F-24. No schema modification performed.
- **Disposition:** preserve as migration baseline; no fix in this audit.

#### F-12 — Orders schema incompatible with approved guest checkout
- **Classification:** VERIFIED (definition-level catalog; no runtime guest checkout test possible because none exists).
- **Evidence:** `orders` columns: `customer_id uuid NOT NULL` FK → `auth.users(id)`; no `customer_email`; has `customer_name`, `customer_phone`, `delivery_address`, `delivery_instructions`, `food_subtotal_kobo`, `service_fee_kobo default 50000`, `delivery_fee_kobo nullable`, `online_total_kobo` generated `food_subtotal_kobo + service_fee_kobo`, `currency default 'NGN'`; `orders` no delivery coordinates; no guest access/retrieval token/table; no `create_order` function/RPC or Edge Function; 0 order rows.
- **Current state:** database requires an `auth.users` customer for every order and lacks email, delivery coordinates, guest retrieval mechanism, and order-creation API. Only admin RLS ALL exists for order writes; no customer insert policy.
- **Baseline / impact:** direct incompatibility with R10/D3B-01/D3B-02 (mandatory guest checkout; collect email + required delivery coordinates; no artificial auth users; order snapshot; server validation). SEC-05 and C-07 blockers. Proposed nullable `customer_id`, `customer_email`, delivery location, guest token, `create_order` are **PROPOSED only**, not approved schema.
- **Disposition (PROPOSED only):** design guest-safe schema/API/idempotency/abuse controls as next technical investigation; no schema touched.

#### F-13 — Branch-menu, schedule, and override integrity gaps
- **Classification:** VERIFIED (definition-level catalog policies/constraints).
- **Evidence:** `menu_items.branch_id uuid` nullable with FK `vendor_branches(id) ON DELETE SET NULL`; `vendor_id` FK `vendors(id) ON DELETE CASCADE`; no composite constraint tying `(branch_id, vendor_id)`; unique `(vendor_id, slug)` not branch-scoped; no branch index (advisor); `menu_item_schedules` columns `menu_item_id`, `weekday`, `starts_at/ends_at time` only — no `branch_id`, no timezone; `availability_overrides` has nullable `menu_item_id` and `branch_id` with CHECK at least one non-null, `starts_at`/`ends_at timestamptz`, no precedence/ordering constraint beyond `ends_at > starts_at`; `vendor_hours` unique `(branch_id, weekday)` with `time` columns, no timezone; public `menu_items` and `menu_item_schedules` policies omit branch activity and vendor-branch equality; `availability_overrides` has no public/customer policy.
- **Current state:** schema allows operational items without branch or with branch belonging to another vendor; schedules/overrides do not carry branch/timezone semantics; no server-side availability resolution; no public availability exposure. Menu/category/schedule/override tables all empty.
- **Baseline / impact:** conflicts with R14 (branch-specific menu support, DB-enforced vendor/branch consistency), D3B-03 (each operational item belongs to specific branch; branch pricing/availability/stock; branch identity in cart; server validation), and D3B-07 (weekly branch schedule, override precedence, item controls, server validation; timezone/overlap/race unresolved). C-06/C-12 and U-T05/U-T06.
- **Disposition (PROPOSED only):** evaluate composite FK/not-null/delete semantics, branch-aware schedules/overrides, timezone/precedence resolution; keep vendor-wide-item need U-B08 unresolved.

#### F-14 — Delivery and delivery-fee collection schema gaps
- **Classification:** VERIFIED (definition-level catalog).
- **Evidence:** `deliveries` (`id`, `order_id` UNIQUE FK, nullable `rider_id`, `status` enum default `unassigned`, `delivery_fee_kobo`) exists; `delivery_fee_collections` columns only `id`, `delivery_id` NOT NULL FK, `amount_kobo >=0`, `method delivery_payment_method`, `collected_at`, `confirmed_by_rider bool default false`, `notes text`, `created_at`; only PK index (no `delivery_id` index or unique); no rider/collector attribution column, no status/verification-evidence fields beyond boolean/notes; no constraint enforcing sum of confirmed collections ≤ delivery fee; no correction/reversal/reconciliation objects; all tables empty.
- **Current state:** one delivery per order is enforced; multiple collection rows per delivery are structurally possible; required D3B-06 fields and safeguards are missing; no API/UI/RPC for admin or rider capture.
- **Baseline / impact:** R3/R17/D3B-06 (multiple partial collections allowed, mixed cash/bank transfer, capture amount/method/status/rider attribution/audit, total confirmed ≤ fee, bank transfer confirmed only after actual credit verification; concurrency/corrections/reconciliation unresolved). SEC-09.
- **Disposition (PROPOSED only):** design attribution/index/status/evidence fields and concurrency-safe cap/reconciliation per final D3B-06/U-B01/U-T12/U-T13 decisions; do not add unique constraint on `delivery_id` while partials approved.

#### F-15 — Payments, financial, and audit schema gaps
- **Classification:** VERIFIED (definition-level catalog; policy status unresolved separately).
- **Evidence:** `payments` (`id`, `order_id`, `provider text default 'paystack'`, `provider_reference` unique nullable, `status payment_status default 'pending'`, `amount_kobo > 0`, `currency char default 'NGN'`, `paid_at`, `raw_provider_response jsonb`, timestamps) exists; no `payment_events`, `idempotency_keys` (beyond unique provider_reference), `refunds`, vendor payable ledger/balances, payouts, financial adjustments, reconciliation history, notifications/outbox, or audit log tables; no webhook/verify/initialize functions; 0 payment rows.
- **Current state:** empty payment table skeleton only; no payment integration or refund data model; no auditable vendor payable/payout tracking; `order_events` exists but no actor_type and no trigger/function writes events.
- **Baseline / impact:** PAY-01, PAY-04, PAY-05, PAY-08; R15/R16 (manual vendor settlement, no commission, payable default eligible food subtotal, adjustments only documented refunds/explicitly authorized adjustments, auditable reconciliation), R18 notifications. Refund policy U-B02 and ledger design U-T07 unresolved.
- **Disposition (PROPOSED only):** design `payment_events`/idempotency/refunds/ledger/payout/reconciliation/outbox/audit and Edge Function flow after resolving service-role and external blockers; no objects added.

#### F-16 — Missing geospatial, settings, views/API schema, and operational objects
- **Classification:** VERIFIED (definition-level catalog).
- **Evidence:** no PostGIS in `pg_extension` (extensions listed above); no `geography`/`geometry` columns; only `vendor_branches.latitude/longitude double precision` with range checks; no GiST index; no radius/service-zone/fee-config columns or tables; no `platform_settings` (service fee only UI constant + DB default `50000`); no views/materialized views/`api` schema; no delivery zones; no storage buckets; no realtime publication tables; no notification/outbox or audit objects. Database region/backup/DR not exposed (F-26).
- **Current state:** discovery/serviceability/branch-fee configuration and curated public API boundary are unimplemented; service-fee configuration requires code/DDL change.
- **Baseline / impact:** R11–R13 (PostGIS direction recommended, geospatial discovery, separate discovery/delivery coords, branch service zones/fees), D3B-08 (branch-specific radius/service zone/fee, server revalidation before payment; exact geometry/fee model unresolved), PAY-08. Current live catalog confirms PostGIS absent (not installed); enablement remains PROPOSED/UNVERIFIED target-platform decision (F-30).
- **Disposition (PROPOSED only):** design geospatial/settings/zones and API exposure after platform capability checks and U-B05/U-T03/U-T04/U-T18 decisions; no installation done.

#### F-17 — Seed and data state
- **Classification:** VERIFIED (catalog aggregate counts; no PII/IDs printed).
- **Evidence:** `vendors`: 1 row with status `draft`; `vendor_branches`: 1 row; `private.user_roles`: 1 row (`admin`); all other 14 public tables 0 rows; `auth.users`: 1 user, 2 identities (`email`, `google`), 1 email confirmed, 0 phone confirmed, 0 anonymous, 0 banned; storage 0 objects; vault 0 secrets; Edge Functions 0; branches 0.
- **Current state:** database is essentially a seeded development baseline with one draft vendor/branch and one admin identity; no active vendor/menu/order/payment/delivery data exists.
- **Baseline / impact:** explains why anonymous runtime reads return 0 rows and public-exposure defects are latent (F-33); empty operational tables make unused-index advisor messages non-conclusive about real query usage.
- **Disposition:** none (read-only observation).

### 1.4 Detailed findings — security, authorization, and runtime (F-18–F-25)

#### F-18 — Public catalog RLS branch defect
- **Classification:** VERIFIED (definition-level policy SQL; not runtime-demonstrated with inactive/mismatched fixture rows — see F-26).
- **Evidence:** `pg_policies` definitions: `menu_items` `"Public can view active menu items"` predicate `is_active AND EXISTS (SELECT 1 FROM vendors v WHERE v.id = menu_items.vendor_id AND v.status = 'active')` — no `branch_id` activity check, no vendor-branch equality check, no branch join; `menu_item_schedules` `"Public can view item schedules"` predicate `EXISTS (SELECT 1 FROM menu_items m JOIN vendors v ON v.id = m.vendor_id WHERE m.id = menu_item_schedules.menu_item_id AND m.is_active AND v.status = 'active')` — same omission. `menu_items.branch_id` nullable and independently FK-constrained (F-13). Public `vendor_branches` policy correctly checks `is_active` and active vendor, but item/schedule policies do not join branch.
- **Current state:** once active vendors/items exist, items and schedules attached to an inactive branch (or mismatched vendor/branch) would satisfy public SELECT policies. Today runtime anonymous counts are 0 because the seed vendor is draft and all item/schedule tables empty (F-17/F-33).
- **Baseline / impact:** SEC-02, R14, D3B-03, C-06. Inactive-branch items/schedules readable and branch integrity unenforced at both schema and RLS layers.
- **Disposition (PROPOSED only):** fix base policies and enforce branch integrity via reviewed migration in later implementation; curated-view design remains PROPOSED/untested (F-30). No policy changed here.

#### F-19 — Public base-table SELECT and whole-row exposure
- **Classification:** VERIFIED (definition-level grants/policies; runtime counts recorded in F-25).
- **Evidence:** `information_schema.role_table_grants`: `anon` has `SELECT` on `vendors`, `vendor_branches`, `vendor_hours`, `food_categories`, `menu_items`, `menu_item_schedules`; no `anon` grants on other 9 public tables or private table. Public SELECT policies return whole rows; `vendors` includes `phone` and `whatsapp_phone`; `vendor_branches` includes `address`, `latitude`, `longitude`, `delivery_notes`; no column-level grants restricting sensitive columns; `availability_overrides` has no public policy (must be server-mediated). Runtime REST reads as `anon` returned `200` with `Content-Range: */0` on the 6 catalog tables and `401/42501` on 9 other public tables.
- **Current state:** public read surface is base tables returning all columns for active vendors/branches/categories/items/schedules; no active data exists today so no rows observed at runtime. `anon` cannot write any table (no grants/policies). No curated `api` views exist (F-16).
- **Baseline / impact:** SEC-02; exposes vendor phone/WhatsApp and exact branch coordinates when rows become public; overly broad public surface relative to minimal public catalog contract; proposed curated views + column grants are untested (F-30; C-01/C-14).
- **Disposition (PROPOSED only):** evaluate curated view/API boundary and column minimization; do not expose sensitive columns via base tables; test capabilities before reliance. No grants changed here.

#### F-20 — `service_role` lacks DML grants and private schema access
- **Classification:** VERIFIED (catalog + simulated runtime rollback-only probes; no service_role secret used).
- **Evidence:** role attributes (`rolbypassrls = true`, not superuser, no login/createrole/createdb); `role_table_grants` for `service_role` on all 15 public tables only `REFERENCES, TRIGGER, TRUNCATE` (no SELECT/INSERT/UPDATE/DELETE); `has_table_privilege('service_role','public.vendors', ...)` returns `TRUNCATE = true`, `SELECT/INSERT/UPDATE/DELETE = false`; no `USAGE` on `private`; execute denied/absent on `is_current_user_admin`/`has_role`; runtime simulated read-only SELECT `public.vendors` and `public.orders` failed `42501`; rollback-only zero-row INSERT/UPDATE/DELETE probes on `public.vendors` failed `42501` (and read-only transaction probes returned `25006` before privilege check, so explicit rollback-only transactions were used); `SELECT public.is_current_user_admin()` denied `42501`; `private.has_role` denied on schema `private`; direct `set_updated_at()` call fails `0A000` trigger-only (default public execute but non-callable directly). No Edge Functions deployed.
- **Current state:** `BYPASSRLS` does not bypass table privileges; any Edge Function using the service-role key would be unable to read/write public tables or call role helpers as currently configured. No DML mutation occurred in tests (all zero-row probes in rolled-back transactions).
- **Baseline / impact:** SEC-01/PAY-03, D3B-05, U-T08. Approved Edge Functions for Paystack initialization/webhooks/refunds/notifications cannot operate against tables until a least-privilege remedy is chosen; no broad DML grant or specific workaround approved.
- **Disposition (PROPOSED only):** evaluate explicit grants vs dedicated least-privilege role vs security-definer RPC with security review; do not grant broadly or mutate privileges in this audit.

#### F-21 — RLS baseline and helper-function hygiene
- **Classification:** VERIFIED (catalog + simulated runtime checks; no app session).
- **Evidence:** all 15 public tables + `private.user_roles` have RLS enabled; `FORCE ROW LEVEL SECURITY` false on all public tables; 29 public policies (14 admin ALL, 6 public SELECT, 6 customer SELECT, 3 profile own-row), 0 private/storage policies; `private.has_role(required_role user_role)` `SECURITY DEFINER`, `STABLE`, `search_path=""`, execute `postgres`/`authenticated` only, reads `private.user_roles`; `public.is_current_user_admin()` `SECURITY INVOKER`, `STABLE`, `search_path=""`, calls `has_role('admin')`; `private.user_roles` PK `(user_id, role)` FK `auth.users(id) ON DELETE CASCADE`, no `anon`/`authenticated` table grants, RLS no policies; `rls_auto_enable` SECURITY DEFINER event-trigger function with `ensure_rls` DDL trigger auto-enabling RLS on new public tables; 7 `BEFORE UPDATE` `set_updated_at` triggers. Simulated admin claim: `has_role('admin') = true`, `is_current_user_admin() = true`; synthetic customer claim: both false; `anon` RPC call `401/42501`; admin direct `SELECT private.user_roles` denied `42501`; `service_role` denied on helpers/schema. `rls_enabled_no_policy` advisor info on private table is expected given helper-only access design.
- **Current state:** sound core RLS/helper hygiene with empty `search_path`, restricted execute, helper-only private role table, and auto-enable trigger; `FORCE RLS` false means table owners bypass RLS (normal app roles are not owners; platform owner roles retain control).
- **Baseline / impact:** positive reusable foundation for Phase 3A §6.5 security-definer standards; remaining gaps are catalog policies (F-18), grants/exposure (F-19), missing admin policy on profiles/other role surfaces (F-22), and authenticated runtime coverage (F-25/F-26).
- **Disposition:** preserve; no changes made.

#### F-22 — Authenticated grants, RLS coverage, and missing role surfaces
- **Classification:** VERIFIED (definition-level catalog).
- **Evidence:** `authenticated` has `DELETE, INSERT, SELECT, UPDATE` grants on 14 public tables and `INSERT, SELECT, UPDATE` on `profiles`; RLS restricts effective access: customers only SELECT own orders/order items/order events/payments/deliveries/delivery_fee_collections (via `auth.uid()` ownership predicates) and own profile SELECT/INSERT/UPDATE; admins full DML via `has_role('admin')` on 14 tables. `profiles` has no admin policy and no delete policy; `riders` has admin ALL only (no rider self policy); no `vendor_staff` policy/membership table exists; no anon write policies; `availability_overrides` has no customer/public policy; `private.user_roles` no direct grants. `orders` has no customer insert policy (consistent with blocking direct writes but also means no path for customer order creation).
- **Current state:** broad authenticated table grants are constrained by RLS, but profiles admin gap and absent role-specific policies reflect post-MVP deferrals/extension points. Customer account UI does not exist.
- **Baseline / impact:** R18/D3B-04 deferral is preserved (no vendor staff accounts required in MVP); admin management of profiles is absent (could affect admin customer support/order contact workflows, but no requirement approval implied); `profiles` deletion policy absent. Security posture relies on RLS correctness; broad grants increase impact of any future policy mistake (INFERRED risk, not observed exploit).
- **Disposition (PROPOSED only):** later assess least-privilege grant reduction and explicit admin profiles policy with RLS tests; do not implement vendor staff membership in MVP.

#### F-23 — Auth configuration, public signup, admin hardening, and leaked-password protection
- **Classification:** VERIFIED (Auth settings API output + catalog aggregates + advisor; some auth config not exposed — F-26).
- **Evidence:** `/auth/v1/settings` as publishable/anon client returns `200`: `disable_signup: false`, `mailer_autoconfirm: false`, `phone_autoconfirm: false`, `passkeys_enabled: false`, `saml_enabled: false`, `sms_provider: "twilio"`, `external.email: true`, `external.google: true`, `external.phone: false`, `external.anonymous_users: false` (other providers false). Catalog aggregates: 1 auth user, 2 identities (email, google), 1 admin role row; no MFA factors found in inspected auth catalog surfaces; app has no MFA UI. Advisor security warning: `auth_leaked_password_protection` disabled. Frontend exposes only admin login UI; no customer signup UI; no admin provisioning UI/audit table.
- **Current state:** email/password and Google auth are enabled with email confirmation required for auth accounts; public signup is open although only admin login is surfaced; anonymous users disabled (so no artificial guest auth path exists); admin MFA/audit absent; leaked-password protection disabled per advisor. Auth email confirmation requirement is for Supabase Auth accounts and does not itself implement guest checkout email verification (D3B-02 says email verification not required for checkout; no guest checkout exists).
- **Baseline / impact:** SEC-06/SEC-08; admin compromise/abuse/account enumeration surface; no admin MFA/audit for future financial admin actions; R10/D3B-01 no artificial auth users currently respected (anonymous disabled, no guest auth path).
- **Disposition (PROPOSED only):** later review signup exposure, enable leaked-password protection via platform config (not done here), design admin MFA and audit; preserve guest no-auth-user rule.

#### F-24 — Supabase advisor output
- **Classification:** VERIFIED (advisor output `get_issues({type:"all", severity:"info"})`).
- **Evidence:** no critical/error-level issues reported. Security warning: `auth_leaked_password_protection` disabled. Performance warnings: 12 tables with multiple permissive policies for `authenticated` SELECT (admin ALL + public/customer SELECT overlapping); multiple permissive policies can cause per-row evaluation overhead and complicate policy reasoning. Info: `rls_enabled_no_policy` on `private.user_roles` (intentional helper-only access per F-21). Performance info/unindexed FK warnings: `availability_overrides.branch_id`, `delivery_fee_collections.delivery_id`, `menu_items.branch_id`, `order_events.actor_user_id`, `order_items.menu_item_id`, `orders.branch_id`; 9 unused indexes reported.
- **Current state:** advisor warnings are consistent with catalog inspection; unused-index reports are heavily influenced by empty operational tables (INFERRED; F-33) and should not be used alone to drop indexes.
- **Baseline / impact:** hardening/performance review items; not critical blockers compared with SEC-01/02/05. Multiple permissive policies should be consolidated or explicitly tested when policies are redesigned.
- **Disposition (PROPOSED only):** include in later RLS/index review and test harness; no changes made.

#### F-25 — Executed runtime tests (role/condition summary)
- **Classification:** VERIFIED (executed read-only REST and simulated DB role/claims tests; detailed records in §2).
- **Evidence:** 
  - REST as `anon` (publishable key, no user session): 6 catalog table reads `200` with `Content-Range: */0`; 9 protected public tables `401`/`42501`; `POST /rpc/is_current_user_admin` `401`/`42501`; `POST /rpc/has_role` `404`/`PGRST202` (not exposed); REST root `401`.
  - SQL simulated `anon` (read-only transaction): allowed-table counts all `0`; `orders`/`profiles` read denied `42501`; `is_current_user_admin()` denied; `private.has_role` denied schema.
  - SQL simulated `authenticated` synthetic non-existent customer claim (read-only): `is_admin=false`; counts 0 across orders/order_items/payments/profiles/riders/vendors.
  - SQL simulated `authenticated` existing admin role UUID claim (read-only; UUID not printed): `has_role('admin')=true`, `is_admin=true`; sees 1 vendor, 1 branch; 0 orders/profiles/overrides; direct `private.user_roles` read denied `42501`.
  - SQL simulated `service_role` (read-only/rollback-only): SELECT `vendors` and `orders` denied `42501`; zero-row INSERT/UPDATE/DELETE probes denied `42501`; helper RPCs denied; `has_table_privilege` confirms DML false/TRUNCATE true; `set_updated_at()` direct call `0A000`.
- **Current state:** the database privilege/RLS baseline behaves as expected for the tested roles and the current draft/empty data state. No mutation persisted.
- **Baseline / impact:** provides first runtime role evidence beyond Phase 3A's `anon`-only REST evidence; does not replace authenticated application-session tests or inactive/mismatched branch negative fixture tests (F-26).
- **Disposition:** record as evidence; later expand into automated RLS harness (PROPOSED).

### 1.5 Detailed findings — unresolved items (F-26–F-31), proposed steps (F-32), and inference (F-33)

#### F-26 — Runtime, platform, and external evidence limits
- **Classification:** UNRESOLVED (verification gap; the existence of the limit is verified).
- **Evidence / limits:** no admin/customer credentials or `service_role` key used; no browser-driven login/CRUD/order flow tested; the synthetic customer claim uses a non-existent UUID and cannot test ownership rows because tables are empty; inactive-branch/mismatched-branch leak (F-18) was not runtime-demonstrated with fixture rows (definition-level verified only); OAuth redirect allowlist, JWT expiry, SMTP/email templates, rate limits, MFA enforcement, backup/DR, DB region, log retention, and other platform settings were not exposed by tools used; no non-GET HTTP write requests were issued (read-only audit; privilege layer verified by SQL/catalog instead).
- **Current state / impact:** definition-level authenticated/admin behavior is strongly evidenced, but authenticated app-session behavior and platform security configuration remain unverified. SEC-04 evidence limit for the SAD. Do not cite this audit as proof of end-to-end application authentication or branch-defect runtime behavior.
- **Disposition (PROPOSED only):** later run automated authenticated app/RLS tests including negative fixtures; retrieve platform config through authorized admin tooling; no user/session/secret created here.

#### F-27 — Comida BRD v1.0 not located
- **Classification:** UNRESOLVED (source gap).
- **Evidence:** searches of workspace tree, `docs/`, `/home/micheal1717/Downloads`, shallow home directories and `/tmp/opencode`, and available OpenCode session message store found no BRD v1.0 file/content; Downloads contains the Phase 3B approved record and Phase 3C revisions and `comida-mvp-milestone-1.zip` (listing showed README only, not BRD). Phase 3A/approved 3B/3C reference the business requirements indirectly; no BRD text cited or invented.
- **Current state / impact:** SAD requirements baseline relies on Phase 3A R1–R18 and approved Phase 3B record D3B-01–D3B-08 as approved references. Missing BRD is a documentation dependency for final SAD sign-off, not an implementation authorization.
- **Disposition (PROPOSED only):** obtain/confirm BRD v1.0 or explicitly record its unavailability in the SAD; do not fabricate BRD wording.

#### F-28 — Historical Phase 3B provenance limitation
- **Classification:** UNRESOLVED (provenance limitation; current approved baseline exists).
- **Evidence:** `comida-phase-3b-decision-reconciliation-record-approved.md` provenance statement (original Phase 3B documents/ADRs/historical approval records not recovered; record is a new confirmation/reconciliation, approved 23 Dec 2026 with acceptance appended); Phase 3C Rev 3 R3.1 says approval does not recover/authenticate missing historical documents and does not promote proposed designs; workspace `docs/phase-3/architecture-source-inventory.md` remains Revision 1; approved copies in Downloads.
- **Current state / impact:** D3B-01–D3B-08 and D3B-04/D3B-05 reconciliations are accepted as current baseline per approved record and Rev 3, while historical source provenance remains unrecovered. Do not claim original Phase 3B documents recovered or reopen D3B-04/05 settled outcomes.
- **Disposition:** preserve provenance statement; treat approved reconciliation record as baseline; no document changes outside Phase 4 files.

#### F-29 — Paystack manual-payout approval and merchant configuration unverified
- **Classification:** UNRESOLVED (external/verification dependency).
- **Evidence:** Phase 3B approved record Outstanding items #6 (refund policy and Paystack approval of manual vendor payout arrangement) and D3B-05 section; Phase 3C §6 PAY-02, §7 U-B02/U-B03; live catalog/source show no Paystack integration/config; no external Paystack confirmation obtained.
- **Current state / impact:** no payment integration exists; manual vendor payout arrangement is approved business model but cannot be assumed permissible under Comida's Paystack merchant arrangement until confirmed; account/currency/webhook secret ownership also unverified. Pre-live blocker (R16/PAY-02).
- **Disposition (PROPOSED only):** obtain Paystack confirmation and define refund/approval policy before live deployment; no external calls or config changes performed.

#### F-30 — Platform capability proposals untested
- **Classification:** UNRESOLVED (capabilities/proposed designs untested on target platform).
- **Evidence:** live catalog shows no PostGIS, no `api` schema, no curated views, no `NOLOGIN` view-owner role verified, no view/owner-role policies; Phase 3A/3C mark PostGIS availability UNVERIFIED, curated-view owner/RLS arrangement PROPOSED/untested, `api` schema PostgREST exposure and `security_barrier` semantics untested (SEC-03, C-11/C-14, U-T04/U-T17); no project-admin platform configuration tool was used to test role creation or PostgREST exposed schemas.
- **Current state / impact:** proposed designs cannot be assumed to work; misconfiguration could deny access or leak rows/columns; PostGIS-dependent discovery/serviceability and curated-view public catalog remain blocked on technical verification and approval. None of these designs is approved implementation detail merely because Phase 3C baseline was approved.
- **Disposition (PROPOSED only):** later verify on target platform with negative security tests before relying on any design; keep designs proposed/unresolved.

#### F-31 — Open baseline business/technical items remain unresolved
- **Classification:** UNRESOLVED.
- **Evidence:** approved Phase 3B record outstanding items; Phase 3C Rev 3 §7 open items U-B01–U-B11, U-T01–U-T18; signed D3B-05/06/07/08 unresolved details (least-privilege DB access; guest retrieval; concurrency/correction/reconciliation for multiple collections; schedule timezone/overlap precedence/checkout race; service-zone geometry/radii/fee formula/exceptions; refund policy/Paystack approval). Current schema/implementation does not settle any of these.
- **Current state / impact:** these are baseline decisions/designs not made; current-state schema gaps (F-12–F-16) align with them but do not resolve them. Do not silently choose outcomes (for example do not assume single collection, `branch_id NOT NULL`, PostGIS geography schema, or a specific service-role grant remedy).
- **Disposition:** carry forward as explicit SAD open items; resolve or explicitly accept before implementation; no decisions invented here.

#### F-32 — Proposed technical investigation and reuse directions (not approved, not implemented)
- **Classification:** PROPOSED.
- **Evidence / source:** Phase 3A §8 Steps 0–9 and §6 proposed architecture; Phase 3C Rev 3 §3.3/§9.3 proposals; this audit's §1.5/§9 recommendations.
- **Current state / proposal content:** Step 0 RLS/security test harness; resolve guest checkout schema/API; test curated catalog view/platform capability; verify PostGIS/Paystack/service_role remedy; design payment/refund/ledger/delivery collection flows; close source gaps (BRD); harden admin MFA/audit/atomic operations; extend PWA Paystack NetworkOnly/checkout offline handling. Reuse React/Vite/Tailwind, PWA service worker architecture, Supabase publishable client pattern, admin auth pattern, existing schema domain model, and vendor admin query pattern selectively.
- **Baseline / impact:** recommendations only; none is approved implementation specification (Phase 3C Rev 3 R3.1) and none was executed. Do not treat proposed SQL/RPC/view/PostGIS/grant changes as approved or implemented.
- **Disposition:** consider in SAD next-step planning under separate authorization.

#### F-33 — Latent risk and advisor noise inference
- **Classification:** INFERRED.
- **Evidence / reasoning:** verified seed state (F-17: 1 draft vendor, 1 branch, 0 menu/order rows) means anonymous REST reads return 0 rows; therefore the branch-policy defect (F-18) and whole-row exposure (F-19) produce no observable rows today but are latent as soon as an active vendor/menu item exists. Advisor-reported 9 unused indexes (F-24) are consistent with empty operational tables; this audit did not measure production query patterns, so the warnings are not evidence indexes should be dropped.
- **Current state / impact:** clarifies why runtime counts are zero and avoids overclaiming either an observed live leak or proven index redundancy. Not a new defect; supports evidence interpretation.
- **Disposition:** re-evaluate exposure with active/inactive fixture tests and indexes after real workload exists; no changes made.

---

## 2. Runtime and simulated test log (executed 24 December 2026)

### 2.1 Conditions and safety

- **REST tests:** executed from a local Node script reading `.env` only in-process; URL and publishable client key values were never printed or written to docs. Requests sent `apikey` and `Authorization: Bearer <publishable key>` headers as an anonymous PostgREST/Auth client. Only `GET` on tables/auth settings and `POST` to read-only RPC endpoints were sent; no table write HTTP requests were issued. `Prefer: count=exact` with `select=*&limit=0` returned aggregate counts only (all 0) and no row data.
- **SQL tests:** executed through the connected Supabase MCP `execute_sql` read-only/rollback-only transactions. No DDL/DML persisted. For `service_role` privileges, initial `BEGIN READ ONLY` DML probes were rejected by PostgreSQL with `25006 cannot execute INSERT/UPDATE/DELETE in a read-only transaction` *before* privilege evaluation; therefore separate `BEGIN; SET LOCAL ROLE service_role; <zero-row DML with WHERE false>; ROLLBACK;` probes were used solely to reach the privilege check. All such statements are guaranteed zero-row even if a privilege existed, and every transaction ended in `ROLLBACK`. No mutation occurred.
- **Privacy:** no user UUID, email, identity provider subject, token, key, or vendor row content was printed; only aggregate counts, role names, booleans, and error codes/messages. The admin-claim test derived the existing admin UUID from `private.user_roles` inside SQL without emitting it. The synthetic customer `sub` was the nil UUID `00000000-0000-0000-0000-000000000000` (non-existent, non-personal).

### 2.2 REST / Auth API tests

| Test | Effective role / condition | Method / endpoint | Result | Interpretation |
|---|---|---|---|---|
| Public catalog `vendors` | `anon` via publishable key, no user session | `GET /rest/v1/vendors?select=*&limit=0`, `Prefer: count=exact` | `200`, `Content-Range: */0` | SELECT granted; RLS public predicate returns 0 because only seed vendor is `draft`. |
| Public catalog `vendor_branches` | `anon` | same pattern | `200`, `*/0` | SELECT granted; branch hidden because parent vendor draft/non-active. |
| Public catalog `vendor_hours` | `anon` | same pattern | `200`, `*/0` | SELECT granted; empty table/active-parent predicate. |
| Public catalog `food_categories` | `anon` | same pattern | `200`, `*/0` | SELECT granted; empty table. |
| Public catalog `menu_items` | `anon` | same pattern | `200`, `*/0` | SELECT granted; empty table. |
| Public catalog `menu_item_schedules` | `anon` | same pattern | `200`, `*/0` | SELECT granted; empty table. |
| Protected `profiles` | `anon` | same pattern | `401`, code `42501`, `permission denied for table profiles` | No `anon` privilege; denied at privilege layer. |
| Protected `availability_overrides` | `anon` | same pattern | `401`, `42501` | No `anon` privilege. |
| Protected `orders` | `anon` | same pattern | `401`, `42501` | No `anon` privilege. |
| Protected `order_items` | `anon` | same pattern | `401`, `42501` | No `anon` privilege. |
| Protected `order_events` | `anon` | same pattern | `401`, `42501` | No `anon` privilege. |
| Protected `payments` | `anon` | same pattern | `401`, `42501` | No `anon` privilege. |
| Protected `riders` | `anon` | same pattern | `401`, `42501` | No `anon` privilege. |
| Protected `deliveries` | `anon` | same pattern | `401`, `42501` | No `anon` privilege. |
| Protected `delivery_fee_collections` | `anon` | same pattern | `401`, `42501` | No `anon` privilege. |
| Admin RPC as anon | `anon` | `POST /rest/v1/rpc/is_current_user_admin` with `{}` | `401`, code `42501`, `permission denied for function is_current_user_admin` | Function not executable by anon (also no `private` schema usage). |
| Private helper RPC probe | `anon` | `POST /rest/v1/rpc/has_role` with `{}` | `404`, code `PGRST202`, `Could not find the function public.has_role without parameters in the schema cache` | `private.has_role` is not exposed via public RPC schema cache; no information leaked. |
| REST root/OpenAPI | `anon` | `GET /rest/v1/` | `401`; no OpenAPI definitions returned (`exposedTableCount: 0` because unauthorized) | Root not anonymously readable; table exposure inferred from direct probes/catalog. |
| Public Auth settings | `anon` (publishable key) | `GET /auth/v1/settings` | `200`; `disable_signup:false`, `mailer_autoconfirm:false`, `phone_autoconfirm:false`, `passkeys_enabled:false`, `saml_enabled:false`, `sms_provider:"twilio"`, `external.email:true`, `external.google:true`, `external.phone:false`, `external.anonymous_users:false`; all other external providers false | Confirms enabled/disabled providers and signup/confirmation flags; no secrets returned. |

**Not sent via HTTP:** no `POST`/`PATCH`/`DELETE` to tables, no user signup/login, no OAuth redirect, no browser flows, no Edge Function/storage invocation (functions/buckets absent), no Paystack calls. Write denial evidence for `anon` is from catalog grants/policies and SQL simulation.

### 2.3 Simulated DB role / claims tests

| Test | Effective role / claims condition | Transaction | Result | Interpretation |
|---|---|---|---|---|
| `anon_allowed_counts` | `SET LOCAL ROLE anon`; no JWT claims | `BEGIN READ ONLY ... ROLLBACK` | `vendors=0, vendor_branches=0, vendor_hours=0, food_categories=0, menu_items=0, menu_item_schedules=0` | Anon can SELECT the 6 tables; zero rows due to draft vendor/empty tables. |
| `anon_protected_denied` | `SET LOCAL ROLE anon` | `BEGIN READ ONLY ... ROLLBACK` | `SELECT count(*) FROM public.orders` → `42501 permission denied for table orders`; likewise `profiles` denied `42501` | Privilege layer blocks protected tables before RLS. |
| `anon_exec_admin_rpc` | `SET LOCAL ROLE anon` | `BEGIN READ ONLY ... ROLLBACK` | `SELECT public.is_current_user_admin()` → `42501 permission denied for function is_current_user_admin` | Anon cannot call admin check. |
| `anon_exec_has_role` | `SET LOCAL ROLE anon` | `BEGIN READ ONLY ... ROLLBACK` | `SELECT private.has_role('admin')` → `42501 permission denied for schema private` | Private schema not accessible to anon. |
| `customer_counts` | `request.jwt.claims` set to `{"sub":"00000000-0000-0000-0000-000000000000","role":"authenticated"}`; `SET LOCAL ROLE authenticated` | `BEGIN READ ONLY ... ROLLBACK` | `current_user=authenticated`, `is_current_user_admin()=false`; counts `orders=0, order_items=0, payments=0, profiles=0, riders=0, vendors=0` | Synthetic non-existent customer passes RLS read path but sees no rows (empty DB/no matching UUID); admin check false. **Not an authenticated app session.** |
| `admin_has_role` | Claims derived inside SQL from existing `private.user_roles` admin row `sub` + `role=authenticated`; `SET LOCAL ROLE authenticated` | `BEGIN READ ONLY ... ROLLBACK` | `private.has_role('admin')=true`; `is_current_user_admin()=true` | Admin role resolution works for existing admin identity claim in DB simulation. UUID not printed. |
| `admin_aggregate` | Same existing admin claims; `SET LOCAL ROLE authenticated` | `BEGIN READ ONLY ... ROLLBACK` | `vendors=1, vendor_branches=1, orders=0, profiles=0, availability_overrides=0` | Admin can read all vendors/branches via admin RLS; no other rows exist. |
| `admin_private_roles_read` | Same existing admin claims; `SET LOCAL ROLE authenticated` | `BEGIN READ ONLY ... ROLLBACK` | `SELECT count(*) FROM private.user_roles` → `42501 permission denied for table user_roles` | Even admin claim cannot read `private.user_roles` directly; helper (`SECURITY DEFINER`) is the intended access path. |
| `admin_visible_profiles` | Same existing admin claims; `SET LOCAL ROLE authenticated` | `BEGIN READ ONLY ... ROLLBACK` | `admin_visible_profiles=0` | Consistent with no admin policy on profiles and empty table; cannot distinguish policy vs emptiness at runtime (definition confirms no admin policy). |
| `service_role_select_vendors` | `SET LOCAL ROLE service_role` | `BEGIN READ ONLY ... ROLLBACK` | `SELECT count(*) FROM public.vendors` → `42501 permission denied for table vendors`; `orders` also `42501` | No SELECT grant despite `BYPASSRLS=true`. |
| `service_role_insert_probe` | `SET LOCAL ROLE service_role` | `BEGIN; INSERT ... SELECT ... WHERE false; ROLLBACK` | `42501 permission denied for table vendors` (hint: `GRANT INSERT ...`) | INSERT privilege denied; zero rows would have been inserted regardless; rollback. |
| `service_role_update_probe` | `SET LOCAL ROLE service_role` | `BEGIN; UPDATE ... SET name=name WHERE false; ROLLBACK` | `42501 permission denied for table vendors` | UPDATE privilege denied; zero rows targeted; rollback. |
| `service_role_delete_probe` | `SET LOCAL ROLE service_role` | `BEGIN; DELETE ... WHERE false; ROLLBACK` | `42501 permission denied for table vendors` | DELETE privilege denied; zero rows targeted; rollback. |
| `service_role_exec_is_admin` | `SET LOCAL ROLE service_role` | `BEGIN READ ONLY ... ROLLBACK` | `42501 permission denied for function is_current_user_admin` | No execute. |
| `service_role_exec_has_role` | `SET LOCAL ROLE service_role` | `BEGIN READ ONLY ... ROLLBACK` | `42501 permission denied for schema private` | No private schema usage. |
| `service_role_exec_set_updated_at` | `SET LOCAL ROLE service_role` | `BEGIN READ ONLY ... ROLLBACK` | `0A000 trigger functions can only be called as triggers` | Function has default execute but is trigger-only; not a callable RPC. |
| `service_role_privilege_matrix` | Catalog query `has_table_privilege('service_role','public.vendors', ...)` | Read-only SELECT | `TRUNCATE=true`; `SELECT=false`; `INSERT=false`; `UPDATE=false`; `DELETE=false` | Confirms DML gap at privilege layer. |
| Prior read-only probe | `SET LOCAL ROLE service_role` | `BEGIN READ ONLY; INSERT ...` | `25006 cannot execute INSERT in a read-only transaction` (before privilege check) | Motivated explicit rollback-only zero-row probes above; no mutation. |

### 2.4 Explicitly not tested at runtime

- Inactive-branch/mismatched-branch negative fixture for F-18 (would require creating/modifying rows; forbidden read-only audit; definition-level policy SQL proves the defect).
- Authenticated admin/customer browser login, OAuth redirect, session refresh, admin CRUD UI, and route guard redirect behavior.
- Row-level own-data visibility for a real customer with orders (tables empty; no user created).
- Storage/Edge Function auth (none exist); Paystack webhooks/redirects (not integrated); notification delivery (not integrated).
- `FORCE ROW LEVEL SECURITY`, owner-role behavior, proposed `NOLOGIN` view-owner role/`api` schema/PostgREST exposure/`security_barrier` (proposed only/unverified).
- Non-GET HTTP requests to tables (read-only audit; privilege denial verified via catalog + simulated SQL rollback probes).
- Auth settings beyond `/auth/v1/settings` (OAuth allowlist, SMTP, JWT expiry, rate limits, MFA enforcement, backup/DR, region).

---

## 3. Traceability: approved baseline vs current state

### 3.1 Approved requirements R1–R18 (source: Phase 3A Rev 4.1 / Phase 3C Rev 3 §3.2)

| ID | Approved requirement outcome | Current state (evidence) | Status / lifecycle assessment | Findings |
|---|---|---|---|---|
| R1 | Online payment covers food subtotal + flat ₦500 service fee only | UI displays ₦500; `orders.online_total_kobo` generated subtotal + service fee; no online payment | Partial alignment; runtime payment absent | F-02, F-10, F-15, F-16 |
| R2 | Delivery fee not paid online; rider-collected cash/bank transfer | UI note matches; enum `delivery_payment_method` cash/bank_transfer; no collection API/UI | Requirement alignment only; flow absent | F-02, F-10, F-14 |
| R3 | Delivery fee recorded after collection with method, amount, timestamp, rider confirmation | `delivery_fee_collections` has amount/method/collected_at/confirmed_by_rider; no rider attribution/status/evidence; no capture path | Partial schema; implementation absent | F-14, F-24 |
| R4 | Flat per-order service fee ₦500 | UI constant + DB default `50000`; no settings table | Hard-coded value; not configurable | F-02, F-16 |
| R5 | Order belongs to exactly one vendor and one branch | `orders.vendor_id`/`branch_id` NOT NULL; no composite constraint verifying branch belongs to vendor; no order creation | Partial schema; cart can mix vendors | F-03, F-12, F-13 |
| R6 | Initial market Owerri, Imo State, Nigeria | Branch defaults city Owerri/state Imo/country Nigeria; no market enforcement | Largely aligned default | F-11 |
| R7 | Paystack provider | No SDK/keys/flow; `payments.provider` default text `'paystack'` only | Not implemented | F-10, F-15 |
| R8 | Admin-operated vendor onboarding | Admin login/guard + Vendors.jsx create/status toggle; branch management partial/non-atomic; no vendor self-service | Partial | F-04, F-05, F-06 |
| R9 | No payment secret in frontend | Only publishable env vars used; no payment secrets/integration | Compliant now | F-05, F-07, F-10 |
| R10 | Guest checkout mandatory; name/email/Nigerian phone/address/optional instructions; no artificial auth users | No checkout UI/API; `orders.customer_id NOT NULL`; no `customer_email`; anonymous auth disabled; no guest retrieval | Not implemented; schema incompatible | F-02, F-12, F-23 |
| R11 | Geospatial discovery using PostgreSQL geospatial capabilities; PostGIS recommended; consent | No PostGIS/geospatial types/GiST/RPC; only plain lat/long on branches; no discovery flow | Not implemented; platform availability unresolved | F-10, F-16, F-30 |
| R12 | Discovery and delivery location separate; delivery point confirmed at checkout and stored | No order delivery location/coordinates; no checkout | Not implemented; schema proposed/unresolved | F-12, F-16, F-31 |
| R13 | Serviceability independent of proximity; branch radius/service zone + branch fee | No radius/zone/fee schema or validation | Not implemented; model unresolved | F-16, F-31 |
| R14 | Branch-specific menu support and DB-enforced vendor/branch consistency | `menu_items.branch_id` nullable/independent FKs; policy omits branch; schedules no branch; unique per vendor | Incompatible/incomplete; blocker | F-13, F-18 |
| R15 | Manual vendor settlement; no automatic checkout split | No ledger/payout/reconciliation objects/UI/RPC | Not implemented | F-15 |
| R16 | Auditable financial records: payable, payouts, outstanding, refunds, adjustments, reconciliation; no commission; payable basis food subtotal; Paystack confirmation | No financial schema/flow; refund policy open; Paystack confirmation unverified | Not implemented + external/policy unresolved | F-15, F-29, F-31 |
| R17 | Delivery fee offline, cash/bank transfer, rider records, bank transfer verified against actual credit, partial collections possible | Schema partial (multiple rows structurally possible); no rider capture/evidence; D3B-06 later confirms multiple partials | Partial schema + detailed design unresolved | F-14, F-31 |
| R18 | MVP scope (storefront/discovery, guest checkout, Paystack, admin vendor/branch/menu/order management, dispatch, rider fee records, manual payout, receipts/notifications); deferred list | Storefront demo/PWA/admin vendor slice exist; core transactional/admin flows absent; deferred capabilities absent as required | Early prototype stage; scope guardrails preserved | F-02, F-04, F-06, F-10, F-15, F-16 |

### 3.2 Approved Phase 3B decisions D3B-01–D3B-08 (source: approved Decision Reconciliation Record, 23 Dec 2026; Phase 3C Rev 3)

| Decision | Approved outcome | Current-state compatibility | Findings |
|---|---|---|---|
| D3B-01 Guest checkout | Mandatory; collect name, email, Nigerian phone; retain contact/delivery details with order; no artificial auth users; secure retrieval unresolved | No guest flow; `orders.customer_id NOT NULL` blocks; no email column; anonymous auth disabled (good); retrieval unresolved | F-12, F-23, F-31 |
| D3B-02 Customer contact/delivery snapshot | Required name/email/Nigerian phone/delivery address/coordinates; optional instructions; order snapshot; discovery vs delivery coordinates separate; server-side validation; no email verification for checkout | Orders have name/phone/address/instructions but no email/coordinates; no validation; no checkout; auth email confirmation setting applies to auth accounts only; retention/validation rules unresolved | F-12, F-31 |
| D3B-03 Branch-specific menus | Each item belongs to specific branch; branch pricing/availability/stock; cart retains branch identity; server validates vendor/branch/item/price/availability | Schema allows nullable branch/independent FKs; public policy omits branch; cart mixes vendors/no branch; no validation | F-03, F-13, F-18 |
| D3B-04 Branch-scoped staff permissions | Post-MVP; excluded from MVP requirements/prerequisites; resolves R18/§8 tension | No vendor staff accounts/membership/policies implemented; `vendor_staff` enum label unused extension point; aligned | F-22 |
| D3B-05 Supabase Edge Functions | Approved for Paystack initialization/webhooks/refunds/notifications; service_role DML gap unresolved; no broad grant/workaround approved | 0 Edge Functions; service_role lacks DML/private access; no Paystack/notification code; privilege strategy unresolved | F-10, F-20, F-30, F-31 |
| D3B-06 Multiple partial delivery-fee collections | Multiple partials per fee, mixed cash/bank transfer; capture amount/method/status/rider attribution/audit; total confirmed ≤ fee; bank transfer confirmed after actual credit; concurrency/corrections/reconciliation unresolved | Table lacks attribution/status/evidence/cap; no `delivery_id` index (partial-friendly); no UI/RPC; concurrency design unresolved | F-14, F-24, F-31 |
| D3B-07 Branch schedule + overrides | Weekly branch schedule; overrides take precedence; item availability controls; server validation; timezone/overlap/race unresolved | `vendor_hours` unique branch+weekday exists; schedules lack branch/timezone; overrides no precedence logic; no availability resolution | F-13, F-16, F-31 |
| D3B-08 Branch delivery radius/fees | Branch-specific radius/service zone/fee config; proximity ≠ eligibility; validate address/serviceability/fee server-side and revalidate before payment init; geometry/fee policy unresolved | No zone/radius/fee schema/config/validation; plain lat/long only | F-16, F-30, F-31 |

### 3.3 Security/payment blocker mapping (Phase 3C §6)

| Blocker ID | Phase 3C summary | Current evidence / verification | Findings |
|---|---|---|---|
| SEC-01 | `service_role` lacks DML despite `BYPASSRLS` | Verified catalog + simulated runtime | F-20 |
| SEC-02 | Public catalog branch/vendor defects + whole-row exposure + anon base-table SELECT | Verified definition; latent runtime (F-33) | F-18, F-19, F-33 |
| SEC-03 | Proposed catalog view owner/RLS arrangement untested | Not tested; no `api` schema/views; platform capability unresolved | F-30 |
| SEC-04 | RLS/auth roles definition-only; no automated authenticated/admin runtime tests | Partially improved: simulated DB role/claims tests executed; app-session tests absent; no harness | F-25, F-26 |
| SEC-05 | Guest checkout incompatible with schema; no create_order/idempotency/abuse controls | Verified definition | F-12, F-15, F-31 |
| SEC-06 | No admin MFA, no admin audit log, no migration baseline | Verified absence in inspected surfaces/source/workspace | F-07, F-23 |
| SEC-07 | Delivery address/coordinates are personal data; retention/privacy policy undefined | No guest flow yet; policy unresolved | F-31 |
| SEC-08 | Public signup open with no onboarding controls | Verified `/auth/v1/settings` `disable_signup=false`; no signup UI | F-23 |
| SEC-09 | Delivery-fee collection lacks attribution/index; bank verification evidence not recorded | Verified schema gaps | F-14, F-24 |
| PAY-01 | No Paystack integration | Verified absence | F-10, F-15 |
| PAY-02 | Paystack manual-payout approval unverified | No external confirmation obtained | F-29 |
| PAY-03 | `service_role` gap blocks webhook/Edge Function operations | Verified catalog/runtime | F-20 |
| PAY-04 | No refund model/policy/payment_events/replay protection | Verified absence/definition | F-15, F-31 |
| PAY-05 | No payable ledger/payout/reconciliation records; no commission approved | Verified absence | F-15 |
| PAY-06 | No automatic split at checkout (approved constraint; automated settlement future) | No split code/schema; constraint preserved | F-10, F-15 |
| PAY-07 | Delivery fee excluded from Paystack; partial policy unresolved; no unique `delivery_id` | D3B-06 now permits multiple partials; schema non-unique; details unresolved | F-14, F-31 |
| PAY-08 | No fee-config table/branch delivery fee/radius schema | Verified absence; static UI/default fee | F-16 |

---

## 4. Evidence sources and method record

### 4.1 Frontend and repository inspection

Files read: `src/main.jsx`, `src/lib/supabase.js`, `src/context/AuthContext.jsx`, `src/components/admin/ProtectedAdminRoute.jsx`, `AdminLayout.jsx`, `AdminApp.jsx`, `AdminLogin.jsx`, `AdminDashboard.jsx`, `src/pages/admin/Vendors.jsx`, `src/pages/Storefront.jsx`, `src/components/PwaManager.jsx`, `OfflineNotice.jsx`, `BrandLogo.jsx`, `src/lib/useOnlineStatus.js`, `heroImage.js`, `src/sw.js`, `src/index.css`, `public/offline.html`, `public/admin-offline.html`, `index.html`, `vite.config.js`, `README.md`, `package.json`, `package-lock.json`, `.gitignore`, `.env` (names only), `docs/phase-3/*` (reference only; not modified). Directory listing confirmed no SQL/migration/`supabase` config, no deployment/CI config, no git repository, `dist/` build present.

### 4.2 Live database inspection method (read-only)

Connected Supabase MCP project `epmlivecrrrptpxbexqr` (from `opencode.json`). Read-only catalog/metadata queries used: `information_schema.columns`, `pg_constraint`, `pg_indexes`, `pg_policies`, `pg_proc`, `pg_trigger`/`pg_event_trigger`, `pg_class`/`pg_namespace`/relkind counts, `pg_views`/`pg_matviews`, `pg_publication_tables`, `pg_extension`, `information_schema.role_table_grants`, role attributes (`pg_roles`), `pg_get_functiondef`/ACL/security attributes, `storage.buckets`/`storage.objects` counts, `auth.users`/`auth.identities`/MFA aggregate counts (no row identities emitted), `supabase_migrations.schema_migrations`, Supabase `get_issues({type:"all", severity:"info"})`, list-migrations, list-edge-functions, list-branches. All queries were `SELECT` only; no DDL/DML persisted. Runtime SQL simulations are documented in §2.3.

### 4.3 Reference baseline and hashes

| Reference | Location | Hash/status |
|---|---|---|
| Phase 3A Architecture Discovery Report Rev 4.1 | `docs/phase-3/architecture-discovery.md` | SHA-256 `5b914faae7e1a9f497aaecee8f9f8c154154908abe73d74f1fd3a71c2bfc0ad9`; present, unmodified |
| Phase 3C Architecture Source Inventory Rev 3 (approved) | `/home/micheal1717/Downloads/comida-phase-3c-architecture-source-inventory-revision-3.md` | SHA-256 `fa17b05c2cd5a9e8c6f7b50cb3293da6de54929a4aff36b8bbf3af69fa2bf5ac`; approved baseline (Rev 2/3 addenda) |
| Phase 3B Decision Reconciliation and Approval Record (approved) | `/home/micheal1717/Downloads/comida-phase-3b-decision-reconciliation-record-approved.md` | SHA-256 `5f903cdbb7e4f5b00e9fa7ba92753c70f2a9d0dd8685989c04a54f62957d647c`; approved baseline for D3B-01–D3B-08 |
| Workspace Phase 3C source inventory Rev 1 (superseded reference copy) | `docs/phase-3/architecture-source-inventory.md` | SHA-256 `659346f9462cfc7efb30f7c468c2e9f18de546b1538e0c237b702acaf9015c1b`; not modified |
| Comida BRD v1.0 | Not found | UNRESOLVED (F-27) |

### 4.4 Evidence limits (must be carried into SAD)

1. BRD v1.0 unavailable; requirements cite Phase 3A R1–R18 and approved Phase 3B/3C baseline only.
2. Historical formal Phase 3B documents/ADRs missing; approved reconciliation record and Rev 3 approval are the accepted current baseline with explicit provenance limitation.
3. Authenticated application/browser sessions, admin MFA/audit, OAuth redirect/rate-limit/SMTP/JWT/backup settings not runtime-tested/exposed (F-26).
4. Public branch-policy defect verified at policy-definition level; runtime anonymous reads return 0 because only a draft vendor/empty tables exist; no negative fixture created due to read-only boundary (F-18, F-33).
5. Simulated DB role/claims tests use SQL role switching/claims, not real app sessions; synthetic customer `sub` has no rows; admin claim derived from existing admin role row with no PII output; `service_role` probes used zero-row rollback-only transactions.
6. Proposed designs (curated views, PostGIS, nullable order schema, RPCs, ledger, PWA Paystack rule) are not implemented/approved; Phase 3C approval does not approve technical designs or authorize implementation.

---

## 5. Deliverables and change boundary verification

- **Created:** `docs/phase-4/sad-current-state-audit.md` and `docs/phase-4/sad-current-state-findings.md` only. `docs/phase-4/` did not exist before this audit.
- **Not modified:** all files under `src/`, `public/`, `dist/`, `docs/phase-3/`, root config/package/env files, and `/home/micheal1717/Downloads/`; no database rows/objects, Supabase configuration, Edge Functions, storage, or deployment settings changed; no dependency installs performed.
- **No fixes implemented:** all dispositions are audit findings and PROPOSED next investigations only. No application/database fixes are authorized or performed by this audit.

*End of Phase 4 Current-State Findings Register.*
