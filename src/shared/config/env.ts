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

/** Read lazily so `next build` does not fail without secrets. */
export const getServerEnv = (): ServerEnv => ({
  botToken: required("BOT_TOKEN"),
  webhookSecret: required("WEBHOOK_SECRET"),
  appUrl: required("APP_URL"),
  initDataMaxAgeSec: Number(process.env.INIT_DATA_MAX_AGE_SEC ?? 86_400),
});
