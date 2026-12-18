type ServerEnv = {
  botToken: string;
  webhookSecret: string;
  appUrl: string;
  initDataMaxAgeSec: number;
};

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env variable: ${name}`);
  return value;
};

/** Telegram requires HTTPS for webhooks and web_app buttons. */
const httpsUrl = (name: string): string => {
  const value = required(name).replace(/\/+$/, "");
  if (!value.startsWith("https://")) {
    throw new Error(`${name} must start with https:// (got "${value}")`);
  }
  return value;
};

/** Read lazily so `next build` does not fail without secrets. */
export const getServerEnv = (): ServerEnv => ({
  botToken: required("BOT_TOKEN"),
  webhookSecret: required("WEBHOOK_SECRET"),
  appUrl: httpsUrl("APP_URL"),
  initDataMaxAgeSec: Number(process.env.INIT_DATA_MAX_AGE_SEC ?? 86_400),
});
