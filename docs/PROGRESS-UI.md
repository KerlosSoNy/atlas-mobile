# Atlas Mobile: Screen Progress

Each screen in the app and what is done. The web's [PROGRESS-UI.md](../../atlas/docs/PROGRESS-UI.md) shows the finished web screens to copy from.
See also: [FLOW.md](FLOW.md) · [PROGRESS-API.md](PROGRESS-API.md)

**Last checked:** 2026-12-21 (Cairo). Checked by reading the code, not by running the app.

**Legend:** ✅ wired and seen working · 🟡 wired, not tested end to end · 🔌 needs the store or TheCoins · 📦 still fixed in the code · ⬜ not started

## Summary

Home, Book Shop, Stationery and the product page load real store data. Cart (`/cart`), checkout (`/check-out`) and sign-in (Profile tab and `/sign-in`) are built. Favourites and My library moved from the tab bar to a menu on the Profile tab; both need sign-in (like the web) and their content is still a **placeholder**. Screens use NativeWind `className`. Nothing has been run on a device yet: the checks so far are `tsc`, `eslint` and `expo export --platform android`.

## Existing screens

| Screen | File | What it shows now | Data | Status |
|---|---|---|---|---|
| Root layout | `app/_layout.tsx` | Redux Provider, i18n provider, Stack | — | 🟡 `PersistGate`, `global.css`, saved language. Not run on a device. |
| Tabs | `app/(tabs)/_layout.tsx` | 4 tabs with Ionicons: Home, Book Shop, Stationery, Profile | — | 🟡 tab titles from the `nav` namespace. The `shop` tab is named "Book Shop" (`links.bookShop`), not Cart. Favourites and Library are no longer tabs. |
| Home | `app/(tabs)/index.tsx` | `CmsScreen slug="home"`: the CMS page's widgets (hero, rails, subjects), pull to refresh, retry. A hero slide with no image shows local fallback art (`assets/images/banner/`). A subject card with no store image shows the web's design icon, matched by the English name (`assets/images/subjects/`, `src/lib/thecoins/subjectIcons.ts`). If no name matches, it shows the biology icon. | `get-cms-pages`, catalog index | 🟡 not run on a device |
| Shop (Book Shop listing) | `app/(tabs)/shop.tsx` → `src/components/catalog/TcListingScreen.tsx` | Search, title, result count, sort chips, filter sheet (`FilterSheet.tsx`) built from the API's `filters[]` plus Format and Teacher groups, a 2-column grid of book or stationery cards, pagination, then the CMS page `shop`. Turns old `?format=` and `?category=soft-copy` links into `?sale_option=`. | `get-category-products`, product attributes, `get-vendors`, `get-cms-pages` | 🟡 not run on a device. Cards open `/shop/[id]` or `/stationery/[id]`. Shows **books only** (all root categories except Stationery, pen & pencil and the two uncategorized ones), as the owner asked. This differs from the web `/shop`, which is store-wide. Search stays store-wide, because search on a parent category misses its sub-category products. |
| Favourites | `app/favorites.tsx` (opened from the Profile menu) | Back header. Signed out: the sign-in form (`SignInGate`), like the web "Sign-in required". Signed in: title and empty text | `send-otp`, `verify-otp` (gate only) | 📦 content; sign-in gate 🟡 |
| Library | `app/library.tsx` (opened from the Profile menu) | Back header. Signed out: the sign-in form (`SignInGate`). Signed in: "My Library", "Books you own, ready to read." | `send-otp`, `verify-otp` (gate only) | 📦 content; sign-in gate 🟡 |
| Account | `app/(tabs)/profile.tsx` | Signed out: the sign-in form (`LoginForm`), like the web, which never shows the dashboard to a guest. The tab is labelled "Sign in". Signed in: welcome text and "Overview" title (`dashboard` namespace), tab labelled "My account". Both states show a menu (`ProfileMenu`) with Favourites and My library. Signed in also shows Log out (`LogoutButton`, like the web `useLogout()`: no confirmation, clears token and `customer_id`, keeps the guest `session_id`, resets API caches, goes to Home). | `send-otp`, `verify-otp` | 🟡 sign-in works; dashboard content is still 📦. Not run on a device. |
| Stationery listing | `app/(tabs)/stationery.tsx` (Stationery tab) | `TcListingScreen rootSlug="stationery" cmsSlug="stationery" perPage={20}` | `get-category-products`, `get-cms-pages` | 🟡 not run on a device |
| Product details | `app/shop/[id].tsx`, `app/stationery/[id].tsx` → `src/components/catalog/ProductDetailScreen.tsx` | Back button, image, name, stock, price and compare-at price, SKU, description, Add to cart | `get-menu-items?id=`, `cart/add` | 🟡 basic version. No Hard / Soft copy picker, attributes or related items yet. Not run on a device. |
| Cart | `app/cart.tsx` → `src/components/cart/*` | Hard-copy and soft-copy carts, quantity stepper, remove, totals, send to parent on WhatsApp, go to checkout | `cart/get`, `cart/update`, `cart/remove` | 🟡 no promo code or soft-copy upsell. Not run on a device. |
| Checkout | `app/check-out.tsx` → `src/components/checkout/CheckoutScreen.tsx` | Delivery or pickup, address, branch, payment method, order summary, place order | `cart/get`, `get-customer`, `get-payment-methods`, `get-delivery-locations`, `/rest/v1/branches`, `customer-addresses`, `calculate-shipping`, `create-order`, `create-payment` | 🟡 guests are not sent to sign-in yet. Step 2 (soft copies) not built. Not run on a device. |
| Sign in | `app/sign-in.tsx` → `src/components/auth/LoginForm.tsx` | Close button, name + phone, then the 6-digit SMS code, resend after 120 s | `send-otp`, `verify-otp` | 🟡 not run on a device |
| Not found | `app/+not-found.tsx` | Not-found message and a link home | — | 🟡 |

All keys used on these screens exist in `en.json` and `ar.json`, so Arabic shows when the language is Arabic.

## Screen map: web → mobile

Every screen the web app has, and the mobile route that copies it. Web pages are in `../atlas/src/app/[locale]/`, and the parts they use are in `../atlas/src/components/`. Build the mobile screen from the same web page and components. When a screen changes, update its row here.

| # | Web page or part | Mobile route | Notes | Status |
|---|---|---|---|---|
| 1 | `(site)/page.tsx` (home) | `app/(tabs)/index.tsx` | `CmsScreen slug="home"` | 🟡 |
| 2 | `(site)/shop/page.tsx` | `app/(tabs)/shop.tsx` | `TcListingScreen` | 🟡 |
| 3 | `(site)/shop/[id]/page.tsx` | `app/shop/[id].tsx` | Book details, Hard / Soft copy picker, `components/product` | 🟡 basic `ProductDetailScreen`, no copy picker yet |
| 4 | `(site)/stationery/page.tsx` | `app/(tabs)/stationery.tsx` | `TcListingScreen rootSlug="stationery"` | 🟡 |
| 5 | `(site)/stationery/[id]/page.tsx` | `app/stationery/[id].tsx` | Same product screen as row 3 | 🟡 |
| 6 | `(site)/subjects/page.tsx` | `app/subjects.tsx` | | ⬜ |
| 7 | `(site)/teachers/page.tsx` | `app/teachers/index.tsx` | | ⬜ |
| 8 | `(site)/teachers/[id]/page.tsx` | `app/teachers/[id].tsx` | | ⬜ |
| 9 | `(site)/about/page.tsx` | `app/about.tsx` | `components/about` | ⬜ |
| 10 | `(site)/help/page.tsx` | `app/help.tsx` | `components/help` | ⬜ |
| 11 | `(site)/[...rest]/page.tsx` (404) | `app/+not-found.tsx` | | 🟡 |
| 12 | Navbar search (`components/shared/navbar`) | `app/search.tsx` | Search API, trending and recent | ⬜ |
| 13 | Track order dialog (`TrackOrderDialog.tsx`) | `app/track-order.tsx` | Guest tracking by order number | ⬜ |
| 14 | Sign-in dialog (`components/login`) | `app/sign-in.tsx` | Phone, then SMS code | 🟡 Built as `src/components/auth/LoginForm.tsx`, used by the Account tab (signed out) and by `app/sign-in.tsx` (closes on success). Both steps are on one screen, so there is no `app/verify.tsx`. Name + phone, then 6-digit code, 120 s resend timer, change number. On success: token in SecureStore, `customer_id` saved, guest `session_id` cleared, all API caches reset. Differences from the web: the phone check is simpler (no `libphonenumber-js`; numbers are turned into `+` format with Egypt `+20` as the default), and the privacy/terms links are left out because those screens do not exist yet. Not run on a device. |
| 15 | Cart (`components/cart`) | `app/cart.tsx` | Two carts (hard and soft), copy upsell, promo code, send to parent | 🟡 Built: hard and soft groups, quantity stepper, remove, delivery row, send to parent (WhatsApp), checkout button per group. Opened from the bag button (`CartButton`) in the product and listing headers. Not yet: copy upsell, promo code. Fixed 2026-12-21: the cart crashed with "undefined cannot be used as a constructor" because Hermes has no `Intl.PluralRules`. `src/i18n/icu.ts` now has built-in en/ar plural rules as a fallback. |
| 16 | `(checkout)/check-out/page.tsx` | `app/check-out.tsx` (`?type=hard\|soft&first=`) | `components/checkout` | 🟡 Built: contact (name, phone +20, email), saved or new address with city and zone, delivery fee from `calculate-shipping`, payment methods from the API, consent and e-book terms, summary and total, place order (`create-order`, then `create-payment` for online methods). When the cart has both copy types it shows the two-step notice and the user picks which goes first. Online payment opens the payment page in the system browser (`expo-web-browser` is not installed) and then goes to `/payment-result` (row 17, not built). Not yet: ExpressPay, admin fee, pending/remaining lines, copy upsell, coupon, highlight of blocking items, the step-2 "next" flow, the "within N days" delivery text. |
| 17 | `(site)/payment-result`, `(checkout)/payment-result/success` and `/faild` | `app/payment-result.tsx` | One screen with a success and a failed state, opened by deep link | ⬜ |
| 18 | `(dashboard)/profile/page.tsx` (overview) | `app/(tabs)/profile.tsx` | `Overview.tsx`, `DashboardNav.tsx` | 📦 |
| 19 | `(dashboard)/profile/account/page.tsx` | `app/account.tsx` | `AccountDetails.tsx`, delete account | ⬜ |
| 20 | `(dashboard)/profile/addresses/page.tsx` | `app/addresses.tsx` | `Addresses.tsx` | ⬜ |
| 21 | `(dashboard)/profile/favorites/page.tsx` | `app/favorites.tsx` | `LibraryAndFavorites.tsx` | 📦 |
| 22 | `(dashboard)/profile/library/page.tsx` | `app/library.tsx` | `LibraryAndFavorites.tsx` | 📦 |
| 23 | `(dashboard)/profile/orders/page.tsx` | `app/orders/index.tsx`, `app/orders/[id].tsx` | `OrderHistory.tsx`, `orders.tsx` | ⬜ |
| 24 | `(dashboard)/profile/rewards/page.tsx` | `app/rewards.tsx` | `rewards.tsx` | ⬜ |
| 25 | None on the web | `app/reader/[id].tsx` | E-book reader for the Library. Ask the owner how e-books open before starting. | ⬜ |

The route names are a plan. If you need a different one, change it here and in [FLOW.md](FLOW.md) in the same change.

## Components (`src/components`)

| Component | Use | Status |
|---|---|---|
| `Button` | Primary and secondary buttons | 🟡 used by checkout. Crash on load fixed. |
| `Card` | Box with shadow | 🟡 not used |
| `Image` | Wrapper around `expo-image` | 🟡 not used |
| `Input` | Text field with label and error | 🟡 used by checkout |
| `ProductCard` | Product tile for lists | 🟡 not used |
| `Toast` | Short message | 🟡 used by checkout and sign-in. Hook order fixed. |
| `auth/LoginForm` | Phone + SMS code sign-in form | 🟡 used by the Profile tab and `/sign-in` |
| `cart/*` | `CartButton`, `CartGroup`, `CartLine` | 🟡 used by `/cart` |
| `checkout/*` | `CheckoutScreen`, `useCheckoutForm` | 🟡 used by `/check-out` |
| `ProfileMenu` | Favourites and My library links | 🟡 used by the Profile tab |
| `BackHeader` | Back button and title | 🟡 used by stack screens |
