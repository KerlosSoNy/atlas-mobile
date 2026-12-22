# Atlas Mobile

The mobile app (iOS and Android) for the Atlas book shop, now sold as **Sanuza**. It is the mobile version of the web store in `../atlas` (Next.js). Both apps use the same **TheCoins** backend, so the products, cart, orders and customer account are the same in both.

The app is in an early stage. The project setup, the API layer (RTK Query) and the translations work, and type check, lint, expo-doctor and bundle builds pass (see [docs/SETUP.md](docs/SETUP.md)). The screens are still placeholders with no data. See [docs/PROGRESS-UI.md](docs/PROGRESS-UI.md).

## Documentation

| File | What it covers |
|---|---|
| [AGENTS.md](AGENTS.md) | **Read first.** Rules and exact versions every AI agent or developer must follow |
| [docs/SETUP.md](docs/SETUP.md) | How to install and run the app, and the setup problems to fix first |
| [docs/FEATURES.md](docs/FEATURES.md) | What the app must do, and the business rules it shares with the web store |
| [docs/FLOW.md](docs/FLOW.md) | Navigation and user journeys on mobile |
| [docs/PHASES.md](docs/PHASES.md) | The build plan, phase by phase, with status |
| [docs/PROGRESS-UI.md](docs/PROGRESS-UI.md) | Each screen and what is done |
| [docs/PROGRESS-API.md](docs/PROGRESS-API.md) | API setup, endpoints per slice, missing endpoints, known issues |
| [docs/TESTS.md](docs/TESTS.md) | Manual test checklist |
| [MIGRATION_PLAN.md](MIGRATION_PLAN.md) | The original web-to-mobile plan (out of date, do not follow it) |

The web project's docs (`../atlas/docs/`) are the reference for business rules and for the TheCoins backend (`THECOINS.md`, `PROGRESS-API.md`).

## Requirements

- Node.js 22 (tested with v22.19.0) and npm 10
- Xcode (iOS simulator) and/or Android Studio (Android emulator), or a real device
- The **Expo Go** app on your phone (same Wi-Fi as the computer). All native modules used are included in Expo Go. A simulator needs Xcode or Android Studio. See [docs/SETUP.md](docs/SETUP.md).
- A `.env` file with the TheCoins API values (see below)

## Quick start

```bash
npm install
cp .env.example .env      # then fill in the real values
npx expo install --check  # align native package versions with the Expo SDK
npm start                 # or: npm run ios / npm run android
```

## Environment variables

Expo only exposes variables that start with `EXPO_PUBLIC_`. Their values are built into the app, so never put a secret in them.

| Variable | Meaning | Note |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | TheCoins API base URL | Same TheCoins base as the web's `NEXT_PUBLIC_API`. The slices call `/functions/v1/*` and `/rest/v1/*` under it. |
| `EXPO_PUBLIC_API_KEY` | TheCoins public (anon) API key | Same public key as the web app. |
| `EXPO_PUBLIC_TENANT_ID` | TheCoins store (tenant) ID | The Sanuza store UUID that the web uses. |

The values are read in one place, `src/config/env.ts`. There are no fallback values: if one is missing, a warning is logged at start. After changing `.env`, run `npm run clear`.

## Scripts

| Script | What it does |
|---|---|
| `npm start` | Starts the Expo dev server |
| `npm run ios` / `npm run android` | Builds and opens the app on a simulator or device |
| `npm run web` | Runs the app in a browser (not a target, for quick checks only) |
| `npm run clear` | Starts Expo with a cleared cache (`expo start -c`) |
| `npm run lint` | Runs ESLint (`expo lint`) |

## Stack

Expo SDK 58 · React Native 0.88 · React 19 · TypeScript · expo-router (file-based routes in `app/`) · Redux Toolkit + RTK Query + redux-persist · NativeWind 4 (Tailwind) · i18next (English and Arabic, RTL) · expo-secure-store · expo-image · expo-image-picker · expo-clipboard · Formik + Yup · FlashList · libphonenumber-js + i18n-iso-countries (phone input with country picker).

## Project structure

```
app/                     expo-router routes
  _layout.tsx            Root: Redux Provider, PersistGate, i18n, Stack, global.css
  (tabs)/                Bottom tabs: index (Home), shop (Book Shop), stationery, profile
  +not-found.tsx         Fallback screen
src/
  config/env.ts          Reads the EXPO_PUBLIC_* values
  redux/store.ts         Store, RTK Query APIs, persist config
  redux/baseQuery.ts     Shared fetch: base URL, auth token, tenant, guest session
  redux/slices/          One RTK Query API per domain (13 files)
  i18n/                  i18next setup + en.json / ar.json (copied from the web)
  components/            Shared UI, plus auth/, cart/, catalog/, checkout/ and cms/ folders
  lib/                   Session (token, session_id) and UTM helpers
  types/                 Shared types (Product, CartItem, Order, Address...)
  constants/ hooks/ screens/ theme/ utils/
assets/                  Icons and splash
```
