# Atlas Mobile: Manual Test Checklist

Checks to run on a real iOS device and a real Android device before each release. There are no automated tests yet. The web's [TESTS.md](../../atlas/docs/TESTS.md) lists the same journeys for the browser.
See also: [FLOW.md](FLOW.md) · [FEATURES.md](FEATURES.md)

**Last checked:** 2026-12-22 (Cairo). No device test has been run yet. Many screens are built now (home, listings, product, cart, checkout, sign-in). The automatic checks (types, lint, expo-doctor, iOS and Android bundle builds) pass; see [SETUP.md](SETUP.md#checks).

Mark each line ✅ pass, ❌ fail (with a note), or — not built.

## Start and setup

| Check | iOS | Android |
|---|---|---|
| App starts with no red screen or warnings about missing env values | | |
| NativeWind styles apply (`className` changes the look) | | |
| Tabs open and show the right icons and titles | | |
| Arabic device language: texts in Arabic, layout right-to-left at first open |  |  |
| App Settings → Language → العربية: texts and layout switch to right-to-left at once, with no reload; back chevrons point the right way; switching back to English returns to left-to-right |  |  |

## Account

| Check | iOS | Android |
|---|---|---|
| Sign in with a phone number; SMS code arrives; wrong code shows an error | | |
| Phone fields (sign-in, checkout, track order): the country list opens, search works in English and Arabic, picking a country changes the code, a non-Egyptian number is accepted, a wrong number shows an error | | |
| Signed out: Account tab is labelled "Sign in" and shows the sign-in form, not the dashboard | | |
| After the code is accepted, the Account tab turns into the dashboard and is labelled "My account" | | |
| Resend code is locked for 2 minutes, then sends a new code | | |
| Token is kept after the app is closed and opened again | | |
| Log out (Account tab, signed in): no confirmation, goes to Home, tab turns back into "Sign in"; token and `customer_id` are cleared, guest `session_id` is kept | | |
| Expired or rejected token: when a signed-in call answers 401 (for example, the token was revoked) the app goes to Home signed out, caches are cleared, guest `session_id` is kept; it happens once, not in a loop | | |
| Sign in, then change the language: the next request sends the new `Accept-Language` | | |
| Cold start with Arabic and Dark saved: the splash stays until the app is ready, and the first screen is already Arabic (RTL) and dark, with no flash of English or light mode | | |
| Cold start signed in: the Account tab shows "My account" at once, not "Sign in" first | | |
| A screen crash shows "Something went wrong" with Retry (in the current language), not a white screen; Retry draws the screen again | | |
| Signed out: Favourites and My library show the sign-in form under their back header; after sign-in the screen shows its content | | |
| Favourites list: signed in with saved products shows them as a 2-column grid; tapping a card opens the product; tapping a heart removes the card; with none saved shows the empty text and "Browse books" opens the Book Shop; works in Arabic (RTL) | | |
| Favourite heart: hidden when signed out. Signed in: shows on book and stationery cards and the product image; tap fills it red, tap again clears it; state stays after reopening the app; hidden again after logout | | |
| Edit profile and change avatar | | |

## Shopping

| Check | iOS | Android |
|---|---|---|
| Home shows CMS sections from the store, not fixed text | | |
| Category listing loads and filters work | | |
| Search icon on Home opens Search and focuses the search box; back returns to Home | | |
| Typing shows product suggestions; tapping one opens the product | | |
| Submitting a search (Search screen, Book Shop, Stationery) opens `/shop?q=` with results | | |
| Recent searches are saved, shown on an empty box, and can be removed | | |
| Tab bar shows Home, Book Shop, Stationery, Track order, Profile (Search is not a tab) | | |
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
| Checkout: the default saved address is selected; with no default, the first one is | | |
| Addresses: add with label, address, city, building, floor (apartment optional); errors show for short label/address and empty city/building/floor | | |
| Addresses: tick "Set as default" on one address; it shows the Default badge and checkout selects it | | |
| Checkout: city and zone change the delivery fee and the total | | |
| Checkout: cart with hard and soft shows the two-step notice | | |
| Checkout: cash on delivery places the order and opens the result | | |
| Checkout: online payment opens the payment page in the browser | | |
| Online payment opens and returns to the result screen | | |
| Result screen (not the 404 page) after pressing pay: cash shows confirmed; a failed payment shows Try again | | |
| Result screen: Back to home and Track my order buttons work | | |
| Send to parent opens WhatsApp with the right text | | |

## After the order

| Check | iOS | Android |
|---|---|---|
| After placing an order, the cart badge and cart screen are empty (no paid items left) | | |
| Partial order (cart has hard and soft copies, order one type): after the result screen, the other type is back in the cart | | |
| Order appears in the list with the right status | | |
| Order tracking shows the steps | | |
| Track order tab, guest: typing does not start a lookup; Find shows the order or a not-found error; Close clears the form | | |
| Track order tab, signed in: shows the order list; signing out switches it to the form | | |
| Soft copy appears in the Library and opens | | |
| My library: a paid soft-copy order shows its book with cover, tags, teacher and "Bought {date}"; a cancelled order does not; tapping the cover opens the book; empty account shows "Browse books" | | |
| Print limit (2 prints) is enforced | | |
| Rewards points update after the order | | |
| Account menu shows Order History and My Rewards when signed in | | |
| Order History tabs filter the list and show the right counts | | |
| View order opens the detail with the right step, items and total | | |
| Rewards: earned / spent tabs filter points activity | | |
| Rewards: tapping a coupon code copies it, shows a check and "Code copied" for 2 seconds | | |
| Opening `/orders` or `/rewards` signed out asks to sign in | | |
| Settings → Language → العربية: the app reloads right-to-left (tabs, back arrows, rows mirrored); English switches back to left-to-right | | |
| Settings → Theme → Dark: icons, spinners and placeholders on every screen are readable (no dark icons on dark background) | | |
