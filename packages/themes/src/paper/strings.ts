import type { ThemeWords } from '../theme-words';
import { tier2 } from './strings-tier2';

/**
 * Paper's own fixed words, in English. Add a key here and the same key in every language below (the type and
 * `theme-words.test.ts` check it). The shell reads them as `ShellProps.words`, a layout as `ctx.words`, both already
 * in the page's language: `props.words as Words`. A layout imports the type from `@portfolioforge/themes/words/paper`.
 */
const en = {
  ...tier2.en,
  /** The palette switch: the paper stock now, and its name for a screen reader with the next one. */
  paper: 'Paper: {name}',
  nextPaper: 'Paper: {name}. Next: {next}',
  /** The contents sheet in the top line. */
  contents: 'Contents',
  to: 'To',
  top: 'Back to top',
  /** A project with no link. */
  offline: 'Not online any more',
  /** Before the tags of a job or a school. */
  filed: 'Filed under',
  /** The kicker of a list section's head: how many entries. */
  entries: 'Entries: {n}'
};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ar: {
    ...tier2.ar,
    paper: 'الورق: {name}',
    nextPaper: 'الورق: {name}. التالي: {next}',
    contents: 'المحتويات',
    to: 'إلى',
    top: 'العودة إلى الأعلى',
    offline: 'لم يعد متاحًا على الإنترنت',
    filed: 'ضمن',
    entries: 'العناصر: {n}'
  },
  es: {
    ...tier2.es,
    paper: 'Papel: {name}',
    nextPaper: 'Papel: {name}. Siguiente: {next}',
    contents: 'Índice',
    to: 'Para',
    top: 'Volver arriba',
    offline: 'Ya no está en línea',
    filed: 'Archivado en',
    entries: 'Entradas: {n}'
  },
  fr: {
    ...tier2.fr,
    paper: 'Papier : {name}',
    nextPaper: 'Papier : {name}. Suivant : {next}',
    contents: 'Sommaire',
    to: 'À',
    top: 'Haut de page',
    offline: 'N’est plus en ligne',
    filed: 'Classé dans',
    entries: 'Entrées : {n}'
  },
  de: {
    ...tier2.de,
    paper: 'Papier: {name}',
    nextPaper: 'Papier: {name}. Nächstes: {next}',
    contents: 'Inhalt',
    to: 'An',
    top: 'Nach oben',
    offline: 'Nicht mehr online',
    filed: 'Abgelegt unter',
    entries: 'Einträge: {n}'
  },
  'zh-Hans': {
    ...tier2['zh-Hans'],
    paper: '纸张：{name}',
    nextPaper: '纸张：{name}。下一个：{next}',
    contents: '目录',
    to: '致',
    top: '回到顶部',
    offline: '已不在线',
    filed: '归类于',
    entries: '条目：{n}'
  },
  'zh-Hant': {
    ...tier2['zh-Hant'],
    paper: '紙張：{name}',
    nextPaper: '紙張：{name}。下一個：{next}',
    contents: '目錄',
    to: '致',
    top: '回到頂部',
    offline: '已不在線',
    filed: '歸類於',
    entries: '條目：{n}'
  },
  ja: {
    ...tier2.ja,
    paper: '用紙: {name}',
    nextPaper: '用紙: {name}。次: {next}',
    contents: '目次',
    to: '宛先',
    top: '先頭へ戻る',
    offline: '公開終了',
    filed: '分類',
    entries: '項目数: {n}'
  },
  ko: {
    ...tier2.ko,
    paper: '종이: {name}',
    nextPaper: '종이: {name}. 다음: {next}',
    contents: '목차',
    to: '받는 사람',
    top: '맨 위로',
    offline: '더 이상 온라인에 없음',
    filed: '분류',
    entries: '항목: {n}'
  },
  pt: {
    ...tier2.pt,
    paper: 'Papel: {name}',
    nextPaper: 'Papel: {name}. Próximo: {next}',
    contents: 'Índice',
    to: 'Para',
    top: 'Voltar ao topo',
    offline: 'Não está mais on-line',
    filed: 'Arquivado em',
    entries: 'Entradas: {n}'
  },
  ru: {
    ...tier2.ru,
    paper: 'Бумага: {name}',
    nextPaper: 'Бумага: {name}. Далее: {next}',
    contents: 'Содержание',
    to: 'Кому',
    top: 'Наверх',
    offline: 'Больше не в сети',
    filed: 'Рубрика',
    entries: 'Записи: {n}'
  }
};
