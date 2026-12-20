import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Heart,
  ShoppingBag,
  MapPin,
  ChevronDown,
  Check,
  Printer,
  X,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/anton/latin-400.css";
import "./style.css";
import { calculate, merge, money, deliveryDays } from "./store";
import Catalog from "./Catalog";
import Bag from "./Bag";
import Coupons from "./Coupons";
import Checkout, { Address, Items } from "./Checkout";
import { Empty } from "./ui";

function Success({ order, home }) {
  const { id, date, method, bill } = order;
  const arrival = new Date(date);
  arrival.setDate(arrival.getDate() + deliveryDays);
  return (
    <section className="narrow success">
      <Check className="check" size={68} />
      <h1>Order confirmed!</h1>
      <p>
        Estimated delivery by{" "}
        {arrival.toLocaleDateString("en-IN", { dateStyle: "full" })}
      </p>
      <div className="panel">
        {[
          ["Order ID", id],
          [
            "Placed on",
            new Date(date).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            }),
          ],
          ["Payment method", method],
          [
            method === "Cash on delivery" ? "Due on delivery" : "Amount paid",
            money(bill.total),
          ],
        ].map(([k, v]) => (
          <p className="row" key={k}>
            {k}
            <b>{v}</b>
          </p>
        ))}
        <div className="rule">
          <Items lines={bill.lines} />
        </div>
      </div>
      <button className="primary" onClick={home}>
        Continue shopping
      </button>
      <button className="text" onClick={() => window.print()}>
        <Printer size={18} />
        Print / save receipt
      </button>
    </section>
  );
}
const saved = [
  {
    Name: "Arya Kapoor",
    "Flat and street": "24, Indiranagar, 12th Main",
    City: "Bengaluru",
    "PIN code": "560038",
    Mobile: "98••• ••210",
  },
  {
    Name: "Arya Kapoor",
    "Flat and street": "45, MG Road",
    City: "Bengaluru",
    "PIN code": "560001",
    Mobile: "98••• ••210",
  },
];
function useSaved(key, initial) {
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, set];
}
function route() {
  return location.hash.slice(1) || "shop";
}
function App() {
  const [page, setPage] = useState(route),
    [section, setSection] = useState("All Shoes"),
    [query, search] = useState("");
  const [cart, setCart] = useSaved("stride-cart", { bag: [], code: "" }),
    [wishes, wish] = useSaved("stride-wishlist", []);
  const [order, setOrder] = useSaved("stride-order", null);
  const [addresses, setAddresses] = useState(saved),
    [address, setAddress] = useState(saved[0]),
    [editing, edit] = useState(false);
  const [busy, setBusy] = useState(false),
    [loading, load] = useState(true),
    [toast, notify] = useState(null);
  const timer = useRef();
  const { bag, code } = cart,
    bill = calculate(bag, code);
  useEffect(() => {
    const sync = () => {
      setPage(route());
      notify(null);
      edit(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", sync);
    const id = setTimeout(() => load(false), 300);
    return () => {
      clearTimeout(id);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  const go = (to) => {
    if (!busy) {
      location.hash = to;
      window.scrollTo(0, 0);
    }
  };
  function browse(name) {
    setSection(name);
    search("");
    go("shop");
  }
  const home = () => browse("All Shoes");
  function message(text, action, label) {
    clearTimeout(timer.current);
    notify({ text, action, label });
    timer.current = setTimeout(() => notify(null), 4500);
  }
  function change(next, removed) {
    const keep = calculate(next, code).offer;
    setCart({ bag: next, code: keep?.code || "" });
    if (removed)
      message(
        "Item removed" + (code && !keep ? " · Coupon removed" : ""),
        () => setCart(cart),
        "Undo",
      );
    else if (code && !keep)
      message("Coupon removed. Minimum spend no longer met.");
    else notify(null);
  }
  function add(p, size) {
    setCart({ ...cart, bag: merge(bag, { id: p.id, size, qty: 1 }) });
    message("Added to bag · UK " + size, () => go("bag"), "View bag");
  }
  function apply(code) {
    setCart({ bag, code });
    go("bag");
  }
  function finish(method) {
    setOrder({
      id: "ST-" + Date.now().toString(36).toUpperCase(),
      date: Date.now(),
      method,
      bill,
    });
    setCart({ bag: [], code: "" });
    location.replace("#success");
  }
  const props = { go, bill, bag, apply, change };
  const shop = !["bag", "checkout", "coupons", "success"].includes(page);
  return (
    <>
      <header>
        <div className="wrap top">
          <button className="logo" onClick={home} aria-label="Stride home">
            <svg viewBox="0 0 50 34" width="44" fill="currentColor">
              <path d="M1 32 20 2h12L13 32zm17 0L37 2h12L30 32zm17 0 11-17 3 17z" />
            </svg>
            STRIDE
          </button>
          <label className="search">
            <Search size={21} />
            <input
              aria-label="Search shoes"
              type="search"
              value={query}
              placeholder="Search for shoes, brands and more"
              onChange={(e) => {
                setSection("All Shoes");
                search(e.target.value);
                go("shop");
              }}
            />
          </label>
          <button className="location" onClick={() => edit(true)}>
            <MapPin size={21} />
            <span>
              Deliver to
              <b>
                {address.City} {address["PIN code"]} <ChevronDown size={14} />
              </b>
            </span>
          </button>
          <button
            className="shortcut"
            aria-label="Wishlist"
            onClick={() => browse("Wishlist")}
          >
            <Heart />
            <span>Wishlist</span>
            {wishes.length > 0 && <sup>{wishes.length}</sup>}
          </button>
          <button
            className="shortcut"
            aria-label={"Bag, " + bill.count + " items"}
            onClick={() => go("bag")}
          >
            <ShoppingBag />
            <span>Bag</span>
            <sup>{bill.count}</sup>
          </button>
        </div>
      </header>
      {shop ? (
        <Catalog
          {...{ section, query, browse, wishes, add, loading }}
          toggle={(id) =>
            wish(
              wishes.includes(id)
                ? wishes.filter((n) => n !== id)
                : [...wishes, id],
            )
          }
        />
      ) : (
        <main className="flow">
          {page === "success" && order ? (
            <Success order={order} home={home} />
          ) : !bag.length ? (
            <Empty title="Your bag is empty" action={home} />
          ) : page === "coupons" ? (
            <Coupons {...props} />
          ) : page === "checkout" ? (
            <Checkout
              {...{ ...props, address, finish, busy, setBusy }}
              edit={() => edit(true)}
            />
          ) : (
            <Bag
              {...props}
              save={(id) => wish([...new Set([...wishes, id])])}
            />
          )}
        </main>
      )}
      <footer>Made with ❤️ by sksahabaz</footer>
      {editing && (
        <Address
          addresses={addresses}
          close={() => edit(false)}
          choose={(a) => {
            setAddress(a);
            if (!addresses.includes(a)) setAddresses([...addresses, a]);
            edit(false);
          }}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast.text}
          {toast.action && (
            <button
              onClick={() => {
                toast.action();
                notify(null);
              }}
            >
              {toast.label}
            </button>
          )}
          <button aria-label="Dismiss" onClick={() => notify(null)}>
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
