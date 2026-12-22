# Atlas Mobile: Screen Progress

Each screen in the app and what is done. The web's [PROGRESS-UI.md](../../atlas/docs/PROGRESS-UI.md) shows the finished web screens to copy from.
See also: [FLOW.md](FLOW.md) · [PROGRESS-API.md](PROGRESS-API.md)

**Last checked:** 2026-12-22 (Cairo). Checked by reading the code, not by running the app.

**Legend:** ✅ wired and seen working · 🟡 wired, not tested end to end · 🔌 needs the store or TheCoins · 📦 still fixed in the code · ⬜ not started

## Summary

Home, Book Shop, Stationery and the product page load real store data. Cart (`/cart`), checkout (`/check-out`) and sign-in (Profile tab and `/sign-in`) are built. Favourites and My library moved from the tab bar to a menu on the Profile tab; both need sign-in (like the web). Favourites shows the saved products; My library shows the books the customer owns. Screens use NativeWind `className`. Nothing has been run on a device yet: the checks so far are `tsc`, `eslint` and `expo export --platform android`.

## Existing screens

| Screen | File | What it shows now | Data | Status |
|---|---|---|---|---|
| Root layout | `app/_layout.tsx` | Redux Provider, i18n provider, Stack | — | 🟡 `PersistGate`, `global.css`, saved language. Not run on a device. |
| Tabs | `app/(tabs)/_layout.tsx` | 4 tabs with Ionicons: Home, Book Shop, Stationery, Profile | — | 🟡 tab titles from the `nav` namespace. The `shop` tab is named "Book Shop" (`links.bookShop`), not Cart. Favourites and Library are no longer tabs. |
| Home | `app/(tabs)/index.tsx` | `CmsScreen slug="home"`: the CMS page's widgets (hero, rails, subjects), pull to refresh, retry. A hero slide with no image shows local fallback art (`assets/images/banner/`). A subject card with no store image shows the web's design icon, matched by the English name (`assets/images/subjects/`, `src/lib/thecoins/subjectIcons.ts`). If no name matches, it shows the biology icon. A floating cart button (`CartButton`, with the cart count) sits at the bottom end of the screen and stays in place while the page scrolls. Fixed 2026-12-22: a quick double tap on a card, banner or the cart button opened the screen twice. Every button or tap that opens a new screen in the app now uses `pushOnce` (`src/lib/navigation.ts`), which ignores another push within 800 ms. Use `pushOnce`, not `router.push`, for new buttons. Also fixed in `app/orders/index.tsx`: `onRefresh={refetch}` failed `tsc`, and it is now `() => void refetch()`. | `get-cms-pages`, catalog index, `cart/get` | 🟡 not run on a device |
| Shop (Book Shop listing) | `app/(tabs)/shop.tsx` → `src/components/catalog/TcListingScreen.tsx` | Search, title, result count, sort chips, filter sheet (`FilterSheet.tsx`) built from the API's `filters[]` plus Format and Teacher groups, a 2-column grid of book or stationery cards, pagination, then the CMS page `shop`. Turns old `?format=` and `?category=soft-copy` links into `?sale_option=`. Any change to search, sort, filters or page scrolls the list back to the top. Book card images use `contain` (whole book shown, not cropped), as the owner asked; the web uses `object-cover`. Every book and stationery card has the same height, as the owner asked: each text row has a fixed height and stays in place (empty) when the product has no board, teacher, chips or stock line, and the title always takes 2 lines (`BookCardView`, `StationeryCardView`). This applies to the Home rails and the listing grid. | `get-category-products`, product attributes, `get-vendors`, `get-cms-pages` | 🟡 not run on a device. Cards open `/shop/[id]` or `/stationery/[id]`. Shows **books only** (all root categories except Stationery, pen & pencil and the two uncategorized ones), as the owner asked. This differs from the web `/shop`, which is store-wide. Search stays store-wide, because search on a parent category misses its sub-category products. |
| Favourites | `app/favorites.tsx` (opened from the Profile menu) | Back header "My Favorite Lists" (`dashboard.favorites.title`). Signed out: the sign-in form (`SignInGate`), like the web "Sign-in required". Signed in: the saved products in a 2-column grid of book and stationery cards (FlashList), in saved order; ids the store no longer has are skipped, like the web. Empty: heart icon, text and a "Browse books" button to `/shop`. Tapping a card's heart removes it and the list refreshes. | `customer-favorites` (GET), catalog index (`useCatalogIndex`) | ✅ built; not run on a device |
| Library | `app/library.tsx` (opened from the Profile menu) | Back header "My Library" (`dashboard.library.title`). Signed out: the guest prompt from `SignedInScreen`. Signed in: one card per book from owned orders (`src/lib/library.ts`, a port of the web `lib/library.ts`: paid, delivered or completed orders, not cancelled or refunded; soft copies only; newest purchase first). Each card shows the cover (contain), syllabus and edition tags, title, teacher and "Bought {date}", and under it the hint to read in the Sanuza app (`library.appHint`). Tapping the cover or title opens the book. Empty: icon, text and "Browse books" to `/shop`. Load error: retry. Pull to refresh. | `get-orders`, catalog index (`useCatalogIndex`) | ✅ built; not run on a device. No reader yet (row 25). |
| Account | `app/(tabs)/profile.tsx` | Signed out: the sign-in form (`LoginForm`), like the web, which never shows the dashboard to a guest. The tab is labelled "Sign in". Signed in: "Welcome! {first name}" from `get-customer` (falls back to "Welcome!", like the web `DashboardTopBar`) and the "Overview" title (`dashboard` namespace), tab labelled "My account". Only signed in shows the menu (`ProfileMenu`), in the web `DashboardNav` order: Account details, My library, Favorites, Order History, My Rewards, Saved addresses. Changed 2026-12-22: the Order tracking row was replaced by Order History. Guests still track orders from `app/track-order.tsx`. Signed in also shows Log out (`LogoutButton`, like the web `useLogout()`: no confirmation, clears token and `customer_id`, keeps the guest `session_id`, resets API caches, goes to Home). | `send-otp`, `verify-otp`, `get-customer` | 🟡 sign-in works; dashboard content is still 📦. Not run on a device. |
| Stationery listing | `app/(tabs)/stationery.tsx` (Stationery tab) | `TcListingScreen rootSlug="stationery" cmsSlug="stationery" perPage={20}`. Stationery card images use the same 3:4 `contain` frame as the book cards. | `get-category-products`, `get-cms-pages` | 🟡 not run on a device |
| Product details | `app/shop/[id].tsx`, `app/stationery/[id].tsx` → `src/components/catalog/ProductDetailScreen.tsx` | Back button, image (`contain` in a 3:4 framed box with padding and a border, so the whole image shows with space around it, as the owner asked), name, stock, price and compare-at price, SKU, description, Add to cart | `get-menu-items?id=`, `cart/add` | 🟡 basic version. No Hard / Soft copy picker, attributes or related items yet. Not run on a device. |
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
| 12 | Navbar search (`components/shared/navbar`, `HeaderSearch`, `SearchPanel`) | `app/(tabs)/search.tsx` → `SearchScreen` + `SearchPanel` | Search tab. Typing opens a suggestions list (products from `get-category-products?q=&per_page=6`). The listing search bars open the same list. Empty box shows recent searches (can be removed) and category chips. Submit goes to `/shop?q=`. No trending list yet, because `storefront-search` is not checked. The old untracked `app/search.tsx` was removed (it clashed with the tab route). Not run on a device. | 🟡 |
| 13 | Track order dialog (`TrackOrderDialog.tsx`) | `app/track-order.tsx` | Guest tracking by order number | ⬜ |
| 14 | Sign-in dialog (`components/login`) | `app/sign-in.tsx` | Phone, then SMS code | 🟡 Built as `src/components/auth/LoginForm.tsx`, used by the Account tab (signed out) and by `app/sign-in.tsx` (closes on success). Both steps are on one screen, so there is no `app/verify.tsx`. Name + phone, then 6-digit code, 120 s resend timer, change number. On success: token in SecureStore, `customer_id` saved, guest `session_id` cleared, all API caches reset. Differences from the web: the phone check is simpler (no `libphonenumber-js`; numbers are turned into `+` format with Egypt `+20` as the default), and the privacy/terms links are left out because those screens do not exist yet. Not run on a device. |
| 15 | Cart (`components/cart`) | `app/cart.tsx` | Two carts (hard and soft), copy upsell, promo code, send to parent | 🟡 Built: hard and soft groups, quantity stepper, remove, delivery row, send to parent (WhatsApp), checkout button per group. Opened from the bag button (`CartButton`) in the product and listing headers. Not yet: copy upsell, promo code. Fixed 2026-12-21: the cart crashed with "undefined cannot be used as a constructor" because Hermes has no `Intl.PluralRules`. `src/i18n/icu.ts` now has built-in en/ar plural rules as a fallback. |
| 16 | `(checkout)/check-out/page.tsx` | `app/check-out.tsx` (`?type=hard\|soft&first=`) | `components/checkout` | 🟡 Built: contact (name, phone +20, email), saved or new address with city and zone, delivery fee from `calculate-shipping`, payment methods from the API, consent and e-book terms, summary and total, place order (`create-order`, then `create-payment` for online methods). When the cart has both copy types it shows the two-step notice and the user picks which goes first. Online payment opens the payment page in the system browser (`expo-web-browser` is not installed) and then goes to `/payment-result` (row 17, not built). Not yet: ExpressPay, admin fee, pending/remaining lines, copy upsell, coupon, highlight of blocking items, the step-2 "next" flow, the "within N days" delivery text. |
| 17 | `(site)/payment-result`, `(checkout)/payment-result/success` and `/faild` | `app/payment-result.tsx` | One screen with a success and a failed state, opened by deep link | ⬜ |
| 18 | `(dashboard)/profile/page.tsx` (overview) | `app/(tabs)/profile.tsx` | `Overview.tsx`, `DashboardNav.tsx` | 📦 |
| 19 | `(dashboard)/profile/account/page.tsx` | `app/account.tsx` | `AccountDetails.tsx`, delete account | ✅ Built: profile info (name, phone, email), profile photo placeholder (expo-image-picker not installed), save changes form with validation, sign-in button links to `/sign-in`, signed-in state shows customer data from `get-customer` API. Avatar upload shows message requiring expo-image-picker installation. Logout button logs out and resets all API caches. 2026-12-22 |
| 20 | `(dashboard)/profile/addresses/page.tsx` | `app/addresses.tsx` | `Addresses.tsx` | ✅ 2026-12-22. Add/edit sheet: moves up above the keyboard (`KeyboardAvoidingView` padding on iOS only; on Android the modal window resizes itself, and the translucent bar flags are off so it does not move twice), scrolls when it is tall, pads for the bottom safe area. Tapping outside hides the keyboard first, then a second tap closes the sheet. A tap within 0.6 s of the keyboard closing is ignored, so it cannot close the sheet by mistake. Opening the city or zone list hides the keyboard. Not run on a device. |
| 21 | `(dashboard)/profile/favorites/page.tsx` | `app/favorites.tsx` | `LibraryAndFavorites.tsx` (`Favorites()`) | ✅ |
| 22 | `(dashboard)/profile/library/page.tsx` | `app/library.tsx` | `LibraryAndFavorites.tsx` | ✅ |
| 23 | `(dashboard)/profile/orders/page.tsx` | `app/orders/index.tsx`, `app/orders/[id].tsx` | `OrderHistory.tsx`, `orders.tsx` | ✅ 2026-12-22. List: status tabs with counts, "Newest first", status badge, outline Invoice button, filled View order button. Detail (like the web order modal, as a pushed screen with a back header): check header with order ID and date, 4-step progress card, items, payment method, total, optional invoice. Return or cancel is not built. Signed in only (`SignedInScreen`). Not run on a device. |
| 24 | `(dashboard)/profile/rewards/page.tsx` | `app/rewards.tsx` | `rewards.tsx` | 🟡 2026-12-22. Points card, next reward or tier progress, points activity (all / earned / spent), rewards activity (all / active / redeemed) with coupon codes. Tap a code to copy it (`expo-clipboard`, like the web `CopyCode`): the icon turns into a check and "Code copied" shows for 2 seconds. Signed in only. Not run on a device. |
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
| `ProfileMenu` | Signed-in links like the web `DashboardNav`: account, library, favorites, orders, rewards, addresses | 🟡 used by the Profile tab (signed in only) |
| `FavoriteButton` | Heart on book cards, stationery cards and the product image. Adds or removes the product with `customer-favorites` (`useFavorites`). Shows **only when signed in**; guests see nothing (the web shows a sign-in popup instead). | 🟡 not run on a device |
| `BackHeader` | Back button and title | 🟡 used by stack screens |
