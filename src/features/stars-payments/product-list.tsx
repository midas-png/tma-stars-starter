"use client";

import { useEffect } from "react";
import type { Product } from "@/entities/product/catalog";
import { useBuy } from "./use-buy";

const STATUS_TEXT: Record<string, string> = {
  loading: "Opening payment…",
  paid: "Paid. Access will turn on in a few seconds.",
  pending: "Payment is processing…",
  cancelled: "Payment cancelled.",
  failed: "Payment failed. Try again.",
};

export const ProductList = ({ products }: { products: readonly Product[] }) => {
  const { state, buy } = useBuy();

  useEffect(() => {
    window.Telegram?.WebApp.ready();
  }, []);

  return (
    <main style={{ padding: 16, fontFamily: "system-ui, sans-serif" }}>
      {products.map((p) => (
        <section key={p.id} style={{ marginBottom: 16 }}>
          <h2 style={{ margin: "0 0 4px" }}>{p.title}</h2>
          <p style={{ margin: "0 0 8px" }}>{p.description}</p>
          <button type="button" disabled={state.status === "loading"} onClick={() => buy(p.id)}>
            Buy for {p.stars} ⭐
          </button>
        </section>
      ))}
      <p role="status">{state.error ?? STATUS_TEXT[state.status] ?? ""}</p>
    </main>
  );
};
