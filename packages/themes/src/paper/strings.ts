import type { ThemeWords } from '../theme-words';
import { tier2 } from './strings-tier2';

/**
 * Paper's own fixed words, in English. Add a key here and the same key in every language below (the type and
 * `theme-words.test.ts` check it). The shell reads them as `ShellProps.words`, a layout as `ctx.words`, both already
 * in the page's language: `props.words as Words`. A layout imports the type from `@portfolioforge/themes/words/paper`.
 */
const en = {
  ...tier2.en,
  /** The light and dark switch in the masthead: the edition a press goes to. */
  dayEdition: 'Day edition',
  nightEdition: 'Night edition',
  /** The palette switch: the paper stock now, and its name for a screen reader with the next one. */
  paper: 'Paper: {name}',
  nextPaper: 'Paper: {name}. Next: {next}',
  /** The phone's sections sheet, and the list of the other projects. */
  contents: 'Contents',
  findMe: 'Find me',
  printedOn: 'Printed on',
  writeTo: 'Write to',
  to: 'To',
  /** The kicker over the hero game. */
  puzzle: 'Puzzle',
  /** A project's number in the contents list. */
  page: 'p. {n}',
  top: 'Back to top'
};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ur: {
    ...tier2.ur,
    dayEdition: 'دن کا ایڈیشن',
    nightEdition: 'رات کا ایڈیشن',
    paper: 'کاغذ: {name}',
    nextPaper: 'کاغذ: {name}۔ اگلا: {next}',
    contents: 'فہرست',
    findMe: 'مجھے یہاں پائیں',
    printedOn: 'چھپا ہوا',
    writeTo: 'لکھیں',
    to: 'بنام',
    puzzle: 'پہیلی',
    page: 'ص {n}',
    top: 'اوپر واپس'
  },
  ar: {
    ...tier2.ar,
    dayEdition: 'طبعة النهار',
    nightEdition: 'طبعة الليل',
    paper: 'الورق: {name}',
    nextPaper: 'الورق: {name}. التالي: {next}',
    contents: 'المحتويات',
    findMe: 'تجدني على',
    printedOn: 'مطبوع على',
    writeTo: 'اكتب إلى',
    to: 'إلى',
    puzzle: 'لغز',
    page: 'ص {n}',
    top: 'العودة إلى الأعلى'
  },
  es: {
    ...tier2.es,
    dayEdition: 'Edición de día',
    nightEdition: 'Edición de noche',
    paper: 'Papel: {name}',
    nextPaper: 'Papel: {name}. Siguiente: {next}',
    contents: 'Índice',
    findMe: 'Encuéntrame en',
    printedOn: 'Impreso en',
    writeTo: 'Escribe a',
    to: 'Para',
    puzzle: 'Pasatiempos',
    page: 'p. {n}',
    top: 'Volver arriba'
  },
  fr: {
    ...tier2.fr,
    dayEdition: 'Édition du jour',
    nightEdition: 'Édition du soir',
    paper: 'Papier : {name}',
    nextPaper: 'Papier : {name}. Suivant : {next}',
    contents: 'Sommaire',
    findMe: 'Me trouver',
    printedOn: 'Imprimé sur',
    writeTo: 'Écrire à',
    to: 'À',
    puzzle: 'Jeux',
    page: 'p. {n}',
    top: 'Haut de page'
  },
  de: {
    ...tier2.de,
    dayEdition: 'Tagesausgabe',
    nightEdition: 'Nachtausgabe',
    paper: 'Papier: {name}',
    nextPaper: 'Papier: {name}. Nächstes: {next}',
    contents: 'Inhalt',
    findMe: 'Hier zu finden',
    printedOn: 'Gedruckt auf',
    writeTo: 'Schreiben an',
    to: 'An',
    puzzle: 'Rätsel',
    page: 'S. {n}',
    top: 'Nach oben'
  },
  'zh-Hans': {
    ...tier2['zh-Hans'],
    dayEdition: '日间版',
    nightEdition: '夜间版',
    paper: '纸张：{name}',
    nextPaper: '纸张：{name}。下一个：{next}',
    contents: '目录',
    findMe: '找到我',
    printedOn: '印于',
    writeTo: '来信请寄',
    to: '致',
    puzzle: '游戏',
    page: '第 {n} 页',
    top: '回到顶部'
  },
  'zh-Hant': {
    ...tier2['zh-Hant'],
    dayEdition: '日間版',
    nightEdition: '夜間版',
    paper: '紙張：{name}',
    nextPaper: '紙張：{name}。下一個：{next}',
    contents: '目錄',
    findMe: '找到我',
    printedOn: '印於',
    writeTo: '來信請寄',
    to: '致',
    puzzle: '遊戲',
    page: '第 {n} 頁',
    top: '回到頂部'
  }
};
