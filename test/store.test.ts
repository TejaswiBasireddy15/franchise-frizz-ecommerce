import { test } from "node:test";
import assert from "node:assert/strict";
import { Store } from "../src/store.ts";

test("catalog search and category filter", () => {
  const store = new Store();
  assert.equal(store.listProducts("wizard").length, 2);
  assert.equal(store.listProducts("", "Apparel").length, 2);
  assert.equal(store.listProducts("nonexistent").length, 0);
});

test("cart totals include shipping under $75 and tax", () => {
  const store = new Store();
  store.addToCart("ff-003", 2); // 2 x $15.99 = $31.98
  const totals = store.cartTotals();
  assert.equal(totals.subtotalCents, 3198);
  assert.equal(totals.shippingCents, 599);
  assert.equal(totals.taxCents, Math.round(3198 * 0.0825));
  assert.equal(totals.totalCents, totals.subtotalCents + totals.shippingCents + totals.taxCents);
});

test("free shipping at $75+", () => {
  const store = new Store();
  store.addToCart("ff-005", 1); // $79.99
  assert.equal(store.cartTotals().shippingCents, 0);
});

test("cannot add more than stock", () => {
  const store = new Store();
  assert.throws(() => store.addToCart("ff-005", 9), /Only 8 in stock/);
});

test("checkout decrements stock, confirms order, clears cart", () => {
  const store = new Store();
  store.addToCart("ff-001", 1);
  const order = store.checkout();
  assert.equal(order.id, "ORD-0001");
  assert.equal(order.status, "confirmed");
  assert.equal(store.products.get("ff-001")?.stock, 24);
  assert.equal(store.cartItems().length, 0);
  assert.throws(() => store.checkout(), /empty cart/);
});
