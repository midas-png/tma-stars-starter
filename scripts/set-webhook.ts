import { getServerEnv } from "../src/shared/config/env";
import { callBotApi } from "../src/shared/lib/telegram/bot-api";

/** Usage: npm run webhook:set (reads .env). */
const main = async () => {
  const env = getServerEnv();
  await callBotApi<boolean>(env.botToken, "setWebhook", {
    url: `${env.appUrl}/api/telegram/webhook`,
    secret_token: env.webhookSecret,
    allowed_updates: ["message", "pre_checkout_query"],
  });
  console.log(`Webhook set to ${env.appUrl}/api/telegram/webhook`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
