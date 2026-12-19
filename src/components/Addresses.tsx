import { useState } from "react";
import { addressFields, addressError, type Address } from "../utils/payment";
const saved = {
  name: "Meera Rao",
  street: "12, Storybook Lane, Mylapore",
  city: "Chennai",
  state: "Tamil Nadu",
  pin: "600004",
  phone: "9000000000",
};
const blank = { name: "", street: "", city: "", state: "", pin: "", phone: "" };
export function Addresses({ onValid }: { onValid: (valid: boolean) => void }) {
  const [addresses, set] = useState([saved]),
    [selected, select] = useState(0);
  const [editing, edit] = useState<number | null>(null),
    [draft, write] = useState(blank),
    [error, warn] = useState("");
  function open(i: number | null) {
    edit(i);
    write(i === null ? blank : (addresses[i] ?? blank));
    warn("");
    onValid(i === null);
  }
  return (
    <section>
      <h2>Delivery address</h2>
      {editing === null ? (
        <>
          {addresses.map((a, i) => (
            <div key={i} className="address">
              <label>
                <input
                  type="radio"
                  name="address"
                  checked={selected === i}
                  onChange={() => select(i)}
                />
                <span>
                  <strong>{a.name}</strong>
                  <br />
                  {a.street}, {a.city}, {a.state} {a.pin}
                  <br />
                  {a.phone}
                </span>
              </label>
              <button className="plain" onClick={() => open(i)}>
                Edit
              </button>
            </div>
          ))}
          <button className="plain" onClick={() => open(addresses.length)}>
            + Add address
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const reason = addressError(draft);
            if (reason) return warn(reason);
            const next = [...addresses];
            next[editing] = draft;
            set(next);
            select(editing);
            open(null);
          }}
        >
          <div className="fields">
            {(Object.keys(addressFields) as (keyof Address)[]).map((k) => (
              <label key={k}>
                {addressFields[k]}
                <input
                  required
                  maxLength={120}
                  inputMode={k === "phone" || k === "pin" ? "numeric" : "text"}
                  value={draft[k]}
                  onChange={(e) => {
                    write({ ...draft, [k]: e.target.value });
                    warn("");
                  }}
                />
              </label>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="entry">
            <button>Save address</button>
            <button type="button" className="plain" onClick={() => open(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
