import { describe, expect, it } from "vitest";
import { checkPreCheckout } from "./webhook-handlers";
import type { PreCheckoutQuery } from "@/shared/lib/telegram/types";

const query = (overrides: Partial<PreCheckoutQuery> = {}): PreCheckoutQuery => ({
  id: "q1",
  from: { id: 42 },
  currency: "XTR",
  total_amount: 50,
  invoice_payload: "42:pro-week",
  ...overrides,
});

describe("checkPreCheckout", () => {
  it("approves a matching invoice", () => {
    expect(checkPreCheckout(query())).toBeNull();
  });

  it("rejects payload issued for another user", () => {
    expect(checkPreCheckout(query({ from: { id: 7 } }))).not.toBeNull();
  });

  it("rejects unknown product", () => {
    expect(checkPreCheckout(query({ invoice_payload: "42:nope" }))).not.toBeNull();
  });

  it("rejects price mismatch", () => {
    expect(checkPreCheckout(query({ total_amount: 999 }))).not.toBeNull();
  });
});
