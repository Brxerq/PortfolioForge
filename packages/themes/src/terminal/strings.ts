import type { ThemeWords } from '../theme-words';
import { tier2 } from './strings-tier2';

/**
 * Terminal's own fixed words, in English. Add a key here and the same key in every language below (the type and
 * `theme-words.test.ts` check it). The shell reads them as `ShellProps.words`, a layout as `ctx.words`, both already
 * in the page's language: `props.words as Words`. A layout imports the type from `@portfolioforge/themes/words/terminal`.
 */
const en = {
  location: 'location',
  status: 'status',
  email: 'email',
  to: 'To',
  client: 'client',
  skills: 'skills',
  total: 'total {n}',
  options: '{group} options',
  usage: 'usage',
  tasks: 'tasks: {n} total',
  menu: 'menu',
  more: '{n} more',
  top: 'top',
  ...tier2.en
};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ur: {
    location: 'مقام',
    status: 'حالت',
    email: 'ای میل',
    to: 'بنام',
    client: 'کلائنٹ',
    skills: 'مہارتیں',
    total: 'کل {n}',
    options: '{group} اختیارات',
    usage: 'استعمال',
    tasks: 'کام: کل {n}',
    menu: 'مینو',
    more: '{n} مزید',
    top: 'اوپر',
    ...tier2.ur
  },
  ar: {
    location: 'الموقع',
    status: 'الحالة',
    email: 'البريد',
    to: 'إلى',
    client: 'عميل',
    skills: 'المهارات',
    total: 'المجموع {n}',
    options: 'خيارات {group}',
    usage: 'الاستخدام',
    tasks: 'المهام: {n} إجمالًا',
    menu: 'القائمة',
    more: '{n} أخرى',
    top: 'للأعلى',
    ...tier2.ar
  },
  es: {
    location: 'ubicación',
    status: 'estado',
    email: 'correo',
    to: 'Para',
    client: 'cliente',
    skills: 'habilidades',
    total: 'total {n}',
    options: 'opciones de {group}',
    usage: 'uso',
    tasks: 'tareas: {n} en total',
    menu: 'menú',
    more: '{n} más',
    top: 'arriba',
    ...tier2.es
  },
  fr: {
    location: 'lieu',
    status: 'statut',
    email: 'e-mail',
    to: 'À',
    client: 'client',
    skills: 'compétences',
    total: 'total {n}',
    options: 'options {group}',
    usage: 'utilisation',
    tasks: 'tâches : {n} au total',
    menu: 'menu',
    more: '{n} de plus',
    top: 'haut',
    ...tier2.fr
  },
  de: {
    location: 'Ort',
    status: 'Status',
    email: 'E-Mail',
    to: 'An',
    client: 'Kunde',
    skills: 'Skills',
    total: 'gesamt {n}',
    options: '{group}-Optionen',
    usage: 'Aufruf',
    tasks: 'Aufgaben: {n} gesamt',
    menu: 'Menü',
    more: '{n} weitere',
    top: 'nach oben',
    ...tier2.de
  },
  'zh-Hans': {
    location: '位置',
    status: '状态',
    email: '邮箱',
    to: '收件人',
    client: '客户',
    skills: '技能',
    total: '共 {n}',
    options: '{group} 选项',
    usage: '用法',
    tasks: '任务：共 {n}',
    menu: '菜单',
    more: '还有 {n} 项',
    top: '顶部',
    ...tier2['zh-Hans']
  },
  'zh-Hant': {
    location: '位置',
    status: '狀態',
    email: '郵箱',
    to: '收件人',
    client: '客戶',
    skills: '技能',
    total: '共 {n}',
    options: '{group} 選項',
    usage: '用法',
    tasks: '任務：共 {n}',
    menu: '選單',
    more: '還有 {n} 項',
    top: '頂部',
    ...tier2['zh-Hant']
  }
};
