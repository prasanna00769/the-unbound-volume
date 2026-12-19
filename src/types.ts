export type Edition = "Paperback" | "Hardcover";
export type Line = { id: number; edition: Edition; qty: number };
export type Coupon = { code: string };
export type Book = {
  id: number;
  title: string;
  author: string;
  category: string;
  publisher: string;
  prices: Record<Edition, { price: number; mrp: number }>;
};
