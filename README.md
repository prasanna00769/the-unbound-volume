# The Unbound Volume
website link : https://the-unbound-volume.vercel.app/
*For the incurably curious.*

A five-screen Indian bookstore demo for Quickeee’s engineering assignment. Browse 12 classics, choose a binding, edit the bag, compare vouchers, try a mock payment and review a dated receipt. All prices, imprints, addresses and orders are fictional.

## Run locally

Use Node.js 24 and npm. From the directory containing package.json, run these commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use a separate, clean browser profile for automated checks. Open `/tests/browser.html` on that development server and select **Run in a clean test profile**. Wait for **DONE**. The runner temporarily replaces this origin’s demo bag and restores it on completion. Do not interrupt it or use another storefront tab during the run.

```sh
npm test
npm run build
npm run preview
```

The Node suite covers pricing, validation, storage and receipts. The browser suite drives the actual app in a same-origin frame, including all four payment paths and five layout widths. The production build checks TypeScript and emits static files in `dist/`. The test runner is excluded from production.

## Deploy to Vercel

Run the following from the project root after the build passes.

```sh
npx vercel@latest login
npx vercel@latest --prod
```

Select the correct scope, create or link the project, and use the current directory as root. The included vercel.json specifies Vite, npm ci, npm run build and dist. No environment variables are required. HashRouter keeps the route after the fragment, so refreshing `/#/bag` requests the root document without a server rewrite. Check the printed URL in a signed-out window and refresh the bag with an item in it before sharing. [Vercel CLI reference](https://vercel.com/docs/cli/deploy)

## Features and implementation

- React renders the catalogue, bag, vouchers, checkout and confirmation. TypeScript keeps edition and payment data consistent. Vite provides a small static build and fast local feedback.
- React Router handles navigation. Zustand persists only book IDs, editions, quantities and the selected coupon code in localStorage. Identical book and edition pairs merge. Invalid saved lines are discarded.
- Search by title or author, filter by category and sort using the selected editions. The bag supports quantity, edition and coupon changes. The checkout supports adding, editing and choosing fictional addresses.
- CSS tokens, engraved artwork and bookplate borders connect the screens. Native inputs, visible focus and a pinned mobile payment total keep controls familiar. See [DESIGN.md](DESIGN.md).

| Path | Responsibility |
| --- | --- |
| src/main.tsx | Routes, masthead, footer and route focus |
| src/pages | Five screen components |
| src/components | Book controls, price breakdown, addresses and payments |
| src/data and src/types.ts | Mock catalogue, offers and domain types |
| src/state/bag.ts | Merge, removal, validation and persistence |
| src/utils | Pricing, payment checks and receipt snapshots |
| public | Local WebP artwork and SVG grain |
| tests | Node checks, interactive browser runner and viewport fixture |

## Pricing

All amounts use whole rupees and Indian grouping. Total MRP and selling subtotal each sum the relevant edition price times quantity. Product discount is MRP minus subtotal. Delivery and coupon eligibility use the selling subtotal before coupons. An empty bag costs zero. Delivery costs ₹49 through ₹999 and is free from ₹1,000. One voucher applies at a time. Percentage savings round once to the nearest rupee, then respect the cap. Payable is subtotal minus voucher savings plus delivery.

| Code | Minimum | Savings | Last valid day in India |
| --- | ---: | --- | --- |
| CLASSIC50 | ₹299 | ₹50 | 30 Apr 2028 |
| FIRSTCHAPTER | ₹499 | ₹100 | 31 Mar 2028 |
| BOOKWORM15 | ₹799 | 15%, up to ₹300 | 30 Jun 2028 |
| LIBRARY200 | ₹1,499 | ₹200 | 30 Sep 2028 |
| VOLUME20 | ₹1,999 | 20%, up to ₹500 | 31 Dec 2028 |

The best offer maximizes current savings. A change that invalidates the code removes it and shows a reason. For example, two ₹699 hardcovers qualify for BOOKWORM15. ₹1,398 less ₹210 gives ₹1,188 with free delivery.

## Mock payment checks

Use fictional inputs only. No gateway, account or backend is involved.

- **UPI** — enter a valid fictional ID such as `reader@upi`, including when Google Pay, PhonePe or Paytm is selected. Choosing an app alone cannot enable Pay. Try `fail@upi` for a decline, then retry with `reader@upi`. Switching away from UPI clears the ID.
- **Card** — try `4111 1111 1111 1111`, `12/35`, `123`, Meera Rao. The demo accepts 16 digits, a current or future expiry, three CVV digits and a name. Prefixes are 4 for Visa, 51–55 or 22–27 for Mastercard and 60, 65, 81, 82 or 508 for RuPay. These are simplified display rules.
- **Net banking** — choose a popular bank or any of the ten mock banks from the selector.
- **Cash on delivery** — available only below ₹5,000 payable. The receipt labels the amount due on delivery.

Payment inputs live in the form only. Card numbers, CVVs and UPI IDs are never written to browser storage or sent to a service. A successful payment snapshots the order before clearing the bag. The receipt survives a reload of its history entry. Opening a new success link cannot recover an order.

## Limits and next steps

Addresses reset on reload. There is no inventory, cross-tab synchronization, authenticated order history or server-side validation. Browser storage must be available for persistence. Offer and card fixtures are time-sensitive. Next priorities would be physical-device and screen-reader checks, broader browser coverage and deterministic time fixtures for future dates.

## Credits and development disclosure

OpenAI image generation produced the original mock cover sheets and shopfront for this project. Local files 0.webp through 11.webp correspond to catalogue IDs. The shopfront is shop.webp. No publisher cover scans were used. The original project artwork is offered under [CC0](https://creativecommons.org/publicdomain/zero/1.0/) to the extent rights exist. The grain is procedural SVG.

[Cormorant Garamond](https://fontsource.org/fonts/cormorant-garamond) and [Libre Baskerville](https://fontsource.org/fonts/libre-baskerville) are bundled through Fontsource under the SIL Open Font License. [Lucide](https://lucide.dev/license) provides icons.

ChatGPT and Codex assisted substantially with design, implementation, artwork generation, debugging, tests, browser checks and documentation. The author should review the code and be ready to explain the calculations and trade-offs.
