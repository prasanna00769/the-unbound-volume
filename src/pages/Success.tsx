import { Link, useLocation, useNavigate } from "react-router-dom";

import type { Order } from "../utils/order";
import { money } from "../utils/pricing";
export default function Success() {
  // History state survives refresh and belongs only to this receipt entry.
  const order: Order | null = useLocation().state;
  const navigate = useNavigate();
  if (!order)
    return (
      <div className="empty">
        <h1>No confirmed order yet</h1>
        <Link to="/">Browse books</Link>
      </div>
    );
  const date = (n: number, time = false) =>
    new Date(n).toLocaleString("en-IN", {
      dateStyle: "long",
      timeStyle: time ? "short" : undefined,
      timeZone: "Asia/Kolkata",
    });
  return (
    <div className="receipt">
      <div className="seal" aria-hidden="true">
        ✓
      </div>
      <small>Notes from the bookshop</small>
      <h1>Order confirmed</h1>
      <p>Mock order · No real payment was made.</p>
      <p>
        {order.id}
        <br />
        {date(order.date, true)} IST
      </p>
      <h2>
        {order.method === "Cash on delivery"
          ? "Due on delivery"
          : "Amount paid"}{" "}
        · {money(order.amount)}
      </h2>
      <p>{order.method}</p>
      <ul>
        {order.items.map((i) => (
          <li key={i.title + i.edition}>
            {i.title} · {i.edition} × {i.qty}
          </li>
        ))}
      </ul>
      <p>Estimated delivery · {date(order.delivery)}</p>
      <button
        onClick={() => {
          // Checkout already cleared the purchased bag. Preserve any later additions.
          navigate("/", { replace: true });
        }}
      >
        Continue shopping
      </button>
    </div>
  );
}
