import { JSDOM } from "jsdom";
import assert from "node:assert/strict";
import { readdirSync, existsSync } from "node:fs";
const dom = new JSDOM('<div id="root"></div>', {
  url: "https://stride.test/",
  pretendToBeVisual: true,
});
const { window } = dom;
for (const key of [
  "window",
  "document",
  "localStorage",
  "location",
  "HTMLElement",
  "FormData",
  "Node",
  "MutationObserver",
])
  globalThis[key] = window[key];
window.scrollTo = () => {};
window.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
window.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
const { screen, fireEvent } = await import("@testing-library/react");
const bundle = readdirSync("dist/assets").find((file) => file.endsWith(".js"));
await import("../dist/assets/" + bundle);
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));
const fill = (name, value) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
await screen.findByText("New season drop");
await screen.findByText("Colour drop", {}, { timeout: 6500 });
await click("Pause slideshow");
await new Promise((resolve) => setTimeout(resolve, 5200));
assert.ok(screen.getByText("Colour drop"));
await click("Next collection");
await screen.findByText("The street edit");
await click("Play slideshow");
await screen.findByText("New season drop", {}, { timeout: 6500 });
await click("Previous collection");
await screen.findByText("The street edit");
await click("New season drop");
await screen.findByText("New season drop");
console.log(
  "Hero autoplay, pause, resume, wraparound, arrows and dots passed.",
);
const cards = await screen.findAllByRole("article");
assert.equal(cards.length, 16);
for (const image of document.querySelectorAll("main img")) {
  assert.ok(
    existsSync("dist" + image.getAttribute("src")),
    "Missing asset " + image.src,
  );
}
const favorite = await screen.findByRole("button", {
  name: /Wishlist Air Force.*LV8/,
});
fireEvent.click(favorite);
await screen.findByRole("button", {
  name: /Wishlist Air Force.*LV8/,
  pressed: true,
});
fireEvent.click(favorite);
await click(/Add to cart: Air Force.*LV8/);
await click("7");
await click("Add to bag");
await click("View bag");
await click("Increase quantity");
await click("View offers");
await screen.findByText("Coupons");
fill("Coupon code", "oops");
fireEvent.click(
  screen.getByLabelText("Coupon code").form.querySelector("button"),
);
await screen.findByRole("alert");
fill("Coupon code", "doubleup");
fireEvent.click(
  screen.getByLabelText("Coupon code").form.querySelector("button"),
);
await screen.findByText(/DOUBLEUP applied/);
await click("Checkout");
await screen.findByText("Payment method");
assert.ok(screen.getByText("Pay ₹15,998").disabled);
await click("Card");
fill(/Card number/, "4242424242424242");
fill("Expiry", "1240");
fill("CVV", "123");
fill("Name on card", "Demo User");
assert.equal(screen.getByText("Pay ₹15,998").disabled, false);
assert.ok(!JSON.stringify(localStorage).includes("4242"));
await click("Net banking");
assert.ok(screen.getByText("Pay ₹15,998").disabled);
await click("HDFC Bank");
assert.equal(screen.getByText("Pay ₹15,998").disabled, false);
await click("UPI");
fill("Or enter UPI ID", "fail@upi");
await click("Pay ₹15,998");
await screen.findByText(/Payment failed/, {}, { timeout: 3000 });
await click("Google Pay");
await click("Pay ₹15,998");
await screen.findByText("Order confirmed!", {}, { timeout: 3000 });
assert.equal(JSON.parse(localStorage.getItem("stride-cart")).bag.length, 0);
await click("Continue shopping");
await screen.findByText("Shop Now");
console.log(
  "Five screens, invalid coupon, totals, failure, retry, and cleared bag passed.",
);
await click("Slides");
await click("Add to cart: Hydro XI");
await click("8");
await click("Add to bag");
await click("View bag");
await screen.findByText("Add ₹101 more for free delivery");
await click("Checkout");
await click("Cash on delivery");
await click("Place order · ₹948");
await screen.findByText("Due on delivery", {}, { timeout: 3000 });
console.log("Card, net banking, delivery threshold and COD passed.");
window.close();
