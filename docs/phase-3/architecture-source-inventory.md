# Comida Phase 3C — Architecture Source Inventory

**Date:** 2026-12-23 (Phase 3B provenance correction; inventory originally prepared 2026-12-22)  
**Status:** Source inventory prepared for review. The final consolidated architecture document has **not** been started.  
**Scope:** Documentation and inspection only. No application source, SQL, migrations, database objects, Supabase configuration, Edge Functions, or environment files were modified.

**Primary available source:** `docs/phase-3/architecture-discovery.md` — Phase 3A Architecture Discovery Report, **Revision 4.1** (1,893 lines).  
**Critical provenance status:** Formal Phase 3B documents, ADRs, and approval records were **not recovered**. Prior ChatGPT conversation records dated **22 December 2026** establish that the eight Phase 3B architecture decisions were previously reviewed; they are classified **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** below. Exact formal decision wording and detailed acceptance criteria remain unverified, and formal source-document recovery remains an outstanding provenance task.

---

## Evidence and status labels

Phase 3C preserves four required classes and the Phase 3A evidence sub-labels:

| Label | Meaning |
|---|---|
| **VERIFIED** | Current implementation or database fact. Where cited from Phase 3A, the sub-label is preserved: `VERIFIED (definition)` (repository/config/catalog definition), `VERIFIED (runtime)` (directly observed request; only `anon` in Phase 3A), or `INFERRED` (derived from verified evidence but not directly observed). |
| **APPROVED** | Explicit product or architecture decision recorded in the inspected sources. |
| **PROPOSED** | Recommendation or target design not implemented and not approved merely because it appears in the report or revision instructions. |
| **UNRESOLVED** | Decision, dependency, source, or verification still missing or requiring confirmation. |
| **UNVERIFIED** | Phase 3A sub-status for facts that could not be observed with the available evidence; not promoted to VERIFIED. |
| **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Provenance-limited status for the eight Phase 3B decisions: prior ChatGPT conversation dated 22 December 2026 establishes they were previously reviewed and conversationally approved, but formal Phase 3B documents, ADRs, and approval records were not recovered. Exact formal wording and detailed acceptance criteria remain unverified. This is not equivalent to a formally sourced APPROVED decision. |

**Classification rule for this inventory:** a technical design described in Phase 3A Revision 4 or 4.1 is **PROPOSED** unless the source explicitly records it as an approved requirement. In particular, the schema/view/function designs listed in §3 below are not approved decisions merely because they appear under a revision correction or inside an "approved direction" section.

---

## 1. Source register

### 1.1 Available sources

| ID | Source document | Path | Revision / status | Metadata | Role in Phase 3C |
|---|---|---|---|---|---|
| S1 | Comida Phase 3A — Architecture Discovery Report | `docs/phase-3/architecture-discovery.md` | **Revision 4.1** (Revision 4 plus corrections to public-catalog view privileges, vendor payable calculation, and delivery-location schema; includes the final `security_barrier` wording correction at line 1197). Documentation only; no SQL/migrations/source/Supabase changes. | 1,893 lines; 181,232 bytes; modified 2026-12-22 18:43:09 +0100; SHA-256 `5b914faae7e1a9f497aaecee8f9f8c154154908abe73d74f1fd3a71c2bfc0ad9` | Primary architecture source. Contains verified current-state findings, approved requirement register R1–R18, proposed target architecture, risks, implementation sequence, and unresolved questions. |
| S2 | Comida MVP README | `README.md` | Current project README; no revision identifier. | 49 lines; 2,553 bytes; modified 2026-12-21 09:30:14 +0100; SHA-256 `fed743aeb99f309829c71225c5d5e7d110b7a401f45cb0b272ffb71a003bd8de` | Establishes prototype scope, ₦500 service fee, rider-paid delivery fee, demo checkout, PWA constraints, and no frontend payment secrets. Corroborates Phase 3A R1–R9. |
| S3 | Phase 3A revision instruction records | OpenCode session history for this project (`/home/micheal1717/.local/share/opencode/opencode.db`, read-only query) — not project documentation files | Recorded instructions for Revision 4 (approved product decisions), Revision 4.1 (three corrections), and final wording correction. | Session `ses_d6d76f5a3ffeM21Lce3gv0Sibe`; instructions fully incorporated into S1. | Provenance check for decisions recorded outside project documents. No independent decision file or ADR was found. |
| S4 | Prior ChatGPT conversation dated 22 December 2026 | No formal file path or conversation record recovered locally; provenance recorded from the Phase 3C correction brief | Conversational provenance only; formal Phase 3B documents, ADRs, and approval records were not recovered. | Date: 22 December 2026. Exact formal decision wording and detailed acceptance criteria unverified. | Establishes that the eight Phase 3B architecture decisions were previously reviewed: guest checkout; customer phone and delivery details; branch-specific menus; branch-scoped staff permissions; Supabase Edge Functions; multiple delivery-fee collection records; scheduled availability and overrides; branch-specific delivery radii and fees. |

**Phase 3A Revision 4.1 evidence-label occurrences** (raw label counts, useful for revision tracking, not unique finding counts): `VERIFIED (definition)` 374; `VERIFIED (runtime)` 5; `INFERRED` 5; `PROPOSED` 140; `UNVERIFIED` 20.

### 1.2 Missing formal sources — Phase 3B provenance

**Result: 0 formal Phase 3B documents, ADRs, or approval records recovered. Eight decisions are known from a prior ChatGPT conversation dated 22 December 2026 and classified CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING; exact formal wording and detailed acceptance criteria remain unverified.**

| Expected source | Status | Notes |
|---|---|---|
| Phase 3B architecture documents (names/revisions unknown) | **MISSING** | No files, filenames, revisions, or content located. |
| Eight completed Phase 3B architecture decisions | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Prior ChatGPT conversation dated 22 December 2026 establishes they were previously reviewed. Descriptions preserved in §2; exact formal wording and detailed acceptance criteria remain unverified. |
| Any Phase 3B decision log / ADR / approval record | **MISSING** | No formal ADR, decision-log document, or approval record exists under the project or in searched locations. |
| Formal source-document recovery | **OUTSTANDING PROVENANCE TASK** | Recover formal Phase 3B documents, ADRs, and approval records; verify exact wording/acceptance criteria; rerun cross-document checks. |

The prior ChatGPT conversation is not available as a recovered page or project file; its existence and the eight decision descriptions are recorded from the Phase 3C provenance correction.

**Search evidence for formal Phase 3B sources:**

| Location / method | Result |
|---|---|
| Project tree under `/home/micheal1717/comida-mvp` (excluding `node_modules` and `dist`) | At inspection time, before this inventory was created, the only documentation file was `docs/phase-3/architecture-discovery.md`. No Phase 3B documents. |
| `docs/` and `docs/phase-3/` listings | At inspection time, `docs/` contained only `phase-3/architecture-discovery.md`; this inventory is now the second documentation file. |
| Project content search for `Phase 3B`, `3B`, `Decision N`, `ADR`, `eight decisions` (excluding `node_modules`, `dist`, lockfile) | No Phase 3B content. The only `Phase 3B` references are in the Phase 3C brief and prior session reasoning. |
| `/home/micheal1717` markdown/text content search for `Phase 3B`, `Comida architecture`, `eight decisions` (excluding caches, dependencies, unrelated projects) | No matches. |
| `/home/micheal1717` filename search for `*phase*3b*`, `*architecture*decision*`, `*architecture*consolidat*` | No matches. |
| Root-level filename search (excluding `/proc`, `/sys`, `/dev`, `node_modules`) | No matches. |
| `/tmp/opencode` inspection | Only prior read-only database inspection scripts; no Phase 3B documents. |
| OpenCode session database (read-only) | Only one Comida session exists; no Phase 3B formal document-creation record. The Phase 3C brief is the only local message referencing eight Phase 3B decisions. |
| Codex session/state/thread-history records and attachments | Only a Phase 3A privileged-database reconciliation thread exists; no Phase 3B formal content. |

**Consequence:** The eight decision descriptions and their conversational approval provenance are available, but formal decision wording, detailed acceptance criteria, revisions, and formal approval records remain unverified. Branch-scoped staff permissions (D3B-04) and Supabase Edge Function responsibilities (D3B-05) require reconciliation against the Phase 3A baseline. Formal source-document recovery remains outstanding, and the final consolidated architecture document remains pending formal provenance recovery and review of this inventory.

### 1.3 Additional approved decisions, constraints, and corrections recorded outside Phase 3A report

No separate formal ADR or decision-log files were found. The following records outside the report body were identified. Records marked APPROVED below are incorporated into Phase 3A Revision 4.1; the prior ChatGPT conversation supplies conversational provenance for the eight Phase 3B decisions without a recovered formal source:

| Record | Content | Classification | Where reflected |
|---|---|---|---|
| `README.md` | Prototype scope; online breakdown = food subtotal + ₦500 service fee; delivery fee paid directly to rider by cash or bank transfer; checkout is a demo; PWA/admin online-only/NetworkOnly constraints; no payment secrets in frontend; replace demo data before launch. | **APPROVED / established** | §1.9, §4.1 R1–R9, §4, Appendix A |
| Phase 3A Revision 4 instruction record | Approved product decisions R10–R18: mandatory guest checkout; geospatial discovery direction; discovery/delivery separation; serviceability independent of proximity with radius/zones and branch fee; branch-specific menu integrity; manual vendor settlement with no auto split; auditable financial records and Paystack confirmation requirement; rider-collected delivery fee; narrowed MVP scope and explicit exclusions; preserve `service_role` privilege finding. | **APPROVED** product decisions; implementation designs requested as **PROPOSED** | §4.1 R10–R18, §5, §6, §7, §8, §9, Appendices |
| Phase 3A Revision 4.1 instruction record | Correct `security_invoker` vs revoked `anon` base-table SELECT contradiction; preserve approved no-vendor-commission model and default payable = eligible food subtotal; separate discovery vs delivery coordinates and propose delivery-location storage/validation/privacy. | **APPROVED** clarifications for no-vendor-commission model; catalog-view and delivery-location designs **PROPOSED** | §6.4, §6.7, §6.9, §4.1, §7, §9, Appendices |
| Final Phase 3A Revision 4.1 wording correction | `security_barrier = true` restricts unsafe predicate pushdown; non-leakproof caller expressions must not be evaluated ahead of view security conditions; PostgreSQL may evaluate leakproof functions ahead of the barrier; barrier is additional protection, not a substitute for ownership, column privileges, RLS, and runtime testing. | **VERIFIED technical correction** (documentation only) | §6.4 line 1197 |
| Phase 3C brief | Documentation/inspection only; do not assume proposals approved; preserve VERIFIED/APPROVED/PROPOSED/UNRESOLVED; do not silently resolve contradictions or invent missing decisions; preserve approved MVP scope; do not start final consolidated architecture document until inventory ready for review. | **APPROVED task constraints** | This inventory |
| Prior ChatGPT conversation dated 22 December 2026 | Previously reviewed eight Phase 3B decisions: guest checkout; customer phone and delivery details; branch-specific menus; branch-scoped staff permissions; Supabase Edge Functions; multiple delivery-fee collection records; scheduled availability and overrides; branch-specific delivery radii and fees. | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | This inventory §2 and §9.1; formal Phase 3B documents, ADRs, and approval records not recovered; exact formal wording and detailed acceptance criteria unverified. |

**Important:** The Revision 4/4.1 instructions asked for recommendations on several technical details. Those recommendations are **PROPOSED**, not automatically APPROVED. The classification boundary is recorded in §5.3 below. The Phase 3B decisions are recorded only with their supplied descriptions and conversational provenance; no additional implementation details or acceptance criteria are invented here.

---

## 2. Phase 3B decision register — CONVERSATIONALLY APPROVED, FORMAL SOURCE MISSING

Prior ChatGPT conversation records dated 22 December 2026 establish that the eight Phase 3B architecture decisions below were previously reviewed. Formal Phase 3B documents, ADRs, and approval records were not recovered. The descriptions are preserved as supplied, with no additional implementation details or acceptance criteria invented. All eight carry the classification **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING**.

| ID | Phase 3B decision | Classification | Approved outcome / provenance | Formal source document and section | Verification / reconciliation |
|---|---|---|---|---|---|
| D3B-01 | Guest checkout | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Conversationally approved: guest checkout (description only) | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Exact formal wording and detailed acceptance criteria UNVERIFIED; formal source recovery outstanding |
| D3B-02 | Customer phone and delivery details | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Conversationally approved: customer phone and delivery details (description only) | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Exact formal wording and detailed acceptance criteria UNVERIFIED; formal source recovery outstanding |
| D3B-03 | Branch-specific menus | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Conversationally approved: branch-specific menus (description only) | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Exact formal wording and detailed acceptance criteria UNVERIFIED; formal source recovery outstanding |
| D3B-04 | Branch-scoped staff permissions | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Conversationally approved: branch-scoped staff permissions (description only) | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Exact formal wording and detailed acceptance criteria UNVERIFIED; **requires reconciliation against Phase 3A baseline**: Phase 3A defers vendor/staff accounts and branch-scoped staff permissions to post-MVP (`§3.6`, `§8`, `R18`), while `user_role` includes `vendor_staff` with no membership table or policy (`§2.3`, `§3.3`). Do not resolve here. |
| D3B-05 | Supabase Edge Functions | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Conversationally approved: Supabase Edge Functions (description only) | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Exact formal wording and detailed acceptance criteria UNVERIFIED; **requires reconciliation against Phase 3A baseline**: Phase 3A operation matrix uses Edge Functions for Paystack initialize/webhook/refund and notifications (`§6.3`), while `service_role` has no DML grants (`Dxtm` only) with `BYPASSRLS = true` and the privilege remedy is unresolved (`§2.7`, `§6.11`, `U-T08`). Do not assume responsibilities or privilege model here. |
| D3B-06 | Multiple delivery-fee collection records | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Conversationally approved: multiple delivery-fee collection records (description only) | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Exact formal wording and detailed acceptance criteria UNVERIFIED; formal source recovery outstanding |
| D3B-07 | Scheduled availability and overrides | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Conversationally approved: scheduled availability and overrides (description only) | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Exact formal wording and detailed acceptance criteria UNVERIFIED; formal source recovery outstanding |
| D3B-08 | Branch-specific delivery radii and fees | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Conversationally approved: branch-specific delivery radii and fees (description only) | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Exact formal wording and detailed acceptance criteria UNVERIFIED; formal source recovery outstanding |

**Required before consolidation:** complete formal source-document recovery by obtaining all Phase 3B documents, ADRs, and approval records; record their names, revisions, and checksums; verify exact formal decision wording and detailed acceptance criteria for all eight decisions; reconcile D3B-04 (branch-scoped staff permissions) and D3B-05 (Supabase Edge Functions) against the Phase 3A baseline; and re-run the cross-document contradiction check. Until then, consolidated-document sections relying on formal Phase 3B wording remain blocked for finalization, while the eight decisions remain available only as **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING**.

---

## 3. Phase 3A findings that remain relevant

### 3.1 Verified current-state baseline

| Area | Relevant verified findings | Source |
|---|---|---|
| Runtime/toolchain | React 18.3.1 (JSX, no TypeScript), Vite 6.4.6, Tailwind CSS 4.3.5, React Router DOM 7.18.8, `@supabase/supabase-js` 2.120.1, `vite-plugin-pwa` 2.0.0 / Workbox 7.4.1, Node engine ≥20.19.0. Paystack planned only — no SDK, keys, endpoint, or code. | §1.1 |
| Public/admin routing | Only public route `/` renders `Storefront.jsx` (single ~983-line component with hard-coded arrays: 6 meals, 3 vendors). `/admin/*` lazily renders `AdminApp`; admin routes `login`, `dashboard`, `vendors`; `/admin` has no index route; no 404 route. Admin guard is client-side. | §1.2–1.4, §1.7 |
| Storefront/data state | Search/category/location/cart/toast are local `useState`; cart is not persisted and can mix vendors. Demo checkout shows a "payment integration comes in a later milestone" toast; no address/phone/email/identity collected. ₦500 service fee is a UI constant plus DB default `50000`; no fee-configuration table. No Redux/React Query/etc.; only live DB reads/writes are `vendors`/`vendor_branches` in `Vendors.jsx`. Vendor creation is two non-transactional requests. | §1.3, §1.8, §4 |
| Auth context | `AuthContext` exposes `{user, isAdmin, loading, login, logout}`, calls `getUser()` then `rpc("is_current_user_admin")`; admin login supports email/password and Google OAuth. No customer/vendor/rider auth UI. | §1.4–1.5, §3 |
| PWA | `injectManifest`, `src/sw.js`, `registerType: "prompt"`, dev service worker disabled. Explicit 15-entry precache whitelist. Supabase/sensitive paths and non-GET requests are `NetworkOnly`; Unsplash images `CacheFirst` with allowlist/cap/expiry. `/admin/*` offline navigations return `admin-offline.html`; other offline navigations return `offline.html`. `api.paystack.co` is not yet in the `NetworkOnly` list. | §1.9, §6.13 |
| Database inventory | **15 public tables** (`profiles`, `vendors`, `vendor_branches`, `vendor_hours`, `food_categories`, `menu_items`, `menu_item_schedules`, `availability_overrides`, `orders`, `order_items`, `order_events`, `payments`, `riders`, `deliveries`, `delivery_fee_collections`) plus **`private.user_roles`**. RLS enabled on all 15 public tables. No application views exist. No `create_order`, `place_order`, `transition_order`, `assign_rider`, `verify_payment`, `handle_paystack_webhook`, `get_catalog`, or `search_vendors` function exists. | §2.1, §2.9 |
| Enums/functions/triggers | 7 enums with complete labels: `vendor_status`, `order_status`, `payment_status`, `delivery_status`, `availability_override_type`, `delivery_payment_method`, `user_role`. 4 functions: `private.has_role` (SECURITY DEFINER, STABLE, empty `search_path`, authenticated EXECUTE), `public.is_current_user_admin` (SECURITY INVOKER wrapper), `public.set_updated_at`, `public.rls_auto_enable`. Seven `BEFORE UPDATE` triggers call `set_updated_at()`; no `auth.users` trigger; no trigger writes `order_events`. | §2.3–2.5 |
| Roles/RLS | `private.user_roles(user_id, role)` supports multiple roles; all 14 admin policies call `private.has_role('admin')`; `public.is_current_user_admin()` is a thin invoker wrapper. **29 policies total: 14 admin + 6 public + 6 customer-owned + 3 profile.** No `vendor_staff`, `rider`, or `anon`-write policy exists. `profiles` has no admin policy. | §2.4, §2.7, §3.3 |
| Grants and `service_role` | `anon` holds table-level `SELECT` on **6 tables** (`vendors`, `vendor_branches`, `vendor_hours`, `food_categories`, `menu_items`, `menu_item_schedules`) and none on the other 9 public tables; `authenticated` holds write grants on 14 tables; `private.user_roles` has no `anon`/`authenticated` grant. **`service_role` holds only `TRUNCATE, REFERENCES, TRIGGER, MAINTAIN` (`Dxtm`) and has no DML grant; it has `BYPASSRLS = true` but bypassing RLS does not bypass table privileges.** | §2.7 |
| Public catalog defects | `menu_items` public policy checks item active + vendor active but **omits branch activity and vendor–branch equality**; `menu_item_schedules` has the same omission. `availability_overrides` has no public policy, so "available now" must be server-mediated. Public reads return whole rows, exposing vendor phone/WhatsApp and exact branch coordinates. | §2.7 |
| Key schema facts/gaps | `orders.customer_id` is `NOT NULL` → `auth.users(id)`; no `orders.customer_email`; `orders.online_total_kobo` is generated as `food_subtotal_kobo + service_fee_kobo` (excludes delivery fee); `order_items.line_total_kobo` is generated; `order_events.actor_user_id` exists but `actor_type` does not; `payments.provider_reference` is unique; `deliveries.order_id` is unique; `delivery_fee_collections` has no index on `delivery_id`, no unique constraint on `delivery_id`, and no collector/rider attribution column; `menu_items.branch_id` is nullable and `vendor_id`/`branch_id` are independent FKs. | §2.2, §2.6, §2.8, §4.2 |
| Geospatial status | No `geography`/`geometry` column, no GiST spatial index; branch coordinates are plain `double precision` with range checks. **PostGIS extension availability/enablement is UNVERIFIED** and must not be described as installed. | §2.2, §2.9, §6.7 |
| Absent financial/operations objects | No `refunds`, `payment_events`, `idempotency_keys`, vendor payable ledger/balance, payouts, financial adjustments, reconciliation history, notifications/outbox, audit logs, delivery zones, platform settings, or guest access token/table. | §2.9 |
| Runtime evidence limit | Runtime evidence exists **only for `anon`** via PostgREST: `GET vendors` → 200; `GET order_events` → 401 42501; `POST rpc/is_current_user_admin` → 401 42501. All authenticated/customer/vendor/rider/admin statements are definition-level, not runtime-tested. | Method; §2.7; Appendix A |
| Auth settings | Email and Google providers enabled; phone and anonymous users disabled; signup enabled; email confirmation required; passkeys/SAML disabled; no app-level MFA flow. Public signup is open even though only admin login is exposed. | §3.1 |

### 3.2 Approved requirements R1–R18

Full wording is in Phase 3A §4.1; the following preserves the approved outcomes and status distinctions.

| ID | Approved requirement / outcome | Classification | Source |
|---|---|---|---|
| R1 | Online payment covers **food subtotal + a flat ₦500 Comida service fee only**. | APPROVED / established | README; Phase 3A §4.1, §2.2 |
| R2 | **Delivery fee is not paid online**; it is paid directly to the rider on delivery by **cash or bank transfer**. | APPROVED / established | README; §4.1, §2.3 |
| R3 | Delivery fee is **recorded after collection** with method, amount, timestamp, and rider confirmation. | APPROVED / established | §4.1, §2.2 |
| R4 | Service fee is **flat per order**, not a percentage, currently ₦500. | APPROVED / established | README; §4.1, §2.2 |
| R5 | Each order belongs to **exactly one vendor and one branch**. | APPROVED / established | §4.1, §2.2 |
| R6 | Initial market is **Owerri, Imo State, Nigeria**. | APPROVED / established | README; §4.1, §2.2 |
| R7 | **Paystack** is the online payment provider. | APPROVED / established | README; §4.1, §2.2 |
| R8 | Vendor onboarding is **admin-operated**; vendors do not self-serve. | APPROVED / established | §4.1, §3, §4 |
| R9 | **No payment secret** may exist in frontend code. | APPROVED / established | README; §4.1, §1.6 |
| R10 | **Guest checkout is mandatory.** Collect full name, email, Nigerian phone, delivery address, and optional delivery instructions. Email verification is **not** required for the MVP; email is required for Paystack initialization and receipts. **No artificial Supabase Auth users** for guests. | APPROVED requirement; schema/API implementation **PROPOSED** | §4.1 R10, §6.6 |
| R11 | **Geospatial discovery uses PostgreSQL geospatial capabilities; PostGIS is recommended** for `geography(Point, 4326)`, GiST indexing, distance-ordered nearby branch discovery, and multiple branches per vendor. Location access only with customer consent. | APPROVED direction; PostGIS install/schema/index/RPC **PROPOSED**; extension availability **UNVERIFIED** | §4.1 R11, §5.12, §6.7 |
| R12 | **Discovery location and delivery location are separate concepts** and must not be conflated; delivery point must be confirmed at checkout and stored with the order. | APPROVED separation; `orders.delivery_location` schema/mandatory-coordinate design **PROPOSED** | §4.1 R12, §6.7 |
| R13 | **Delivery serviceability is independent of proximity.** Each branch supports configurable delivery radius or service zones and a branch-specific delivery fee. | APPROVED requirement; schema and business rules **PROPOSED / UNRESOLVED** | §4.1 R13, §6.7 |
| R14 | **Branch-specific menu items are supported.** Vendor/branch consistency must be database-enforced; schedules and overrides must respect branch ownership and activity. Recommend explicit branch ownership for MVP if vendor-wide items are not required. | APPROVED support/integrity; `branch_id NOT NULL` and constraints **PROPOSED**; vendor-wide-item need **UNRESOLVED** | §4.1 R14, §2.7, §6.8 |
| R15 | **Vendor settlement is manual:** customer pays Paystack → Comida records online payment → admin coordinates vendor acceptance/fulfilment → admin confirms fulfilment → manual vendor payout after confirmation → payout recorded/reconciled against payable balance. **No automatic Paystack split at checkout in MVP.** Automated settlement is future. | APPROVED model; ledger/payout schema **PROPOSED** | §4.1 R15, §6.9 |
| R16 | **Auditable financial records required:** vendor payable balances, payout records, outstanding balances, refunds, financial adjustments, reconciliation history. **No vendor commission**; default vendor payable = eligible `orders.food_subtotal_kobo` (not `online_total_kobo`; service fee and rider-collected delivery fee excluded); adjustments only from documented refunds or explicitly authorized financial adjustments. Arrangement is **not assumed to be legally permissible escrow**; Paystack must confirm manual vendor payouts after fulfilment before live deployment. | APPROVED requirements/model; ledger/refund schema **PROPOSED**; Paystack confirmation **UNVERIFIED** | §4.1 R16 + vendor payable clarification, §6.9 |
| R17 | **Delivery fee collection:** excluded from Paystack; customer pays rider directly; cash or bank transfer; rider records amount and method; bank transfer verified by rider against actual account credit, not screenshot alone. Partial collections remain possible unless a product decision prohibits them. | APPROVED model; attribution/index **PROPOSED**; partial-collection policy **UNRESOLVED** | §4.1 R17, §6.10 |
| R18 | **MVP scope:** storefront + nearby branch discovery; guest checkout; Paystack; admin vendor onboarding/verification; admin branch/menu management; admin order management; manual fulfilment coordination; manual rider assignment/dispatch; rider delivery-fee collection records; manual vendor payout recording/reconciliation; essential customer email receipts and operational notifications. **Deferred:** vendor dashboards, staff accounts, rider app, automated dispatch, live GPS, automated settlement, customer-facing tracking, native apps. | APPROVED scope and exclusions | §4.1 R18, §8 |

### 3.3 Proposed target architecture (all PROPOSED unless noted)

These are recommendations from Phase 3A §6–§8. None are implemented or approved merely by appearing here.

- **Backend choice:** continue with Supabase (Postgres + Auth + Storage + Edge Functions); no concrete requirement justifies Laravel or another backend (§6.1–6.2).
- **Operation matrix:** public catalog via owner-executed curated `api` views + narrow RPCs; nearby discovery via PostGIS-backed RPC; delivery serviceability/fee RPC; guest checkout via narrow `anon`-executable RPC or Edge Function plus authenticated path; `transition_order` admin RPC; admin CRUD via existing `has_role('admin')` policies; payment initialize/webhook/refund Edge Functions; delivery-fee-collection RPC; manual payout recording RPC + ledger; notification outbox/worker (§6.3).
- **Public catalog design (Revision 4.1 correction, PROPOSED, untested):** owner-executed curated views (`security_invoker = false`, `security_barrier = true`) in an `api` schema, owned by a dedicated `NOLOGIN` view-owner role with column-level `SELECT` grants and owner-role RLS policies; revoke `anon` `SELECT` on all six base catalog tables; grant `anon` only schema `USAGE` and view `SELECT`; fix the two base policies in place for branch activity and `b.vendor_id = menu_items.vendor_id`; narrow discovery/serviceability RPCs remain separate. PostgREST exposure of `api` and the role/policy arrangement must be tested as `anon`/`authenticated` before claimed to work. The `security_barrier` wording was corrected at line 1197: it restricts unsafe predicate pushdown; non-leakproof caller expressions must not be evaluated ahead of view security conditions; leakproof functions may still be evaluated ahead of the barrier; it is additional protection, not a substitute for ownership, column privileges, RLS, and runtime testing (§6.4).
- **Security-definer standards:** authorization helpers (`STABLE`, read-only, boolean/narrow scalar, empty `search_path`, fully qualified objects, no dynamic SQL, explicit `PUBLIC`/`anon` revoke, restricted EXECUTE, `private` placement, owner discipline); transactional functions (`VOLATILE`, atomic, caller identity/guest handling, server-side price/fee/serviceability validation, explicit transition allow-list, narrow result, idempotency, typed errors, minimum EXECUTE grants, same owner/placement discipline). Illustrative `create_order` SQL is **not production-ready** (§6.5, §6.5.1).
- **Guest checkout/order model:** nullable `orders.customer_id`; `orders.customer_email`; keep existing `customer_name`/`customer_phone`/`delivery_address`/`delivery_instructions`; optional high-entropy hashed guest-access token only if needed; no artificial auth users; `create_order` supports guest and authenticated paths without trusting client identity; no customer-facing tracking in MVP (§6.6).
- **Geospatial/delivery location:** enable PostGIS via migration; add `vendor_branches.location geography(Point,4326)` + GiST index and backfill from existing lat/long; branch delivery radius/service zones and branch-specific fee; nearby discovery RPC with temporary consented discovery coordinates; `orders.delivery_location geography(Point,4326)` alongside `orders.delivery_address`, mandatory for new orders, nullable only for legacy backfill, validated server-side against branch serviceability; privacy/retention controls; discovery coordinates never auto-promoted to delivery coordinates (§6.7).
- **Branch menu integrity:** `UNIQUE (id, vendor_id)` on `vendor_branches` + composite FK from `menu_items(branch_id, vendor_id)` (or equivalent); `menu_items.branch_id NOT NULL` if vendor-wide items not required; resolve `ON DELETE SET NULL` conflict; schedules/overrides inherit branch/vendor integrity (§6.8).
- **Manual settlement ledger:** auditable vendor payable ledger/balance accruing at eligible `orders.food_subtotal_kobo`; payout records; outstanding balances; refunds; financial adjustments only documented refunds or explicitly authorized adjustments; reconciliation history; append-only/auditable semantics; no commission/unspecified deductions (§6.9).
- **Order/payment/delivery flow and additions:** flow in §6.10; keep existing `delivery_fee_collections`; add index on `delivery_id`, do **not** add unique constraint while partials remain possible, add rider attribution (e.g. `collected_by_rider_id`), record bank-transfer verification evidence/notes; new `refunds`, `payment_events`, notifications/outbox, `platform_settings`, optional audit/MFA hardening; PWA `NetworkOnly` for `api.paystack.co` and route-aware checkout offline handling (§6.10, §6.13, Appendix B).
- **Implementation sequence:** Steps 0–9 (DB baseline/security/RLS tests; catalog exposure/branch integrity; PostGIS/discovery; admin vendor/branch/menu; guest checkout/create_order; Paystack/webhook/reconciliation; admin order/fulfilment; manual dispatch/delivery-fee collection; manual payout/reconciliation; notifications/hardening), with explicit post-MVP roadmap (§8).
- **API boundaries:** `anon` only curated catalog views, consented discovery RPC, serviceability/fee check, narrow guest-checkout RPC/Edge Function; authenticated customer own data; vendor/rider post-MVP; admin via `private.has_role('admin')`; `service_role` Edge Functions only after privilege gap resolution; never shipped to client (§6.11).

---

## 4. Cross-document dependencies and contradictions

### 4.1 Dependencies

| Consolidated-document area | Depends on | Available source status | Missing / blocking dependency |
|---|---|---|---|
| Approved decision register | Phase 3B eight decisions + Phase 3A R1–R18 | Phase 3A R1–R18 available; eight Phase 3B decisions **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** (D3B-01–D3B-08, §2) | Formal Phase 3B documents/ADRs/approval records and exact wording/acceptance criteria unavailable; D3B-04 and D3B-05 also require reconciliation against the Phase 3A baseline. |
| Verified current-state baseline | Phase 3A §1–§3, Appendix A | Available (Revision 4.1) | None for available evidence; runtime evidence remains `anon`-only. |
| MVP scope and exclusions | Phase 3A R18, §8; README; Phase 3B decision descriptions (§2) | Phase 3A scope available; Phase 3B formal source missing | D3B-04 branch-scoped staff permissions requires reconciliation with R18’s deferral of staff accounts/branch-scoped permissions; formal Phase 3B scope wording unavailable. |
| Security/RLS model | Phase 3A §2.7, §3, §6.4–6.5, §7; Phase 3B D3B-04/D3B-05 descriptions | Available; catalog findings verified; Phase 3B formal wording missing | Proposed catalog-view design untested; authenticated RLS runtime unverified; target platform role/schema support unresolved; reconcile D3B-04 branch-scoped staff permissions with post-MVP deferral/`user_role` baseline, and D3B-05 Edge Function responsibilities with the operation matrix and `service_role` privilege gap. |
| Checkout/order model | Phase 3A R10, §5.1, §6.5.1, §6.6; Phase 3B D3B-01/D3B-02 descriptions | Available; Phase 3B formal source missing | Guest exposure path, rate-limiting, guest token, idempotency storage unresolved; formal D3B-01/D3B-02 wording and acceptance criteria unavailable. |
| Geospatial/discovery/serviceability | Phase 3A R11–R13, §6.7; Phase 3B D3B-08 description | Available direction; Phase 3B formal source missing | PostGIS availability UNVERIFIED; schema/service-rule details unresolved; formal D3B-08 branch radii/fees wording and acceptance criteria unavailable. |
| Payments/settlement/ledger | Phase 3A R15–R17, §5.8, §5.11, §6.9–6.10; Phase 3B D3B-05 description | Available approved model; Phase 3B formal source missing | Paystack manual-payout approval UNVERIFIED; refund policy/ledger schema unresolved; `service_role` privilege gap unresolved; reconcile D3B-05 Edge Function responsibilities against the baseline. |
| Delivery/dispatch/fee collection | Phase 3A R2–R3, R17, §6.10; Phase 3B D3B-06/D3B-08 descriptions | Available; Phase 3B formal source missing | Partial-collection policy, capture mechanism, attribution/evidence fields unresolved; formal D3B-06 multiple-collection and D3B-08 radii/fees wording/acceptance criteria unavailable. |
| Implementation sequence/verification | Phase 3A §8, §7, Appendix A/B; Phase 3B decisions (§2) | Available; formal Phase 3B source missing | Requires review, formal Phase 3B provenance recovery, and D3B-04/D3B-05 reconciliation before final architecture document. |

### 4.2 Contradictions and corrections already resolved in Phase 3A Revision 4.1

| ID | Issue | Resolution recorded in Phase 3A | Status |
|---|---|---|---|
| C-01 | Revision 4 `security_invoker` views vs revoking all `anon` base-table SELECT (caller needs underlying privileges) | Revision 4.1 selects owner-executed curated views with dedicated `NOLOGIN` view-owner role, column-level grants, owner-role RLS, `security_barrier = true`, revoked `anon` base-table SELECT, and `USAGE` + view `SELECT` only. | **PROPOSED, untested**; contradiction resolved in document, not implemented. |
| C-02 | Vendor payable basis `online_total_kobo` vs eligible food subtotal | Revision 4.1 preserves approved no-vendor-commission model; default payable = eligible `orders.food_subtotal_kobo`; only documented refunds or explicitly authorized adjustments may change it. | **APPROVED clarification**; ledger implementation **PROPOSED**. |
| C-03 | Discovery coordinates vs delivery coordinates conflated | Revision 4.1 separates ephemeral discovery coordinates from confirmed delivery location stored on the order; no automatic promotion; server-side branch serviceability validation. | Separation **APPROVED**; `orders.delivery_location` schema/mandatory-coordinate design **PROPOSED**. |
| C-04 | Absolute claim that `security_barrier` blocks all caller predicates/functions | Final wording correction explains unsafe predicate pushdown restriction, non-leakproof expressions, leakproof functions possibly evaluated ahead, and need for ownership/grants/RLS/runtime tests. | **VERIFIED technical correction**; design still **PROPOSED**. |
| C-05 | Earlier revision false/outdated claims (12 vs 15 tables; missing actor/snapshot/fee tables; no role system; enum labels; `service_role` claims; etc.) | Revision 2/3/4 corrected against catalog and privileged inspection; Revision 4.1 preserves verified catalog findings. | **Resolved in Revision 4.1**; do not reopen as current facts. |

### 4.3 Active gaps, tensions, and unresolved status distinctions (do not silently resolve)

| ID | Issue / tension | Source status | Required treatment in consolidation |
|---|---|---|---|
| C-06 | `menu_items` / `menu_item_schedules` public policies omit branch activity and vendor–branch equality; `menu_items` independent FKs allow vendor/branch mismatch. | **VERIFIED (definition)** defect/gap; fixes **PROPOSED**. | Carry as verified gap + proposed migration; do not describe current DB as fixed. |
| C-07 | `orders.customer_id NOT NULL` → `auth.users` blocks approved guest checkout; no `customer_email`. | **VERIFIED (definition)** incompatibility; nullable `customer_id` + `customer_email` + guest-safe `create_order` **PROPOSED**. | Carry as active blocker; do not treat schema change as approved/implemented. |
| C-08 | `service_role` has `BYPASSRLS = true` but no DML grants; bypassing RLS does not bypass table privileges. | **VERIFIED (definition)** gap; remedies (explicit grants, dedicated role, security-definer RPC) **PROPOSED**; not proof every Edge Function design is impossible. | Carry as security/payment blocker; do not choose remedy silently. |
| C-09 | Paystack must confirm manual vendor payout after fulfilment is permitted under Comida's merchant arrangement. | **UNVERIFIED** pre-live blocker (R16). | Keep as unresolved payment blocker. |
| C-10 | Partial delivery-fee collections remain possible; `delivery_fee_collections.delivery_id` has no unique constraint. | Approved direction says partials remain possible unless product prohibits; final policy **UNRESOLVED**; index/attribution **PROPOSED**. | Do not add unique constraint or assume single collection until product decision. |
| C-11 | R11 says PostGIS recommended / geospatial direction approved, while PostGIS extension, `geography`, GiST, and schema are **PROPOSED** and extension availability **UNVERIFIED**. | Status distinction, not contradiction. | Preserve both: approved direction vs unimplemented/unverified technical design. |
| C-12 | R14 requires branch-specific menu support and DB-enforced integrity; `menu_items.branch_id NOT NULL` is recommended/PROPOSED only if vendor-wide items are not required. | Approved requirement + conditional **PROPOSED** design; vendor-wide need **UNRESOLVED**. | Do not state `branch_id NOT NULL` is approved; retain open question and delete-semantics conflict. |
| C-13 | Revision 4.1 header describes delivery coordinates as mandatory for new orders, while §6.7 labels `orders.delivery_location` storage/mandatory enforcement **PROPOSED**. | Approved separation requirement; schema/validation design **PROPOSED**. | Treat `orders.delivery_location` as proposed implementation, not approved schema; retain retention/capture open questions. |
| C-14 | Phase 3A catalog views/RLS arrangement vs target-platform capability (`NOLOGIN` role, owner-role policies, `api` schema exposure in PostgREST). | **PROPOSED**, untested; platform support **UNRESOLVED**. | Must be verified before implementation; do not present as working. |
| C-15 | Phase 3B decisions vs Phase 3A Revision 4.1. | Eight decisions **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** (22 Dec 2026 ChatGPT provenance; §2); formal wording/acceptance criteria unavailable. | Formal cross-document verification is blocked on source recovery. Two decisions are flagged for explicit reconciliation against the baseline: **D3B-04 branch-scoped staff permissions** (vs R18’s post-MVP deferral of staff accounts/branch-scoped permissions and the existing `user_role`/no-membership-policy baseline) and **D3B-05 Supabase Edge Functions** (responsibilities vs the Phase 3A operation matrix and `service_role` DML privilege gap). Do not resolve these tensions here. |

**No contradiction identified between Phase 3A Revision 4.1 and README.md** on the inspected requirements (₦500 service fee, rider-paid delivery fee, demo checkout, PWA/security constraints, no frontend payment secrets). This statement is limited to those sources; it does not cover formal Phase 3B documents, which remain missing.

---

## 5. Approved MVP scope and explicit exclusions

### 5.1 In scope (approved, R18)

- Customer storefront and nearby branch discovery.
- Guest checkout (no account required; full name, email, Nigerian phone, delivery address, optional delivery instructions; no email verification for MVP; no artificial auth users).
- Paystack online payment (food subtotal + flat ₦500 service fee only; no delivery fee in online total).
- Admin-managed vendor onboarding and verification.
- Admin-managed branch and menu management.
- Admin order management and manual fulfilment coordination.
- Manual rider assignment and dispatch coordination.
- Rider delivery-fee collection records (direct to rider, cash or bank transfer, amount/method recorded, bank transfer verified against actual account credit).
- Manual vendor payout recording and reconciliation (no vendor commission; payable default = eligible food subtotal; adjustments only documented refunds or explicitly authorized adjustments; no automatic split).
- Essential customer email receipts and operational notifications.

### 5.2 Explicitly deferred / excluded post-MVP (approved, R18 and §8)

- Vendor self-service dashboard.
- Vendor/staff accounts and invitation flows; branch-scoped staff permissions (`private.vendor_members` etc. are extension points only).
- Rider mobile application and rider auth policies.
- Automated dispatch engine.
- Live rider GPS tracking; proof-of-delivery/live-GPS features.
- Automated vendor settlement / Paystack splits (requires separate approval).
- Customer-facing order tracking; customer accounts/order history/portal (accounts and history deferred; no customer tracking in MVP).
- Native mobile applications; versioned public API/OpenAPI; push notifications.
- Advanced analytics, reviews/favorites, and other growth features.

### 5.3 Scope guardrails and classification boundaries

- Do not build deferred features as MVP prerequisites; preserve extension points (`user_role`, `private.has_role`, post-MVP vendor/rider membership designs) (§3.6, §8).
- Preserve accepted Phase 1/2 UI, PWA, performance, and security behaviour (§1.10, §6.13).
- Do not introduce vendor commission, unspecified vendor fees/deductions, automatic split fields, automatic promotion of discovery coordinates to delivery coordinates, artificial auth users for guests, or duplicate objects explicitly excluded in Appendix B.
- Do not assume proposals are approved. The following are **PROPOSED**, not approved decisions:
  - owner-executed curated `api.v1_*` views, dedicated view-owner role, owner-role RLS, `security_barrier` design, `api` schema exposure;
  - nullable `orders.customer_id`, `orders.customer_email`, guest access token, checkout idempotency mechanism;
  - `create_order`/`transition_order`/delivery-fee-collection/payout RPC shapes and illustrative SQL;
  - PostGIS installation, `vendor_branches.location`, GiST index, branch radius/service-zone/fee schema, discovery/serviceability RPCs;
  - `orders.delivery_location` schema and mandatory-coordinate enforcement details;
  - `menu_items.branch_id NOT NULL`, composite FK/unique constraint, delete semantics;
  - vendor payable ledger, payout records, refunds, payment_events, adjustments, reconciliation schema;
  - `delivery_fee_collections` attribution column, `delivery_id` index, bank-transfer evidence fields;
  - notifications outbox, `platform_settings`, admin audit/MFA implementation;
  - PWA `api.paystack.co` `NetworkOnly` rule and checkout offline handling;
  - `service_role` privilege remedies.
- The eight Phase 3B decisions (D3B-01–D3B-08; §2) are **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING**, not formally sourced approvals. D3B-04 branch-scoped staff permissions requires reconciliation with R18’s post-MVP deferral, and D3B-05 Edge Function responsibilities require reconciliation with the operation matrix and `service_role` privilege gap. Additional Phase 3B detail or wording cannot be verified without formal sources.

---

## 6. Security and payment blockers

| ID | Blocker / gap | Evidence and status | Impact | Required resolution / source |
|---|---|---|---|---|
| SEC-01 | `service_role` lacks DML grants despite `BYPASSRLS = true` | **VERIFIED (definition)**; §2.7, §7 risk 4 | Edge Functions using service-role key cannot read/write tables as configured; blocks webhook/payment work | Resolve before Edge Function work; choose explicit grants vs dedicated role vs security-definer RPC (PROPOSED; §9 technical item 8). |
| SEC-02 | Public catalog branch/vendor defects + whole-row exposure + `anon` base-table SELECT | **VERIFIED (definition)**; §2.7, §7 risks 1, 2, 5 | Inactive-branch items/schedules readable; vendor phone/WhatsApp and exact coordinates exposed; public surface too broad | Fix base policies + owner-executed curated views design (PROPOSED, untested); runtime test as `anon`/`authenticated` (§6.4). |
| SEC-03 | Proposed catalog view owner/RLS arrangement is untested | **PROPOSED**; §6.4, §7 risk 37 | Misconfiguration could deny access or leak rows/columns | Verify `NOLOGIN` role, column grants, owner-role policies, `api` exposure, `security_barrier` behavior, and negative tests before reliance. |
| SEC-04 | RLS and auth roles are definition-verified only; no authenticated/admin runtime tests | **VERIFIED evidence limit**; Method, §2.7, §7 risk 18 | Runtime policy/privilege failures could go undetected | Automated RLS tests per role, including guest/anon path and catalog view/base-table separation (Step 0). |
| SEC-05 | Approved guest checkout incompatible with `orders.customer_id NOT NULL`; no `create_order`, idempotency, or guest abuse controls | **VERIFIED (definition)** gaps; §4.2, §5.1, §7 risks 7, 11, 12, 13, 26 | Guests cannot place orders today; unauthenticated endpoint risk | Nullable `customer_id`, `customer_email`, guest-safe `create_order`/Edge Function, idempotency, rate limiting (PROPOSED); exposure path UNRESOLVED. |
| SEC-06 | No admin MFA, no admin audit log, no migration baseline | **VERIFIED (definition)** gaps; §3.1, §5.5, §7 risks 15–17 | Admin compromise/unaudited financial actions; schema drift | Add MFA, audit table, migration baseline, CI schema diff (PROPOSED/hardening). |
| SEC-07 | Delivery address/coordinates are personal data; retention/privacy policy undefined | **PROPOSED/UNRESOLVED**; §6.7, §7 risk 39 | Privacy/regulatory exposure; data over-retention | Define consent wording, access restrictions, retention/deletion/anonymisation, logging rules, legacy-row handling (§9 business item 7). |
| SEC-08 | Public signup open with no onboarding controls | **VERIFIED (definition)**; §3.1, §7 risk 14 | Abuse/account enumeration surface; guest checkout does not require signup | Rate limits, verification, monitoring; do not create artificial auth users for guests (PROPOSED). |
| SEC-09 | Delivery-fee collection lacks attribution/index; bank-transfer verification evidence not recorded | **VERIFIED (definition)** gaps; §2.2, §5.9, §7 risks 22, 24, 34 | Weak auditability/reconciliation; unindexed lookups | Add index, collector/rider attribution, verification evidence/notes; keep non-unique pending partial policy (PROPOSED). |
| PAY-01 | No Paystack integration (SDK, keys, initialize, webhook, verify, refunds, receipts) | **VERIFIED (definition)**; §5.8, §7 risks 9, 10, 35 | Real payments and receipts cannot work | Implement initialize/webhook/verify Edge Functions + payment_events/refunds + receipts (PROPOSED; Step 5). |
| PAY-02 | Paystack confirmation of manual vendor payout arrangement not obtained | **UNVERIFIED**; R16, §5.8, §5.11, §6.9, §7 risk 33 | Manual payout model cannot be assumed permissible under merchant arrangement; pre-live blocker | Obtain Paystack confirmation before live deployment; also confirm account/currency/webhook secret ownership (§9 business item 3). |
| PAY-03 | `service_role` privilege gap blocks webhook/Edge Function operations until resolved | **VERIFIED**; §2.7, §5.8, §6.11 | Payment webhook/reconciliation cannot rely on current service-role grants | Resolve via SEC-01 remedy before implementation. |
| PAY-04 | No refund model/policy; no `payment_events` replay protection; `payment_status` enum exists but no refund amount/timestamp/approver | **VERIFIED (definition)** gaps; §5.8, §2.9, §7 risk 10 | Refund/partial-refund/reconciliation workflow undefined; webhook replay risk | Add `refunds`/`payment_events` (PROPOSED); decide approval/refund allocation policy (UNRESOLVED). |
| PAY-05 | No vendor payable ledger/payout/reconciliation records; no commission (approved model) | **VERIFIED (definition)** gaps; §5.11, §6.9, §7 risk 32 | Manual settlement cannot be audited/reconciled | Add auditable ledger accruing at eligible `food_subtotal_kobo`, payout records, outstanding balances, limited adjustments, reconciliation history (PROPOSED). |
| PAY-06 | No automatic split at checkout (intentional); automated settlement future | **APPROVED** constraint; R15, §6.9 | Must not be reintroduced as MVP requirement | Keep manual settlement; any automated split requires separate approval. |
| PAY-07 | Delivery fee excluded from Paystack; partial collections policy unresolved; no unique constraint on `delivery_id` | **APPROVED** requirement + **UNRESOLVED** partial policy; R2, R17, §6.10 | Schema/reconciliation behavior depends on policy | Do not add unique constraint until partial policy decided; keep fee offline and recorded. |
| PAY-08 | No fee-configuration table and no branch delivery fee/radius schema | **VERIFIED (definition)** gaps; §1.3, §2.2, §7 risk 21 | Service fee changes require DDL/code change; branch delivery fee not modeled | Add `platform_settings` if needed, branch radius/service zones and branch delivery fee (PROPOSED; §6.7). |

---

## 7. Unresolved questions

### 7.1 Phase 3B provenance and reconciliation

- The eight Phase 3B architecture decisions (D3B-01–D3B-08) are **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** based on the prior ChatGPT conversation dated 22 December 2026 (see §1.1, §1.2, §2, and §9.1). Exact formal wording, detailed acceptance criteria, revisions, and approval records remain unverified; no additional outcome or implementation detail may be inferred.
- Formal source-document recovery is an **OUTSTANDING PROVENANCE TASK**.
- **D3B-04 Branch-scoped staff permissions** requires reconciliation against the Phase 3A baseline: Phase 3A R18/§8 defers vendor/staff accounts and branch-scoped staff permissions to post-MVP, while `user_role` includes `vendor_staff` with no membership table or policy. No resolution is implied.
- **D3B-05 Supabase Edge Functions** requires reconciliation against the Phase 3A baseline: the operation matrix assigns Paystack initialize/webhook/refund and notifications to Edge Functions, while `service_role` has no DML grants despite `BYPASSRLS = true` and the privilege remedy remains unresolved. No responsibilities or privilege model are assumed here.

### 7.2 Business/product decisions still open (Phase 3A §9)

| ID | Open decision | Status | Source |
|---|---|---|---|
| U-B01 | Partial delivery-fee collections: confirm whether partial cash + bank-transfer collections are operationally permitted or a single collection per delivery is required; do not add unique constraint until decided. | UNRESOLVED | §9 business 1 |
| U-B02 | Refund policy and approval workflow: who approves, conditions, full vs partial, allocation to reduce vendor payable, reconciliation with manual payouts. | UNRESOLVED | §9 business 2 |
| U-B03 | Paystack approval of manual vendor payout arrangement; account/currency and webhook secret ownership. | UNRESOLVED / UNVERIFIED | §9 business 3, R16 |
| U-B04 | Vendor verification documents and approval criteria; evidence retained. | UNRESOLVED | §9 business 4 |
| U-B05 | Delivery serviceability business rules: radius vs polygons/service zones or both; default radii; branch fee flat vs distance bands. | UNRESOLVED | §9 business 5, R13 |
| U-B06 | Notification channels/providers and receipt template content (email required for receipts; SMS/WhatsApp/push later). | UNRESOLVED | §9 business 6 |
| U-B07 | Data retention and privacy policy: orders, guest contact data, phone numbers, addresses, delivery coordinates; deletion/export/anonymisation; consent wording; legacy orders without coordinates. | UNRESOLVED | §9 business 7 |
| U-B08 | Whether vendor-wide menu items are required; recommendation is explicit branch ownership (`branch_id NOT NULL`), which changes constraint design. | UNRESOLVED | §9 business 8, R14 |
| U-B09 | Admin sub-roles: is `user_role.admin` sufficient for MVP or are operations/finance/support distinctions needed? | UNRESOLVED | §9 business 9 |
| U-B10 | Rider payment model (post-MVP/ops): how/when riders are paid, commission/ledger beyond recording collected delivery fees. | UNRESOLVED | §9 business 10 |
| U-B11 | MVP analytics scope: which minimal metrics (if any) are required at launch. | UNRESOLVED | §9 business 11 |

### 7.3 Technical implementation decisions still open (Phase 3A §9)

| ID | Open decision | Status | Source |
|---|---|---|---|
| U-T01 | Exact guest access mechanism if needed (no customer tracking in MVP; high-entropy token design/hash/storage/expiry if internal/future handle required; never reuse order id/number). | UNRESOLVED | §9 technical 1 |
| U-T02 | Guest checkout exposure path: narrow `anon` `create_order` RPC vs Edge Function; rate-limiting/abuse-control design; CAPTCHA/bot mitigation. | UNRESOLVED | §9 technical 2 |
| U-T03 | Branch-specific delivery radius/fee schema and coordinate capture: radius column vs zones/fee-rules tables; map pin/device location/geocoding provider; manual address confirmation; legacy row backfill/flagging. | UNRESOLVED | §9 technical 3 |
| U-T04 | PostGIS migration mechanics: keep `latitude`/`longitude` synced via trigger/generated expression or retire after backfill; PostGIS availability/enablement on target instance (UNVERIFIED). | UNRESOLVED | §9 technical 4 |
| U-T05 | Composite FK delete semantics for branch menu: resolve `menu_items.branch_id NOT NULL` conflict with current `ON DELETE SET NULL`. | UNRESOLVED | §9 technical 5 |
| U-T06 | Availability resolution: expose `availability_overrides` via server RPC/view; combine schedules + overrides + branch activity for "available now". | UNRESOLVED | §9 technical 6 |
| U-T07 | Vendor payable ledger design: append-only ledger vs balance table/both; adjustment/reconciliation workflow; posting documented refunds/authorized adjustments; admin approval trail; default accrual food subtotal, no commission/unspecified fees. | UNRESOLVED | §9 technical 7 |
| U-T08 | Exact production `service_role`/Edge Function privilege design: explicit DML grants vs dedicated least-privilege role vs security-definer RPC. | UNRESOLVED | §9 technical 8, §2.7 |
| U-T09 | Idempotency storage: dedicated table vs unique key column on orders; key retention. | UNRESOLVED | §9 technical 9 |
| U-T10 | Refund data model: `refunds` table shape, provider reference linkage, partial-refund reconciliation. | UNRESOLVED | §9 technical 10 |
| U-T11 | Notification implementation: outbox/worker design, retry/backoff, delivery logging. | UNRESOLVED | §9 technical 11 |
| U-T12 | Rider collection capture mechanism in MVP: admin-entered records vs constrained rider-facing capture path; rider identity attribution in `delivery_fee_collections`. | UNRESOLVED | §9 technical 12 |
| U-T13 | Bank-transfer verification evidence: what evidence/notes stored when rider verifies actual account credit. | UNRESOLVED | §9 technical 13 |
| U-T14 | Menu item options/modifiers and concurrency: modifiers needed at launch; whether `orders.version` needed for concurrent admin updates. | UNRESOLVED | §9 technical 14 |
| U-T15 | Storage and analytics implementation details: buckets/upload moderation for images; analytics storage/query approach. | UNRESOLVED | §9 technical 15 |
| U-T16 | Native/BFF strategy (post-MVP): platforms/timeline and whether mobile BFF required later. | UNRESOLVED | §9 technical 16 |
| U-T17 | Catalog view owner role and privileges: confirm dedicated `NOLOGIN` role and owner-role RLS policies can be created on target platform; verify `api` schema exposure in PostgREST; test `anon` view access, denied direct base-table access, absence of inactive/mismatched rows/sensitive columns. | UNRESOLVED | §9 technical 17, §6.4 |
| U-T18 | Delivery-location storage/validation details: `orders.delivery_location` geography/index needs, coordinate precision, service-zone geometry type, retention period, legacy backfill feasibility. | UNRESOLVED | §9 technical 18, §6.7 |

### 7.4 Evidence limits and assumptions from Phase 3A

- Inspected project is the one referenced by `.env`; no other environment inspected.
- Catalog inspection was read-only `SELECT`; no writes, migrations, or user creation occurred.
- Runtime behavior exercised only for `anon`; authenticated-role statements are definition-level.
- `auth.users` contents and Auth provider internals were not inspected beyond public settings.
- Existing schema was originally designed around registered-customer orders; approved guest checkout supersedes that assumption and requires schema change.
- Direct customer inserts into `orders` are inferred unsupported because no non-admin insert policy exists.
- PostGIS geography columns/GiST indexes are absent; extension availability is UNVERIFIED and treated as PROPOSED.
- Paystack approval of the manual vendor-payout arrangement is UNVERIFIED.
- Phase 1/2 behavior remains accepted and must not regress; Phase 3 should be additive, migration-driven, and MVP-scoped.
- Owner-executed catalog view design, no-vendor-commission payable ledger schema, and `orders.delivery_location` design are PROPOSED, not implemented or verified.

---

## 8. Proposed table of contents for the consolidated architecture document

**PROPOSED — do not start writing the final document until this inventory is reviewed and formal Phase 3B sources are recovered.** Sections depending on formal Phase 3B wording are marked **[FORMAL PHASE 3B SOURCE MISSING]**.

1. **Document control, status, evidence taxonomy, revision history**  
   - VERIFIED/APPROVED/PROPOSED/UNRESOLVED labels; source register; Phase 3B conversational-approval provenance and formal-source gap.
2. **Executive summary and decision status**  
   - Approved vs proposed vs unresolved counts; blockers; scope summary; Phase 3B provenance and reconciliation dependency.
3. **Comida MVP scope, constraints, and explicit exclusions**  
   - R1–R18; in-scope/deferred lists; guardrails; preserved Phase 1/2 behavior.
4. **Approved product and architecture decisions**  
   - Decision register R1–R18; **eight Phase 3B decisions — conversationally approved, [FORMAL PHASE 3B SOURCE MISSING]**; no-vendor-commission clarification; approval/verification status.
5. **Verified current-state architecture baseline**  
   - Frontend/PWA, routing/auth, database inventory, grants/RLS, functions, workflows, evidence limits.
6. **Target architecture overview and principles**  
   - Supabase continuation; operation matrix; API boundaries; proposed vs approved separation.
7. **Identity, authentication, roles, and authorization**  
   - Existing `private.user_roles`/`has_role`; admin guard vs DB boundary; guest checkout identity handling; post-MVP vendor/rider extension points.
8. **Data model and schema evolution**  
   - Existing 15 public + `private.user_roles`; verified columns/constraints; proposed additions (nullable `customer_id`, `customer_email`, delivery location, branch integrity, ledger/refunds/payment_events, notifications, settings, delivery-fee attribution/index); migration baseline and delete-semantics decisions.
9. **Public catalog, discovery, and serviceability**  
   - Branch policy defect; owner-executed curated views design (untested); branch integrity; PostGIS/geography/GiST; consented discovery RPC; delivery serviceability/fee RPC; discovery vs delivery separation.
10. **Checkout, order creation, and fulfilment state machine**  
    - Guest checkout requirements; proposed `create_order` transactional standard; price/fee/serviceability validation; idempotency; guest abuse controls; proposed `transition_order` and `order_events`; cart vendor partitioning.
11. **Payments, refunds, and reconciliation**  
    - Paystack initialize/webhook/verify; `payment_events`; refund model/policy; receipts; `service_role` privilege remediation; Paystack manual-payout confirmation blocker.
12. **Vendor settlement and financial ledger**  
    - Manual settlement flow; no automatic split; payable = eligible food subtotal; no commission; limited adjustments; payout/reconciliation records; outstanding balances; auditability.
13. **Delivery, dispatch, and delivery-fee collection**  
    - Manual rider assignment/dispatch; `deliveries` lifecycle; rider-collected fee (cash/bank transfer); collection records/attribution/index; partial-collection policy; bank-transfer verification; no rider app/live GPS in MVP.
14. **Notifications and operational communications**  
    - Essential customer email receipts; operational notifications; outbox/worker; provider/template decisions.
15. **PWA, frontend, and API boundary implications**  
    - Storefront live catalog; admin routes; `NetworkOnly` Paystack; route-aware offline checkout; no caching of order data; preserved Phase 2 behavior; post-MVP routes deferred.
16. **Security, privacy, and compliance controls**  
    - RLS test matrix; catalog view/base-table privilege tests; admin MFA/audit; secrets; PII/retention/privacy for delivery location; abuse controls; migration baseline.
17. **Implementation sequence, verification, and exit criteria**  
    - Steps 0–9; migration plan; test strategy; Paystack/PostGIS/platform verification gates; rollback/backup considerations.
18. **Open decisions, blockers, and post-MVP roadmap**  
    - Business/technical open questions U-B/U-T; Phase 3B provenance/reconciliation gaps; security/payment blockers; explicitly deferred roadmap.
19. **Appendices**  
    - A. Source register and traceability matrix; B. Evidence summary; C. Proposed additions/de-duplication exclusions; D. Glossary/status definitions.

---

## 9. Decision-to-source traceability matrix

### 9.1 Phase 3B decisions — conversationally approved, formal source missing

All eight decisions are known from the prior ChatGPT conversation dated **22 December 2026**. Formal Phase 3B documents, ADRs, and approval records were not recovered; exact formal wording, revisions, and detailed acceptance criteria remain unverified. Descriptions are preserved as supplied; no additional implementation details are inferred. D3B-04 and D3B-05 require explicit reconciliation against the Phase 3A baseline.

| ID | Decision | Classification | Outcome / status | Source | Dependency / required action |
|---|---|---|---|---|---|
| D3B-01 | Guest checkout | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Description only; exact formal wording and acceptance criteria UNVERIFIED | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Recover formal Phase 3B source; verify wording/acceptance criteria |
| D3B-02 | Customer phone and delivery details | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Description only; exact formal wording and acceptance criteria UNVERIFIED | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Recover formal Phase 3B source; verify wording/acceptance criteria |
| D3B-03 | Branch-specific menus | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Description only; exact formal wording and acceptance criteria UNVERIFIED | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Recover formal Phase 3B source; verify wording/acceptance criteria |
| D3B-04 | Branch-scoped staff permissions | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Description only; exact formal wording and acceptance criteria UNVERIFIED; **requires reconciliation against Phase 3A baseline** | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Recover formal Phase 3B source **and** reconcile with Phase 3A R18/§8 post-MVP deferral of staff accounts and branch-scoped permissions, and with existing `user_role`/no-membership-policy baseline; do not resolve here |
| D3B-05 | Supabase Edge Functions | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Description only; exact formal wording and acceptance criteria UNVERIFIED; **Edge Function responsibilities require reconciliation against Phase 3A baseline** | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Recover formal Phase 3B source **and** reconcile Edge Function responsibilities with the Phase 3A operation matrix and `service_role` DML privilege gap/PROPOSED remedies; do not assume responsibilities or privilege model |
| D3B-06 | Multiple delivery-fee collection records | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Description only; exact formal wording and acceptance criteria UNVERIFIED | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Recover formal Phase 3B source; verify wording/acceptance criteria |
| D3B-07 | Scheduled availability and overrides | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Description only; exact formal wording and acceptance criteria UNVERIFIED | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Recover formal Phase 3B source; verify wording/acceptance criteria |
| D3B-08 | Branch-specific delivery radii and fees | **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING** | Description only; exact formal wording and acceptance criteria UNVERIFIED | Prior ChatGPT conversation dated 22 December 2026; formal Phase 3B document/ADR/approval record not recovered | Recover formal Phase 3B source; verify wording/acceptance criteria |

### 9.2 Approved decisions and established requirements (R1–R18)

| ID | Decision / requirement | Classification | Approved/verified outcome | Source document and section | Implementation / status notes |
|---|---|---|---|---|---|
| R1 | Online payment composition | APPROVED / established | Food subtotal + flat ₦500 Comida service fee only | README lines 10–13; Phase 3A §4.1 R1, §2.2 `orders.online_total_kobo` | Existing generated column excludes delivery fee; UI constant + DB default `50000`; no fee-configuration table. |
| R2 | Delivery fee payment channel | APPROVED / established | Not paid online; paid directly to rider on delivery by cash or bank transfer | README; Phase 3A §4.1 R2, §2.3 `delivery_payment_method` | Existing enum/table; no online delivery fee. |
| R3 | Delivery fee recording | APPROVED / established | Recorded after collection with method, amount, timestamp, rider confirmation | Phase 3A §4.1 R3, §2.2 `delivery_fee_collections` | Table exists unused; attribution/index PROPOSED. |
| R4 | Service fee structure | APPROVED / established | Flat per order, not percentage; currently ₦500 | README; Phase 3A §4.1 R4, §2.2 `orders.service_fee_kobo DEFAULT 50000` | No percentage column; fee config PROPOSED. |
| R5 | Order vendor/branch cardinality | APPROVED / established | Each order belongs to exactly one vendor and one branch | Phase 3A §4.1 R5, §2.2 `orders.vendor_id/branch_id NOT NULL` | Cart currently mixes vendors; per-vendor partition PROPOSED. |
| R6 | Initial market | APPROVED / established | Owerri, Imo State, Nigeria | README; Phase 3A §4.1 R6, §2.2 branch defaults | Verified defaults. |
| R7 | Payment provider | APPROVED / established | Paystack | README; Phase 3A §4.1 R7, §2.2 `payments.provider DEFAULT 'paystack'` | No Paystack code/keys/integration yet. |
| R8 | Vendor onboarding model | APPROVED / established | Admin-operated; vendors do not self-serve | Phase 3A §4.1 R8, §3, §4 | Current admin vendor UI non-transactional; transactional RPC PROPOSED. |
| R9 | Frontend secrets prohibition | APPROVED / established | No payment secret in frontend code | README line 49; Phase 3A §4.1 R9, §1.6 | `.env` has only public URL/publishable key per report; service-role key must never ship to client. |
| R10 | Guest checkout | APPROVED requirement; PROPOSED implementation | Mandatory; collect full name, email, Nigerian phone, delivery address, optional instructions; no email verification for MVP; email for Paystack/receipts; no artificial auth users | Phase 3A §4.1 R10, §5.1, §6.6 | `orders.customer_id NOT NULL` + missing `customer_email` are verified blockers; nullable `customer_id`, `customer_email`, guest-safe `create_order` PROPOSED; exposure path UNRESOLVED (U-T02). |
| R11 | Geospatial discovery | APPROVED direction; PROPOSED implementation; UNVERIFIED extension | Use PostgreSQL geospatial capabilities; PostGIS recommended for `geography(Point,4326)`, GiST, distance-ordered nearby branches, multiple branches per vendor; consent-based location | Phase 3A §4.1 R11, §5.12, §6.7 | PostGIS not installed/confirmed; no geography/GiST columns; schema/index/RPC PROPOSED; extension availability UNVERIFIED. |
| R12 | Discovery vs delivery location | APPROVED separation; PROPOSED storage design | Separate concepts; never conflate; delivery point explicitly confirmed and stored with order | Phase 3A §4.1 R12, §6.7 | `orders.delivery_location geography(Point,4326)` alongside `delivery_address` PROPOSED; mandatory new orders/legacy nullable design PROPOSED; privacy/retention UNRESOLVED. |
| R13 | Serviceability and branch delivery fee | APPROVED requirement; PROPOSED schema; UNRESOLVED rules | Serviceability independent of proximity; configurable branch radius/service zones and branch-specific fee | Phase 3A §4.1 R13, §5.12, §6.7 | No radius/zone/fee columns; business rules and schema unresolved (U-B05, U-T03). |
| R14 | Branch-specific menu integrity | APPROVED support/integrity; PROPOSED constraints; UNRESOLVED vendor-wide need | Support branch-specific items; DB-enforced vendor/branch consistency; schedules/overrides respect branch ownership/activity | Phase 3A §4.1 R14, §2.7, §6.8 | `menu_items.branch_id` nullable; independent FKs; base policy defect verified; `branch_id NOT NULL` conditional PROPOSED; composite FK/delete semantics unresolved (U-B08, U-T05). |
| R15 | Manual vendor settlement | APPROVED model; PROPOSED ledger | Customer pays Paystack → Comida records → admin coordinates acceptance/fulfilment → admin confirms fulfilment → manual payout → recorded/reconciled; no auto split; automated future | Phase 3A §4.1 R15, §6.9 | No payable/payout/reconciliation tables; ledger PROPOSED; no automatic split. |
| R16 | Financial records / no-vendor-commission / Paystack approval | APPROVED requirements/model; PROPOSED schema; UNVERIFIED Paystack approval | Auditable payable balances, payouts, outstanding balances, refunds, adjustments, reconciliation; no vendor commission; default payable = eligible `food_subtotal_kobo`; adjustments only documented refunds or explicitly authorized adjustments; not assumed legal escrow; Paystack confirmation required before live | Phase 3A §4.1 R16 + vendor payable clarification, §6.9 | Ledger/refund schema PROPOSED; refund policy/approval UNRESOLVED (U-B02); Paystack approval UNVERIFIED (U-B03, PAY-02). |
| R17 | Delivery-fee collection | APPROVED model; PROPOSED attribution/index; UNRESOLVED partial policy | Excluded from Paystack; direct to rider; cash/bank transfer; rider records amount/method; bank transfer verified against actual account credit, not screenshot alone; partials possible unless product prohibits | Phase 3A §4.1 R17, §6.10 | Existing table; no index/unique/attribution; add index + attribution PROPOSED; keep non-unique pending U-B01; bank-transfer evidence UNRESOLVED (U-T13). |
| R18 | MVP scope and exclusions | APPROVED | Storefront + nearby branch discovery; guest checkout; Paystack; admin vendor onboarding/verification; admin branch/menu/order management; manual fulfilment/dispatch; rider collection records; manual payout/reconciliation; essential email/operational notifications. Deferred: vendor dashboards, staff accounts, rider app, automated dispatch, live GPS, automated settlement, customer tracking, native apps. | Phase 3A §4.1 R18, §8 | Must be preserved; D3B-04 branch-scoped staff permissions requires reconciliation with the deferral of staff accounts/branch-scoped permissions; formal Phase 3B source is missing. |

### 9.3 Proposed architecture decisions (not approved merely by being proposed)

| ID | Proposed architecture item | Classification | Status / dependency | Source document and section |
|---|---|---|---|---|
| P-01 | Continue with Supabase backend (no new framework) | PROPOSED | Recommendation; no concrete requirement for Laravel/other | §6.1–6.2 |
| P-02 | Owner-executed curated `api.v1_*` catalog views with dedicated `NOLOGIN` view-owner role, column-level grants, owner-role RLS, `security_barrier = true`; revoke `anon` base SELECT; `USAGE` + view SELECT | PROPOSED | Untested; platform support UNRESOLVED; depends on U-T17 | §6.4, §8 Step 1, Appendix B |
| P-03 | Fix `menu_items` / `menu_item_schedules` base public policies with branch activity and `b.vendor_id = menu_items.vendor_id` | PROPOSED | Fixes verified defect; not applied | §2.7, §6.4, §8 Step 0/1 |
| P-04 | Nearby discovery RPC using PostGIS `geography(Point,4326)`, GiST index, distance ordering, multiple branches/vendor, consented temporary discovery coordinates | PROPOSED | PostGIS availability UNVERIFIED; schema/index/RPC not implemented | §5.12, §6.7, §8 Step 2 |
| P-05 | Branch delivery radius/service zones and branch-specific delivery fee; serviceability/fee RPC independent of proximity | PROPOSED | Business rules/schema unresolved (U-B05, U-T03) | §6.7, §8 Step 2 |
| P-06 | `orders.delivery_location geography(Point,4326)` alongside existing `delivery_address`; mandatory new orders, nullable legacy backfill; optional source/accuracy metadata; privacy/retention controls | PROPOSED | Implements approved separation; schema/mandatory design not approved; retention UNRESOLVED (U-B07, U-T18) | §6.7, §8 Step 2 |
| P-07 | Guest order schema: nullable `orders.customer_id`, `orders.customer_email`, optional hashed guest-access token only if needed, checkout idempotency mechanism | PROPOSED | Implements approved guest checkout; access mechanism/idempotency storage unresolved (U-T01, U-T09) | §6.6, §8 Step 4, Appendix B |
| P-08 | `create_order` transactional SECURITY DEFINER function supporting guest + authenticated paths, server-side price/fee/branch/serviceability validation, atomic order/items/events, idempotency, guest rate limiting | PROPOSED | Illustrative SQL not production-ready; guest exposure path unresolved (U-T02) | §6.5.1, §6.6, §8 Step 4 |
| P-09 | `transition_order` admin RPC with explicit transition allow-list and atomic `order_events` write | PROPOSED | No state machine exists; actor_type optional unresolved | §5.7, §6.5.1, §8 Step 6 |
| P-10 | Branch menu integrity: `vendor_branches UNIQUE (id, vendor_id)`, composite FK from `menu_items(branch_id, vendor_id)`, `menu_items.branch_id NOT NULL` if vendor-wide not required, schedule/override validation, resolve delete semantics | PROPOSED | Conditional on U-B08; delete semantics conflict U-T05 | §6.8, §8 Step 1 |
| P-11 | Manual settlement ledger: vendor payable accrual at eligible `orders.food_subtotal_kobo`; payout records; outstanding balances; refunds; adjustments only documented refunds/authorized adjustments; reconciliation history; append-only/auditable; no commission | PROPOSED | Implements approved R15/R16; ledger/refund schema unresolved (U-B02, U-T07, U-T10) | §6.9, §8 Step 8, Appendix B |
| P-12 | Delivery-fee collection: retain existing table; add `delivery_id` index; no unique constraint pending partial policy; add collector/rider attribution; record bank-transfer verification evidence/notes | PROPOSED | Partial policy U-B01; capture mechanism U-T12; evidence U-T13 | §6.10, §8 Step 7, Appendix B |
| P-13 | Refunds, `payment_events`, notification outbox/logs, `platform_settings`, admin audit/MFA, migration baseline | PROPOSED | Some support approved requirements; schemas/implementation unresolved | §5.8, §6.3, §6.10, §7, Appendix B |
| P-14 | PWA: add `NetworkOnly` for `api.paystack.co`; route-aware checkout offline handling; keep admin online-only; never precache order data; preserve Phase 2 behavior | PROPOSED | Not implemented; preserve Phase 1/2 | §1.9, §6.13 |
| P-15 | API boundaries and post-MVP role extension: `anon` restricted to views/narrow RPCs; no direct base table access; vendor/rider policies and `private.vendor_members` deferred | PROPOSED | Post-MVP extension only; do not build as MVP prerequisite | §3.6, §6.11 |
| P-16 | Resolve `service_role` privilege gap via explicit DML grants, dedicated least-privilege role, or security-definer RPC | PROPOSED | Verified gap; remedy undecided (U-T08) | §2.7, §6.11, §8 Step 0, §9 |

### 9.4 Verified constraints affecting decisions (not separate approvals)

| ID | Verified constraint | Classification | Source document and section | Implication |
|---|---|---|---|---|
| V-01 | 15 public tables + `private.user_roles`; all 15 public tables RLS enabled; 7 enums; 4 functions; 29 policies (14 admin, 6 public, 6 customer-owned, 3 profile); no application views | VERIFIED (definition) | §2.1, §2.3–2.7, Appendix A | Baseline for schema/migration and RLS design. |
| V-02 | `anon` SELECT on 6 catalog tables (whole rows); `authenticated` write grants on 14 tables; `private.user_roles` no grants | VERIFIED (definition) | §2.7, Appendix A | Public exposure and privilege changes must be explicit and tested. |
| V-03 | `service_role` has `Dxtm` only and no DML grants, with `BYPASSRLS = true` | VERIFIED (definition) | §2.7, §7 risk 4, Appendix A | Blocks Edge Function DML until remedied. |
| V-04 | `orders.customer_id NOT NULL` → `auth.users`; no `customer_email`; no `delivery_location` | VERIFIED (definition) | §2.2, §5.1, Appendix A | Blocks approved guest checkout and delivery-coordinate storage. |
| V-05 | `orders.online_total_kobo` generated = food subtotal + service fee; `order_items.line_total_kobo` generated; `order_number` identity; item snapshots and `order_events.actor_user_id` exist; `payments.provider_reference` unique; `deliveries.order_id` unique | VERIFIED (definition) | §2.2, §2.6, §2.8 | Reuse existing objects; do not add duplicates. |
| V-06 | `menu_items`/`menu_item_schedules` public policies omit branch activity/vendor equality; `menu_items.branch_id` nullable; `vendor_id`/`branch_id` independent FKs | VERIFIED (definition) | §2.2, §2.7, §4.2, §6.8 | Active integrity/security defect requiring proposed fix. |
| V-07 | No `geography`/`geometry` column or GiST index; branch coords are `double precision`; PostGIS extension availability UNVERIFIED | VERIFIED (definition) / UNVERIFIED extension | §2.2, §2.9, Appendix A | Geospatial design remains proposed; verify availability first. |
| V-08 | `delivery_fee_collections` has no `delivery_id` index, no unique `delivery_id`, no collector/rider attribution; `confirmed_by_rider` is boolean | VERIFIED (definition) | §2.2, §2.8, §5.9 | Proposed index/attribution; partial policy open. |
| V-09 | No financial settlement objects (`refunds`, `payment_events`, payables, payouts, adjustments, reconciliation) | VERIFIED (definition) | §2.9, §5.11, Appendix A | Manual settlement requirements need new schema (PROPOSED). |
| V-10 | Existing role system is complete for admin: `private.user_roles` + `private.has_role` + `public.is_current_user_admin`; all 14 admin policies call `has_role('admin')`; no vendor/rider policies; no admin profile policy; no auth.users trigger | VERIFIED (definition) | §2.4, §2.7, §3.2–3.4 | Extend existing role model; do not propose duplicate admin system; vendor/rider post-MVP. |
| V-11 | Frontend/PWA current state: single storefront demo, demo checkout, local cart mixing vendors, only `vendors`/`vendor_branches` DB access, admin client-side guard, PWA precache/NetworkOnly rules, no Paystack code/keys | VERIFIED (definition) | §1, §4, §5.8, Appendix A | Preserve Phase 1/2; add live catalog/checkout/Paystack rules as proposed. |
| V-12 | Runtime evidence only `anon`; authenticated/admin RLS behavior not runtime-tested; `auth.users` not inspected | VERIFIED (definition) / VERIFIED (runtime, anon) | Method, §2.7, Appendix A | Must add runtime RLS tests before claiming security. |

---

## 10. Review readiness and next steps

### 10.1 What this inventory establishes

- Phase 3A Revision 4.1 was located and read completely; README.md was read completely.
- The verified database/frontend baseline and approved requirement set R1–R18 are captured with source sections.
- The eight Phase 3B decisions are recorded as **CONVERSATIONALLY APPROVED — FORMAL SOURCE MISSING**, with prior ChatGPT 22 December 2026 provenance; formal Phase 3B documents/ADRs/approval records remain unrecovered and exact wording/acceptance criteria unverified.
- All technical target designs are kept distinct as **PROPOSED**; approved business requirements are not confused with unapproved schema/view/function designs.
- Cross-document dependencies, resolved corrections, active gaps, MVP scope/exclusions, security/payment blockers, open questions, proposed TOC, and traceability matrix are recorded.
- D3B-04 branch-scoped staff permissions and D3B-05 Edge Function responsibilities are explicitly flagged for reconciliation against the Phase 3A baseline.
- No contradiction has been silently resolved; unresolved status distinctions and blockers are retained.

### 10.2 Blocking gaps before the consolidated architecture document

1. **Recover formal Phase 3B source documents, ADRs, and approval records.** The eight decisions and their supplied descriptions are known from the prior ChatGPT conversation dated 22 December 2026, but formal revisions, exact wording, detailed acceptance criteria, and approval records remain missing. Verify these against the source and re-run contradiction and traceability checks against Phase 3A Revision 4.1. Explicitly reconcile **D3B-04 branch-scoped staff permissions** (against R18/post-MVP deferral and the `user_role` baseline) and **D3B-05 Supabase Edge Functions** (against the operation matrix and `service_role` privilege gap).
2. Review and approve this source inventory.
3. Confirm whether any additional approved decisions, constraints, or corrections exist outside the inspected sources.
4. Resolve or explicitly accept the open business/technical decisions in §7 (or mark them unresolved in the consolidated document).
5. Obtain/confirm external blockers as applicable: Paystack manual-payout approval, PostGIS availability, target-platform `NOLOGIN` role/RLS/PostgREST schema capability, and authenticated-role runtime verification.

### 10.3 Explicitly not done

- The final consolidated architecture document was **not** started.
- No application source, SQL, migrations, database objects, Supabase configuration, Edge Functions, or environment files were modified.
- No proposal was promoted to APPROVED or VERIFIED.

---

## Appendix A — Inspected files, search records, and change scope

### A.1 Files read in Phase 3C

| File | Extent | Notes |
|---|---|---|
| `/home/micheal1717/comida-mvp/docs/phase-3/architecture-discovery.md` | Complete, lines 1–1,893 | Phase 3A Revision 4.1 primary source; SHA-256 recorded in §1.1. |
| `/home/micheal1717/comida-mvp/README.md` | Complete, lines 1–49 | Established prototype requirements; SHA-256 recorded in §1.1. |

### A.2 Directory/source inspection

- Project tree under `/home/micheal1717/comida-mvp` (excluding `node_modules` and `dist`) listed to locate documentation; at initial inspection before this inventory was created, the only documentation file was `docs/phase-3/architecture-discovery.md`.
- `docs/` and `docs/phase-3/` directory listings inspected; at initial inspection no other documents or Phase 3B files were present. `docs/phase-3/architecture-source-inventory.md` is now the second documentation file.
- `/tmp/opencode` file listing inspected; only prior read-only database inspection scripts.
- Project metadata/configuration `opencode.json` inspected earlier for environment context; no secrets exposed and no files modified.
- OpenCode session database read-only queries used to inspect earlier Phase 3A revision instructions and confirm absence of a Phase 3B formal task/document. Codex state/session/thread-history records and attachments searched read-only for formal Phase 3B content; none found. The prior ChatGPT conversation dated 22 December 2026 is recorded only as conversational provenance in §1.1/S4; no formal record was recovered.
- `/home/micheal1717` and root-level filename/content searches performed as documented in §1.2; no formal Phase 3B documents found.

### A.3 Files created or modified in Phase 3C

| Action | File | Notes |
|---|---|---|
| **Created** | `/home/micheal1717/comida-mvp/docs/phase-3/architecture-source-inventory.md` | This source inventory document; revised 2026-12-23 solely for the Phase 3B provenance correction. |
| Modified | None | No other project files were modified. Phase 3A report remains at its Revision 4.1 timestamp/content; no SQL, migrations, source, Supabase config, Edge Functions, or `.env` changes. |

### A.4 Missing source documents (unresolved-source register)

- All formal Phase 3B architecture documents (filenames/revisions unknown).
- Formal source documents, ADRs, and approval records for the eight Phase 3B architecture decisions. The decisions are known from the prior ChatGPT conversation dated 22 December 2026 (conversationally approved), but exact formal wording, revisions, detailed acceptance criteria, and approval records remain unavailable.
- Any Phase 3B decision log/ADR/approval record.
- Separate ADR/decision-log documents for Phase 3A decisions outside the Phase 3A report and README; revision instructions exist only in session records and are incorporated into the report.
- **Outstanding provenance task:** recover all formal Phase 3B source documents/ADRs/approval records; verify the eight decisions’ formal wording and acceptance criteria; reconcile D3B-04 (branch-scoped staff permissions) and D3B-05 (Supabase Edge Functions) against the Phase 3A baseline; rerun cross-document checks.

### A.5 Decisions/facts that could not be verified

- Exact formal wording, revisions, detailed acceptance criteria, and approval records for all eight Phase 3B decisions (conversationally approved 22 December 2026; formal source missing). D3B-04 branch-scoped staff permissions and D3B-05 Supabase Edge Function responsibilities remain unreconciled against the Phase 3A baseline.
- Paystack approval of Comida's manual vendor-payout arrangement under its merchant arrangement (UNVERIFIED).
- PostGIS extension availability/enablement on the target instance (UNVERIFIED).
- Authenticated/customer/vendor/rider/admin runtime RLS and privilege behavior (definition-level only; only `anon` runtime probes exist).
- Target-platform ability to create the proposed dedicated `NOLOGIN` view-owner role and owner-role RLS policies, and to expose the `api` schema via PostgREST (UNRESOLVED; design untested).
- Final product policies for partial delivery-fee collections, refunds/approval/allocation, vendor-wide menu items, branch delivery rules/fees, data retention/privacy, and other open questions in §7 (UNRESOLVED).
- Whether any approved decisions exist outside the inspected sources beyond the records listed in §1.3 (none found; confirmation requested).

**End of Phase 3C source inventory.**
