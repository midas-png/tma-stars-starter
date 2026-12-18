import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { validateInitData } from "./init-data";

const BOT_TOKEN = "123456:TEST_TOKEN";
const NOW = new Date("2026-12-18T00:00:00Z");

/** Signs initData the same way Telegram does, to test the validator end to end. */
const sign = (fields: Record<string, string>, token = BOT_TOKEN): string => {
  const params = new URLSearchParams(fields);
  const dataCheckString = [...params.entries()].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  params.set("hash", createHmac("sha256", secret).update(dataCheckString).digest("hex"));
  return params.toString();
};

const fields = {
  auth_date: String(Math.floor(NOW.getTime() / 1000) - 60),
  query_id: "AAE",
  user: JSON.stringify({ id: 42, first_name: "Ian" }),
};

const opts = { botToken: BOT_TOKEN, maxAgeSec: 3600, now: NOW };

describe("validateInitData", () => {
  it("accepts data signed with the bot token", () => {
    const result = validateInitData(sign(fields), opts);
    expect(result.ok && result.data.user.id).toBe(42);
  });

  it("rejects data signed with another token", () => {
    expect(validateInitData(sign(fields, "999:OTHER"), opts)).toEqual({ ok: false, reason: "bad_hash" });
  });

  it("rejects tampered fields", () => {
    const tampered = sign(fields).replace("%22id%22%3A42", "%22id%22%3A43");
    expect(validateInitData(tampered, opts)).toEqual({ ok: false, reason: "bad_hash" });
  });

  it("rejects stale data", () => {
    const old = { ...fields, auth_date: String(Math.floor(NOW.getTime() / 1000) - 7200) };
    expect(validateInitData(sign(old), opts)).toEqual({ ok: false, reason: "expired" });
  });

  it("rejects missing hash", () => {
    expect(validateInitData("auth_date=1", opts)).toEqual({ ok: false, reason: "missing_hash" });
  });
});
