export const deliveryDays = 3;
export const products = [
  [
    118,
    "Nike",
    "Air Force 1 ’07 LV8",
    8999,
    11999,
    "Sneakers",
    "Men",
    "Bestseller",
  ],
  [
    70,
    "Adidas",
    "Adizero EVO SL",
    11199,
    13999,
    "Running",
    "Unisex",
    "New Arrival",
  ],
  [87, "ASICS", "GEL-Kayano 14", 12749, 14999, "Running", "Men"],
  [
    225,
    "New Balance",
    "740 Slate Grey",
    8399,
    11999,
    "Sneakers",
    "Women",
    "Bestseller",
  ],
  [38, "Nike", "Vomero Plus", 13499, 14999, "Running", "Women", "New Arrival"],
  [114, "Jordan", "Air Jordan 4 Retro", 16199, 17999, "Basketball", "Men"],
  [74, "Adidas", "Hawaii SPZL", 6999, 9999, "Sneakers", "Unisex"],
  [55, "Puma", "Deviate Pure Nitro", 9599, 11999, "Running", "Men"],
  [203, "Jordan", "Hydro XI", 899, 1499, "Slides", "Unisex"],
  [
    234,
    "New Balance",
    "9060 Vintage Indigo",
    13599,
    16999,
    "Sneakers",
    "Women",
  ],
  [31, "Jordan", "Air Jordan 1 Retro High", 14399, 15999, "Basketball", "Men"],
  [164, "Nike", "Vomero Plus Blue", 11999, 14999, "Running", "Men"],
  [91, "Adidas", "D.O.N. Issue 8", 4799, 7999, "Basketball", "Unisex"],
  [56, "Puma", "Deviate Nitro Elite 4", 12599, 17999, "Running", "Women"],
  [178, "New Balance", "983 Concrete", 8999, 9999, "Sneakers", "Unisex"],
  [106, "Nike", "Air Force 1 ’07 White", 7199, 8999, "Sneakers", "Unisex"],
].map(([id, brand, name, price, mrp, type, gender, badge]) => ({
  id,
  brand,
  name,
  price,
  mrp,
  type,
  gender,
  badge,
  off: Math.round(100 - (price * 100) / mrp),
}));
export const brands = [...new Set(products.map((p) => p.brand))];
export const sizes = [4, 5, 6, 7, 8, 9, 10, 11, 12];
export const money = (n) => "₹" + n.toLocaleString("en-IN");
export const offers = [
  ["STEP100", 599, 100],
  ["MOVE15", 1499, 300, 15],
  ["KICKS500", 3999, 500],
  ["STRIDE10", 6999, 1500, 10],
  ["DOUBLEUP", 15999, 2000],
  ["VIP20", 24999, 6000, 20],
].map(([code, min, cap, rate]) => ({
  code,
  min,
  cap,
  rate,
  expiry: "2029-12-31",
}));
export const available = (o, total) =>
  o && total >= o.min && Date.now() < Date.parse(o.expiry + "T23:59:59+05:30");
export const savings = (o, total) =>
  o.rate ? Math.min(o.cap, Math.round((total * o.rate) / 100)) : o.cap;
export function calculate(bag, code) {
  const lines = bag.map((line) => ({
    ...products.find((p) => p.id === line.id),
    ...line,
  }));
  const sum = (field) => lines.reduce((n, p) => n + p[field] * p.qty, 0);
  const subtotal = sum("price"),
    mrp = sum("mrp");
  const offer = offers.find((o) => o.code === code && available(o, subtotal));
  const coupon = offer ? savings(offer, subtotal) : 0;
  const delivery = subtotal && subtotal <= 999 ? 49 : 0;
  return {
    lines,
    subtotal,
    mrp,
    offer,
    coupon,
    delivery,
    total: subtotal - coupon + delivery,
    count: lines.reduce((n, p) => n + p.qty, 0),
  };
}
export function merge(bag, line) {
  const same = (p) => p.id === line.id && p.size === line.size;
  return bag.some(same)
    ? bag.map((p) => (same(p) ? { ...p, qty: p.qty + line.qty } : p))
    : [...bag, line];
}
