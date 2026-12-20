import React, { useState } from "react";
import {
  SlidersHorizontal,
  ArrowRight,
  ArrowLeft,
  Heart,
  ChevronDown,
  Plus,
  LayoutGrid,
  ArrowUpRight,
} from "lucide-react";
import { products, brands, sizes } from "./store";
import { Modal, Empty, Photo, Price } from "./ui";
const categories = ["Sneakers", "Running", "Basketball", "Slides"];
const slides = [
  [
    "New season drop",
    "Built to",
    "move.",
    "Discover the latest in performance running.",
    "Running",
  ],
  [
    "Court collection",
    "Own the",
    "court.",
    "Explore our basketball collection.",
    "Basketball",
  ],
  [
    "The street edit",
    "Street",
    "icons.",
    "Find your everyday sneakers.",
    "Sneakers",
  ],
];
function Hero({ browse }) {
  const [index, set] = useState(0);
  const [label, title, end, copy, type] = slides[index];
  return (
    <section className={"hero slide" + index} aria-label="Featured collections">
      {index > 0 && (
        <img
          className="campaign"
          alt=""
          src={index === 1 ? "/114.jpg" : "/118.jpg"}
        />
      )}
      <div className="campaignText" key={index}>
        <b className="eyebrow">
          <i />
          {label}
        </b>
        <h1>
          {title} <em>{end}</em>
        </h1>
        <p>{copy}</p>
        <button onClick={() => browse(type)}>
          Shop Now <ArrowUpRight size={19} />
        </button>
      </div>
      <div className="dots">
        {slides.map(([name], i) => (
          <button
            aria-label={name}
            key={name}
            className={index === i ? "active" : ""}
            onClick={() => set(i)}
          />
        ))}
      </div>
      <div className="arrows">
        {[-1, 1].map((n) => (
          <button
            key={n}
            aria-label={n === 1 ? "Next collection" : "Previous collection"}
            onClick={() => set((index + n + 3) % 3)}
          >
            {n === 1 ? <ArrowRight /> : <ArrowLeft />}
          </button>
        ))}
      </div>
    </section>
  );
}
function ProductSheet({ p, close, add }) {
  const [size, pick] = useState(null);
  return (
    <Modal title={p.brand} close={close}>
      <Photo p={p} />
      <h2>{p.name}</h2>
      <Price p={p} />
      <h3>Select size (UK)</h3>
      <div className="choices">
        {sizes.map((n) => (
          <button key={n} aria-pressed={size === n} onClick={() => pick(n)}>
            {n}
          </button>
        ))}
      </div>
      <button
        className="primary"
        disabled={!size}
        onClick={() => {
          add(p, size);
          close();
        }}
      >
        Add to bag <Plus size={18} />
      </button>
    </Modal>
  );
}
export default function Catalog({
  query,
  section,
  browse,
  wishes,
  toggle,
  add,
  loading,
}) {
  const [product, show] = useState(null),
    [filter, open] = useState(false),
    [sort, order] = useState("Recommended");
  const [brand, setBrand] = useState(""),
    [kind, setKind] = useState(""),
    [budget, setBudget] = useState("");
  const reset = () => {
    setBrand("");
    setKind("");
    setBudget("");
  };
  const filtered = [brand, kind, budget].filter(Boolean).length;
  const home = section === "All Shoes" && !query && !filtered;
  const list = products.filter((p) => {
    const match =
      section === "All Shoes" ||
      section === p.type ||
      section === p.brand ||
      section === p.gender ||
      (p.gender === "Unisex" && ["Men", "Women"].includes(section)) ||
      (section === "Sale" && p.off >= 30) ||
      (section === "Wishlist" && wishes.includes(p.id));
    return (
      match &&
      (!brand || p.brand === brand) &&
      (!kind || p.type === kind) &&
      (!budget || p.price < Number(budget)) &&
      [p.name, p.brand, p.type]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
  const sorts = {
    Recommended: () => 0,
    "Price: Low to High": (a, b) => a.price - b.price,
    "Price: High to Low": (a, b) => b.price - a.price,
    "Biggest Discount": (a, b) => b.off - a.off,
  };
  list.sort(sorts[sort]);
  function select(name) {
    reset();
    browse(name);
  }
  return (
    <>
      <nav>
        <div className="wrap">
          {["All Shoes", "Men", "Women", ...categories, "Sale"].map((name) => (
            <button
              key={name}
              className={section === name ? "selected" : ""}
              onClick={() => select(name)}
            >
              {name}
            </button>
          ))}
          <button className="brands" onClick={() => open(true)}>
            <LayoutGrid size={16} /> Categories & Brands{" "}
            <ChevronDown size={15} />
          </button>
        </div>
      </nav>
      <main className="wrap">
        {home && <Hero browse={select} />}
        <div className="toolbar">
          <h2>
            {query ? "Search results" : section} <small>({list.length})</small>
          </h2>
          <button className="outline" onClick={() => open(true)}>
            <SlidersHorizontal size={17} /> Filters {filtered || ""}
          </button>
          <label className="outline sort">
            <span>Sort by</span> <b>{sort}</b>
            <ChevronDown size={16} />
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              {Object.keys(sorts).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        {!home && (
          <button className="reset" onClick={() => select("All Shoes")}>
            Show all shoes ×
          </button>
        )}
        {loading ? (
          <div className="grid" role="status" aria-label="Loading products">
            {[1, 2, 3, 4].map((n) => (
              <div className="skeleton" key={n} />
            ))}
          </div>
        ) : !list.length ? (
          <Empty
            title={
              section === "Wishlist"
                ? "Your wishlist is empty"
                : "No matching shoes"
            }
            action={() => select("All Shoes")}
            label="Browse all shoes"
          />
        ) : (
          <div className="grid">
            {list.map((p) => (
              <article key={p.id}>
                <button className="picture" onClick={() => show(p)}>
                  <Photo p={p} />
                  {p.badge && (
                    <span className={p.badge === "Bestseller" ? "hot" : ""}>
                      {p.badge}
                    </span>
                  )}
                </button>
                <button
                  className="heart"
                  aria-label={"Wishlist " + p.name}
                  aria-pressed={wishes.includes(p.id)}
                  onClick={() => toggle(p.id)}
                >
                  <Heart
                    size={19}
                    fill={wishes.includes(p.id) ? "currentColor" : "none"}
                  />
                </button>
                <button className="info" onClick={() => show(p)}>
                  <b>{p.brand}</b>
                  <span>{p.name}</span>
                  <Price p={p} />
                </button>
                <button
                  className="quick"
                  aria-label={"Add " + p.name + " to bag"}
                  onClick={() => show(p)}
                >
                  <Plus size={20} />
                </button>
              </article>
            ))}
          </div>
        )}
      </main>
      {product && (
        <ProductSheet p={product} close={() => show(null)} add={add} />
      )}
      {filter && (
        <Modal title="Filters" close={() => open(false)}>
          {[
            ["Brand", brands, brand, setBrand],
            ["Category", categories, kind, setKind],
            ["Price", ["5000", "10000", "15000"], budget, setBudget],
          ].map(([name, options, value, change]) => (
            <div key={name}>
              <h3>{name}</h3>
              <div className="choices">
                {options.map((o) => (
                  <button
                    key={o}
                    aria-pressed={o === value}
                    onClick={() => change(o === value ? "" : o)}
                  >
                    {name === "Price"
                      ? "Under ₹" + Number(o).toLocaleString("en-IN")
                      : o}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button className="primary" onClick={() => open(false)}>
            Show {list.length} results
          </button>
          <button className="text" onClick={reset}>
            Reset filters
          </button>
        </Modal>
      )}
    </>
  );
}
