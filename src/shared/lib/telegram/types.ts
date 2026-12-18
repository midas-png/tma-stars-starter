/** Only the Bot API update fields this starter uses. */

export type PreCheckoutQuery = {
  id: string;
  from: { id: number };
  currency: string;
  total_amount: number;
  invoice_payload: string;
};

export type SuccessfulPayment = {
  currency: string;
  total_amount: number;
  invoice_payload: string;
  telegram_payment_charge_id: string;
  provider_payment_charge_id: string;
};

export type Message = {
  message_id: number;
  chat: { id: number };
  from?: { id: number };
  text?: string;
  successful_payment?: SuccessfulPayment;
};

export type Update = {
  update_id: number;
  message?: Message;
  pre_checkout_query?: PreCheckoutQuery;
};

/** Subset of window.Telegram.WebApp used on the client. */
export type InvoiceStatus = "paid" | "cancelled" | "failed" | "pending";

export type TelegramWebApp = {
  initData: string;
  ready: () => void;
  expand: () => void;
  openInvoice: (url: string, callback?: (status: InvoiceStatus) => void) => void;
};

declare global {
  interface Window {
    Telegram?: { WebApp: TelegramWebApp };
  }
}
