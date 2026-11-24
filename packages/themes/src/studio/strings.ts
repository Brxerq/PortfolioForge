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
  /** The button that stops and starts a running strip (it says whether it is pressed). */
  pauseMarquee: 'Pause moving text',
  /** The count beside the experience heading: the first year of work. */
  since: 'Since {year}',
  /** The sticker on a project with neither a picture nor a link. */
  offline: 'Offline now',
  /** The button under the projects when more than seven: it shows the rest, then folds them again. */
  showAllSites: 'Show all {count} sites',
  showFewerSites: 'Show fewer sites',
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
    pauseMarquee: 'إيقاف النص المتحرك',
    since: 'منذ {year}',
    offline: 'غير متاح الآن',
    showAllSites: 'عرض كل المواقع ({count})',
    showFewerSites: 'عرض مواقع أقل',
    ...tier2.ar
  },
  es: {
    menu: 'Menú',
    closeMenu: 'Cerrar menú',
    now: 'Ahora',
    letsTalk: 'Hablemos',
    pauseMarquee: 'Pausar el texto en movimiento',
    since: 'Desde {year}',
    offline: 'Sin conexión ahora',
    showAllSites: 'Ver los {count} sitios',
    showFewerSites: 'Ver menos sitios',
    ...tier2.es
  },
  fr: {
    menu: 'Menu',
    closeMenu: 'Fermer le menu',
    now: 'En cours',
    letsTalk: 'Parlons-en',
    pauseMarquee: 'Mettre en pause le texte qui défile',
    since: 'Depuis {year}',
    offline: 'Hors ligne',
    showAllSites: 'Voir les {count} sites',
    showFewerSites: 'Voir moins de sites',
    ...tier2.fr
  },
  de: {
    menu: 'Menü',
    closeMenu: 'Menü schließen',
    now: 'Jetzt',
    letsTalk: 'Lass uns reden',
    pauseMarquee: 'Laufenden Text anhalten',
    since: 'Seit {year}',
    offline: 'Gerade offline',
    showAllSites: 'Alle {count} Websites zeigen',
    showFewerSites: 'Weniger Websites zeigen',
    ...tier2.de
  },
  'zh-Hans': {
    menu: '菜单',
    closeMenu: '关闭菜单',
    now: '现在',
    letsTalk: '聊聊吧',
    pauseMarquee: '暂停滚动文字',
    since: '{year} 年至今',
    offline: '暂时下线',
    showAllSites: '显示全部 {count} 个网站',
    showFewerSites: '显示较少网站',
    ...tier2['zh-Hans']
  },
  'zh-Hant': {
    menu: '選單',
    closeMenu: '關閉選單',
    now: '現在',
    letsTalk: '聊聊吧',
    pauseMarquee: '暫停捲動文字',
    since: '{year} 年至今',
    offline: '暫時下線',
    showAllSites: '顯示全部 {count} 個網站',
    showFewerSites: '顯示較少網站',
    ...tier2['zh-Hant']
  },
  ja: {
    ...tier2.ja,
    showAllSites: '{count} 件のサイトをすべて表示',
    showFewerSites: '表示するサイトを減らす',
    menu: 'メニュー',
    closeMenu: 'メニューを閉じる',
    now: '現在',
    letsTalk: '話しましょう',
    pauseMarquee: '流れる文字を一時停止',
    since: '{year} 年から',
    offline: '現在オフライン'
  },
  ko: {
    ...tier2.ko,
    showAllSites: '사이트 {count}개 모두 보기',
    showFewerSites: '사이트 적게 보기',
    menu: '메뉴',
    closeMenu: '메뉴 닫기',
    now: '현재',
    letsTalk: '이야기해요',
    pauseMarquee: '움직이는 글자 멈추기',
    since: '{year}년부터',
    offline: '지금 오프라인'
  },
  pt: {
    ...tier2.pt,
    showAllSites: 'Ver todos os {count} sites',
    showFewerSites: 'Ver menos sites',
    menu: 'Menu',
    closeMenu: 'Fechar menu',
    now: 'Agora',
    letsTalk: 'Vamos conversar',
    pauseMarquee: 'Pausar o texto em movimento',
    since: 'Desde {year}',
    offline: 'Fora do ar agora'
  },
  ru: {
    ...tier2.ru,
    showAllSites: 'Показать все сайты ({count})',
    showFewerSites: 'Показать меньше сайтов',
    menu: 'Меню',
    closeMenu: 'Закрыть меню',
    now: 'Сейчас',
    letsTalk: 'Давайте поговорим',
    pauseMarquee: 'Остановить бегущий текст',
    since: 'С {year} г.',
    offline: 'Сейчас не в сети'
  }
};
