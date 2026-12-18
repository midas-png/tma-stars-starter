# tma-stars-starter

A small Next.js starter for Telegram Mini Apps that take payments in Telegram Stars.
It covers the parts people usually get wrong: checking `initData` on the server, the
pre-checkout step and granting access only once the payment is confirmed.

No Telegram SDKs. Three runtime dependencies: `next`, `react`, `react-dom`.

## What's inside

- **Server-side `initData` validation** (HMAC-SHA256, constant-time compare, `auth_date` freshness), with tests
- **Invoice links** via `createInvoiceLink` in `XTR`, opened with `Telegram.WebApp.openInvoice`
- **Webhook** protected by `secret_token`, handles `pre_checkout_query` and `successful_payment`
- **Pre-checkout checks:** the payload belongs to the payer, the product exists and the price matches
- **Idempotent payment saving** by `telegram_payment_charge_id` (you need it for `refundStarPayment`)
- **`/start`, `/paysupport`, `/terms`** commands (Telegram requires `/paysupport` for bots that accept Stars)

## Payment flow

```
Mini App ──POST /api/invoice (Authorization: tma <initData>)──▶ server
server   ──createInvoiceLink (XTR)──▶ Telegram ──▶ invoice URL ──▶ Mini App
Mini App ──openInvoice(url)──▶ user pays
Telegram ──pre_checkout_query──▶ webhook ──answerPreCheckoutQuery (within 10 s)
Telegram ──message.successful_payment──▶ webhook ──▶ save charge, grant access
```

The `paid` status in the `openInvoice` callback is for UI only. Grant access in the webhook.

## Run it

1. Create a bot in [@BotFather](https://t.me/BotFather), copy the token.
2. `cp .env.example .env` and fill in `BOT_TOKEN`, `WEBHOOK_SECRET`, `APP_URL`.
3. Deploy (Vercel or any Node host) so `APP_URL` is public HTTPS.
4. `npm install && npm run webhook:set`
5. In BotFather, set the Mini App URL to `APP_URL`. Send `/start` to the bot.

```
npm test         # initData and pre-checkout tests
npm run typecheck
```

## Before production

- Replace the in-memory `PaymentStore` (`src/shared/lib/payments/store.ts`) with a real DB.
  Serverless instances don't share memory.
- Edit `/terms` and `/paysupport` texts in `src/features/stars-payments/webhook-handlers.ts`.
- Products live in `src/entities/product/catalog.ts`.

## Structure

Feature-Sliced Design, kept flat:

```
src/app        Next.js routes: page, /api/invoice, /api/telegram/webhook
src/features   stars-payments: buy hook, product list, webhook handlers
src/entities   product catalog
src/shared     env, Bot API client, initData validation, payments store
```

## Docs

- Mini Apps: https://core.telegram.org/bots/webapps
- Stars payments: https://core.telegram.org/bots/payments-stars
- Bot API: https://core.telegram.org/bots/api

## Need a Mini App built?

I build Telegram Mini Apps with Stars payments end to end: app, bot, payments, deploy.
Message me on Telegram: [@Yan3vans](https://t.me/Yan3vans)

## License

MIT
