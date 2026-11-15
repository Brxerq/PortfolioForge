import type { ThemeWords } from '../theme-words';
import { tier2 } from './strings-tier2';

/**
 * Studio's own fixed words, in English. Add a key here and the same key in every language below (the type and
 * `theme-words.test.ts` check it). The shell reads them as `ShellProps.words`, a layout as `ctx.words`, both already
 * in the page's language: `props.words as Words`. A layout imports the type from `@portfolioforge/themes/words/studio`.
 */
const en = {
  /** The phone nav's button and the sheet it opens. */
  menu: 'Menu',
  closeMenu: 'Close menu',
  /** The sticker on the current job's card. */
  now: 'Now',
  /** The big line of the closing contact tile. */
  letsTalk: "Let's talk",
  /** The button that stops and starts the skills marquee (it says whether it is pressed). */
  pauseMarquee: 'Pause the moving names',
  ...tier2.en
};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ur: {
    menu: 'مینو',
    closeMenu: 'مینو بند کریں',
    now: 'ابھی',
    letsTalk: 'آئیے بات کریں',
    pauseMarquee: 'چلتے نام روکیں',
    ...tier2.ur
  },
  ar: {
    menu: 'القائمة',
    closeMenu: 'إغلاق القائمة',
    now: 'الآن',
    letsTalk: 'لنتحدث',
    pauseMarquee: 'إيقاف الأسماء المتحركة',
    ...tier2.ar
  },
  es: {
    menu: 'Menú',
    closeMenu: 'Cerrar menú',
    now: 'Ahora',
    letsTalk: 'Hablemos',
    pauseMarquee: 'Pausar los nombres en movimiento',
    ...tier2.es
  },
  fr: {
    menu: 'Menu',
    closeMenu: 'Fermer le menu',
    now: 'En cours',
    letsTalk: 'Parlons-en',
    pauseMarquee: 'Mettre en pause les noms qui défilent',
    ...tier2.fr
  },
  de: {
    menu: 'Menü',
    closeMenu: 'Menü schließen',
    now: 'Jetzt',
    letsTalk: 'Lass uns reden',
    pauseMarquee: 'Laufende Namen anhalten',
    ...tier2.de
  },
  'zh-Hans': {
    menu: '菜单',
    closeMenu: '关闭菜单',
    now: '现在',
    letsTalk: '聊聊吧',
    pauseMarquee: '暂停滚动的名称',
    ...tier2['zh-Hans']
  },
  'zh-Hant': {
    menu: '選單',
    closeMenu: '關閉選單',
    now: '現在',
    letsTalk: '聊聊吧',
    pauseMarquee: '暫停捲動的名稱',
    ...tier2['zh-Hant']
  }
};
