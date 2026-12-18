import { NextResponse } from "next/server";
import { getServerEnv } from "@/shared/config/env";
import type { Update } from "@/shared/lib/telegram/types";
import { paymentStore } from "@/shared/lib/payments/store";
import { handleMessage, handlePreCheckout } from "@/features/stars-payments/webhook-handlers";

export async function POST(req: Request) {
  const env = getServerEnv();
  if (req.headers.get("x-telegram-bot-api-secret-token") !== env.webhookSecret) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const update = (await req.json()) as Update;
  const deps = { botToken: env.botToken, appUrl: env.appUrl, store: paymentStore };

  try {
    if (update.pre_checkout_query) await handlePreCheckout(deps, update.pre_checkout_query);
    else if (update.message) await handleMessage(deps, update.message);
  } catch (err) {
    // Answer 200 anyway: a non-2xx makes Telegram retry the same update.
    console.error("webhook error", update.update_id, err);
  }
  return NextResponse.json({ ok: true });
}
