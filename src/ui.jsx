import React, { useEffect, useRef } from "react";
import { X, ArrowLeft, ShoppingBag } from "lucide-react";
import { money } from "./store";
export function Modal({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
export function Back({ go, to = "bag" }) {
  return (
    <button className="back" onClick={() => go(to)}>
      <ArrowLeft size={16} />
      {to === "shop" ? "Continue shopping" : "Back to bag"}
    </button>
  );
}
export function Empty({ title, action, label = "Shop shoes" }) {
  return (
    <div className="empty">
      <ShoppingBag size={38} />
      <h2>{title}</h2>
      <button className="primary" onClick={action}>
        {label}
      </button>
    </div>
  );
}
export function Price({ p }) {
  return (
    <div className="price">
      <b>{money(p.price)}</b> <s>{money(p.mrp)}</s>{" "}
      <strong>{p.off}% off</strong>
    </div>
  );
}
export function Photo({ p }) {
  return (
    <img
      className="photo"
      src={"/" + p.id + ".jpg"}
      alt={p.brand + " " + p.name}
    />
  );
}
