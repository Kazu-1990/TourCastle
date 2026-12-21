import { PAGES, ALERTS } from './config.js';

const CAPTION_LIMIT = 1024; // محدودیت تلگرام برای کپشن عکس
const EXPIRE_SECONDS = 15 * 60; // انقضا بعد از ۱۵ دقیقه بی‌فعالیتی

const EXPIRED_TEXT = '⌛ این پیام منقضی شده است. برای شروع دوباره، /tour را در گروه بفرست.';

function clip(text) {
  return text.length > CAPTION_LIMIT ? text.slice(0, CAPTION_LIMIT - 1) + '…' : text;
}

// IMAGE_VERSION را هر وقت عکسی عوض کردی بالا ببر تا تلگرام عکس جدید را بگیرد
function imageUrl(env, name) {
  const v = env.IMAGE_VERSION || '1';
  return `${env.IMAGE_BASE_URL.replace(/\/$/, '')}/${name}?v=${v}`;
}

const nowSec = () => Math.floor(Date.now() / 1000);

// uid = آیدی کسی که دستور را زده؛ فقط خودش می‌تواند دکمه‌ها را بزند
// ts = زمان آخرین فعالیت (داخل خود دکمه‌ها ذخیره می‌شود، پس نیازی به دیتابیس نیست)
function keyboard(page, uid) {
  const ts = nowSec();
  return {
    inline_keyboard: page.buttons.map((row) =>
      row.map((b) => ({
        text: b.text,
        callback_data: b.alert ? `al:${b.alert}:${uid}:${ts}` : `go:${b.to}:${uid}:${ts}`,
      }))
    ),
  };
}

export async function sendMainMenu(api, env, msg) {
  const page = PAGES.main;
  const uid = msg.from.id;
  const res = await api.call('sendPhoto', {
    chat_id: msg.chat.id,
    photo: imageUrl(env, page.image),
    caption: clip(page.text),
    parse_mode: 'HTML',
    reply_markup: keyboard(page, uid),
  });

  // اگر عکس مشکل داشت، حداقل متن ارسال شود
  if (!res.ok) {
    await api.call('sendMessage', {
      chat_id: msg.chat.id,
      text: page.text,
      parse_mode: 'HTML',
      reply_markup: keyboard(page, uid),
    });
  }
}

export async function handleCallback(api, env, cb) {
  const [kind, key, uid, ts] = (cb.data || '').split(':');
  const chatId = cb.message.chat.id;
  const messageId = cb.message.message_id;

  // بررسی انقضا (پیام‌های قدیمی بدون زمان هم منقضی حساب می‌شوند)
  const last = Number(ts);
  if (!last || nowSec() - last > EXPIRE_SECONDS) {
    await api.call('answerCallbackQuery', {
      callback_query_id: cb.id,
      text: EXPIRED_TEXT,
      show_alert: true,
    });
    return;
  }

  // فقط صاحب منو
  if (String(cb.from.id) !== uid) {
    await api.call('answerCallbackQuery', {
      callback_query_id: cb.id,
      text: '🏰 این منو برای شخص دیگری باز شده. خودت /tour بزن.',
      show_alert: false,
    });
    return;
  }

  // نوتیف (مثل «درحال توسعه»)؛ زمان فعالیت هم تازه می‌شود
  if (kind === 'al') {
    await api.call('answerCallbackQuery', {
      callback_query_id: cb.id,
      text: ALERTS[key] || '🛠 درحال توسعه',
      show_alert: true,
    });
    await api.call('editMessageReplyMarkup', {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: keyboard(PAGES.main, uid),
    });
    return;
  }

  // رفتن به صفحه‌ی دیگر
  const page = PAGES[key];
  await api.call('answerCallbackQuery', { callback_query_id: cb.id });
  if (kind !== 'go' || !page) return;

  await api.call('editMessageMedia', {
    chat_id: chatId,
    message_id: messageId,
    media: {
      type: 'photo',
      media: imageUrl(env, page.image),
      caption: clip(page.text),
      parse_mode: 'HTML',
    },
    reply_markup: keyboard(page, uid),
  });
}
