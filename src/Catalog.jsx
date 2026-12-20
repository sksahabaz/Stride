import React, { useEffect, useState } from "react";
import {
  SlidersHorizontal,
  ArrowRight,
  ArrowLeft,
  Heart,
  ChevronDown,
  Plus,
  LayoutGrid,
  ArrowUpRight,
  Truck,
  Pause,
  Play,
} from "lucide-react";
import { products, brands, sizes, deliveryDays } from "./store";
import { Modal, Empty, Photo, Price } from "./ui";
const categories = ["Sneakers", "Running", "Basketball", "Slides"];
const slideDuration = 5000;
const slides = [
  {
    label: "New season drop",
    title: "Built to",
    end: "move.",
    copy: "Discover the latest in performance running.",
    type: "Running",
    image: "/hero/running.png",
  },
  {
    label: "Colour drop",
    title: "Bold",
    end: "deals.",
    copy: "Get 30% off or more on selected pairs.",
    type: "Sale",
    image: "/hero/drop.png",
  },
  {
    label: "The street edit",
    title: "Street",
    end: "icons.",
    copy: "Find your everyday sneakers.",
    type: "Sneakers",
    image: "/hero/street.png",
  },
];
function Hero({ browse }) {
  const [index, setIndex] = useState(0);
  const [motion] = useState(() =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)"),
  );
  const [paused, setPaused] = useState(() => motion?.matches ?? false);
  const [hidden, setHidden] = useState(document.hidden);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { label, title, end, copy, type } = slides[index];
  const canRotate = !paused && !hidden && !focused && !hovered;

  useEffect(() => {
    const visibilityChanged = () => setHidden(document.hidden);
    const motionChanged = () => {
      if (motion.matches) setPaused(true);
    };
    document.addEventListener("visibilitychange", visibilityChanged);
    motion?.addEventListener("change", motionChanged);
    return () => {
      document.removeEventListener("visibilitychange", visibilityChanged);
      motion?.removeEventListener("change", motionChanged);
    };
  }, [motion]);

  // Start a fresh countdown after navigation or returning to the tab.
  useEffect(() => {
    if (!canRotate) return;
    const timer = window.setTimeout(() => {
      setIndex((index + 1) % slides.length);
    }, slideDuration);
    return () => window.clearTimeout(timer);
  }, [index, canRotate]);

  return (
    <section
      className="hero"
      aria-label="Featured collections"
      aria-roledescription="carousel"
    >
      {slides.map(({ label: name, image }, i) => (
        <div
          key={name}
          aria-hidden="true"
          className={`heroArt slide${i}${i === index ? " active" : ""}`}
        >
          <img
            className="campaign"
            alt=""
            src={image}
            fetchPriority={i === 0 ? "high" : "low"}
          />
        </div>
      ))}
      <div className="campaignText">
        <div aria-live={canRotate ? "off" : "polite"} aria-atomic="true">
          <div key={index} className="campaignCopy">
            <b className="eyebrow">
              <i />
              {label}
            </b>
            <h1>
              {title} <em>{end}</em>
            </h1>
            <p>{copy}</p>
          </div>
        </div>
        <button
          onClick={() => browse(type)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHovered(true);
          }}
          onPointerLeave={() => setHovered(false)}
        >
          Shop Now <ArrowUpRight size={19} />
        </button>
      </div>
      <div className="dots">
        {slides.map(({ label: name }, i) => (
          <button
            aria-label={name}
            key={name}
            className={index === i ? "active" : ""}
            aria-current={index === i ? "true" : undefined}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
      <div className="arrows">
        <button
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
        {[-1, 1].map((n) => (
          <button
            key={n}
            aria-label={n === 1 ? "Next collection" : "Previous collection"}
            onClick={() =>
              setIndex((index + n + slides.length) % slides.length)
            }
          >
            {n === 1 ? <ArrowRight /> : <ArrowLeft />}
          </button>
        ))}
      </div>
    </section>
  );
}
function ProductCard({ product, saved, onToggle, onOpen }) {
  return (
    <article className="product">
      <button
        className="picture"
        aria-label={`View ${product.brand} ${product.name}`}
        onClick={onOpen}
      >
        <img
          className="pair"
          src={`/pairs/${product.id}.jpg`}
          alt=""
          loading="lazy"
        />
        <Photo p={product} />
        <span className="delivery">
          <Truck size={15} />
          {deliveryDays} days
        </span>
        <span className="sizeRange">
          UK{" "}
          <b>
            {sizes[0]}–{sizes.at(-1)}
          </b>
        </span>
      </button>
      <button
        className="heart"
        aria-label={"Wishlist " + product.name}
        aria-pressed={saved}
        onClick={onToggle}
      >
        <Heart size={21} fill={saved ? "currentColor" : "none"} />
      </button>
      <button className="info" onClick={onOpen}>
        <b className="brand">{product.brand}</b>
        <span className="model">{product.name}</span>
        <Price p={product} />
      </button>
      <button
        className="quick"
        aria-label={`Add to cart: ${product.name}`}
        onClick={onOpen}
      >
        Add to cart
      </button>
    </article>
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
      <main className="wrap catalog">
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
              <ProductCard
                key={p.id}
                product={p}
                saved={wishes.includes(p.id)}
                onToggle={() => toggle(p.id)}
                onOpen={() => show(p)}
              />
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
