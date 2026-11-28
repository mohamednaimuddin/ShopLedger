const test = require('node:test');
const { deepStrictEqual, strictEqual } = require('node:assert');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

const product = { id: 1, sku: 'RICE-1', name: 'Rice', hsn: '1006', price: 100 };

function lineItem(qty) {
  const { id, sku, name, hsn, price } = product;
  return { id, sku, name, hsn, price, qty };
}

const oneSellable = { ...product, stock: 1, reserved: 0 };
const outOfStock = { ok: false, msg: 'Rice is out of stock (1 sellable available)' };

test('accepts qty 1 when 1 is sellable', () => {
  deepStrictEqual(inventory.check([oneSellable], [lineItem(1)]), { ok: true });
});

test('CURRENT BEHAVIOUR: rejects qty 2 when 1 is sellable', () => {
  deepStrictEqual(inventory.check([oneSellable], [lineItem(2)]), outOfStock);
});

test('CURRENT BEHAVIOUR: accepts qty 0 when 1 is sellable', () => {
  deepStrictEqual(inventory.check([oneSellable], [lineItem(0)]), { ok: true });
});

test('stock 4 with 3 reserved accepts qty 1', () => {
  const partlyReserved = { ...product, stock: 4, reserved: 3 };

  strictEqual(inventory.getSellableStock(partlyReserved), 1);
  deepStrictEqual(inventory.check([partlyReserved], [lineItem(1)]), { ok: true });
});

test('cancelling a pending order restores stock and preserves reservations', () => {
  const stockedProduct = { ...product, stock: 4, reserved: 1 };
  const items = [lineItem(2)];
  const order = { id: 1001, status: 'pending', paymentMode: 'cash', items };
  const db = { products: [stockedProduct], orders: [] };

  function snapshot() {
    return { stock: stockedProduct.stock, reserved: stockedProduct.reserved };
  }

  const beforeOrder = snapshot();
  inventory.reserve(db.products, items);
  const afterReserve = snapshot();
  db.orders.push(order);
  const result = orders.cancel(db, order.id);
  const afterCancel = snapshot();

  strictEqual(result.ok, true);
  strictEqual(result.order.status, 'cancelled');
  deepStrictEqual(
    { beforeOrder, afterReserve, afterCancel },
    {
      beforeOrder: { stock: 4, reserved: 1 },
      afterReserve: { stock: 2, reserved: 1 },
      afterCancel: { stock: 4, reserved: 1 },
    }
  );
});

test('sells the remaining sellable stock and restores it exactly once on cancellation', () => {
  const stockedProduct = { ...product, stock: 4, reserved: 2 };
  const items = [lineItem(1), lineItem(1)];
  const order = { id: 1001, status: 'pending', paymentMode: 'cash', items };
  const db = { products: [stockedProduct], orders: [order] };

  strictEqual(inventory.check(db.products, items).ok, true);
  strictEqual(inventory.check(db.products, [...items, lineItem(1)]).ok, false);
  inventory.reserve(db.products, items);
  deepStrictEqual([stockedProduct.stock, stockedProduct.reserved], [2, 2]);

  strictEqual(orders.cancel(db, order.id).ok, true);
  deepStrictEqual([stockedProduct.stock, stockedProduct.reserved], [4, 2]);
  strictEqual(orders.cancel(db, order.id).ok, false);
  deepStrictEqual([stockedProduct.stock, stockedProduct.reserved], [4, 2]);
});
