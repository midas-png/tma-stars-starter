import { callBotApi } from "@/shared/lib/telegram/bot-api";
import type { Message, PreCheckoutQuery } from "@/shared/lib/telegram/types";
import { findProduct } from "@/entities/product/catalog";
import { decodePayload } from "@/shared/lib/payments/payload";
import type { PaymentStore } from "@/shared/lib/payments/store";

type Deps = { botToken: string; appUrl: string; store: PaymentStore };

const send = (deps: Deps, chatId: number, text: string, extra: Record<string, unknown> = {}) =>
  callBotApi(deps.botToken, "sendMessage", { chat_id: chatId, text, ...extra });

/** Pure check, unit-testable. Returns an error message for the user, or null if OK. */
export const checkPreCheckout = (q: PreCheckoutQuery): string | null => {
  const payload = decodePayload(q.invoice_payload);
  if (!payload || payload.userId !== q.from.id) return "Invoice is not valid. Please open it again.";
  const product = findProduct(payload.productId);
  if (!product) return "This item is no longer available.";
  if (q.currency !== "XTR" || q.total_amount !== product.stars) return "Price has changed. Please open the invoice again.";
  return null;
};

/** Must be answered within 10 seconds, so keep it free of slow I/O. */
export const handlePreCheckout = async (deps: Deps, q: PreCheckoutQuery) => {
  const error = checkPreCheckout(q);
  await callBotApi(deps.botToken, "answerPreCheckoutQuery", {
    pre_checkout_query_id: q.id,
    ok: error === null,
    ...(error ? { error_message: error } : {}),
  });
};

/** Grant access only here, after successful_payment, never after pre-checkout. */
const handlePayment = async (deps: Deps, msg: Message) => {
  const p = msg.successful_payment;
  const payload = p ? decodePayload(p.invoice_payload) : null;
  if (!p || !payload) return;

  const isNew = await deps.store.saveIfNew({
    chargeId: p.telegram_payment_charge_id,
    userId: payload.userId,
    productId: payload.productId,
    stars: p.total_amount,
    paidAt: new Date(),
  });
  if (isNew) await send(deps, msg.chat.id, "Payment received, access is on. Thank you!");
};

const COMMANDS: Record<string, (deps: Deps, msg: Message) => Promise<unknown>> = {
  "/start": (deps, msg) =>
    send(deps, msg.chat.id, "Open the app:", {
      reply_markup: { inline_keyboard: [[{ text: "Open", web_app: { url: deps.appUrl } }]] },
    }),
  // Required by Telegram for bots that accept Stars.
  "/paysupport": (deps, msg) =>
    send(deps, msg.chat.id, "Payment issue? Describe it in one message and we will reply within 24 hours."),
  "/terms": (deps, msg) => send(deps, msg.chat.id, "Terms: edit this text in webhook-handlers.ts."),
};

export const handleMessage = async (deps: Deps, msg: Message) => {
  if (msg.successful_payment) return handlePayment(deps, msg);
  const command = msg.text?.split(/\s|@/)[0];
  const handler = command ? COMMANDS[command] : undefined;
  if (handler) await handler(deps, msg);
};
