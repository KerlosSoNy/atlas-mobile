# Atlas Mobile: Manual Test Checklist

Checks to run on a real iOS device and a real Android device before each release. There are no automated tests yet. The web's [TESTS.md](../../atlas/docs/TESTS.md) lists the same journeys for the browser.
See also: [FLOW.md](FLOW.md) · [FEATURES.md](FEATURES.md)

**Last checked:** 2026-12-21 (Cairo). No device test has been run yet. Many screens are built now (home, listings, product, cart, checkout, sign-in). The automatic checks (types, lint, expo-doctor, iOS and Android bundle builds) pass; see [SETUP.md](SETUP.md#checks).

Mark each line ✅ pass, ❌ fail (with a note), or — not built.

## Start and setup

| Check | iOS | Android |
|---|---|---|
| App starts with no red screen or warnings about missing env values | | |
| NativeWind styles apply (`className` changes the look) | | |
| Tabs open and show the right icons and titles | | |
| Arabic device language: texts in Arabic, layout right-to-left after restart | | |

## Account

| Check | iOS | Android |
|---|---|---|
| Sign in with a phone number; SMS code arrives; wrong code shows an error | | |
| Signed out: Account tab is labelled "Sign in" and shows the sign-in form, not the dashboard | | |
| After the code is accepted, the Account tab turns into the dashboard and is labelled "My account" | | |
| Resend code is locked for 2 minutes, then sends a new code | | |
| Token is kept after the app is closed and opened again | | |
| Log out (Account tab, signed in): no confirmation, goes to Home, tab turns back into "Sign in"; token and `customer_id` are cleared, guest `session_id` is kept | | |
| Signed out: Favourites and My library show the sign-in form under their back header; after sign-in the screen shows its content | | |
| Edit profile and change avatar | | |

## Shopping

| Check | iOS | Android |
|---|---|---|
| Home shows CMS sections from the store, not fixed text | | |
| Category listing loads and filters work | | |
| Search returns results; trending and recent show | | |
| Tab bar shows Home, Book Shop, Stationery, Profile | | |
| Book Shop shows books only; Stationery tab shows stationery only | | |
| Stationery listing opens from home and the tab, and filters work | | |
| Profile menu opens Favourites and My library; back returns (signed in and out) | | |
| Book and stationery cards open the product page; back returns | | |
| Guest (signed out) can add to cart without an error | | |
| Product: choose Hard Copy or Soft Copy, add to cart | | |
| Guest cart is kept and moves to the account after sign-in | | |
| Hard and soft items show as two carts | | |
| Bag button shows the book count and opens the cart | | |
| Cart: + and - change the quantity; trash removes the line | | |
| Empty cart shows the empty message; continue shopping goes home | | |
| Delivery fee changes with the governorate; free over 1000 EGP | | |
| Cash on delivery only offered for hard copies in Egypt | | |
| GCC address: only soft copies, online payment | | |
| Checkout: missing name, phone or address shows a translated error | | |
| Checkout: city and zone change the delivery fee and the total | | |
| Checkout: cart with hard and soft shows the two-step notice | | |
| Checkout: cash on delivery places the order and opens the result | | |
| Checkout: online payment opens the payment page in the browser | | |
| Online payment opens and returns to the result screen | | |
| Send to parent opens WhatsApp with the right text | | |

## After the order

| Check | iOS | Android |
|---|---|---|
| Order appears in the list with the right status | | |
| Order tracking shows the steps | | |
| Soft copy appears in the Library and opens | | |
| Print limit (2 prints) is enforced | | |
| Rewards points update after the order | | |
