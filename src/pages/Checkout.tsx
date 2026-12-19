import { Breakdown } from "../components/Breakdown";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Addresses } from "../components/Addresses";
import { Payments, type Payment } from "../components/Payments";
import { useBag } from "../state/bag";
import { money, totals } from "../utils/pricing";
import { canCod } from "../utils/payment";
import { snapshot } from "../utils/order";
export default function Checkout() {
  const { lines, coupon, clear, validate } = useBag();
  const t = totals(lines, coupon);
  const navigate = useNavigate();
  const [valid, setValid] = useState(true),
    [payment, choose] = useState<Payment | null>(null);
  const [busy, setBusy] = useState(false),
    [error, warn] = useState("");
  const lock = useRef(false),
    timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!lines.length && !busy) return <Navigate to="/bag" replace />;
  const allowed = canCod(t.payable);
  const ready =
    valid && payment && (payment.label !== "Cash on delivery" || allowed);
  function pay() {
    if (!ready || !payment || lock.current) return;
    lock.current = true;
    setBusy(true);
    warn("");
    timer.current = window.setTimeout(() => {
      validate();
      const current = useBag.getState();
      function stop(message: string) {
        lock.current = false;
        setBusy(false);
        warn(message);
      }
      if (current.lines !== lines || current.coupon !== coupon)
        return stop("Your order changed. Review the total and try again.");
      if (payment.fail)
        return stop(
          "Payment declined. Use reader@upi or select another method and retry.",
        );
      const receipt = snapshot(lines, coupon, payment.label);
      navigate("/success", { replace: true, state: receipt });
      clear();
    }, 950);
  }
  const action = (
    <>
      <div className="due">
        <strong>
          {payment?.label === "Cash on delivery"
            ? "Due on delivery"
            : "Amount payable"}
        </strong>
        <strong>{money(t.payable)}</strong>
      </div>
      {error && <p role="alert">{error}</p>}
      <button disabled={!ready || busy} onClick={pay}>
        {busy
          ? "Processing…"
          : error
            ? "Retry payment"
            : payment?.label === "Cash on delivery"
              ? "Pay on delivery"
              : "Pay"}{" "}
        · {money(t.payable)}
      </button>
    </>
  );
  return (
    <div className="flow checkout">
      <Link to="/bag">← Your bag</Link>
      <h1>Checkout</h1>
      <p>
        Demonstration only. Use fictional details. No real money will be
        charged.
      </p>
      <div className="bag">
        <fieldset disabled={busy} aria-label="Delivery and payment">
          <Addresses onValid={setValid} />
          <Payments allowed={allowed} choose={choose} />
        </fieldset>
        <aside>
          <Breakdown summary={t} checkout code={coupon?.code} />
          <div className="paymentBar" aria-live="polite">
            {action}
          </div>
        </aside>
      </div>
    </div>
  );
}
