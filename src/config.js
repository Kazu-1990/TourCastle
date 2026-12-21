// ساختار صفحه‌ها و دکمه‌ها. برای تغییر دکمه‌ها فقط همین فایل را ویرایش کن.
import { T } from './texts.js';
import { CASTLE_PAGES } from './castle.js';

const back = (to) => [{ text: '🔙 بازگشت', to }];

export const ALERTS = {
  dev: '🛠 این بخش درحال توسعه است.',
};

export const PAGES = {
  main: {
    image: 'tour.jpg',
    text: T.welcome,
    buttons: [
      [{ text: '📜 تاریخچه ناتلرل', to: 'history' }],
      [{ text: '🧬 نژادها', to: 'races' }, { text: '🏰 خاندان‌ها', to: 'families' }],
      [{ text: '🗺 بخش‌های کستل', to: 'castle' }],
      [{ text: '👑 مقامات', to: 'officials' }, { text: '⚖️ قوانین', to: 'rules' }],
    ],
  },

  history: { image: 'no.jpg', text: T.history, buttons: [back('main')] },

  races: {
    image: 'race.jpg',
    text: T.races,
    buttons: [
      [{ text: '🩸 Vampire', to: 'vampire' }, { text: '🍃 Elf', to: 'elf' }],
      [{ text: '🐺 Witcher', to: 'witcher' }, { text: '🌕 Werewolf', to: 'werewolf' }],
      back('main'),
    ],
  },

  vampire: { image: 'vamp.jpg', text: T.vampire, buttons: [back('races')] },
  elf: { image: 'elf.jpg', text: T.elf, buttons: [back('races')] },
  witcher: { image: 'witch.jpg', text: T.witcher, buttons: [back('races')] },
  werewolf: { image: 'wolf.jpg', text: T.werewolf, buttons: [back('races')] },

  families: { image: 'family.jpg', text: T.families, buttons: [back('main')] },
  officials: { image: 'magh.jpg', text: T.officials, buttons: [back('main')] },
  rules: { image: 'Rule.jpg', text: T.rules, buttons: [back('main')] },

  // بخش‌های کستل (فایل castle.js)
  ...CASTLE_PAGES,
};
