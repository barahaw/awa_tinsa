# CHANGES

## Phase 0 - Snapshot
- Initialized git repo and committed current project state (without `.env`).

## Phase 1 - Base fixes (encoding-safe, partial edits)
- ESLint hardened: added `globals` + `eslint-plugin-react` (jsx-uses-vars/react-in-jsx-scope off for React 17+), kept architecture `no-restricted-imports` rules (engine pure; features/ui no direct adapters; modes engine-only).
- Fixed all lint errors (removed/renamed unused vars; replaced risky stub patterns). `alert/console` financial logging avoided.
- `src/lib/env.js`: replaced with clean English comment and kept support for `VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Normalize aligned to DB contract: Alef variants/hamza normalization, `ى -> ي`, `ة -> ه`, strip tatweel+tashkeel, collapse spaces, lowercase. Tests updated (`أبو سامّي`, `مدرسة`, `على/علي`).
- `index.html`: removed `user-scalable=no`/`maximum-scale`, added `viewport-fit=cover`, kept Arabic title/RTL/UTF-8.
- Icons: added `public/icons/icon.svg` + `scripts/make-icons.mjs` (sharp devDependency) and generated real PNGs (192/512/maskable-512/apple-touch-180), all >1KB.
- CSS unified: `tailwind.css` tokens via `@theme` (primary/surface/success/danger/warning + accent tokens); `src/app.css` for base + safe-area + 16px inputs + 48px touch targets. `main.jsx` imports cleaned.

## Phase 2 - Data layer (Supabase adapters / ports / providers)
- `src/adapters/supabase/storage.js` rewritten to match DB contract names:
  - persons: `display_name`, `name_key` (not sent), `kind`, `phone`; `addPerson()` added.
  - transactions: `id` client UUID, `shop_id`, `currency` default ILS, `fx_rate` only for non-ILS, no `created_at` sent, `occurred_on` optional; no update/delete (void via RPC).
  - `listTransactions()` (filters/pagination) with person join; includes voided.
  - `getPersonLedger()` from `transactions` + `ledger_effects` (person_delta) for running balance; totals should come from views.
  - `getBalances()` reads views only (`cash_balances/person_balances/shop_totals`).
  - day close: `getDayClose/closeDay/reopenDay` using RPC/table names from contract.
  - fx: `getFxRates/setFxRate` upsert on `shop_id,day,currency`.
  - backup: `exportBackup/restoreBackup` (paged export, upsert by id, ignore duplicates, validate payload/shop_id).
- `ShopProvider`: handles fetch error state + retry, no false "no shop" on failure, `finally` for loading, checks re-fetch after create.
- `AuthProvider` kept (OTP flow) ; UI now shows errors/loading and resend cooldown.
- `AdaptersProvider` exposes `storage/queue/localStore/speech/understand` (features access adapters via context only).

## Phase 3 - Screens (UI states)
- Replaced stub app with hash-router shell (ASCII hashes): home/people/person/tx/closeday/fx/backup/opening.
- Sign-in: email -> 6-digit code, loading/error shown, resend cooldown 30s; no swallowed verify errors.
- Onboarding: shop name + mode cards (feeds/grocery, sheep disabled "soon") calls `createShop`.
- Home: reads balances from views (cash/totals) + pending queue effect via engine `applyPending`; hides amounts toggle (stored in Dexie meta); recent tx list; quick actions; rejected queue card; offline banner.
- Composer: type from mode manifest, person search by normalized key, add-new-person, disambiguation "which one?" when multiple exact matches, amount/paid/currency/fx rate (auto-load today rate for non-ILS), confirmation sheet, reverse action, unusual-amount warning (>5x avg of last 5 same-type tx for person, min 3). Saves offline-first (enqueue then flush).
- Transactions: list + type filter, void via sheet/reason, shows voided, day-closed error surfaced.
- People/Ledger: people list from `listPersons` + `person_balances`; ledger from `getPersonLedger` + balance from `person_balances`; WhatsApp/share.
- Close day: expected from `cash_balances`, close/reopen via RPC, shows expected/counted/difference.
- FX: read/save JOD/USD per day (`fx_rates`).
- Opening balances: quick entry -> `opening_receivable` / `opening_payable`.
- Backup: real JSON export/download and restore (confirm + validation), no `alert()` for flow messaging (uses confirm only for destructive restore).
- UI components added (`Button/Card/Money/Sheet/Toast`) with no business logic.

## Phase 4 - Offline (Dexie)
- Queue: write tx locally first (`enqueue`), then flush on app open, `online`, `visibilitychange`, and 60s interval. No Background Sync dependency.
- Rejected txs kept with reason and shown in UI; user can delete from local queue only.
- Cached last known balances in Dexie (`balances` table) for offline home render.
- `navigator.storage.persist()` requested after login.

## Phase 5 - PWA
- Added `registerSW` (vite-plugin-pwa), `UpdateBanner`, `InstallPrompt` (Android beforeinstallprompt + iOS instruction).
- Workbox: precache app assets + `navigateFallback /index.html`; no runtime caching for Supabase.

## Phase 6 - Tests
- Added tests: tx types effects/validate (all 9), ledger `applyPending`, queue flush (success, 23505-idempotent path, rejection), normalize cases, confirm-line builder.
- Existing money tests kept.

## DB gaps / notes (not changed; DB is source of truth)
- Code assumes DB contract fields/RPC signatures from the task (e.g. `persons.display_name`, `transactions.occurred_on`, `close_day/reopen_day` with currency, `ledger_effects` with deltas). The local `supabase/migrations/0001_schema.sql` in this repo does NOT fully match that contract; migration was NOT modified.
- `getPersonLedger()` computes running balance client-side from `ledger_effects.person_delta` for display; authoritative totals are read from `person_balances` view.
- No server-side day-closed guard is added in UI except handling RPC/table errors; DB/RPC must enforce it.
