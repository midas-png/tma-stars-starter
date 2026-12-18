"use client";

import { useCallback, useState } from "react";
import type { InvoiceStatus } from "@/shared/lib/telegram/types";

type BuyState = { status: "idle" | "loading" | InvoiceStatus | "error"; error?: string };

/** Requests an invoice link from our API and opens the native Telegram payment sheet. */
export const useBuy = () => {
  const [state, setState] = useState<BuyState>({ status: "idle" });

  const buy = useCallback(async (productId: string) => {
    const webApp = window.Telegram?.WebApp;
    if (!webApp?.initData) {
      setState({ status: "error", error: "Open this page inside Telegram" });
      return;
    }

    setState({ status: "loading" });
    try {
      const res = await fetch("/api/invoice", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `tma ${webApp.initData}` },
        body: JSON.stringify({ productId }),
      });
      if (!res.ok) {
        const { error } = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(`Invoice request failed (${res.status})${error ? `: ${error}` : ""}`);
      }

      const { url } = (await res.json()) as { url: string };
      // "paid" here is UX only. Access is granted by the webhook on successful_payment.
      webApp.openInvoice(url, (status) => setState({ status }));
    } catch (err) {
      setState({ status: "error", error: err instanceof Error ? err.message : "Network error" });
    }
  }, []);

  return { state, buy };
};
