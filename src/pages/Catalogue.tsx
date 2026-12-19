import { useState, useEffect } from "react";
import { ShoppingBag, Search, Check } from "lucide-react";
import { books } from "../data/books";
import { useBag } from "../state/bag";
import { discount, money } from "../utils/pricing";
import { Cover, Editions } from "../components/Book";
import type { Edition } from "../types";
export default function Catalogue() {
  const [query, search] = useState(""),
    [category, filter] = useState("All categories"),
    [sort, order] = useState("Featured");
  const [choices, choose] = useState<Record<number, Edition>>({});
  const [added, show] = useState<{ key: string } | null>(null);
  const add = useBag((s) => s.add);
  useEffect(() => {
    const timer = setTimeout(() => show(null), 1500);
    return () => clearTimeout(timer);
  }, [added]);
  const price = (id: number) => books[id].prices[choices[id] ?? "Paperback"];
  const list = books.filter(
    (b) =>
      (category === "All categories" || b.category === category) &&
      (b.title + " " + b.author)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  list.sort((a, b) => {
    const x = price(a.id),
      y = price(b.id);
    switch (sort) {
      case "Price: low to high":
        return x.price - y.price;
      case "Price: high to low":
        return y.price - x.price;
      case "Highest discount":
        return discount(y) - discount(x);
      default:
        return a.id - b.id;
    }
  });
  return (
    <>
      <section className="hero">
        <div>
          <small>Independent booksellers</small>
          <h1>
            For the incurably <i>curious.</i>
          </h1>
          <div className="ornament">❦</div>
        </div>
        <img
          src="/shop.webp"
          width="1250"
          height="417"
          alt=""
          onError={(e) => {
            e.currentTarget.hidden = true;
          }}
        />
      </section>
      <div className="bar">
        <h2>
          The Catalogue <span>({list.length})</span>
        </h2>
        <label>
          <Search size={18} />
          <input
            aria-label="Search books"
            type="search"
            value={query}
            placeholder="Search title or author"
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => filter(e.target.value)}
        >
          {["All categories", ...new Set(books.map((b) => b.category))].map(
            (v) => (
              <option key={v}>{v}</option>
            ),
          )}
        </select>
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {[
            "Featured",
            "Price: low to high",
            "Price: high to low",
            "Highest discount",
          ].map((v) => (
            <option key={v} value={v}>
              {v === "Featured"
                ? "Sort by: Featured"
                : v
                    .replace("Price: low to high", "Low to high (₹)")
                    .replace("Price: high to low", "High to low (₹)")}
            </option>
          ))}
        </select>
      </div>
      {!list.length && (
        <div className="empty">
          <h2>No books found</h2>
          <button
            onClick={() => {
              filter("All categories");
              search("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      <div className="grid">
        {list.map((b) => {
          const edition = choices[b.id] ?? "Paperback",
            p = price(b.id),
            key = b.id + edition;
          return (
            <article key={b.id}>
              <div className="shelf">
                <Cover book={b} />
              </div>
              <small>{b.publisher}</small>
              <h3>{b.title}</h3>
              <p>{b.author}</p>
              <div className="price">
                {money(p.price)} <del>{money(p.mrp)}</del>{" "}
                <b>{discount(p)}% off</b>
              </div>
              <div className="controls">
                <Editions
                  title={b.title}
                  value={edition}
                  change={(e) => choose({ ...choices, [b.id]: e })}
                />
                <button
                  aria-label={`Add to bag · ${b.title}, ${edition}`}
                  onClick={() => {
                    add({ id: b.id, edition, qty: 1 });
                    show({ key });
                  }}
                >
                  {added?.key === key ? (
                    <>
                      <Check />
                      Added
                    </>
                  ) : (
                    <>
                      <ShoppingBag />
                      Add to bag
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
