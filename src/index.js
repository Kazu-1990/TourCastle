import { createApi } from './telegram.js';
import { sendMainMenu, handleCallback } from './menus.js';

export default {
  async fetch(request, env, ctx) {
    if (request.method !== 'POST') {
      return new Response('Tour bot is running ✅');
    }

    // بررسی کلید امنیتی وبهوک (اختیاری ولی پیشنهادی)
    if (env.WEBHOOK_SECRET) {
      const got = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
      if (got !== env.WEBHOOK_SECRET) return new Response('Forbidden', { status: 403 });
    }

    const update = await request.json();
    ctx.waitUntil(handleUpdate(update, env));
    return new Response('ok');
  },
};

async function handleUpdate(update, env) {
  const api = createApi(env.BOT_TOKEN);

  try {
    // دستور /tour
    const msg = update.message;
    if (msg && msg.text && /^\/tour(@\w+)?(\s|$)/i.test(msg.text.trim())) {
      await sendMainMenu(api, env, msg);
      return;
    }

    // کلیک روی دکمه‌های شیشه‌ای
    if (update.callback_query) {
      await handleCallback(api, env, update.callback_query);
    }
  } catch (err) {
    console.error('Update error:', err);
  }
}
