import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Line, Coupon } from "../types.ts";
import { offer, totals } from "../utils/pricing.ts";
import { books } from "../data/books.ts";
function merge(lines: Line[], item: Line) {
  const match = lines.find(
    (l) => l.id === item.id && l.edition === item.edition,
  );
  return match
    ? lines.map((l) => (l === match ? { ...l, qty: l.qty + item.qty } : l))
    : [...lines, item];
}

function checked(lines: Line[], coupon: Coupon | null) {
  const error =
    coupon && offer(coupon.code, totals(lines, null).subtotal).error;
  return error
    ? { lines, coupon: null, notice: coupon!.code + " removed. " + error }
    : { lines, coupon };
}
type Bag = {
  notice: string;
  dismiss: () => void;
  clear: () => void;
  validate: () => void;
  lines: Line[];
  coupon: Coupon | null;
  setCoupon: (coupon: Coupon | null) => void;
  add: (item: Line) => void;
  replace: (index: number, item: Line) => void;
};
export const useBag = create<Bag>()(
  persist(
    (set) => ({
      lines: [],
      coupon: null,
      notice: "",
      dismiss: () => set({ notice: "" }),
      clear: () => set({ lines: [], coupon: null, notice: "" }),
      validate: () => set((s) => checked(s.lines, s.coupon)),
      setCoupon: (coupon) =>
        set((s) => ({ notice: "", ...checked(s.lines, coupon) })),
      add: (item) => set((s) => checked(merge(s.lines, item), s.coupon)),
      replace: (index, item) =>
        set((s) => {
          const rest = s.lines.filter((_, i) => i !== index);
          const lines =
            item.qty <= 0
              ? rest
              : rest.some((l) => l.id === item.id && l.edition === item.edition)
                ? merge(rest, item)
                : s.lines.map((l, i) => (i === index ? item : l));
          return checked(lines, s.coupon);
        }),
    }),
    {
      name: "unbound-volume-v1",
      merge: (stored, current) => {
        const saved = stored as Partial<Bag> | null;
        let lines: Line[] = [];
        if (Array.isArray(saved?.lines)) {
          for (const line of saved.lines) {
            if (
              !line ||
              !Number.isInteger(line.id) ||
              !books[line.id] ||
              !["Paperback", "Hardcover"].includes(line.edition) ||
              !Number.isSafeInteger(line.qty) ||
              line.qty < 1
            )
              continue;
            lines = merge(lines, {
              id: line.id,
              edition: line.edition,
              qty: line.qty,
            });
          }
        }
        const coupon =
          typeof saved?.coupon?.code === "string"
            ? { code: saved.coupon.code }
            : null;
        return { ...current, ...checked(lines, coupon) };
      },
      partialize: ({ lines, coupon }) => ({ lines, coupon }),
    },
  ),
);
