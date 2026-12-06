// Мінімальний бот: на /start (і на будь-яке повідомлення) надсилає PDF-гайд у чат.
// Cloudflare Worker, без бази даних. Змінні в Cloudflare: BOT_TOKEN (Secret), WEBHOOK_SECRET (Secret).

const PDF_URL = "https://sviato-slave.github.io/Project_bot/baza-na-kukhni.pdf";
const CAPTION =
  "«База на кухні» — твій безкоштовний гайд 👇\n\n" +
  "• знайди свою норму калорій і білка без калькулятора\n" +
  "• навчись важити їжу і себе\n" +
  "• 8 правил, щоб не зірватися на солодке\n" +
  "• 16 страв до 20 хвилин\n\n" +
  "Почни з таблиці «Знайди себе» на сторінці 8. Більше бази — @baza.forma";

export default {
  async fetch(req, env) {
    const url = new URL(req.url);

    // Підключення вебхука: відкрий у браузері /setup?key=<WEBHOOK_SECRET>
    if (url.pathname === "/setup") {
      if (url.searchParams.get("key") !== env.WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
      const hook = await tg(env, "setWebhook", {
        url: `${url.origin}/webhook`,
        secret_token: env.WEBHOOK_SECRET,
        allowed_updates: ["message"],
        drop_pending_updates: true,
      });
      const me = await tg(env, "getMe", {});
      return json({ ok: hook.ok, bot: me.result && "@" + me.result.username, webhook: hook });
    }

    if (url.pathname === "/webhook" && req.method === "POST") {
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
      const upd = await req.json().catch(() => ({}));
      const m = upd.message;
      if (m && m.chat && m.chat.type === "private") {
        await tg(env, "sendChatAction", { chat_id: m.chat.id, action: "upload_document" });
        const r = await tg(env, "sendDocument", { chat_id: m.chat.id, document: PDF_URL, caption: CAPTION });
        if (!r.ok) {
          await tg(env, "sendMessage", { chat_id: m.chat.id, text: "Не вдалося надіслати файл 😕 Забери гайд тут: " + PDF_URL });
        }
      }
      return new Response("ok");
    }

    return new Response("Bot is running");
  },
};

async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.json().catch(() => ({ ok: false }));
}

function json(o) {
  return new Response(JSON.stringify(o, null, 2), { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
