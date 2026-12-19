import { money, type totals } from "../utils/pricing";

type Props = {
  summary: ReturnType<typeof totals>;
  checkout?: boolean;
  code?: string;
};

export function Breakdown({ summary: t, checkout, code }: Props) {
  return (
    <>
      <h2>Order summary</h2>
      <p>
        {checkout ? `Books (${t.count})` : "Total MRP"}{" "}
        <span>{money(t.mrp)}</span>
      </p>
      <p>
        Product discount <span>− {money(t.discount)}</span>
      </p>
      {checkout && (
        <p>
          Subtotal <span>{money(t.subtotal)}</span>
        </p>
      )}
      <p>
        {code ?? "Coupon discount"} <span>− {money(t.saving)}</span>
      </p>
      <p>
        Delivery fee <span>{t.delivery ? money(t.delivery) : "Free"}</span>
      </p>
    </>
  );
}
