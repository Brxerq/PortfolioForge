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
  /** The contents sheet in the top line, and the list of the other projects. */
  contents: 'Contents',
  printedOn: 'Printed on',
  to: 'To',
  top: 'Back to top'
};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ur: {
    ...tier2.ur,
    paper: 'کاغذ: {name}',
    nextPaper: 'کاغذ: {name}۔ اگلا: {next}',
    contents: 'فہرست',
    printedOn: 'چھپا ہوا',
    to: 'بنام',
    top: 'اوپر واپس'
  },
  ar: {
    ...tier2.ar,
    paper: 'الورق: {name}',
    nextPaper: 'الورق: {name}. التالي: {next}',
    contents: 'المحتويات',
    printedOn: 'مطبوع على',
    to: 'إلى',
    top: 'العودة إلى الأعلى'
  },
  es: {
    ...tier2.es,
    paper: 'Papel: {name}',
    nextPaper: 'Papel: {name}. Siguiente: {next}',
    contents: 'Índice',
    printedOn: 'Impreso en',
    to: 'Para',
    top: 'Volver arriba'
  },
  fr: {
    ...tier2.fr,
    paper: 'Papier : {name}',
    nextPaper: 'Papier : {name}. Suivant : {next}',
    contents: 'Sommaire',
    printedOn: 'Imprimé sur',
    to: 'À',
    top: 'Haut de page'
  },
  de: {
    ...tier2.de,
    paper: 'Papier: {name}',
    nextPaper: 'Papier: {name}. Nächstes: {next}',
    contents: 'Inhalt',
    printedOn: 'Gedruckt auf',
    to: 'An',
    top: 'Nach oben'
  },
  'zh-Hans': {
    ...tier2['zh-Hans'],
    paper: '纸张：{name}',
    nextPaper: '纸张：{name}。下一个：{next}',
    contents: '目录',
    printedOn: '印于',
    to: '致',
    top: '回到顶部'
  },
  'zh-Hant': {
    ...tier2['zh-Hant'],
    paper: '紙張：{name}',
    nextPaper: '紙張：{name}。下一個：{next}',
    contents: '目錄',
    printedOn: '印於',
    to: '致',
    top: '回到頂部'
  }
};
