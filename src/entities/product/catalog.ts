export type Product = {
  id: string;
  title: string;
  description: string;
  /** Price in Telegram Stars (currency XTR). */
  stars: number;
};

/** Static catalog. Swap for a DB query in a real app. */
export const PRODUCTS: readonly Product[] = [
  { id: "pro-week", title: "Pro, 7 days", description: "Full access for a week", stars: 50 },
  { id: "pro-month", title: "Pro, 30 days", description: "Full access for a month", stars: 150 },
];

export const findProduct = (id: string): Product | undefined => PRODUCTS.find((p) => p.id === id);
