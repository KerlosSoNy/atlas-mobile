# Atlas Mobile: Build Phases

The build plan, based on [MIGRATION_PLAN.md](../MIGRATION_PLAN.md), with the status of each step. The web's [PHASES.md](../../atlas/docs/PHASES.md) shows how the same features were built there.
See also: [SETUP.md](SETUP.md) · [PROGRESS-UI.md](PROGRESS-UI.md) · [PROGRESS-API.md](PROGRESS-API.md)

**Last checked:** 2026-12-22 (Cairo)

**Status:** ✅ done · 🟡 started or partly done · ⬜ not started

## Phase 1: Project setup

| Step | Status | Note |
|---|---|---|
| Expo project with TypeScript and expo-router | ✅ | SDK 58, RN 0.88 |
| NativeWind (Tailwind) | ✅ | Metro, `global.css`, Babel and types set up. Screens use `className`. |
| Path aliases | ✅ | `@/*` → `src/*` (TypeScript 6, no `baseUrl`). |
| Folder structure | ✅ | `app/`, `src/redux`, `src/components`, `src/i18n`... |
| `.env` and API values | ✅ | Three values, read in `src/config/env.ts`. `.env` filled from the web project. |
| Development build | ⬜ | Not needed yet: the app runs in Expo Go. Needed later for store builds or native modules outside Expo Go. JS bundles for iOS and Android already build. |

## Phase 2: Architecture

| Step | Status | Note |
|---|---|---|
| Redux store with RTK Query | ✅ | 13 APIs with their middlewares (Auth added). |
| Shared `baseQuery` (token, tenant, language, guest session) | ✅ | Not tested against the live API. |
| Persistence (redux-persist) | ✅ | `PersistGate` added. Whitelist is empty until local slices exist. |
| Translations (en / ar, RTL) | ✅ | Namespaces registered. The language is saved, and RTL switches with a reload (or a restart in release builds). Not checked on a device. |
| Shared components | 🟡 | 6 components, bugs fixed. `Button`, `Input` and `Toast` are used by checkout and sign-in. |
| Theme and design tokens | ✅ | Brand colour tokens and fonts are in `tailwind.config.js`, copied from the web. |

## Phase 3: Features

| # | Feature | Status | Depends on |
|---|---|---|---|
| 3.1 | Sign in with phone + SMS code | 🟡 | Built: `AuthSlice`, `LoginForm` on the Profile tab and `/sign-in`, token storage. No log-out yet. Not tested against the live API. |
| 3.2 | Home from CMS | 🟡 | Home API ✅, design |
| 3.3 | Catalog: categories, listing, filters, product page | 🟡 | Shop and stationery listings done (`get-category-products`). Basic product page at `shop/[id]` and `stationery/[id]`. |
| 3.4 | Search | ⬜ | Search API ✅ |
| 3.5 | Favourites | ✅ | Heart button on cards and the product page, signed in only (`FavoriteButton`). The `/favorites` screen lists the saved products (not run on a device). Sign-in |
| 3.6 | Cart (two carts, copy type, campaigns, promo codes) | 🟡 | `/cart`: two carts, quantity, remove, send to parent. No promo codes or soft-copy upsell yet. |
| 3.7 | Checkout (hard then soft, delivery, COD, online payment, receipt upload) | 🟡 | `/check-out` built. Guests are not sent to sign-in yet. Step 2 (soft copies) and receipt upload not built. |
| 3.8 | Orders and tracking | ⬜ | Sign-in |
| 3.9 | Account: profile, addresses, rewards, delete account | ⬜ | Profile tab shows sign-in for guests and a dashboard placeholder after sign-in. |
| 3.10 | Library and e-book reader | ⬜ | Placeholder screen only (`/library`). Endpoint for owned e-books (check with TheCoins) |
| 3.11 | Send to parent on WhatsApp | 🟡 | Cart only. Not on orders yet. |

## Phase 4: Release (not in the original plan)

| Step | Status |
|---|---|
| App icons, splash, store names (`app.json`) | ⬜ |
| EAS Build and EAS Update setup | ⬜ |
| Deep links (payment return, shared products) | ⬜ |
| Test on real iOS and Android devices ([TESTS.md](TESTS.md)) | ⬜ |
| App Store and Google Play listings | ⬜ |

## Suggested order

1. Fix the setup ([SETUP.md](SETUP.md) "Fix first").
2. Sign in (3.1), because most features need a signed-in customer.
3. Home, catalog and product (3.2–3.4), then cart (3.6) and checkout (3.7).
4. Orders, account and library.
