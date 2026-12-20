import React, { useState, useRef, useEffect } from "react";
import { Back, Photo, Modal } from "./ui";
import { money } from "./store";
import { Summary } from "./Bag";
import { digits, network, validCard, validExpiry, validUpi } from "./payment";
import {
  Smartphone,
  CreditCard,
  Landmark,
  Banknote,
  MapPin,
} from "lucide-react";
const banks = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Bank of Baroda",
  "Bank of India",
  "Bank of Maharashtra",
  "Canara Bank",
  "Central Bank of India",
  "Federal Bank",
  "IDBI Bank",
  "IDFC FIRST Bank",
  "Indian Bank",
  "Indian Overseas Bank",
  "IndusInd Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "RBL Bank",
  "UCO Bank",
  "Union Bank of India",
  "Yes Bank",
];
export function Address({ addresses, choose, close }) {
  const [add, set] = useState(false);
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    choose(data);
  }
  return (
    <Modal title={add ? "New address" : "Deliver to"} close={close}>
      {add ? (
        <form onSubmit={submit}>
          {["Name", "Flat and street", "City", "PIN code", "Mobile"].map(
            (k, i) => (
              <label key={k}>
                {k}
                <input
                  name={k}
                  autoComplete="off"
                  required
                  maxLength={[50, 120, 45, 6, 10][i]}
                  pattern={
                    [
                      ".*[a-zA-Z].*",
                      ".*\\S.{3,}",
                      ".*[a-zA-Z].*",
                      "[1-9][0-9]{5}",
                      "[6-9][0-9]{9}",
                    ][i]
                  }
                  inputMode={i > 2 ? "numeric" : "text"}
                  placeholder={
                    [
                      "Full name",
                      "House number and road",
                      "City name",
                      "6 digits",
                      "10 digits",
                    ][i]
                  }
                />
              </label>
            ),
          )}
          <button className="primary">Use this address</button>
        </form>
      ) : (
        <>
          {addresses.map((a, i) => (
            <button className="address panel" key={i} onClick={() => choose(a)}>
              <MapPin />
              <span>
                <b>{a.Name}</b>
                <br />
                {a["Flat and street"]}, {a.City} {a["PIN code"]}
              </span>
            </button>
          ))}
          <button className="primary" onClick={() => set(true)}>
            Add new address
          </button>
        </>
      )}
    </Modal>
  );
}
function Picks({ options, value, select }) {
  return (
    <div className="choices">
      {options.map((o) => (
        <button key={o} aria-pressed={o === value} onClick={() => select(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}
function Field({ label, value, onChange, error, ...attrs }) {
  const [blur, set] = useState(false);
  return (
    <label>
      {label}
      <input
        autoComplete="off"
        {...attrs}
        value={value}
        onBlur={() => set(true)}
        onChange={(e) => onChange(e.target.value)}
      />
      {blur && value && error && <small role="alert">{error}</small>}
    </label>
  );
}
export default function Checkout({
  bill,
  address,
  edit,
  go,
  finish,
  busy,
  setBusy,
}) {
  const { total, lines } = bill;
  const [method, setMethod] = useState("UPI"),
    [upi, setUpi] = useState(""),
    [app, setApp] = useState(""),
    [bank, setBank] = useState("");
  const [number, num] = useState(""),
    [expiry, exp] = useState(""),
    [cvv, security] = useState(""),
    [name, holder] = useState("");
  const [failed, fail] = useState(false);
  const timer = useRef();
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      setBusy(false);
    },
    [],
  );
  const cod = "Cash on delivery";
  const valid =
    method === "UPI"
      ? app || validUpi(upi)
      : method === "Card"
        ? validCard(number) &&
          validExpiry(expiry) &&
          cvv.length === 3 &&
          /^[a-z][a-z .'-]+$/i.test(name.trim())
        : method === cod
          ? total < 5000
          : bank;
  function pay() {
    if (!valid || busy || timer.current) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setBusy(false);
      if (method === "UPI" && upi.toLowerCase() === "fail@upi")
        return fail(true);
      finish(
        method === "Card"
          ? network(number) + " card"
          : app && method === "UPI"
            ? app + " · UPI"
            : method === "Net banking"
              ? bank + " · Net banking"
              : method,
      );
    }, 1300);
  }
  return (
    <>
      <Back go={go} />
      <h1>Checkout</h1>
      <div className="split">
        <section>
          <div className="panel">
            <div className="row">
              <h2>Delivery address</h2>
              <button className="link" onClick={edit}>
                Change
              </button>
            </div>
            <b>{address.Name}</b>
            <p>
              {address["Flat and street"]}, {address.City} {address["PIN code"]}
              <br />
              {address.Mobile}
            </p>
          </div>
          <div className="panel">
            <h2>Payment method</h2>
            <p>Demo checkout. Use test details only.</p>
            {[
              [Smartphone, "UPI"],
              [CreditCard, "Card"],
              [Landmark, "Net banking"],
              [Banknote, cod],
            ].map(([Icon, key]) => (
              <div key={key} className="method">
                <button
                  disabled={key === cod && total >= 5000}
                  aria-expanded={key === method}
                  onClick={() => {
                    setMethod(key);
                    fail(false);
                  }}
                >
                  <Icon size={21} />
                  {key}
                  {key === cod && total >= 5000 && (
                    <small>Below ₹5,000 only</small>
                  )}
                  <i />
                </button>
                {method === key && (
                  <div>
                    {key === "UPI" ? (
                      <>
                        <Picks
                          options={["Google Pay", "PhonePe", "Paytm"]}
                          value={app}
                          select={(o) => {
                            setApp(o);
                            setUpi("");
                            fail(false);
                          }}
                        />
                        <Field
                          label="Or enter UPI ID"
                          placeholder="name@upi"
                          value={upi}
                          onChange={(s) => {
                            setApp("");
                            setUpi(s.trim());
                            fail(false);
                          }}
                          error={
                            !validUpi(upi) && "Use a UPI ID such as name@upi"
                          }
                        />
                      </>
                    ) : key === "Card" ? (
                      <>
                        <Field
                          label={
                            "Card number · " +
                            (network(number) || "Visa, Mastercard or RuPay")
                          }
                          inputMode="numeric"
                          placeholder="4242 4242 4242 4242"
                          value={number.replace(/(.{4})(?=.)/g, "$1 ")}
                          onChange={(v) => num(digits(v, 16))}
                          error={
                            !validCard(number) &&
                            "Check the 16-digit test number"
                          }
                        />
                        <div className="row">
                          <Field
                            label="Expiry"
                            inputMode="numeric"
                            placeholder="MM/YY"
                            value={expiry}
                            onChange={(v) =>
                              exp(digits(v, 4).replace(/^(..)(.)/, "$1/$2"))
                            }
                            error={
                              !validExpiry(expiry) &&
                              "Enter a valid, unexpired MM/YY"
                            }
                          />
                          <Field
                            label="CVV"
                            type="password"
                            inputMode="numeric"
                            placeholder="123"
                            value={cvv}
                            onChange={(v) => security(digits(v, 3))}
                            error={cvv.length !== 3 && "Use 3 digits"}
                          />
                        </div>
                        <Field
                          label="Name on card"
                          placeholder="Test Shopper"
                          value={name}
                          onChange={holder}
                          error={
                            !/^[a-z][a-z .'-]+$/i.test(name.trim()) &&
                            "Enter the cardholder name"
                          }
                        />
                      </>
                    ) : key === cod ? (
                      <p>Pay {money(total)} when your order arrives.</p>
                    ) : (
                      <>
                        <Picks
                          value={bank}
                          select={setBank}
                          options={banks.slice(0, 4)}
                        />
                        <label>
                          All banks
                          <select
                            value={bank}
                            onChange={(e) => setBank(e.target.value)}
                          >
                            <option value="">Select a bank</option>
                            {[...banks].sort().map((b) => (
                              <option key={b}>{b}</option>
                            ))}
                          </select>
                        </label>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          <details className="panel">
            <summary>Review items ({bill.count})</summary>
            <Items lines={lines} />
          </details>
        </section>
        <Summary bill={bill}>
          <div className="pay">
            {failed && (
              <div role="alert">
                Payment failed. Try a different UPI ID or app.
              </div>
            )}
            <button className="primary" disabled={!valid || busy} onClick={pay}>
              {busy
                ? "Processing…"
                : (method === cod ? "Place order · " : "Pay ") + money(total)}
            </button>
          </div>
        </Summary>
      </div>
      {busy && (
        <Modal title="Processing order…" close={() => {}}>
          <progress />
        </Modal>
      )}
    </>
  );
}
export function Items({ lines }) {
  return lines.map((p) => (
    <div className="row mini" key={p.id + "-" + p.size}>
      <Photo p={p} />
      <div>
        {p.brand} {p.name}
        <br />
        <small>
          UK {p.size} · Qty {p.qty}
        </small>
      </div>
      <b>{money(p.qty * p.price)}</b>
    </div>
  ));
}
