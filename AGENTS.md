# ShopLedger

## Stack

Node.js with Express 4 and body-parser; browser UI in static HTML, CSS, and vanilla JavaScript; JSON-file persistence in `data/db.json`.

## Module map

- `routes/products.js` — product catalog and active-coupon API endpoints.
- `routes/orders.js` — order listing, creation, and cancellation endpoints.
- `routes/customers.js` — customer ledger listing and settlement endpoint.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and export endpoints.
- `lib/coupons.js` — coupon normalization, validation, calculation, and listing.
- `lib/dates.js` — date creation, normalization, and fiscal-year helpers.
- `lib/inventory.js` — product lookup, stock checks, reservation, release, and summary.
- `lib/invoice.js` — invoice figure calculation and printable HTML rendering.
- `lib/ledger.js` — customer lookup, Khata charges/reversals, and settlements.
- `lib/orders.js` — order creation, lookup, cancellation, and filtering.
- `lib/pricing.js` — subtotal, discount, and checkout total calculation.
- `lib/reports.js` — dashboard summary and ledger/invoice GST reconciliation.
- `lib/store.js` — `data/db.json` read/write and audit-log append.
- `lib/tax.js` — GST rate selection, slab percentage, and CGST/SGST split.

## Commands

- Start the app: `node server.js`
- Run Node test discovery: `node --test`

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed. Allowed files: `lib/invoice.js`; use `lib/tax.js` only if truly needed.
