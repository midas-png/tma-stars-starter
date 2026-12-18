type BotApiResponse<T> = { ok: true; result: T } | { ok: false; description: string; error_code: number };

export class BotApiError extends Error {
  constructor(
    readonly method: string,
    readonly code: number,
    description: string,
  ) {
    super(`${method} failed (${code}): ${description}`);
  }
}

/** Minimal typed wrapper over https://core.telegram.org/bots/api */
export const callBotApi = async <T>(
  botToken: string,
  method: string,
  params: Record<string, unknown>,
): Promise<T> => {
  const res = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(params),
  });
  const body = (await res.json()) as BotApiResponse<T>;
  if (!body.ok) throw new BotApiError(method, body.error_code, body.description);
  return body.result;
};
