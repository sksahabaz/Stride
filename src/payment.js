export const digits = (s, n) => s.replace(/\D/g, "").slice(0, n);
export function network(number) {
  if (/^4/.test(number)) return "Visa";
  if (
    /^5[1-5]/.test(number) ||
    (+number.slice(0, 4) >= 2221 && +number.slice(0, 4) <= 2720)
  )
    return "Mastercard";
  if (/^(60|65|81|82|508)/.test(number)) return "RuPay";
  return "";
}
export function validCard(n) {
  if (n.length !== 16 || !network(n)) return false;
  return (
    [...n].reduce((sum, c, i) => {
      const v = Number(c) * (i % 2 ? 1 : 2);
      return sum + (v > 9 ? v - 9 : v);
    }, 0) %
      10 ===
    0
  );
}
export function validExpiry(s) {
  const [m, y] = s.split("/");
  return (
    /^(0[1-9]|1[0-2])\/\d{2}$/.test(s) &&
    new Date(2000 + Number(y), Number(m), 1) > new Date()
  );
}
export const validUpi = (s) =>
  /^[a-z0-9][a-z0-9._-]+@[a-z][a-z0-9]{1,}$/i.test(s);
