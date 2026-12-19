import test from "node:test";
import assert from "node:assert/strict";
import { totals, discount, money } from "../src/utils/pricing.ts";
import { books } from "../src/data/books.ts";
const storage = new Map();
globalThis.window = globalThis;
Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (k) => storage.get(k),
    setItem: (k, v) => storage.set(k, v),
  },
});
const { useBag } = await import("../src/state/bag.ts");
const state = useBag.getState;
const pb = { id: 0, edition: "Paperback", qty: 1 },
  hc = { ...pb, edition: "Hardcover" };
test("24 priced editions", () => {
  assert.equal(books.length, 12);
  for (const b of books)
    for (const e of ["Paperback", "Hardcover"])
      assert.ok(discount(b.prices[e]) > 0);
  assert.equal(money(123456), "₹1,23,456");
});
test("delivery boundary", () => {
  const item = { ...hc, id: 10 };
  assert.equal(totals([item], null).needed, 1);
  assert.equal(totals([item], null).delivery, 49);
  assert.equal(totals([item, pb], null).delivery, 0);
  assert.equal(totals([], null).payable, 0);
});
test("exact coupon breakdown", () =>
  assert.deepEqual(totals([pb, hc], { code: "FIRSTCHAPTER" }), {
    count: 2,
    subtotal: 998,
    mrp: 1398,
    discount: 400,
    saving: 100,
    delivery: 49,
    needed: 2,
    payable: 947,
  }));
test("merge, persist, rehydrate, change edition, remove coupon and empty", async () => {
  state().add(pb);
  state().add(pb);
  state().add(hc);
  assert.equal(state().lines.length, 2);
  state().setCoupon({ code: "FIRSTCHAPTER" });
  const fresh = (await import("../src/state/bag.ts?fresh")).useBag.getState;
  assert.deepEqual(fresh().lines, state().lines);
  assert.equal(fresh().coupon.code, "FIRSTCHAPTER");
  fresh().replace(0, { ...hc, qty: 2 });
  assert.deepEqual(fresh().lines, [{ ...hc, qty: 3 }]);
  fresh().setCoupon(null);
  assert.equal(totals(fresh().lines, fresh().coupon).payable, 2097);
  fresh().replace(0, { ...hc, qty: 0 });
  assert.equal(fresh().lines.length, 0);
});
import { offer } from "../src/utils/pricing.ts";
import {
  canCod,
  validUpi,
  validExpiry,
  network,
  cardErrors,
  addressError,
} from "../src/utils/payment.ts";
import { snapshot } from "../src/utils/order.ts";
import { vouchers } from "../src/data/coupons.ts";
test("minimums, caps, normalization and expiry", () => {
  for (const v of vouchers) {
    assert.equal(offer(v.code, v.min - 1).error, "Add ₹1 more to unlock.");
    assert.ok(offer(v.code, v.min).saving > 0);
    assert.equal(offer(" " + v.code.toLowerCase(), 9999).saving, v.cap);
    assert.match(
      offer(v.code, 9999, Date.parse("2029-01-01")).error,
      /expired/,
    );
  }
  assert.match(offer("oops", 9999).error, /Unknown/);
  assert.equal(offer("bookworm15", 999).saving, 150);
});
test("delivery before coupon, no negative totals", () => {
  const t = totals([{ ...pb, qty: 4 }], { code: "BOOKWORM15" });
  assert.equal(t.delivery, 0);
  assert.equal(t.payable, 1017);
  assert.equal(totals([], { code: "CLASSIC50" }).payable, 0);
  assert.equal(totals([{ ...hc, id: 9 }], { code: "BOOKWORM15" }).delivery, 0);
});
test("edition and quantity changes remove ineligible offers", () => {
  state().clear();
  state().add(hc);
  state().setCoupon({ code: "FIRSTCHAPTER" });
  state().replace(0, pb);
  assert.equal(state().coupon, null);
  assert.match(state().notice, /₹200/);
  state().add(pb);
  state().setCoupon({ code: "FIRSTCHAPTER" });
  state().replace(0, pb);
  assert.equal(state().coupon, null);
  state().clear();
});
test("COD threshold and UPI syntax", () => {
  assert.ok(canCod(4999));
  assert.ok(!canCod(5000));
  assert.ok(validUpi("fail@upi"));
  assert.ok(validUpi("reader.2@bank"));
  for (const v of ["no", "@bank", "a@@upi", "a b@upi"]) assert.ok(!validUpi(v));
});
test("mock card networks, errors and expiry", () => {
  assert.equal(network("4111"), "Visa");
  assert.equal(network("5100"), "Mastercard");
  assert.equal(network("6080"), "RuPay");
  assert.ok(!validExpiry("13/30"));
  assert.ok(!validExpiry("01/20"));
  const c = {
    number: "4111 1111 1111 1111",
    name: "Meera Rao",
    expiry: "12/35",
    cvv: "123",
  };
  assert.ok(!Object.values(cardErrors(c)).some(Boolean));
  assert.ok(
    Object.values(
      cardErrors({ ...c, name: "", cvv: "1", number: "4", expiry: "00/12" }),
    ).every(Boolean),
  );
});
test("address validation", () => {
  const a = {
    name: "Meera Rao",
    city: "Chennai",
    state: "Tamil Nadu",
    phone: "9000000000",
    street: "12 Story Lane",
    pin: "600004",
  };
  assert.equal(addressError(a), "");
  for (const key of Object.keys(a))
    assert.ok(addressError({ ...a, [key]: "" }));
});
test("independent immutable receipts", () => {
  const line = { ...pb };
  const o = snapshot([line], { code: "CLASSIC50" }, "UPI");
  line.qty = 5;
  assert.equal(o.items[0].qty, 1);
  assert.equal(o.amount, 298);
  assert.throws(() => (o.items[0].qty = 2));
  assert.notEqual(o.id, snapshot([line], null, "UPI").id);
});
import { shipping } from "../src/utils/pricing.ts";
test("delivery costs ₹49 through ₹999 and is free from ₹1,000", () => {
  for (const [subtotal, delivery, needed] of [
    [998, 49, 2],
    [999, 49, 1],
    [1000, 0, 0],
  ]) {
    assert.deepEqual(shipping(subtotal), { delivery, needed });
  }
});
test("separate editions, decrement, remove and clear coupon with last item", () => {
  state().clear();
  state().add(pb);
  state().add(hc);
  state().add(hc);
  assert.deepEqual(state().lines, [pb, { ...hc, qty: 2 }]);
  state().replace(1, hc);
  state().replace(1, { ...hc, qty: 0 });
  assert.deepEqual(state().lines, [pb]);
  state().setCoupon({ code: "CLASSIC50" });
  assert.equal(totals(state().lines, state().coupon).payable, 298);
  state().replace(0, { ...pb, qty: 0 });
  assert.equal(state().coupon, null);
  assert.equal(totals(state().lines, state().coupon).payable, 0);
});
test("percentage discounts round once, replace flat deals and cap at ₹300 or ₹500", () => {
  const lines = [{ ...hc, qty: 4 }];
  for (const [code, expected] of [
    ["CLASSIC50", 50],
    ["FIRSTCHAPTER", 100],
    ["LIBRARY200", 200],
    ["BOOKWORM15", 300],
    ["VOLUME20", 500],
  ]) {
    const t = totals(lines, { code });
    assert.equal(t.saving, expected);
    assert.equal(t.payable, 2796 - expected);
  }
  assert.equal(offer("VOLUME20", 2103).saving, 421);
  assert.equal(offer("BOOKWORM15", 810).saving, 122);
  assert.equal(offer(" ", 1000).saving, 0);
});
test("expiry switches at midnight in India", () => {
  const end = Date.parse("2028-03-31T18:30:00Z");
  assert.equal(offer("FIRSTCHAPTER", 499, end - 1).saving, 100);
  assert.equal(offer("FIRSTCHAPTER", 499, end).saving, 0);
  assert.equal(validExpiry("12/30", new Date(2030, 11, 31)), true);
  assert.equal(validExpiry("12/30", new Date(2031, 0, 1)), false);
});
test("persisted bad lines cannot break totals or grant a fake coupon", async () => {
  storage.set(
    "unbound-volume-v1",
    JSON.stringify({
      version: 0,
      state: {
        lines: [
          pb,
          null,
          { ...hc, id: 999 },
          { ...hc, qty: -1 },
          { ...hc, edition: "rare" },
        ],
        coupon: { code: "BAD", amount: 700 },
      },
    }),
  );
  const fresh = (await import("../src/state/bag.ts?bad")).useBag.getState();
  assert.deepEqual(fresh.lines, [pb]);
  assert.equal(fresh.coupon, null);
  assert.equal(totals(fresh.lines, fresh.coupon).payable, 348);
});
test("text and keyboard outline contrast against paper backgrounds", () => {
  function luminance(hex) {
    const channels = hex
      .match(/../g)
      .map((pair) => parseInt(pair, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  }
  for (const bg of ["fbf6eb", "f1e7d2"]) {
    for (const fg of [
      "422d20",
      "651f2b",
      "344b3b",
      "64503c",
      "725f4d",
      "147295",
    ]) {
      const ratio = (luminance(bg) + 0.05) / (luminance(fg) + 0.05);
      assert.ok(
        ratio >= (fg === "147295" ? 3 : 4.5),
        fg + " on " + bg + " " + ratio,
      );
    }
  }
});
