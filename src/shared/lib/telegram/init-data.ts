import { createHmac, timingSafeEqual } from "node:crypto";

export type TelegramUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
};

export type ValidatedInitData = {
  user: TelegramUser;
  authDate: Date;
  raw: URLSearchParams;
};

export type InitDataResult =
  | { ok: true; data: ValidatedInitData }
  | { ok: false; reason: "missing_hash" | "bad_hash" | "expired" | "missing_user" };

type ValidateOptions = {
  botToken: string;
  maxAgeSec: number;
  now?: Date;
};

const hmac = (key: string | Buffer, data: string): Buffer =>
  createHmac("sha256", key).update(data).digest();

/** Sorted `key=value` pairs joined by "\n", without `hash`. */
export const buildDataCheckString = (params: URLSearchParams): string =>
  [...params.entries()]
    .filter(([key]) => key !== "hash")
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("\n");

/**
 * Validates Telegram.WebApp.initData on the server.
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export const validateInitData = (rawInitData: string, options: ValidateOptions): InitDataResult => {
  const params = new URLSearchParams(rawInitData);
  const receivedHash = params.get("hash");
  if (!receivedHash) return { ok: false, reason: "missing_hash" };

  const secretKey = hmac("WebAppData", options.botToken);
  const expected = hmac(secretKey, buildDataCheckString(params));
  const received = Buffer.from(receivedHash, "hex");

  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return { ok: false, reason: "bad_hash" };
  }

  const authDate = new Date(Number(params.get("auth_date")) * 1000);
  const now = options.now ?? new Date();
  const ageSec = (now.getTime() - authDate.getTime()) / 1000;
  if (Number.isNaN(ageSec) || ageSec > options.maxAgeSec) return { ok: false, reason: "expired" };

  const userJson = params.get("user");
  if (!userJson) return { ok: false, reason: "missing_user" };

  return { ok: true, data: { user: JSON.parse(userJson) as TelegramUser, authDate, raw: params } };
};
