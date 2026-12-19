import { vouchers } from "../data/coupons.ts";
import { books } from "../data/books.ts";
import type { Line, Coupon } from "../types.ts";
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const discount = ({ price, mrp }: { price: number; mrp: number }) =>
  Math.round((100 * (mrp - price)) / mrp);
export function shipping(subtotal: number) {
  const needed = Math.max(0, 1000 - subtotal);
  return { needed, delivery: subtotal > 0 && needed > 0 ? 49 : 0 };
}
export function totals(lines: Line[], coupon: Coupon | null) {
  let mrp = 0,
    subtotal = 0,
    count = 0;
  for (const { id, edition, qty } of lines) {
    const prices = books[id].prices[edition];
    mrp += prices.mrp * qty;
    subtotal += prices.price * qty;
    count += qty;
  }
  const saving = coupon ? offer(coupon.code, subtotal).saving : 0;
  const { needed, delivery } = shipping(subtotal);
  return {
    count,
    subtotal,
    mrp,
    discount: mrp - subtotal,
    saving,
    delivery,
    needed,
    payable: subtotal - saving + delivery,
  };
}
export function offer(input: string, subtotal: number, now = Date.now()) {
  const code = input.trim().toUpperCase();
  const v = vouchers.find((item) => item.code === code);
  if (!v)
    return {
      code,
      saving: 0,
      error: code
        ? "Unknown coupon. Check the spelling."
        : "Enter a coupon code.",
    };
  if (now > Date.parse(v.expires + "T23:59:59.999+05:30"))
    return { code, saving: 0, error: "This coupon has expired." };
  if (subtotal < v.min)
    return {
      code,
      saving: 0,
      error: "Add " + money(v.min - subtotal) + " more to unlock.",
    };
  const amount = v.percent ? Math.round((subtotal * v.percent) / 100) : v.cap;
  return { code, saving: Math.min(amount, v.cap, subtotal), error: "" };
}
