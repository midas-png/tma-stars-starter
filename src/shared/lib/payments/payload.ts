/**
 * Invoice payload travels Telegram -> our webhook, so we only trust it
 * after Telegram confirms the payment. Max 128 bytes.
 */
export type InvoicePayload = { userId: number; productId: string };

export const encodePayload = (p: InvoicePayload): string => `${p.userId}:${p.productId}`;

export const decodePayload = (raw: string): InvoicePayload | null => {
  const [userId, productId] = raw.split(":");
  const id = Number(userId);
  if (!productId || !Number.isInteger(id)) return null;
  return { userId: id, productId };
};
