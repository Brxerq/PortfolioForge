import type { ThemeWords } from '../theme-words';
import { tier2 } from './strings-tier2';

/**
 * Midnight's own fixed words, in English. Add a key here and the same key in every language below (the type and
 * `theme-words.test.ts` check it). The shell reads them as `ShellProps.words`, a layout as `ctx.words`, both already
 * in the page's language: `props.words as Words`. A layout imports the type from `@portfolioforge/themes/words/forge`.
 */
const en = {
  ...tier2.en,
  /** The dock's last slot when it has no room for every section: it opens the command menu. */
  moreSections: 'More sections',
  /** A dot under the projects strip. */
  /** The projects strip itself, which takes the arrow keys. */
  /** The button in the contact door that opens the form. */
  writeMessage: 'Write a message',
  /** Under the experience track: shows every role as a list, and back. */
  viewAll: 'All',
  viewFewer: 'Fewer'
};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ur: {
    ...tier2.ur,
    moreSections: 'مزید حصے',
    writeMessage: 'پیغام لکھیں',
    viewAll: 'سب',
    viewFewer: 'کم دکھائیں'
  },
  ar: {
    ...tier2.ar,
    moreSections: 'أقسام أخرى',
    writeMessage: 'اكتب رسالة',
    viewAll: 'الكل',
    viewFewer: 'عرض أقل'
  },
  es: {
    ...tier2.es,
    moreSections: 'Más secciones',
    writeMessage: 'Escribir un mensaje',
    viewAll: 'Todo',
    viewFewer: 'Ver menos'
  },
  fr: {
    ...tier2.fr,
    moreSections: 'Autres sections',
    writeMessage: 'Écrire un message',
    viewAll: 'Tout',
    viewFewer: 'Voir moins'
  },
  de: {
    ...tier2.de,
    moreSections: 'Weitere Abschnitte',
    writeMessage: 'Nachricht schreiben',
    viewAll: 'Alle',
    viewFewer: 'Weniger'
  },
  'zh-Hans': {
    ...tier2['zh-Hans'],
    moreSections: '更多栏目',
    writeMessage: '写留言',
    viewAll: '全部',
    viewFewer: '收起'
  },
  'zh-Hant': {
    ...tier2['zh-Hant'],
    moreSections: '更多欄目',
    writeMessage: '寫留言',
    viewAll: '全部',
    viewFewer: '收起'
  }
};
