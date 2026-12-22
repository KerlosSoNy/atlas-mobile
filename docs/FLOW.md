# Atlas Mobile: Navigation and User Flows

How the app is organised and how a user moves through it. The web's [FLOW.md](../../atlas/docs/FLOW.md) describes the same journeys for the browser.
See also: [FEATURES.md](FEATURES.md) · [PROGRESS-UI.md](PROGRESS-UI.md)

**Last checked:** 2026-12-22 (Cairo)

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
| `/sign-in` | Phone number (any country, picked from a list), then SMS code (built) | Checkout (not wired yet). The Profile tab, Favourites and My library show the same form in place (`SignInGate`) when signed out. |
| `/category/[slug]` | Category listing with filters | Home, menu |
| `/shop/[id]` and `/stationery/[id]` | Product details (`ProductDetailScreen`, built) | Listing, home rails |
| `/search` | Search screen (hidden tab): suggestions while typing, recent searches, category chips. Submit opens `/shop?q=`. | Search icon on Home. The Book Shop and Stationery search bars show the same suggestions; submitting from Stationery opens `/shop?q=` (store-wide results). |
| `/check-out?type=hard\|soft` | Contact, address, delivery, payment (built, step 1) | Cart |
| `/payment-result` | Order result after placing an order (cash or online) | Checkout, payment browser |
| `/orders` and `/orders/[id]` | Order list and tracking | Account, Track order tab (signed in) |
| `/track` | Track order tab: order list when signed in, order-number form for guests | Tab bar |
| `/addresses` | Saved addresses: add, edit, delete, set default (label, address, city, building, floor, apartment) | Account, checkout |
| `/rewards` | Tier, points, rewards | Account |
| `/reader/[id]` | E-book reader | Library |
| `/cart` | Two carts (hard and soft, built) | Header cart icon, product page |
| `/stationery` | Stationery listing (built) | Home, menu |
| `/subjects` | Subjects | Home, menu |
| `/teachers` and `/teachers/[id]` | Teacher list and teacher page | Home, menu, product page |
| `/about` and `/help` | About and help pages | Account, menu |
| `/track-order` | Track an order without signing in (same form as the tab guest view) | Payment result "Track my order" |
| `/account` | Account details, delete account | Account |

## Main journeys

### 1. Browse and buy (guest)
1. Open the app. Home shows CMS sections, categories and e-books.
2. Search or open a category, then open a product.
3. Pick Hard Copy or Soft Copy and add it to the cart. A guest `session_id` is created and kept in AsyncStorage.
4. Tap the bag button (it shows the book count). Hard and soft items are shown as two carts. Change the quantity, remove a line, or send the cart to a parent on WhatsApp.
5. Tap the checkout button of one cart (`/check-out?type=`). The checkout screen opens (🟡). Checkout does not open sign-in yet: the web asks for phone + SMS code here, and `/sign-in` is now ready for it. The guest cart moves to the customer.

### 2. Checkout
1. **Hard copies first:** choose an address (the default saved address is selected first, otherwise the first saved one) and governorate, see the delivery fee (free over 1000 EGP), choose cash on delivery (Egypt only) or online payment, place the order.
2. **Then soft copies:** online payment only. GCC customers only see this step.
3. Online payment opens the payment page in the system browser (the app has no in-app browser package). It returns to `/payment-result` by deep link. Cash on delivery goes to `/payment-result` straight away. The screen re-checks an unpaid online order every 3 s for 60 s.
4. After the order: TheCoins empties the whole server cart. The app refreshes the cart badge and cart screen at once. If the order held only part of the cart (one copy type), the lines left out are saved first (`pending_cart`) and added back when `/payment-result` shows confirmed or failed, the same as the web.
5. Option at any step: send the cart to a parent on WhatsApp.

### 3. After the order
- Account → Order History (`/orders`): status tabs, order cards, View order opens `/orders/[id]` with the progress steps, items and total. Return or cancel is not built yet.
- Library: soft copies the customer bought, with the reader and up to 2 prints.
- Account → My Rewards (`/rewards`): available points, progress to the next tier or reward, points activity and coupon codes.

### Favourites
- Signed in only: a heart shows on book cards, stationery cards and the product image. Tap adds the product to favourites, tap again removes it (`customer-favorites`). Guests see no heart, unlike the web's sign-in popup.
- Profile menu → Favorites → `/favorites`: the saved products as a 2-column grid. Tap a card to open the product. Tap its heart to remove it; the list refreshes. Empty list: "Browse books" opens the Book Shop (`/shop`). Signed out: the sign-in form in place.

### Log out
- Account tab (signed in) → Log out. Same as the web `useLogout()`: no confirmation; the token and `customer_id` are removed, the guest `session_id` stays, every API cache is reset, and the app goes to Home. The tab turns back into "Sign in".

### Signed out by the app
- When the saved token has expired, or a signed-in call answers 401, the app does the same as Log out: the token and `customer_id` are removed, the guest `session_id` stays, every API cache is reset, and the app goes to Home. No message is shown. The web does not do this yet.

### App start
- The splash screen stays up until the saved language, theme and sign-in session are loaded, so the first screen shows in the right language, colours and signed-in state with no flash. If loading takes more than 3 seconds, the app opens anyway.

### Error screen
- If a screen crashes, the app shows "Something went wrong" with a Retry button instead of a white screen. Retry draws the screen again. The web shows its own error page.

### 4. Language
- The app starts in the device language (English or Arabic). Arabic turns on right-to-left layout.
- Account → App Settings → Language changes it. The text and the layout direction change at once, with no reload or restart. Native parts such as the keyboard follow the new direction from the next launch.
