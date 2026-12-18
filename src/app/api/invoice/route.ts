import { NextResponse } from "next/server";
import { getServerEnv } from "@/shared/config/env";
import { validateInitData } from "@/shared/lib/telegram/init-data";
import { callBotApi } from "@/shared/lib/telegram/bot-api";
import { findProduct } from "@/entities/product/catalog";
import { encodePayload } from "@/shared/lib/payments/payload";

type Body = { productId?: unknown };

/** Client sends `Authorization: tma <initData>` and `{ productId }`. Returns `{ url }` for openInvoice. */
export async function POST(req: Request) {
  try {
    const env = getServerEnv();

    const auth = req.headers.get("authorization") ?? "";
    const initData = auth.startsWith("tma ") ? auth.slice(4) : "";
    const check = validateInitData(initData, { botToken: env.botToken, maxAgeSec: env.initDataMaxAgeSec });
    if (!check.ok) return NextResponse.json({ error: check.reason }, { status: 401 });

    const body = (await req.json().catch(() => ({}))) as Body;
    const product = typeof body.productId === "string" ? findProduct(body.productId) : undefined;
    if (!product) return NextResponse.json({ error: "unknown_product" }, { status: 400 });

    const url = await callBotApi<string>(env.botToken, "createInvoiceLink", {
      title: product.title,
      description: product.description,
      payload: encodePayload({ userId: check.data.user.id, productId: product.id }),
      provider_token: "", // empty for Telegram Stars
      currency: "XTR",
      prices: [{ label: product.title, amount: product.stars }], // Stars: exactly one price item
    });

    return NextResponse.json({ url });
  } catch (err) {
    // Messages here never include the bot token: env errors name the variable, Bot API errors the method.
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("invoice error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
