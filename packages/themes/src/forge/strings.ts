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
  previousProject: 'Previous project',
  nextProject: 'Next project',
  /** A dot under the projects strip. */
  showProject: 'Show project {n} of {count}',
  /** The projects strip itself, which takes the arrow keys. */
  projectStrip: 'Projects: use the left and right arrow keys',
  /** The button in the contact door that opens the form. */
  writeMessage: 'Write a message',
  /** Under the experience track: shows every role as a list, and back. */
  viewAll: 'View all',
  viewFewer: 'Fewer'
};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ur: {
    ...tier2.ur,
    moreSections: 'مزید حصے',
    previousProject: 'پچھلا پروجیکٹ',
    nextProject: 'اگلا پروجیکٹ',
    showProject: 'پروجیکٹ {n} از {count} دکھائیں',
    projectStrip: 'پروجیکٹ: دائیں اور بائیں تیر والی کلیدیں استعمال کریں',
    writeMessage: 'پیغام لکھیں',
    viewAll: 'سب دیکھیں',
    viewFewer: 'کم دکھائیں'
  },
  ar: {
    ...tier2.ar,
    moreSections: 'أقسام أخرى',
    previousProject: 'المشروع السابق',
    nextProject: 'المشروع التالي',
    showProject: 'عرض المشروع {n} من {count}',
    projectStrip: 'المشاريع: استخدم مفتاحي السهم الأيمن والأيسر',
    writeMessage: 'اكتب رسالة',
    viewAll: 'عرض الكل',
    viewFewer: 'عرض أقل'
  },
  es: {
    ...tier2.es,
    moreSections: 'Más secciones',
    previousProject: 'Proyecto anterior',
    nextProject: 'Proyecto siguiente',
    showProject: 'Ver el proyecto {n} de {count}',
    projectStrip: 'Proyectos: usa las flechas izquierda y derecha',
    writeMessage: 'Escribir un mensaje',
    viewAll: 'Ver todo',
    viewFewer: 'Ver menos'
  },
  fr: {
    ...tier2.fr,
    moreSections: 'Autres sections',
    previousProject: 'Projet précédent',
    nextProject: 'Projet suivant',
    showProject: 'Voir le projet {n} sur {count}',
    projectStrip: 'Projets : utilisez les flèches gauche et droite',
    writeMessage: 'Écrire un message',
    viewAll: 'Tout voir',
    viewFewer: 'Voir moins'
  },
  de: {
    ...tier2.de,
    moreSections: 'Weitere Abschnitte',
    previousProject: 'Vorheriges Projekt',
    nextProject: 'Nächstes Projekt',
    showProject: 'Projekt {n} von {count} zeigen',
    projectStrip: 'Projekte: mit den Pfeiltasten links und rechts blättern',
    writeMessage: 'Nachricht schreiben',
    viewAll: 'Alle ansehen',
    viewFewer: 'Weniger'
  },
  'zh-Hans': {
    ...tier2['zh-Hans'],
    moreSections: '更多栏目',
    previousProject: '上一个项目',
    nextProject: '下一个项目',
    showProject: '显示第 {n} 个项目，共 {count} 个',
    projectStrip: '项目：使用左右方向键',
    writeMessage: '写留言',
    viewAll: '查看全部',
    viewFewer: '收起'
  },
  'zh-Hant': {
    ...tier2['zh-Hant'],
    moreSections: '更多欄目',
    previousProject: '上一個專案',
    nextProject: '下一個專案',
    showProject: '顯示第 {n} 個專案，共 {count} 個',
    projectStrip: '專案：使用左右方向鍵',
    writeMessage: '寫留言',
    viewAll: '查看全部',
    viewFewer: '收起'
  }
};
