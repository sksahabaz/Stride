# Stride

**[Open the live store on Vercel ↗](https://stride-sneakers-sksahabaz.vercel.app/)** · [Run locally](#run-locally) · [Testing](#testing)

Stride is a responsive sneaker storefront built with React and Vite. Browse 16 styles, save favourites, compare offers and complete a simulated checkout. The entire demo runs in your browser.

[![Stride running collection](public/hero/running.png)](https://stride-sneakers-sksahabaz.vercel.app/)

## Try the five screens

Start with an empty bag to follow this example. All payments are simulated. Use fictional details only.

| Screen | What to try |
| --- | --- |
| **01 · Shop** | Search for **Air Force 1 ’07 LV8**, choose UK 7 and add it to your bag. |
| **02 · Bag** | Increase the quantity to two. The subtotal updates to ₹17,998. |
| **03 · Coupons** | Open **View offers** and apply `DOUBLEUP` to save ₹2,000. |
| **04 · Checkout** | Choose a delivery address and enter `demo@upi` to simulate payment. |
| **05 · Confirmation** | Check the ₹15,998 total, print or save the receipt, then return to the shop. |

<details>
<summary>More checkout scenarios</summary>

- **Failed payment** — Enter `fail@upi`, then retry with `demo@upi`.
- **Card** — Use `4242 4242 4242 4242`, a future expiry date, CVV `123` and the name `Test Shopper`.
- **Net banking** — Select a bank to enable payment.
- **Cash on delivery** — Available on totals under ₹5,000. One pair of Hydro XI slides costs ₹948 including delivery.

</details>

## Run locally

Use Node.js 22.12+ or 24 with npm.

```sh
git clone https://github.com/sksahabaz/Stride.git
cd Stride
npm ci
npm run dev
```

Open the local URL printed by Vite. No API keys or environment variables are required.

## Testing

| Command | What it does |
| --- | --- |
| `npm test` | Checks bag updates, totals, coupon rules and payment validation. |
| `npm run test:flow` | Builds the app and tests the carousel, shopping flow and payment retries with Testing Library and jsdom. |
| `npm run build` | Creates the production files in `dist/` for Vercel. |

The flow tests cover interactions. Visual layout and touch controls still need device testing.

## Design and implementation

- **Responsive layout** — The mobile catalog uses two columns, and the checkout button stays within reach as you scroll. The carousel starts paused when reduced motion is enabled.
- **Shared state** — [App navigation](src/main.jsx) uses hash routes so refreshes work on static hosting. The browser saves the bag, wishlist, selected coupon and last receipt. Payment inputs and new addresses stay in memory.
- **Pricing and validation** — [Store rules](src/store.js) calculate discounts and delivery charges across screens. [Payment helpers](src/payment.js) validate demo inputs before checkout.

## Credits

The hero images were generated from visual references. Product photos come from the [Superkicks catalog](https://www.superkicks.in/products.json?limit=250). Check image permissions before reusing them. Prices, stock and offers are sample data.

Made with ❤️ by [sksahabaz](https://github.com/sksahabaz)
