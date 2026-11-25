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
  /** The index's first entry: the masthead and the hero, lettered A. */
  frontPage: 'Front page',
  to: 'To',
  top: 'Back to top',
  /** The front page headline: the current job title at its company. */
  jobAt: '{role} at {company}',
  /** The front page's figures when the page has no stats section: counted from the clients, projects and activity. */
  figCountries: 'countries with clients',
  figSites: 'live sites',
  figContributions: 'GitHub contributions in the last year',
  /** A project with no link. */
  offline: 'Not online any more',
  /** Before the tags of a job or a school. */
  filed: 'Filed under',
  /** The button under the projects when more than seven: it shows the rest, then folds them again. */
  showAllSites: 'Show all {count} sites',
  showFewerSites: 'Show fewer sites'
};

export type Words = typeof en;

export const words: ThemeWords<Words> = {
  en,
  ar: {
    ...tier2.ar,
    paper: 'الورق: {name}',
    nextPaper: 'الورق: {name}. التالي: {next}',
    contents: 'المحتويات',
    frontPage: 'الصفحة الأولى',
    to: 'إلى',
    top: 'العودة إلى الأعلى',
    jobAt: '{role} في {company}',
    figCountries: 'دولة فيها عملاء',
    figSites: 'موقعًا منشورًا',
    figContributions: 'مساهمة على GitHub في العام الماضي',
    offline: 'لم يعد متاحًا على الإنترنت',
    filed: 'ضمن',
    showAllSites: 'عرض كل المواقع ({count})',
    showFewerSites: 'عرض مواقع أقل'
  },
  es: {
    ...tier2.es,
    paper: 'Papel: {name}',
    nextPaper: 'Papel: {name}. Siguiente: {next}',
    contents: 'Índice',
    frontPage: 'Portada',
    to: 'Para',
    top: 'Volver arriba',
    jobAt: '{role} en {company}',
    figCountries: 'países con clientes',
    figSites: 'sitios en línea',
    figContributions: 'contribuciones en GitHub el último año',
    offline: 'Ya no está en línea',
    filed: 'Archivado en',
    showAllSites: 'Ver los {count} sitios',
    showFewerSites: 'Ver menos sitios'
  },
  fr: {
    ...tier2.fr,
    paper: 'Papier : {name}',
    nextPaper: 'Papier : {name}. Suivant : {next}',
    contents: 'Sommaire',
    frontPage: 'À la une',
    to: 'À',
    top: 'Haut de page',
    jobAt: '{role} chez {company}',
    figCountries: 'pays avec des clients',
    figSites: 'sites en ligne',
    figContributions: 'contributions GitHub sur l’année écoulée',
    offline: 'N’est plus en ligne',
    filed: 'Classé dans',
    showAllSites: 'Voir les {count} sites',
    showFewerSites: 'Voir moins de sites'
  },
  de: {
    ...tier2.de,
    paper: 'Papier: {name}',
    nextPaper: 'Papier: {name}. Nächstes: {next}',
    contents: 'Inhalt',
    frontPage: 'Titelseite',
    to: 'An',
    top: 'Nach oben',
    jobAt: '{role} bei {company}',
    figCountries: 'Länder mit Kunden',
    figSites: 'Live-Websites',
    figContributions: 'GitHub-Beiträge im letzten Jahr',
    offline: 'Nicht mehr online',
    filed: 'Abgelegt unter',
    showAllSites: 'Alle {count} Websites zeigen',
    showFewerSites: 'Weniger Websites zeigen'
  },
  'zh-Hans': {
    ...tier2['zh-Hans'],
    paper: '纸张：{name}',
    nextPaper: '纸张：{name}。下一个：{next}',
    contents: '目录',
    frontPage: '头版',
    to: '致',
    top: '回到顶部',
    jobAt: '{company} {role}',
    figCountries: '个有客户的国家',
    figSites: '个上线网站',
    figContributions: '过去一年的 GitHub 贡献',
    offline: '已不在线',
    filed: '归类于',
    showAllSites: '显示全部 {count} 个网站',
    showFewerSites: '显示较少网站'
  },
  'zh-Hant': {
    ...tier2['zh-Hant'],
    paper: '紙張：{name}',
    nextPaper: '紙張：{name}。下一個：{next}',
    contents: '目錄',
    frontPage: '頭版',
    to: '致',
    top: '回到頂部',
    jobAt: '{company} {role}',
    figCountries: '個有客戶的國家',
    figSites: '個上線網站',
    figContributions: '過去一年的 GitHub 貢獻',
    offline: '已不在線',
    filed: '歸類於',
    showAllSites: '顯示全部 {count} 個網站',
    showFewerSites: '顯示較少網站'
  },
  ja: {
    ...tier2.ja,
    paper: '用紙: {name}',
    nextPaper: '用紙: {name}。次: {next}',
    contents: '目次',
    frontPage: '一面',
    to: '宛先',
    top: '先頭へ戻る',
    jobAt: '{company} {role}',
    figCountries: 'か国のクライアント',
    figSites: '件の公開サイト',
    figContributions: '過去1年の GitHub コントリビューション',
    offline: '公開終了',
    filed: '分類',
    showAllSites: '{count} 件のサイトをすべて表示',
    showFewerSites: '表示するサイトを減らす'
  },
  ko: {
    ...tier2.ko,
    paper: '종이: {name}',
    nextPaper: '종이: {name}. 다음: {next}',
    contents: '목차',
    frontPage: '1면',
    to: '받는 사람',
    top: '맨 위로',
    jobAt: '{company} {role}',
    figCountries: '개국의 고객',
    figSites: '개의 운영 중인 사이트',
    figContributions: '지난 1년간 GitHub 기여',
    offline: '더 이상 온라인에 없음',
    filed: '분류',
    showAllSites: '사이트 {count}개 모두 보기',
    showFewerSites: '사이트 적게 보기'
  },
  pt: {
    ...tier2.pt,
    paper: 'Papel: {name}',
    nextPaper: 'Papel: {name}. Próximo: {next}',
    contents: 'Índice',
    frontPage: 'Capa',
    to: 'Para',
    top: 'Voltar ao topo',
    jobAt: '{role} na {company}',
    figCountries: 'países com clientes',
    figSites: 'sites no ar',
    figContributions: 'contribuições no GitHub no último ano',
    offline: 'Não está mais on-line',
    filed: 'Arquivado em',
    showAllSites: 'Ver todos os {count} sites',
    showFewerSites: 'Ver menos sites'
  },
  ru: {
    ...tier2.ru,
    paper: 'Бумага: {name}',
    nextPaper: 'Бумага: {name}. Далее: {next}',
    contents: 'Содержание',
    frontPage: 'Первая полоса',
    to: 'Кому',
    top: 'Наверх',
    jobAt: '{role}, {company}',
    figCountries: 'стран с клиентами',
    figSites: 'сайтов в сети',
    figContributions: 'вкладов на GitHub за последний год',
    offline: 'Больше не в сети',
    filed: 'Рубрика',
    showAllSites: 'Показать все сайты ({count})',
    showFewerSites: 'Показать меньше сайтов'
  }
};
