function validName(value: string) {
  const name = value.trim();
  return (
    /^[\p{L}][\p{L}\p{M} .’'-]*$/u.test(name) &&
    (name.match(/\p{L}/gu)?.length ?? 0) >= 2
  );
}
export const validUpi = (id: string) =>
  /^[a-z0-9]+(?:[._-][a-z0-9]+)*@[a-z][a-z0-9]{1,31}$/i.test(id.trim());
export const canCod = (total: number) => total < 5000;
export function network(digits: string) {
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^(60|65|81|82|508)/.test(digits)) return "RuPay";
  return "";
}
export function validExpiry(value: string, now = new Date()) {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) return false;
  const [m, y] = value.split("/").map(Number);
  return new Date(2000 + y, m, 1) > now;
}
export type Card = {
  number: string;
  name: string;
  expiry: string;
  cvv: string;
};
export function cardErrors(c: Card) {
  const digits = c.number.replaceAll(" ", "");
  return {
    number:
      /^\d{16}$/.test(digits) && network(digits)
        ? ""
        : "Enter 16 digits for Visa, Mastercard or RuPay.",
    expiry: validExpiry(c.expiry) ? "" : "Use a current or future MM/YY.",
    cvv: /^\d{3}$/.test(c.cvv) ? "" : "Enter three digits.",
    name: validName(c.name) ? "" : "Enter the name on the card.",
  };
}
export const addressFields = {
  name: "Full name",
  phone: "Mobile number",
  street: "House number and street",
  city: "City",
  state: "State",
  pin: "PIN code",
};
export type Address = Record<keyof typeof addressFields, string>;
export function addressError(a: Address) {
  if (![a.name, a.city, a.state].every(validName))
    return "Enter a name, city and state with at least two letters each.";
  if (!/^[6-9]\d{9}$/.test(a.phone))
    return "Enter a 10-digit Indian mobile number starting with 6–9.";
  if (a.street.trim().length < 5) return "Enter a complete street address.";
  if (!/^[1-9]\d{5}$/.test(a.pin))
    return "Enter a six-digit PIN code that starts with 1–9.";
  return "";
}
