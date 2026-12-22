# Atlas Mobile: Setup

How to run the app, the setup problems that were fixed, and the checks that pass now.
See also: [README](../README.md) · [PROGRESS-API.md](PROGRESS-API.md) · [PHASES.md](PHASES.md)

**Last checked:** 2026-12-22 (Cairo). `expo-clipboard` (~58.0.4) was added with `npx expo install` for copying reward codes. `expo-image-picker` (~58.0.10) was added the same way for the profile photo upload. `expo-crypto` (~58.0.9) was added the same way for the guest `session_id` (`Crypto.randomUUID()`), because Expo Go has no `crypto.getRandomValues` and the old helper fell back to `Math.random`. `expo-checkbox` was moved from `^58.0.0` to `~58.0.2` by `npx expo install`, like the other Expo modules. It works in Expo Go and needs no `app.json` plugin. `libphonenumber-js` (^1.13.19) and `i18n-iso-countries` (^7.14.0) were added with `npm install` (plain JS) for the international phone input (`src/components/PhoneInput.tsx`). `tsc`, `expo lint`, `expo-doctor`, `expo install --check` and an iOS and Android bundle export were run. The app was **not** started on a simulator or device.

**npm audit (2026-12-22):** 18 warnings (6 moderate, 12 high). All of them are in Expo's build tools (`@expo/cli`, `@expo/config-plugins`, `xcode`, `plist`, `minimatch`) or in `react-native-svg` → `css-select` → `css-what`. None is in app code that runs on the phone. npm's only fix is `npm audit fix --force`, which would move Expo down to SDK 52 and break the app, or there is no fix yet. Do not run `--force`. Plain `npm audit fix` fixes none of them, so it was not run. Check again after the next Expo SDK 58 patch release.

## Run the app

1. Install Node 22 and npm. Install Xcode and/or Android Studio.
2. `npm install`.
3. `cp .env.example .env` and set the three values: the same TheCoins URL, anon key and Sanuza tenant UUID as the web's `.env`. In this folder, `.env` already exists and was filled from `../atlas/.env`.
4. `npm start`, then scan the QR code with Expo Go (Android) or the Camera app (iPhone). Or press `i` / `a` for a simulator, which needs Xcode or Android Studio.

If a value is missing from `.env`, `src/config/env.ts` logs a warning at start (`[env] EXPO_PUBLIC_... is not set`). There are no hard-coded fallback values. After changing `.env`, restart with `npm run clear`, because the values are built into the bundle.

## Checks

| Check | Command | Result |
|---|---|---|
| Types | `npx tsc --noEmit` | ✅ no errors |
| Lint | `npx expo lint` | ✅ 0 errors, 4 warnings (import style only: the `Button` default import and `i18n.use` / `i18n.changeLanguage`) |
| Expo health | `npx expo-doctor` | ✅ 20/20 checks passed |
| Package versions | `npx expo install --check` | ✅ up to date for SDK 58 |
| Config | `npx expo config --type public` | ✅ |
| Bundle | `npx expo export --platform android` / `ios` | ✅ both build. The API URL is inlined from `.env`. |

If lint shows `import/no-unresolved` errors for packages that are installed, the ESLint cache is stale. Delete `node_modules/.cache` and run it again. If the errors stay, run `npx expo lint --no-cache`.

## Setup problems (all fixed 2026-12-21)

| # | Problem | Fix made |
|---|---|---|
| 1 | NativeWind 4 not set up | Added `metro.config.js` (`withNativeWind`), `global.css` (imported in `app/_layout.tsx`), `nativewind-env.d.ts`, the v4 Babel preset, and the NativeWind preset in `tailwind.config.js`. |
| 2 | Mixed entry point | `"main": "expo-router/entry"`. `index.js` and `App.js` removed. |
| 3 | Package versions | Aligned with `expo install --check`. Added the missing peers `expo-font` and `expo-constants`. |
| 4 | Placeholder `updates.url`, wrong favicon | `updates` removed. Favicon is now `./assets/favicon.png`. |
| 5 | RTK Query middlewares missing | All API middlewares are added in `src/redux/store.ts`. |
| 6 | Wrong API URL and tenant | `.env.example` lists only the three real variables. `src/config/env.ts` reads them, and `baseQuery.ts` and all slices import from it. Hard-coded fallbacks were removed. |
| 7 | Persist whitelist named missing reducers | The whitelist is empty until real local slices exist. |
| 8 | No `PersistGate` | `app/_layout.tsx` wraps the app in `<PersistGate>`. |
| 9 | i18n namespace mismatch | Each top-level key of `en.json` / `ar.json` is registered as a namespace. All keys used by the screens were checked against the files. |
| 10 | `Localization.locale` removed | Uses `Localization.getLocales()[0].languageCode`. The saved language is loaded at start (`loadSavedLanguage`). |
| 11 | RTL switches at once | The root `DirectionRoot` in `app/_layout.tsx` sets the Yoga `direction` (`rtl` or `ltr`) from the i18n language, so the layout flips at once with no reload, in Expo Go and in release builds. Use `useIsRTL()` (`src/i18n/useIsRTL.ts`) instead of `I18nManager.isRTL`, for example to pick a chevron. `setAppLanguage()` also calls `I18nManager.allowRTL`/`forceRTL`, so native parts (keyboard, system alerts) follow from the next launch. `app.json` sets `["expo-localization", { "supportsRTL": true }]`. The old `rtl_reload` key is only removed at startup. |
| 12 | Screens used `StyleSheet` | The tab screens and the not-found screen were rewritten with NativeWind `className`. The `[not-found]/` folder became `app/+not-found.tsx`. |

## Other bugs fixed on the way

| Where | Bug | Fix |
|---|---|---|
| `src/redux/baseQuery.ts` | Slices with `async query()` return a Promise, and `baseQuery` used that Promise as the request. Those requests would fail. | `baseQuery` awaits the args first. |
| `ProfileSlice` upload avatar | Body field name was wrong. | Sends `image_base64`. |
| `OrderSlice` | `getCustomerId()` could return `null` where `undefined` was expected. | Returns `undefined`. |
| `CartSlice` calculate shipping | Read the customer ID and did not use it. | Removed (the web does not send it either). |
| `Button` | `variantStyles` used `styles` before it was created. The app crashes when the module loads. | Moved after `StyleSheet.create`. Size styles were also split into container and text styles. |
| `Card`, `Image`, `Input`, `Toast` | Type errors: wrong prop types, `resizeMode="fill"`, `keyboardType="search"`. A hook was called inside a condition. | Fixed. `Toast` returns `null` when hidden. |
| `tsconfig.json` | TypeScript 6 does not allow `baseUrl`. CSS imports had no type. | `paths` `@/*` → `./src/*` without `baseUrl`. Added `css.d.ts`. |

## Packages removed

These were not imported anywhere in `app/` or `src/`: `axios`, `@tanstack/react-query`, `react-otp-input`, `react-phone-number-input`, `sonner`, `uuid`, `rn-toastify`, `react-native-vector-icons` (use `@expo/vector-icons`), `expo-av` (flagged by expo-doctor), and `react-native-paper`. `react-dom` is kept for `npm run web`.

## Dark mode

- `tailwind.config.js` uses `darkMode: 'class'`. Colour tokens such as `background`, `page`, `surface`, `ink`, `muted` and `line` read CSS variables from `global.css`: `:root` holds light values and `.dark:root` holds dark values.
- Use `bg-background` for screen and card backgrounds, not `bg-white`.
- `src/lib/theme.ts` saves the choice (`app_theme`: `system`, `light` or `dark`) and sets NativeWind `colorScheme`. `app/_layout.tsx` loads it at start.
- Where a prop needs a raw colour (icons, `ActivityIndicator`, navigation), use `useThemeColors()` from `src/lib/theme.ts`. Status colours and white text on primary buttons do not change with the theme. Use `colors.danger`, `colors.success`, `colors.green` and `colors.onPrimary` for them, not hex values. Old `StyleSheet` code in `Button`, `Input`, `Toast` and `Card`, and the `CategoriesGrid` palette, still have hex values.
- `*.tgz` (npm pack output) is in `.gitignore`. Do not commit packed archives.

## Still to do

- Start the app on a real iOS and Android device and run the "Start and setup" part of [TESTS.md](TESTS.md).
- The `.env` values are public (anon) values, but `.env` is in `.gitignore`. Keep it that way.
