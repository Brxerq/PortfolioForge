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
  /** The count beside the experience heading: the first year of work. */
  since: 'Since {year}',
  /** The sticker on a project with neither a picture nor a link. */
  offline: 'Offline now',
  ...tier2.en
};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ar: {
    menu: 'القائمة',
    closeMenu: 'إغلاق القائمة',
    now: 'الآن',
    letsTalk: 'لنتحدث',
    pauseMarquee: 'إيقاف الأسماء المتحركة',
    since: 'منذ {year}',
    offline: 'غير متاح الآن',
    ...tier2.ar
  },
  es: {
    menu: 'Menú',
    closeMenu: 'Cerrar menú',
    now: 'Ahora',
    letsTalk: 'Hablemos',
    pauseMarquee: 'Pausar los nombres en movimiento',
    since: 'Desde {year}',
    offline: 'Sin conexión ahora',
    ...tier2.es
  },
  fr: {
    menu: 'Menu',
    closeMenu: 'Fermer le menu',
    now: 'En cours',
    letsTalk: 'Parlons-en',
    pauseMarquee: 'Mettre en pause les noms qui défilent',
    since: 'Depuis {year}',
    offline: 'Hors ligne',
    ...tier2.fr
  },
  de: {
    menu: 'Menü',
    closeMenu: 'Menü schließen',
    now: 'Jetzt',
    letsTalk: 'Lass uns reden',
    pauseMarquee: 'Laufende Namen anhalten',
    since: 'Seit {year}',
    offline: 'Gerade offline',
    ...tier2.de
  },
  'zh-Hans': {
    menu: '菜单',
    closeMenu: '关闭菜单',
    now: '现在',
    letsTalk: '聊聊吧',
    pauseMarquee: '暂停滚动的名称',
    since: '{year} 年至今',
    offline: '暂时下线',
    ...tier2['zh-Hans']
  },
  'zh-Hant': {
    menu: '選單',
    closeMenu: '關閉選單',
    now: '現在',
    letsTalk: '聊聊吧',
    pauseMarquee: '暫停捲動的名稱',
    since: '{year} 年至今',
    offline: '暫時下線',
    ...tier2['zh-Hant']
  },
  ja: {
    ...tier2.ja,
    menu: 'メニュー',
    closeMenu: 'メニューを閉じる',
    now: '現在',
    letsTalk: '話しましょう',
    pauseMarquee: '流れる名前を一時停止',
    since: '{year} 年から',
    offline: '現在オフライン'
  },
  ko: {
    ...tier2.ko,
    menu: '메뉴',
    closeMenu: '메뉴 닫기',
    now: '현재',
    letsTalk: '이야기해요',
    pauseMarquee: '움직이는 이름 멈추기',
    since: '{year}년부터',
    offline: '지금 오프라인'
  },
  pt: {
    ...tier2.pt,
    menu: 'Menu',
    closeMenu: 'Fechar menu',
    now: 'Agora',
    letsTalk: 'Vamos conversar',
    pauseMarquee: 'Pausar os nomes em movimento',
    since: 'Desde {year}',
    offline: 'Fora do ar agora'
  },
  ru: {
    ...tier2.ru,
    menu: 'Меню',
    closeMenu: 'Закрыть меню',
    now: 'Сейчас',
    letsTalk: 'Давайте поговорим',
    pauseMarquee: 'Остановить бегущие названия',
    since: 'С {year} г.',
    offline: 'Сейчас не в сети'
  }
};
