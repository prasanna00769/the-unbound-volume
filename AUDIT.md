# The Unbound Volume · Quickeee engineering review

19 December 2026 · Original six-page brief · Review scope covers the web implementation and submission checklist.

**Decision** — The shopping flow passes the tested scenarios. The submission is incomplete until a public repository, reviewer-accessible deployment and recording are available. No numerical hiring score has been assumed.

## Evidence

- Node 24.24.0, npm 11.21.3. Clean cached install with npm ci --offline succeeded. The 17 Node tests passed with zero failures or skips. Strict TypeScript and Vite production build passed. Four nonfatal dependency warnings concern React Router and Lucide module directives. npm also reported a host proxy configuration warning.
- 77 Chromium assertions passed against the Vite development server. These include 25 screen/width checks, not 77 separate user journeys. A second set of keyboard interactions and actual screenshot captures covered the populated flow.
- The browser runner uses same-origin frames at 360, 390, 768, 1024 and 1440 CSS pixels. It checks document overflow, footer position, available labels, target heights, image decoding, clipped button text and checkout action position. Desktop and mobile JPEGs are 1440 × 1040 and 390 × 1000 respectively. These are viewport captures, not stitched pages.
- The source delivery includes the tests and results. Pass means the stated behavior was observed or directly verified in code. Not Verified flags evidence that was unavailable. Fail means a required artifact is missing.

## Pages 1–2 · Platform and catalogue

| Requirement | Status | Evidence |
| --- | --- | --- |
| Five screens from catalogue to confirmation | Pass | All four methods reached a receipt. |
| Responsive web build from 360 to 1440 | Pass | All five widths checked on every screen in Chromium. |
| No backend, mocked products and payments | Pass | Local catalogue, timer and component state. No payment SDK. |
| Distinctive visual identity and free imagery | Pass | Original generated bindings, engraved shopfront, local fonts and credits in README. |
| Indian money formatting | Pass | Shared en-IN formatter and grouping test. |
| Persistent author credit | Pass | Shared footer on all routes, including empty states. |
| At least 12 products with image, brand, name, sale price, struck MRP and discount | Pass | 12 local covers, fictional imprint, author, title, del tag and computed percentage across 24 editions. |
| Price both ways, discount sort, at least one filter | Pass | First-result assertions for all sorts. Gothic returned four titles. |
| Add with a variant | Pass | Paperback and Hardcover controls. Two identical additions merged and a different binding stayed separate. |
| Bag icon and live count | Pass | Header showed three units for two distinct lines. |
| Loading and empty results | Pass | Lazy route with status fallback. No-match query and reset tested. |
| Applicant can explain the code | Not Verified | Requires a live review with the applicant. |

## Page 3 · Bag and coupons

| Requirement | Status | Evidence |
| --- | --- | --- |
| Cover, title, price, selected edition, stepper and remove | Pass | Populated bag and quantity changes inspected. |
| Edition changes and merging | Pass | Node suite verifies merge into existing binding and recalculation. |
| MRP, product and coupon discounts, delivery, final payable | Pass | Shared Breakdown and totals. Two hardcovers give ₹1,798 − ₹400 − ₹210 + ₹0 = ₹1,188. |
| Delivery and extra spend | Pass | ₹998 costs ₹49 with ₹2 needed. ₹999 costs ₹49 with ₹1 needed. ₹1,000 ships free. Empty costs zero. |
| Voucher link, selected code and removal | Pass | Bag links to offers, displays code and clears it on removal. |
| Empty bag with shopping action | Pass | Final removal clears coupon. Empty checkout returns to bag. |
| Five complete coupon descriptions | Pass | Code, title, saving, minimum and end date shown for each. |
| Available and unavailable groups with exact reasons | Pass | At ₹1,297, VOLUME20 needed ₹702. |
| Flat and capped percentage discounts | Pass | Tested all five codes, rounding, ₹300 and ₹500 caps. |
| One coupon, return to refreshed bag | Pass | One code field. Applied lowercase BOOKWORM15 and reloaded at ₹1,102. |
| Manual entry and clear invalid, expired and minimum errors | Pass | Invalid and below-minimum browser checks. Expiry tested at Indian midnight with an injected clock. |
| Best eligible offer and automatic invalidation | Pass | ₹210 wins at ₹1,398. Removal, edition and quantity changes invalidate offers and show a reason. |

## Page 4 · Checkout

| Requirement | Status | Evidence |
| --- | --- | --- |
| Saved, selectable, editable and new delivery address | Pass | Added and selected a second address. Editing locks Pay. Invalid fields checked in Node. |
| Visible final amount on desktop and mobile | Pass | Sticky side panel and pinned mobile bar above footer. |
| UPI apps and manual validation | Pass | Google Pay, PhonePe and Paytm each require a valid ID. Tested empty, whitespace, malformed and valid inputs, method switching, decline and retry. Checkout rechecks the ID at submission. |
| Card grouping, expiry, CVV and name | Pass | Four-digit groups, incomplete form lock, expired and invalid inputs, Visa receipt. |
| Visa, Mastercard and RuPay | Pass | Tested mock prefixes. No issuer lookup or real authorization. |
| Net banking quick picks and full mock list | Pass | Three quick picks and ten-bank selector. Completed Indian Bank payment. |
| COD strictly below ₹5,000 | Pass | ₹4,999 accepted, ₹5,000 rejected by utility. Browser verified COD receipt at ₹348. |
| Exact Pay amount and disabled invalid forms | Pass | Blank UPI, incomplete card, missing bank and unsaved address block submission. |
| Processing and duplicate prevention | Pass | Synchronous lock and disabled controls. Two immediate clicks produced one receipt history update. |
| Local simulation and payment privacy | Pass | Code inspection found no outbound payment calls. Inputs reset on reload. Persisted bag and receipt exclude numbers, UPI IDs and CVVs. No independent network security audit. |

## Page 5 · Confirmation and shared requirements

| Requirement | Status | Evidence |
| --- | --- | --- |
| Clear success and tasteful animation | Pass | Burgundy seal. CSS enables animation only under no-preference. |
| ID, final amount, method, date and time | Pass | UUID, frozen amount, IST time and method. COD says due on delivery. |
| Items, quantities and estimated delivery | Pass | Copied lines and five-day estimate survive receipt refresh. |
| Continue shopping and cleared state | Pass | Checkout clears purchased items after snapshot. Continue returns to 12 titles with zero units and no voucher. An old receipt cannot clear later purchases. |
| Failure and retry | Pass | fail@upi kept the bag. reader@upi completed the same order. |
| Shared pricing and persisted bag | Pass | One calculation module. Bag and selected code survive actual browser reload. A separate app restart was not exercised. |
| Safe direct navigation | Pass | Empty checkout redirects to bag. New success link shows no confirmed order. Refresh of the real receipt preserves its ID. |
| Accessibility basics | Pass | Semantic headings, labels, descriptive cover alternatives, decorative hero, keyboard Enter and Tab, visible 3px focus, text palette contrast tests and target checks. |
| Screen reader, physical phone keyboard, OS reduced-motion setting, other browsers | Not Verified | Reviewed reduced-motion CSS. No device lab, assistive technology session or full WCAG certification. |
| Components, data and state separated | Pass | Shared breakdown, control components, Zustand, typed fixtures and isolated utilities. |

## Submission requirements and remaining work

| Requirement | Status | Evidence or action |
| --- | --- | --- |
| Public GitHub repository and genuine progressive history | Fail | No public GitHub repository supplied. Preserve existing history if available. A ZIP has no Git metadata. Never backfill commit dates. |
| Working hosted web build | Pass | Existing private hosted version. Access for an outside reviewer is separate. |
| Public reviewer access and Vercel deployment | Not Verified | Vercel configuration and commands included. Test the published link signed out. |
| One to two minute recording | Fail | WALKTHROUGH.md is a script. No recording was produced. |
| Populated mobile and desktop screenshots for all five screens | Pass | Ten actual browser JPEGs in Bookstore-Screenshots.zip. |
| Thought process and trade-offs | Pass | DESIGN.md and README include future work. |
| README setup and stack rationale | Pass | Installation, tests, deployment, pricing, mocks, source credits and AI assistance included. |
| Reply within five days | Not Verified | Delivery deadline and communication are outside the application. |

Page 6 assigns 30% to visual craft, 25% to functionality, 20% to code quality, 15% to thought process, README and history, and 10% to responsiveness and accessibility. The missing public history and reviewer access are the most consequential submission gaps.
