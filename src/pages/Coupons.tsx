import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { vouchers } from "../data/coupons";
import { money, offer, totals } from "../utils/pricing";
import { useBag } from "../state/bag";
export default function Coupons() {
  const { lines, coupon, setCoupon } = useBag();
  const { subtotal } = totals(lines, null);
  const navigate = useNavigate();
  const [code, write] = useState(""),
    [error, warn] = useState("");
  const deals = vouchers
    .map((v) => ({ ...v, ...offer(v.code, subtotal) }))
    .sort((a, b) => b.saving - a.saving);
  function apply(value: string) {
    const result = offer(value, subtotal);
    if (result.error) return warn(result.error);
    setCoupon({ code: result.code });
    navigate("/bag");
  }
  return (
    <div className="flow">
      <Link to="/bag">← Your bag</Link>
      <h1>Bookshop vouchers</h1>
      <p>Book subtotal · {money(subtotal)}. One voucher per order.</p>
      <form
        className="entry"
        onSubmit={(e) => {
          e.preventDefault();
          apply(code);
        }}
      >
        <input
          aria-label="Coupon code"
          placeholder="Enter coupon code"
          value={code}
          onChange={(e) => {
            write(e.target.value);
            warn("");
          }}
        />
        <button>Apply code</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {[true, false].map((active) => {
        const group = deals.filter((d) => !d.error === active);
        return (
          <section key={String(active)}>
            <h2>
              {active ? "Available" : "Unavailable"} ({group.length})
            </h2>
            <div className="vouchers">
              {group.map((v) => (
                <article key={v.code} className="voucher">
                  <small>
                    {v === deals[0] && active ? "❦ Best offer · " : ""}
                    {v.title}
                  </small>
                  <h3>{v.code}</h3>
                  <p>
                    {v.percent
                      ? v.percent + "% off up to " + money(v.cap)
                      : money(v.cap) + " off your books"}
                    <br />
                    Minimum order {money(v.min)}
                    <br />
                    Expires{" "}
                    {new Date(v.expires).toLocaleDateString("en-IN", {
                      dateStyle: "medium",
                      timeZone: "Asia/Kolkata",
                    })}
                  </p>
                  {v.error ? (
                    <b>{v.error}</b>
                  ) : (
                    <button
                      aria-label={`Apply ${v.code} · Save ${money(v.saving)}`}
                      onClick={() => apply(v.code)}
                    >
                      {coupon?.code === v.code ? "Applied" : "Apply"} · Save{" "}
                      {money(v.saving)}
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
