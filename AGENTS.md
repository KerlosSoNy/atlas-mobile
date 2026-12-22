# AGENTS.md: How we work on Atlas Mobile

Rules for every AI agent or developer who changes this project. Read this file before you change code, and follow it. If a rule blocks your task, stop and ask the owner. Do not work around the rule.

**Last checked:** 2026-12-22

## 1. What this project is

- The Atlas mobile app (iOS and Android), sold as **Sanuza**. It is built with Expo and React Native.
- It is the mobile version of the web store in `../atlas` (Next.js). The two use the same backend: **TheCoins** (Supabase).
- The business rules and backend details are in the web docs: `../atlas/docs/THECOINS.md` and `../atlas/docs/PROGRESS-API.md`. Copy the web app's behaviour. Do not make up new rules.
- The first migration plan (`MIGRATION_PLAN.md`) was out of date and was deleted on 2026-12-22. It is still in git history. The current state is in `docs/`.

## 2. Exact versions (do not change them)

| Tool | Version |
|---|---|
| Node | 22 (tested with 22.19.0) |
| npm | 10 (tested with 10.9.3) |
| Expo SDK | `expo ~58.1.4` |
| React Native | `0.88.2` |
| React / React DOM | `19.3.0` (both must stay the same) |
| TypeScript | 6, `strict` mode |
| expo-router | `^58.0.0` |
| @reduxjs/toolkit (RTK Query) | `^2.2.6` |
| react-redux | `^9.3.1` |
| redux-persist | `^6.0.0` |
| @react-native-async-storage/async-storage | `2.2.0` |
| nativewind | `^4.2.4` (Tailwind 3 syntax) |
| i18next / react-i18next | `^27.2.16` / `^18.0.4` |
| formik / yup | `^2.4.9` / `^1.7.1` |
| @shopify/flash-list | `~2.3.2` |
| react-native-reanimated / react-native-worklets | `4.7.1` / `0.13.3` |
| react-native-gesture-handler | `~3.3.0` |
| react-native-screens | `~4.31.0` |
| react-native-safe-area-context | `^5.2.0` |
| react-native-svg | `15.16.0` |
| react-native-webview | `14.0.1` |
| @expo/vector-icons | `^15.0.2` |
| lucide-react-native | `^1.94.0` |
| libphonenumber-js / i18n-iso-countries | `^1.13.19` / `^7.14.0` (phone input with country picker) |
| expo-* modules (including `expo-clipboard ~58.0.4`, `expo-image-picker ~58.0.10`, `expo-crypto ~58.0.9`, `expo-checkbox ~58.0.2`) | `~58.x`, as `npx expo install` picks them |
| eslint / eslint-config-expo | `^9.0.0` / `~58.0.4` (flat config) |

`package.json` is the source of truth. If this table and `package.json` disagree, trust `package.json` and fix this table.

### Dependency rules

1. **Do not upgrade** Expo, React Native, React or any other package to a new major version unless the owner asks for it.
2. Add a native or Expo package only with **`npx expo install <package>`**. Do not use `npm install <package>@latest`. `expo install` picks the version that works with SDK 58.
3. Add a plain JS package with `npm install <package>`. First check whether the project already has a package that does the job, for example `expo-image` for images, `@expo/vector-icons` or `lucide-react-native` for icons, and FlashList for long lists.
4. After any dependency change, run `npx expo install --check` and `npx expo-doctor`. Both must pass.
5. Use npm only. Do not use yarn, pnpm or bun, and do not add another lock file. Change `package-lock.json` only through npm.
6. The app must keep running in **Expo Go**. Do not add a package that needs a development build or custom native code unless the owner agrees.
7. These packages were removed on purpose. Do not add them back: `axios`, `@tanstack/react-query`, `react-native-paper`, `react-native-vector-icons`, `expo-av`, `sonner`, `uuid`, `rn-toastify`, `react-otp-input`, `react-phone-number-input`.

## 3. Setup and commands

```bash
npm install
cp .env.example .env        # then fill in the 3 values
npx expo install --check
npm start                   # Expo Go: scan the QR code
```

| Script | Does |
|---|---|
| `npm start` | Start the dev server |
| `npm run ios` / `npm run android` / `npm run web` | Start on one platform |
| `npm run clear` | Start with an empty cache. Run it after you change `.env`, Babel, Metro or Tailwind config. |
| `npm run lint` | `expo lint` (ESLint 9) |

`/ios` and `/android` are generated and listed in `.gitignore`. Do not create, change or commit them. Do not run `expo prebuild` unless the owner asks.

## 4. Project structure: where code goes

```
app/                      Routes (expo-router, file-based). Screens only, no API logic.
  _layout.tsx             Providers: Redux, PersistGate, i18n, SafeArea, Stack
  (tabs)/                 Tabs: index (Home), shop (Book Shop), stationery, profile
  +not-found.tsx
src/
  config/env.ts           The ONLY place that reads process.env
  redux/
    store.ts              One `apiSlices` list: reducers, middleware, reset
    baseQuery.ts          Shared fetch: headers, token, tenant, language, guest session
    slices/*Slice.ts      One RTK Query API per domain (Cart, Order, Catalog...)
  components/             Shared UI (Button, Card, Input, PhoneInput...)
    cms/                  CMS page renderer and its widgets
    catalog/              Listing screen and filter sheet
  lib/                    Helpers (session storage, acquisition/UTM, copy type)
    thecoins/             TheCoins types, listing, CMS and catalog helpers
  hooks/                  Custom hooks
  i18n/                   i18n setup + locales/en.json, locales/ar.json
  types/                  Customer, address, loyalty and delivery types (catalog types are in lib/thecoins/types.ts)
docs/                     Project docs (keep them updated, see section 8)
```

## 5. Coding rules

### General
- TypeScript in strict mode. Write function components and hooks only, no class components.
- Import with the `@/` alias (`@/components/...`, `@/redux/...`). It points to `src/`. Older files use relative paths. Do not rewrite them unless you are already changing that file.
- Name components in PascalCase and use one component per file. Prefer named exports in new code. Route files in `app/` must use `export default`.
- Keep changes small and focused. Do not reformat or rename files you are not working on.
- Do not leave `console.log` in code. `console.warn` is fine for real warnings.

### Styling
- Use **NativeWind `className`** for all styles. Do not add new `StyleSheet.create` code. A few older components still use it, and you can convert them when you work on them.
- Use the brand colour tokens from `tailwind.config.js` (`primary`, `secondary`, `ink`, `muted`, `line`, `page`, `soft-copy`, `hard-copy`...). Do not write hex colours in class names. These tokens copy `../atlas/src/app/globals.css`. If a colour changes, change it in both places.
- Where a prop needs a raw colour (icons, `ActivityIndicator`), use the same hex value as the token.
- The UI must work in **RTL (Arabic)**. Use `ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-` instead of `ml-`/`mr-`/`pl-`/`pr-`/`left-`/`right-` when the direction matters.
- Use `SafeAreaView` from `react-native-safe-area-context`, not the one from `react-native`.
- Use `expo-image` (or `src/components/Image.tsx`) for images. Use FlashList for long lists.

### Text and translations
- **Do not write UI text directly in the code.** Every string goes through `t()` from `react-i18next`.
- Add every new key to **both** `src/i18n/locales/en.json` and `src/i18n/locales/ar.json`, with a real Arabic translation.
- Each top-level key in the locale files is a namespace, for example `useTranslation('nav')` and then `t('links.home')`. The strings use ICU syntax (`{name}`, plural, select), the same as the web.
- The locale files come from the web app. Before you add a key, check whether the web already has one for the same text.
- Change the language only with `setAppLanguage()` from `src/i18n/i18n.ts`, because it also handles RTL. The layout flips at once; no restart message is needed. Read the direction with `useIsRTL()` from `src/i18n/useIsRTL.ts`, not `I18nManager.isRTL`.

### API and data (TheCoins)
- **Do not hard-code store content.** Products, categories, banners, prices, texts and menus come from the API.
- Every screen that shows store content renders its **CMS page** (`get-cms-pages?slug=`). See `CmsScreen` and `app/(tabs)/index.tsx`.
- Product listings render the `filters[]` from `get-category-products`, see `TcListingScreen`. Extra product information comes only from the dynamic **product attributes**. Do not use static data.
- Make every API call through **RTK Query** in `src/redux/slices/`, with the shared `baseQuery`. Do not call `fetch` or axios from screens or components.
- New domain: create `src/redux/slices/<Name>Slice.ts` with `createApi({ reducerPath: '<Name>Slice', baseQuery, ... })`, export its hooks, and **add it to the `apiSlices` list in `src/redux/store.ts`**. That one entry registers its reducer and middleware and adds it to `resetAllApiState`.
- Paths are TheCoins Supabase paths: `/functions/v1/<name>` for edge functions and `/rest/v1/<table>` for tables. `baseQuery` adds `apikey`, `tenant_id`, `Accept-Language`, the bearer token and the guest `session_id`. Do not add these again in a slice.
- A `query` may be `async`, for example to read `customer_id` from storage. `baseQuery` awaits it.
- Read the tenant ID, API URL and key only from `@/config/env` (`TENANT_ID`, `API_URL`, `API_KEY`).
- Before you use a response field, check that it exists in the real API response. The types in `src/types/index.ts` were written by hand and may be wrong.
- Put product, catalog, CMS and listing types in `src/lib/thecoins/types.ts` (`Tc*`). Put customer, address, loyalty and delivery types in `src/types/index.ts`. Do not define the same shape in both.

### Storage
- Keep tokens in `expo-secure-store` (keys `access_token`, `access_token_expires_at`, `refresh_token`). Use the helpers in `src/lib/sessionStorage.ts`.
- Keep other local values in AsyncStorage. These keys are in use: `app_locale`, `app_theme`, `session_id`, `customer_id`, `pending_cart` (cart lines left out of a partial order, see `src/lib/pendingCart.ts`). (`rtl_reload` is old and is only removed at startup.)
- redux-persist does not save API caches. Its whitelist is empty, so add a key there only for real local state.

### Forms
- Build forms with Formik and validate them with Yup. Validation messages go through i18n too.

## 6. Environment variables and secrets

| Variable | Use |
|---|---|
| `EXPO_PUBLIC_API_URL` | TheCoins base URL, the same one the web uses |
| `EXPO_PUBLIC_API_KEY` | TheCoins public (anon) key |
| `EXPO_PUBLIC_TENANT_ID` | Sanuza store (tenant) UUID |

- Read them only in `src/config/env.ts`, as the literal `process.env.EXPO_PUBLIC_X`. Expo inlines only the literal form.
- Do not add fallback or default values. A missing value logs a warning on purpose.
- Every `EXPO_PUBLIC_*` value is built into the app bundle, so **do not put real secrets in them**.
- **Do not commit, print, paste or send the contents of `.env`.** When you add a variable, add it to `.env.example` with an empty value and to the README table.

## 7. Before you say "done"

Run these and report the real results, including warnings and failures:

```bash
npx tsc --noEmit                      # must be 0 errors
npm run lint                          # must be 0 errors (4 old import-style warnings are known)
npx expo install --check              # after any dependency change
npx expo-doctor                       # after any dependency or config change
npx expo export --platform android    # bundle builds (also ios for native-related changes)
```

- Do not report a check as passed unless you ran it. If you did not run the app on a device or simulator, say so.
- If lint shows `import/no-unresolved` for an installed package, delete `node_modules/.cache` and run it again.
- Delete build output you created for a check (for example `dist/`) if it is not needed.

## 8. Keep the docs up to date

When you finish a piece of work, update the doc that tracks it in the same change:

| You changed | Update |
|---|---|
| A screen | `docs/PROGRESS-UI.md`: its row in the "Screen map: web → mobile" table |
| An endpoint or slice | `docs/PROGRESS-API.md` |
| A phase step | `docs/PHASES.md` |
| Setup, config or packages | `docs/SETUP.md`, this file's version table, README |
| A user flow | `docs/FLOW.md` and `docs/TESTS.md` |

Use the status signs the docs already use (✅ 🟡 🔌 📦 ⬜). Update the "Last checked" date. Write plain, short sentences.

## 9. Do not touch

- `.env` (do not read it out loud, change it or commit it)
- `/ios`, `/android`, `node_modules`, `.expo`, `dist`
- `package-lock.json`, except through npm
- `babel.config.js`, `metro.config.js`, `tsconfig.json`, `app.json` (bundle ID `com.atlas.mobile`, scheme `atlas`), unless the task is about them. If you change one, run every check in section 7.
- The web project `../atlas`. Read it as a reference and do not change it.
- The live store in TheCoins. Do not create, edit or delete store data, products or CMS pages from this project.

## 10. Working together

- More than one agent works on this project. Before you start, read the related doc in `docs/` and the files you will change, because they may have changed since you last read them.
- To build a screen, find its row in the screen map in `docs/PROGRESS-UI.md`. Copy the web page and components named there, use the mobile route named there, and set the row's status when you finish. Do not add a screen that is not in the map unless the owner asks for it.
- Do not undo or rewrite another agent's work unless the task asks you to. If you find a bug in it, fix that bug only and note it in the docs.
- If something is unclear, such as an endpoint, a business rule or a design choice, ask the owner. Do not guess.
