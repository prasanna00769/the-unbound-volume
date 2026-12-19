import { Breakdown } from "../components/Breakdown";
import { Link } from "react-router-dom";
import { Minus, Plus, Ticket } from "lucide-react";
import { books } from "../data/books";
import { useBag } from "../state/bag";
import { money, totals } from "../utils/pricing";
import { Cover, Editions } from "../components/Book";
export default function Bag() {
  const { lines, coupon, setCoupon, replace } = useBag(),
    t = totals(lines, coupon);
  if (!lines.length)
    return (
      <div className="empty">
        <h1>Your bag is empty</h1>
        <Link to="/">Browse the catalogue</Link>
      </div>
    );
  return (
    <>
      <h1>Your Bag ({t.count})</h1>
      <div className="bag">
        <section>
          {lines.map((l, i) => {
            const b = books[l.id],
              p = b.prices[l.edition];
            const qty = (qty: number) => replace(i, { ...l, qty });
            return (
              <article className="row" key={b.id + l.edition}>
                <Cover book={b} />
                <div>
                  <h2>{b.title}</h2>
                  <p>{b.author}</p>
                  <strong>{money(p.price)} each</strong>
                  <div className="controls">
                    <Editions
                      title={b.title + " · " + l.edition}
                      value={l.edition}
                      change={(edition) => replace(i, { ...l, edition })}
                    />
                    <div className="step">
                      <button
                        aria-label={"Decrease " + b.title + " · " + l.edition}
                        disabled={l.qty === 1}
                        onClick={() => qty(l.qty - 1)}
                      >
                        <Minus />
                      </button>
                      {l.qty}
                      <button
                        aria-label={"Increase " + b.title + " · " + l.edition}
                        onClick={() => qty(l.qty + 1)}
                      >
                        <Plus />
                      </button>
                    </div>
                    <button
                      className="plain"
                      aria-label={`Remove ${b.title}, ${l.edition}`}
                      onClick={() => qty(0)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          <Link to="/">← Continue shopping</Link>
        </section>
        <aside>
          <Breakdown summary={t} />
          <b>
            {t.needed
              ? "Add " + money(t.needed) + " more for free delivery"
              : "Free delivery unlocked"}
          </b>
          <p>
            <Link to="/coupons">
              <Ticket size={17} /> {coupon?.code ?? "View coupons"}
            </Link>
            {coupon && (
              <button className="plain" onClick={() => setCoupon(null)}>
                Remove coupon
              </button>
            )}
          </p>
          <p className="total">
            Amount payable <span>{money(t.payable)}</span>
          </p>
          <Link className="cta" to="/checkout">
            Proceed to checkout →
          </Link>
        </aside>
      </div>
    </>
  );
}
