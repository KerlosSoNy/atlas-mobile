# Atlas Mobile: Navigation and User Flows

How the app is organised and how a user moves through it. The web's [FLOW.md](../../atlas/docs/FLOW.md) describes the same journeys for the browser.
See also: [FEATURES.md](FEATURES.md) · [PROGRESS-UI.md](PROGRESS-UI.md)

**Last checked:** 2026-12-21 (Cairo)

## Navigation today

```
Root Stack (app/_layout.tsx)  — headers hidden, slide from bottom
├── (tabs)                    — bottom tabs, active colour #007AFF
│   ├── index      Home        (home icon)
│   ├── shop       Book Shop listing, books only (bag icon)
│   ├── stationery Stationery listing (pencil icon)
│   └── profile    Sign-in form (signed out) or account + menu (signed in) (person icon)
├── shop/[id]                 — book details, from the listing
├── stationery/[id]           — stationery details, from the listing
├── cart                     — from the bag button
├── check-out                — from a cart's checkout button
├── sign-in                  — sign-in form with a close button
├── favorites                — from the Profile menu
├── library                  — from the Profile menu
└── +not-found               — fade
```

The `shop` tab shows the Book Shop listing (`TcListingScreen`). The cart is its own screen, `app/cart.tsx`. It opens from the bag button in the product and listing headers.

## Screens: built and planned

The full list, with the web page each screen copies and its status, is the screen map in [PROGRESS-UI.md](PROGRESS-UI.md#screen-map-web--mobile). The table below shows only where each screen is opened from.

| Route | Screen | Opened from |
|---|---|---|
| `/sign-in` | Phone number, then SMS code (built) | Checkout (not wired yet). The Profile tab, Favourites and My library show the same form in place (`SignInGate`) when signed out. |
| `/category/[slug]` | Category listing with filters | Home, menu |
| `/shop/[id]` and `/stationery/[id]` | Product details (`ProductDetailScreen`, built) | Listing, home rails |
| `/search` | Search with trending and recent | Home search bar |
| `/check-out?type=hard\|soft` | Contact, address, delivery, payment (built, step 1) | Cart |
| `/payment-result` | Result after online payment (deep link) | Payment browser |
| `/orders` and `/orders/[id]` | Order list and tracking | Account |
| `/addresses` | Saved addresses | Account, checkout |
| `/rewards` | Tier, points, rewards | Account |
| `/reader/[id]` | E-book reader | Library |
| `/cart` | Two carts (hard and soft, built) | Header cart icon, product page |
| `/stationery` | Stationery listing (built) | Home, menu |
| `/subjects` | Subjects | Home, menu |
| `/teachers` and `/teachers/[id]` | Teacher list and teacher page | Home, menu, product page |
| `/about` and `/help` | About and help pages | Account, menu |
| `/track-order` | Track an order without signing in | Menu, account |
| `/account` | Account details, delete account | Account |

## Main journeys

### 1. Browse and buy (guest)
1. Open the app. Home shows CMS sections, categories and e-books.
2. Search or open a category, then open a product.
3. Pick Hard Copy or Soft Copy and add it to the cart. A guest `session_id` is created and kept in AsyncStorage.
4. Tap the bag button (it shows the book count). Hard and soft items are shown as two carts. Change the quantity, remove a line, or send the cart to a parent on WhatsApp.
5. Tap the checkout button of one cart (`/check-out?type=`). The checkout screen opens (🟡). Checkout does not open sign-in yet: the web asks for phone + SMS code here, and `/sign-in` is now ready for it. The guest cart moves to the customer.

### 2. Checkout
1. **Hard copies first:** choose an address and governorate, see the delivery fee (free over 1000 EGP), choose cash on delivery (Egypt only) or online payment, place the order.
2. **Then soft copies:** online payment only. GCC customers only see this step.
3. Online payment opens the payment page in the system browser (the app has no in-app browser package). It returns to `/payment-result` by deep link.
4. Option at any step: send the cart to a parent on WhatsApp.

### 3. After the order
- Account → Orders: list, details, status tracking, return or cancel.
- Library: soft copies the customer bought, with the reader and up to 2 prints.
- Account → Rewards: tier and points earned from orders.

### Log out
- Account tab (signed in) → Log out. Same as the web `useLogout()`: no confirmation; the token and `customer_id` are removed, the guest `session_id` stays, every API cache is reset, and the app goes to Home. The tab turns back into "Sign in".

### 4. Language
- The app starts in the device language (English or Arabic). Arabic turns on right-to-left layout, which needs an app restart.
