# Atlas Mobile: Features

What the mobile app must do. The business rules are the same as the web store's, because both use the same TheCoins store. The web's [FEATURES.md](../../atlas/docs/FEATURES.md) is the source of truth; this page lists them for mobile and adds the mobile-only points.
See also: [FLOW.md](FLOW.md) · [PROGRESS-UI.md](PROGRESS-UI.md) · [PROGRESS-API.md](PROGRESS-API.md)

**Last checked:** 2026-12-22 (Cairo)

**Legend:** ✅ wired and seen working · 🟡 wired, not tested end to end · 🔌 needs the store or TheCoins · 📦 still fixed in the code · ⬜ not started

## The store

- Store name: **Sanuza** (since 2026-12-08; before that "Atlas Book Shop"). Web: https://atlasbookshopwebsite.o-projects.cloud
- It sells school books and e-books. Most products come as a **Hard Copy** (printed, delivered) and a **Soft Copy** (e-book).
- Languages: English and Arabic (RTL).

## Shared business rules

| Rule | What it means for mobile | Status |
|---|---|---|
| Copy type | Hard Copy and Soft Copy are sent to the cart as product modifiers. The product screen must let the user pick one. | ⬜ (cart `add` accepts modifiers 🟡) |
| Two carts | Hard copies and soft copies are kept and checked out separately. | 🟡 cart screen splits them |
| Two-step checkout | The user pays for the hard copies first, then the soft copies. | 🟡 step 1 only |
| Delivery fee | From 50 EGP, depending on the governorate (27 zones). Free over 1000 EGP. Calculated by `calculate-shipping`. | 🟡 used by checkout |
| Payment | Cash on delivery for hard copies, in Egypt only. Soft copies are paid online. | 🟡 used by checkout |
| GCC customers | Can buy soft copies only, paid online. | ⬜ |
| Send to parent | Share the cart or order with a parent on WhatsApp so they can pay. On mobile, use the share sheet or a `whatsapp://` link. | 🟡 cart only |
| E-book prints | Each e-book can be printed 2 times. | ⬜ |
| Rewards | Loyalty tier, points history and rewards. | 🟡 endpoints only |
| Guest cart | A guest has a cart `session_id`. After sign-in the cart belongs to the customer. | 🟡 `session_id` is sent by `baseQuery` |

## Feature list

| Area | Feature | Status |
|---|---|---|
| Account | Sign in with phone number and SMS code (`send-otp`, `verify-otp`) | 🟡 screen built, not tested live |
| Account | Profile: view, edit, avatar upload and removal, delete account | 🟡 endpoints only |
| Account | Saved addresses | 🟡 endpoints only |
| Catalog | Home page from CMS (`get-cms-pages`) | 🟡 Home renders the CMS page |
| Catalog | Menu and categories (`get-navigation-menu`) | 🟡 endpoint only |
| Catalog | Category listing with filters (`get-category-products`) | 🟡 shop and stationery listings |
| Catalog | Product details (`get-menu-items`) | 🟡 basic screen |
| Catalog | Search, trending, recent searches | 🟡 endpoint only |
| Catalog | Favourites | ✅ heart button (signed in only) and the `/favorites` list screen |
| Cart | Add, update, remove, clear, campaigns, shipping | 🟡 cart screen |
| Cart | Promo codes | ⬜ no endpoint |
| Checkout | Create order, payment methods, online payment | 🟡 checkout screen |
| Checkout | Upload a payment receipt (bank transfer) | ⬜ no endpoint |
| Orders | Order list, details, tracking, return/cancel | 🟡 endpoints only (see known issues) |
| Library | E-books the customer owns, reader, print | ⬜ |
| Branches | Store branches list | 🟡 endpoints only |

## Mobile-only points

- Keep the access token in `expo-secure-store`, not AsyncStorage.
- Online payment opens in an in-app browser (`expo-web-browser`) and returns by deep link to the order result screen.
- The app needs deep links for product, category and order pages so shared links and payment returns open the right screen.
- Push notifications for order status are planned but not designed.
