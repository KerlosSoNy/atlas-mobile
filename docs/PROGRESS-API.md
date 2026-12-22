# Atlas Mobile: API Progress

How the app talks to TheCoins, every endpoint defined in the RTK Query slices, what is missing compared with the web, and known issues. The web's [PROGRESS-API.md](../../atlas/docs/PROGRESS-API.md) and [THECOINS.md](../../atlas/docs/THECOINS.md) describe the same backend in more detail.
See also: [SETUP.md](SETUP.md) · [PROGRESS-UI.md](PROGRESS-UI.md)

**Last checked:** 2026-12-22 (Cairo). Checked by reading the code. No call was made against the live API from the app.

**Legend:** ✅ wired and seen working · 🟡 wired, not tested end to end · 🔌 needs the store or TheCoins · 📦 still fixed in the code · ⬜ not started

## Setup

- **Base URL:** `EXPO_PUBLIC_API_URL`. Paths are TheCoins Supabase paths: `/functions/v1/<name>` for edge functions and `/rest/v1/<table>` for tables. The value must be the TheCoins base the web uses, not `https://api.atlas.com.eg`.
- **Shared query:** `src/redux/baseQuery.ts`. On every request it adds:

| Header / field | Value | Source |
|---|---|---|
| `Authorization` | `Bearer <token>` | `expo-secure-store` key `access_token`, read once and kept in memory. Not sent when the saved expiry (`access_token_expires_at`) has passed. Not sent to `/rest/` URLs. |
| `apikey` | Public API key | `EXPO_PUBLIC_API_KEY` |
| `tenant_id` | Store ID | `EXPO_PUBLIC_TENANT_ID` |
| `Accept-Language` | `en` or `ar` | `i18n.language`, after the saved `app_locale` has loaded (default `en`) |
| `session_id` (body) | Guest cart session | AsyncStorage key `session_id`. Added to POST/PUT/DELETE bodies, including FormData, for guests. FormData is copied first, so the caller's object is not changed. |

- **Signed out by the server:** when a signed-in request to `/functions/` gets a 401, or the saved token has expired, `baseQuery` removes the token and `customer_id` (the guest `session_id` stays). The handler in `app/_layout.tsx` then resets every API cache and goes Home, the same as Log out. The web has no such check; this is a mobile addition.
- **Store:** `src/redux/store.ts` keeps the 13 APIs below in one `apiSlices` list. Reducers (`combineSlices`), middlewares and `resetAllApiState` all come from that list. redux-persist runs with an empty whitelist, so it saves nothing yet.
- **Session helpers:** `src/lib/sessionStorage.ts` (token, refresh token, session ID, customer ID) and `src/lib/acquisition.ts` (UTM values).

## Endpoints by slice

All endpoints are 🟡: defined, and none is tested against the live API from the app yet. Screens now call the cart, checkout, catalog, CMS, product and auth endpoints.

| Slice | Endpoint | Method | Use |
|---|---|---|---|
| Addresses | `customer-addresses` | GET / POST / PUT / DELETE `?id=` | Saved addresses. POST/PUT body (`AddressPayload`, same as the web): `label`, `address`, `building_number`, `floor`, `apartment`, `is_default`, `delivery_zone_id`, `zone_id`, `delivery_sub_zone_id`/`sub_zone_id` (`null`). PUT adds `id`. |
| Addresses | `get-delivery-locations` | GET | Governorates and zones |
| Branches | `rest/v1/branches` | GET | Branch table |
| Branches | `get-public-branches` | GET | Public branch list |
| Cart | `cart/get`, `cart/add`, `cart/update`, `cart/remove`, `cart/clear` | GET / POST | Cart. `add` sends the copy type as modifiers. |
| Cart | `rest/v1/smart_campaigns` | GET | Campaigns |
| Cart | `apply-cart-campaigns` | POST | Apply campaigns to the cart |
| Cart | `calculate-shipping` | POST | Delivery fee |
| Customer | `customer-favorites` | GET / POST / DELETE | Favourites. Used by `FavoriteButton` and the `/favorites` screen through `src/hooks/useFavorites.ts` (signed in only). The screen turns the ids into cards with the catalog index; no extra endpoint. |
| Customer | `get-customer-tier` | GET | Loyalty tier. Used by `app/rewards.tsx`. |
| Customer | `get-loyalty-transactions` | GET | Points history and coupons (`gift_card`). Used by `app/rewards.tsx`. |
| Customer | `rest/v1/rewards` | GET | Rewards. Used by `app/rewards.tsx` for the next reward when there is no next tier. |
| Home | `get-cms-pages?slug=` | GET | CMS page sections |
| Navbar | `get-navigation-menu?location=` | GET | Menus |
| Navbar | `get-product-attributes` | GET | Product attributes |
| Order | `get-orders` | GET | Order list with paging and status filter. Plain GET with no body; `customer_id` goes in the query string, like the web's `appendCustomerIdParam`. (A body on GET made React Native's fetch throw, so order history never loaded.) Used by `app/orders/index.tsx`. `app/orders/[id].tsx` reads the order from this cached list first. |
| Order | `get-orders?order_id=` | GET | Track one order. `app/orders/[id].tsx` falls back to it when the order is not in the cached list. Plain GET; `customer_id` is in the query string. |
| Order | `create-order` | POST | Place an order |
| Order | `get-orders` (return/cancel) | POST | Return or cancel. Check: the web uses a different endpoint for this. |
| Payment | `get-payment-methods` | GET | Payment methods |
| Payment | `create-payment` | POST | Start online payment |
| Products | `get-menu-items?id=` | GET | Product details (`useGetMenuItemQuery`, first item of `data`) |
| Profile | `get-customer` | GET | Profile |
| Profile | `update-customer-profile` | POST | Edit profile, remove avatar |
| Profile | `upload-avatar` | POST (JSON `{ image_base64 }`, a full `data:image/...;base64,` URL, like the web) | Avatar |
| Profile | `delete-account` | POST | Delete account |
| Search | `storefront-search` (`action`: `search`, `trending`, `recent`) | POST | Search. `SearchSlice` uses the shared normalizer in `src/lib/searchQuery.ts`. Not used by a screen yet: the search suggestions use `get-category-products?q=&per_page=6`. |

## Missing compared with the web

| Endpoint | Needed for | Status |
|---|---|---|
| `send-otp`, `verify-otp` | Sign in. `AuthSlice` (`useSendOtpMutation`, `useVerifyOtpMutation`), used by `LoginForm`. Not called against the live API from the app yet. | 🟡 |
| `get-category-products` | Category listing and filters. `CatalogSlice` uses it. The Book Shop sends a comma-separated `category_id` (all book roots, without Stationery, pen-amp-pencil, uncategorized, uncategorized-2); then the response `category` is an array, so the app ignores it. Search on a parent category misses its sub-category products, so search runs store-wide unless a sub-category is chosen. | 🟡 |
| `get-vendors` | Vendor directory (if the store uses vendors) | ⬜ |
| Cart promo code endpoints | Promo codes | ⬜ |
| `check-cart-payment-campaign` | Payment-method offers | ⬜ |
| `upload-payment-receipt` | Bank transfer receipt | ⬜ |
| Owned e-books | Library tab | ⬜ check with TheCoins which endpoint the web uses |

## Known issues

| # | Issue | Effect |
|---|---|---|
| 1 | ~~API middlewares not added to the store~~ | Fixed 2026-12-21 |
| 2 | ~~Wrong default base URL and tenant~~ | Fixed 2026-12-21: values come from `.env` through `src/config/env.ts`, with no fallbacks |
| 3 | ~~No auth flow~~ | Fixed 2026-12-21: sign-in with `send-otp` and `verify-otp` (`LoginForm`). Not tested live. |
| 4 | Backend issues B1–B11 from the web docs also apply here, for example B8: `get-orders` lists all orders without sign-in. See the web [PROGRESS-API.md](../../atlas/docs/PROGRESS-API.md). | Do not depend on `get-orders` for access control; report to TheCoins |
| 5 | Types in `src/types/index.ts` were written by hand and not checked against real responses | Fields may be missing or named differently |

## Fixed 2026-12-21

- `baseQuery.ts` now awaits query args. Slices with `async query()` (cart, orders, profile...) used to pass a Promise as the request, so those calls could not work.
- Profile avatar upload sends `image_base64`, the field the API expects.
- `OrderSlice`: `getCustomerId()` returns `undefined`, not `null`, when there is no customer.
- Calculate shipping no longer reads an unused customer ID.

- Guest add to cart: `baseQuery` creates the `session_id` if it is missing (`getOrCreateSessionId`) and puts it in the body. `CartSlice` sends `customer_id` as `undefined` for guests, not `null`.

- `CartSlice` also exports `useLazyGetCartQuery` (used by `usePendingCart` to read a fresh cart before adding lines back). Checkout and `/payment-result` call `CartSlice.util.invalidateTags(['Cart'])` after an order, because TheCoins empties the cart on `create-order`.
- `CartSlice` exports `CartItem` and `CartResponse`. `CartItem` now has optional `price` and `variations` (copy type). These two fields are not yet checked against a real `cart/get` response.

None of these were tested against the live API yet.
- 2026-12-22: `baseQuery` auth fixes. The token and its expiry are read from SecureStore once and kept in memory. `useIsSignedIn()` uses one shared state for the whole app. A 401 from a function, or an expired token, signs the user out (see "Signed out by the server" above). FormData bodies are copied before `session_id` is added. `Accept-Language` comes from `i18n.language`. Sign-in now saves `session.expiresAt` from `verify-otp`.
- 2026-12-22: `get-customer` returns `name` and `phone` (not `full_name` / `phone_number`). The `Customer` type, Profile tab, checkout and Account screen now use `name` and `phone`. `update-customer-profile` gets `{ name, email }`, with `email: null` when empty, like the web.
- 2026-12-22: `ProfileSlice` no longer adds `?tenant_id=` to its URLs (`get-customer`, `update-customer-profile`, `upload-avatar`, `delete-account`), to match the web `ProfileSlice`. `baseQuery` already sends the `tenant_id` header.
- 2026-12-22: Types cleanup. `src/types/index.ts` keeps only customer, address, loyalty and delivery types. Removed unused types: `Locale`, `Direction`, `CopyType` (it did not match `@/lib/copyType`), `Product`, `CartItem`, `Order`, `Branch`, `Category`, `Banner`, `Subject`, `Book`, `ProductMenuItem`. `ProductsSlice` now returns `TcProduct`. The unused `ProductCard` component, the only user of `Product`, was deleted.
- 2026-12-22: `app/rewards.tsx` reads `next_tier` from `get-customer-tier` and `gift_card.is_fully_used` from `get-loyalty-transactions`, like the web. Neither field is in `src/types/index.ts` yet; check them against a real response. Points come from `customer.loyalty_points` in `get-customer`.
- 2026-12-22: `createOrder` keeps the web's `ORD-<Date.now()>-<number>` format for `order_number`, but the number now comes from `expo-crypto` (`getRandomValues`) instead of `Math.random`. The web still uses `Math.random`. No other change to the request.
- 2026-12-21: the checkout screen uses `get-payment-methods`, `get-delivery-locations`, `get-public-branches`, `customer-addresses`, `calculate-shipping`, `create-order` and `create-payment`. `PaymentSlice.ts` now exports its `PaymentMethod` type (type only, no behaviour change). The `AddressesSlice` and `Address` types were fixed earlier to match the real response.
