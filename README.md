# Stride

A frontend-only sneaker shop built with React, Vite, plain CSS, Lucide icons, Manrope and Anton. There is no API, server database, authentication flow or payment provider.

## Local setup

Use Node 22.12+ or Node 24 and npm. From the folder containing package.json run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Run `npm run build` for static hosting at the site root. Serve the contents of dist over HTTP. Hash routes handle refreshes without server rewrites.

## Shopping flow

- **#shop** — The hero rotates every five seconds. Pause or resume with the playback button. Reduced motion starts the carousel paused. Find a pair by brand, category, price or search. Sale includes styles discounted at least 30%. Select a UK size to add it.
- **#bag** — Change size or quantity, move to wishlist, remove or undo. Duplicate product and size combinations merge.
- **#coupons** — Pick one of six offers or enter a code. Offers use the discounted merchandise subtotal before delivery. Percentage savings round to whole rupees. Delivery costs ₹49 up to ₹999 and is free above that amount.
- **#checkout** — Choose an address or add a temporary one. Test UPI with demo@upi or fail@upi for a failed transaction. Try the test card 4242 4242 4242 4242 with a future MM/YY, 123 and Test Shopper. Bank selection and UPI app selection simulate approval. Cash on delivery requires a payable amount under ₹5,000. Use the Hydro XI slides to test shipping and cash on delivery.
- **#success** — Print or save a receipt. Confirmation clears the bag immediately to avoid accidental duplicate orders. Continue shopping returns to the catalog.

Use fictional data only. Local storage holds the bag, selected coupon, wishlist and last receipt. New addresses and payment inputs stay in React memory. Receipts omit payment credentials.

## Checks

`npm test` runs Node tests for totals, offers, sizes and payment rules. `npm run test:flow` builds and exercises the production bundle with Testing Library and jsdom. jsdom uses a minimal dialog stub and does not render CSS. Check layout, keyboard focus and touch controls on devices before release.

## Design notes

The two-row header follows Quickeee's arrangement of search, delivery, wishlist, bag and category navigation. The wide campaign photos and dark product grid give browsing a different pace from checkout, where a compact summary keeps the final price nearby. Smaller screens use a two-column catalog and a fixed payment action. Native buttons, dialogs and selects keep keyboard interaction straightforward.

Catalog data and money rules live in src/store.js. Payment helpers live in src/payment.js. The React entry owns navigation and shared state. Page components receive state and actions as props. With more time I would add device screenshot tests, alternate shoe angles and individual size availability.

The three temporary hero images in public/hero were generated from the supplied references. Product images are local copies from the Superkicks public catalog at https://www.superkicks.in/products.json?limit=250. Prices, inventory, addresses and offers are examples. Confirm photo usage rights or replace product photos before public redistribution.

## Vercel

Import this repository at its root. Vercel uses the Vite preset and builds the static dist directory with `npm run build`. No environment variables are required. Use Node 24 or Node 22.12 and later. The site uses hash routes so the server can serve the same entry point for the whole shopping flow.
