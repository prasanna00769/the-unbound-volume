import { useState } from "react";
import type { Book, Edition } from "../types";
export function Cover({ book }: { book: Book }) {
  const [failed, fail] = useState(false);
  return (
    <div className="cover">
      {failed ? (
        <strong>{book.title}</strong>
      ) : (
        <img
          alt={book.title + " cover"}
          src={"/" + book.id + ".webp"}
          onError={() => fail(true)}
        />
      )}
    </div>
  );
}
export function Editions({
  title,
  value,
  change,
}: {
  title: string;
  value: Edition;
  change: (e: Edition) => void;
}) {
  return (
    <select
      aria-label={"Edition for " + title}
      value={value}
      onChange={(e) => change(e.target.value as Edition)}
    >
      <option>Paperback</option>
      <option>Hardcover</option>
    </select>
  );
}
