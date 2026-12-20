import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculate,
  merge,
  products,
  offers,
  available,
  savings,
} from "./store.js";
import { network, validCard, validExpiry, validUpi } from "./payment.js";
const slides = { id: 203, size: 7, qty: 1 };
test("Separate sizes, merge duplicates, compute delivery and discounts", () => {
  const bag = merge([slides], slides);
  assert.equal(bag[0].qty, 2);
  assert.equal(merge(bag, { ...slides, size: 6 }).length, 2);
  assert.equal(calculate([], "").total, 0);
  assert.equal(calculate([slides], "STEP100").total, 848);
  assert.equal(calculate(bag, "MOVE15").total, 1528);
  assert.equal(calculate([slides], "MOVE15").coupon, 0);
});
test("All offers respect minimums and caps", () => {
  for (const o of offers) {
    assert.equal(available(o, o.min - 1), false);
    assert.ok(available(o, o.min));
    assert.equal(savings(o, 999999), o.cap);
  }
});
test("Every listing has reconciled totals at different quantities", () => {
  for (const p of products)
    for (const qty of [1, 2, 5])
      for (const o of offers) {
        const b = calculate([{ id: p.id, size: 7, qty }], o.code);
        assert.equal(b.total, p.price * qty - b.coupon + b.delivery);
        assert.ok(b.total > 0 && b.total < b.mrp);
      }
});
test("Payment validation", () => {
  assert.ok(validCard("4242424242424242"));
  assert.ok(!validCard("4242424242424243"));
  assert.equal(network("5555"), "Mastercard");
  assert.equal(network("6080"), "RuPay");
  assert.ok(
    validExpiry("12/49") && !validExpiry("01/20") && !validExpiry("13/40"),
  );
  assert.ok(validUpi("test@upi") && !validUpi("bad id@upi"));
});
