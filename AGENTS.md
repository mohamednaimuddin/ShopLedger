# ShopLedger

## Stack

- Node.js with CommonJS, Express 4 (`^4.17.1`), and `body-parser` (`^1.19.0`).
- Express serves plain HTML, CSS, and JavaScript from `public/` and mounts the routers under `/api`.
- `lib/store.js` reads and writes the JSON database at `data/db.json`.

## Module map

- `routes/customers.js` lists Khata customers and records settlements.
- `routes/orders.js` lists, retrieves, places, and cancels orders.
- `routes/products.js` lists catalog products and active coupons.
- `routes/reports.js` serves dashboard and GST reconciliation data, cart pricing previews, and admin export.
- `lib/coupons.js` normalizes and validates coupon codes and calculates discounts.
- `lib/dates.js` formats local dates, normalizes date strings, and derives fiscal years.
- `lib/inventory.js` looks up products, calculates sellable stock, checks quantities, deducts stock, and summarizes inventory.
- `lib/invoice.js` recalculates invoice figures and renders printable HTML.
- `lib/ledger.js` manages Khata balances, credit charges, debit reversals, and settlements.
- `lib/orders.js` adds, retrieves, lists, and cancels order records.
- `lib/pricing.js` calculates subtotals, allocates discounts, and computes order totals with GST.
- `lib/reports.js` builds dashboard summaries and compares recorded GST figures with invoice figures.
- `lib/store.js` reads and writes the JSON database and appends audit entries.
- `lib/tax.js` resolves GST rates and splits GST into CGST and SGST.

## Commands

- Start the app with `node server.js` (`npm start` runs the same command). The port is `PORT` or 3000.
- Run tests with `node --test`. The repo currently has no test files, and `npm test` is a failing placeholder.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests must never read or write `data/db.json`. Use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

- Cannot sell the last sellable unit. `inventory.check()` rejects a quantity equal to sellable stock.
- Cancelling an order never restores physical stock. `orders.cancel()` calls `inventory.release()`, which looks up `productId` while saved lines use `id`. A matching lookup adjusts `reserved` and leaves `stock` untouched.
- Allowed files are `lib/inventory.js` and `lib/orders.js` (`cancel()` only).
