import React, { useState } from "react";
import { money, offers, available, savings } from "./store";
import { Back } from "./ui";
export default function Coupons({ bill, apply, go }) {
  const { subtotal, offer } = bill;
  const [error, setError] = useState("");
  const eligible = offers
    .filter((o) => available(o, subtotal))
    .sort((a, b) => savings(b, subtotal) - savings(a, subtotal));
  const reason = (o) =>
    Date.now() >= Date.parse(o.expiry + "T23:59:59+05:30")
      ? "This coupon has expired."
      : "Add " + money(o.min - subtotal) + " more to unlock";
  function submit(e) {
    e.preventDefault();
    const code = e.target.elements.code.value.trim().toUpperCase();
    const found = offers.find((o) => o.code === code);
    if (!found)
      return setError(
        code
          ? "Unknown coupon. Check the spelling or choose an offer below."
          : "Enter a coupon code.",
      );
    if (!available(found, subtotal)) return setError(reason(found));
    apply(code);
  }
  return (
    <section className="narrow">
      <Back go={go} />
      <div className="row">
        <h1>Coupons</h1>Bag value {money(subtotal)}
      </div>
      <form onSubmit={submit} className="row">
        <input
          aria-label="Coupon code"
          name="code"
          placeholder="Enter coupon code"
          onChange={() => setError("")}
        />
        <button className="solid">Apply</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {[eligible, offers.filter((o) => !eligible.includes(o))].map(
        (group, i) => (
          <section key={i}>
            <h2>
              {i ? "Unavailable" : "Available"} ({group.length})
            </h2>
            {group.map((o) => (
              <div key={o.code} className="panel deal">
                <div className="row">
                  <b>{o.code}</b>
                  {eligible[0] === o && <strong>Best offer</strong>}
                </div>
                <h3>
                  {o.rate
                    ? o.rate + "% off up to " + money(o.cap)
                    : "Flat " + money(o.cap) + " off"}
                </h3>
                <p>
                  On all footwear orders of {money(o.min)} or more. Valid until
                  31 Dec 2029.
                </p>
                {i ? (
                  <b>{reason(o)}</b>
                ) : (
                  <div className="row">
                    <strong>Save {money(savings(o, subtotal))}</strong>
                    <button className="solid" onClick={() => apply(o.code)}>
                      {offer === o ? "Applied" : "Apply"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>
        ),
      )}
    </section>
  );
}
