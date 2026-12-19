import { books } from "../data/books.ts";
import type { Line, Coupon } from "../types.ts";
import { totals } from "./pricing.ts";
export function snapshot(lines: Line[], coupon: Coupon | null, method: string) {
  const date = Date.now();
  return Object.freeze({
    id: "UV-" + crypto.randomUUID().toUpperCase(),
    date,
    delivery: date + 5 * 86400000,
    method,
    amount: totals(lines, coupon).payable,
    items: Object.freeze(
      lines.map((l) =>
        Object.freeze({
          title: books[l.id].title,
          edition: l.edition,
          qty: l.qty,
        }),
      ),
    ),
  });
}
export type Order = ReturnType<typeof snapshot>;
