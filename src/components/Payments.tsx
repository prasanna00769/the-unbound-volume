import { useState } from "react";
import { validUpi, cardErrors, network, type Card } from "../utils/payment";
export type Payment =
  | { kind: "upi"; label: string; id: string }
  | { kind: "card" | "bank" | "cod"; label: string };
type Props = { choose: (value: Payment | null) => void };
const apps = ["Google Pay", "PhonePe", "Paytm"];
const banks = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Indian Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Union Bank of India",
];
function Picks({
  items,
  value,
  pick,
}: {
  items: string[];
  value: string;
  pick: (v: string) => void;
}) {
  return (
    <div className="picks">
      {items.map((item) => (
        <button
          key={item}
          aria-pressed={value === item}
          onClick={() => pick(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
function Upi({ choose }: Props) {
  const [app, set] = useState(""),
    [id, write] = useState("");
  const error = !id.trim()
    ? "Enter a mock UPI ID for any UPI payment, e.g. reader@upi."
    : !validUpi(id)
      ? "Invalid UPI ID. Use a format like reader@upi."
      : "";

  function update(nextApp: string, nextId: string) {
    set(nextApp);
    write(nextId);
    choose({
      kind: "upi",
      label: nextApp ? "UPI · " + nextApp : "UPI",
      id: nextId,
    });
  }
  return (
    <>
      <Picks items={apps} value={app} pick={(a) => update(a, id)} />
      <label>
        UPI ID (required)
        <input
          required
          aria-invalid={!!error}
          aria-describedby="upi-feedback"
          placeholder="reader@upi"
          value={id}
          onChange={(e) => update(app, e.target.value)}
        />
      </label>
      <p id="upi-feedback" aria-live="polite">
        {error || "Use fail@upi to simulate a declined payment."}
      </p>
    </>
  );
}
function Banking({ choose }: Props) {
  const [bank, set] = useState("");
  function pick(v: string) {
    set(v);
    choose(v ? { kind: "bank", label: "Net banking · " + v } : null);
  }
  return (
    <>
      <Picks items={banks.slice(0, 3)} value={bank} pick={pick} />
      <label>
        All banks
        <select value={bank} onChange={(e) => pick(e.target.value)}>
          <option value="">Choose a bank</option>
          {banks.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </label>
    </>
  );
}
const names = {
  number: "Card number",
  expiry: "Expiry (MM/YY)",
  cvv: "CVV",
  name: "Cardholder name",
};
function CardForm({ choose }: Props) {
  const [card, set] = useState<Card>({
    number: "",
    expiry: "",
    name: "",
    cvv: "",
  });
  const errors = cardErrors(card);
  function change(k: keyof Card, value: string) {
    const digits = value.replace(/\D/g, "");
    if (k === "number")
      value = digits.slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
    if (k === "expiry")
      value = digits.slice(0, 4).replace(/^(\d\d)(\d)/, "$1/$2");
    if (k === "cvv") value = digits.slice(0, 3);
    const next = { ...card, [k]: value };
    set(next);
    choose(
      Object.values(cardErrors(next)).some(Boolean)
        ? null
        : { kind: "card", label: network(next.number) + " card" },
    );
  }
  return (
    <>
      <p>
        Fictional test card only · 4111 1111 1111 1111 · 12/35 · 123 · Meera Rao
      </p>
      <div className="fields">
        {(Object.keys(names) as (keyof Card)[]).map((k) => (
          <label key={k}>
            {names[k]} {k === "number" && network(card.number)}
            <input
              autoComplete="off"
              aria-invalid={!!card[k] && !!errors[k]}
              aria-describedby={card[k] && errors[k] ? k + "-error" : undefined}
              aria-label={names[k]}
              type={k === "cvv" ? "password" : "text"}
              inputMode={k === "name" ? "text" : "numeric"}
              value={card[k]}
              onChange={(e) => change(k, e.target.value)}
            />
            {card[k] && errors[k] && (
              <span id={k + "-error"} role="alert">
                {errors[k]}
              </span>
            )}
          </label>
        ))}
      </div>
    </>
  );
}
const cod = "Cash on delivery";
export function Payments({ choose, allowed }: Props & { allowed: boolean }) {
  const [method, set] = useState("UPI");
  return (
    <section>
      <h2>Payment method</h2>
      <div className="picks">
        {["UPI", "Card", "Net banking", cod].map((m) => (
          <button
            key={m}
            aria-pressed={method === m}
            disabled={m === cod && !allowed}
            onClick={() => {
              if (method === m) return;
              set(m);
              choose(m === cod ? { kind: "cod", label: cod } : null);
            }}
          >
            {m}
          </button>
        ))}
      </div>
      {!allowed && (
        <p>Cash on delivery requires a payable amount below ₹5,000.</p>
      )}
      {method === "UPI" ? (
        <Upi choose={choose} />
      ) : method === "Card" ? (
        <CardForm choose={choose} />
      ) : method === "Net banking" ? (
        <Banking choose={choose} />
      ) : (
        allowed && <p>Pay when your books arrive.</p>
      )}
    </section>
  );
}
