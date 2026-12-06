# Бот надсилає PDF на /start (Cloudflare Worker, ~10 хвилин)

Код: `gaid-worker.js`. Бот на `/start` (і на будь-яке повідомлення) надсилає гайд «База на кухні» файлом у чат. Бази даних не треба.

1. Зареєструйся на https://dash.cloudflare.com (безкоштовно).
2. Workers & Pages → Create → Start with Hello World → назва `baza-gaid` → Deploy.
3. Edit code → видали все → встав вміст `gaid-worker.js` → Deploy.
4. Settings → Variables and Secrets → Add:
   - `BOT_TOKEN` — тип Secret — токен бота з @BotFather;
   - `WEBHOOK_SECRET` — тип Secret — будь-який довгий рядок з латиниці й цифр, напр. `baza_7k2m9q4x8w`.
   Натисни Deploy.
5. Відкрий у браузері `https://baza-gaid.<твій-нік>.workers.dev/setup?key=<WEBHOOK_SECRET>`.
   Має бути `"ok": true` і назва бота.
6. Напиши боту `/start` — прийде PDF.

Токен нікому не надсилай (і Claude теж) — він живе тільки в Cloudflare.
