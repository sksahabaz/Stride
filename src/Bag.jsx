import React from "react";
import {
  Plus,
  Minus,
  Trash2,
  Heart,
  TicketPercent,
  Truck,
  ArrowRight,
} from "lucide-react";
import { money, sizes, merge } from "./store";
import { Back, Photo, Price } from "./ui";
export function Summary({ bill, children }) {
  const { mrp, subtotal, coupon, delivery, total, offer, count } = bill;
  return (
    <aside className="panel">
      <h2>Order summary</h2>
      {[
        [
          "Total MRP (" + count + " item" + (count > 1 ? "s" : "") + ")",
          money(mrp),
        ],
        ["Product discount", "− " + money(mrp - subtotal)],
        [
          "Coupon discount " + (offer?.code || ""),
          coupon ? "− " + money(coupon) : money(0),
        ],
        ["Delivery fee", delivery ? money(delivery) : "Free"],
      ].map(([k, v]) => (
        <p className="row" key={k}>
          {k}
          <b>{v}</b>
        </p>
      ))}
      <h3 className="row rule">
        Amount payable <span>{money(total)}</span>
      </h3>
      <strong>You’re saving {money(mrp - subtotal + coupon)}</strong>
      {children}
    </aside>
  );
}
export default function Bag({ bag, bill, change, go, save, apply }) {
  const { offer, lines, delivery, subtotal } = bill;
  function update(i, fields) {
    const next = bag.filter((_, j) => j !== i);
    const item = { ...bag[i], ...fields };
    if (!item.qty) return change(next, true);
    if (next.some((p) => p.id === item.id && p.size === item.size))
      return change(merge(next, item));
    change(bag.map((p, j) => (i === j ? item : p)));
  }
  return (
    <>
      <Back go={go} to="shop" />
      <h1>Shopping bag</h1>
      <div className="split">
        <section>
          <div className="notice">
            <Truck size={20} />
            {delivery
              ? "Add " + money(1000 - subtotal) + " more for free delivery"
              : "You’ve unlocked free delivery"}
          </div>
          {lines.map((p, i) => (
            <div className="item panel" key={p.id + "-" + p.size}>
              <Photo p={p} />
              <div>
                <b>{p.brand}</b>
                <h3>{p.name}</h3>
                <Price p={p} />
                <div className="actions">
                  <select
                    aria-label={"Size for " + p.name}
                    value={p.size}
                    onChange={(e) => update(i, { size: +e.target.value })}
                  >
                    {sizes.map((n) => (
                      <option key={n} value={n}>
                        UK {n}
                      </option>
                    ))}
                  </select>
                  <div className="step">
                    <button
                      disabled={p.qty === 1}
                      aria-label="Decrease quantity"
                      onClick={() => update(i, { qty: p.qty - 1 })}
                    >
                      <Minus size={15} />
                    </button>
                    {p.qty}
                    <button
                      aria-label="Increase quantity"
                      onClick={() => update(i, { qty: p.qty + 1 })}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
                <div className="actions">
                  <button
                    onClick={() => {
                      save(p.id);
                      update(i, { qty: 0 });
                    }}
                  >
                    <Heart size={16} />
                    Move to wishlist
                  </button>
                  <button onClick={() => update(i, { qty: 0 })}>
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
          <div className="panel row">
            <button onClick={() => go("coupons")}>
              <TicketPercent />
              {offer ? offer.code + " applied · Change" : "Apply coupon"}
            </button>
            {offer ? (
              <button onClick={() => apply("")}>Remove</button>
            ) : (
              <button onClick={() => go("coupons")}>
                View offers <ArrowRight size={16} />
              </button>
            )}
          </div>
        </section>
        <Summary bill={bill}>
          <button className="primary" onClick={() => go("checkout")}>
            Checkout <ArrowRight size={18} />
          </button>
        </Summary>
      </div>
    </>
  );
}
