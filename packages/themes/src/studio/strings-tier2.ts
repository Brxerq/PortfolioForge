import type { ThemeWords } from '../theme-words';

/**
 * Studio's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it).
 */
const en = {
  /** The corner sticker of a showcase item, by its kind. */
  showcaseModel: 'Model',
  showcaseApp: 'App',
  /** A service's link button. */
  servicesDetails: 'Details',
  /** Joins two texts a screen reader reads as one: a link word and its title, a picture and its caption. */
  labelled: '{label}: {text}',
  /** Between a person's name and their company, read by screen readers only. */
  comma: ', ',
  /** The opening line of the clients section: where the person works from. */
  basedIn: 'Based in {home}'
};

export const tier2: ThemeWords<typeof en> = {
  en,
  ar: {
    showcaseModel: 'نموذج',
    showcaseApp: 'تطبيق',
    servicesDetails: 'التفاصيل',
    labelled: '{label}: {text}',
    comma: '، ',
    basedIn: 'مقيم في {home}'
  },
  es: {
    showcaseModel: 'Modelo',
    showcaseApp: 'App',
    servicesDetails: 'Detalles',
    labelled: '{label}: {text}',
    comma: ', ',
    basedIn: 'Con base en {home}'
  },
  fr: {
    showcaseModel: 'Modèle',
    showcaseApp: 'Appli',
    servicesDetails: 'Détails',
    labelled: '{label} : {text}',
    comma: ', ',
    basedIn: 'Basé à {home}'
  },
  de: {
    showcaseModel: 'Modell',
    showcaseApp: 'App',
    servicesDetails: 'Details',
    labelled: '{label}: {text}',
    comma: ', ',
    basedIn: 'Ansässig in {home}'
  },
  'zh-Hans': {
    showcaseModel: '模型',
    showcaseApp: '应用',
    servicesDetails: '详情',
    labelled: '{label}：{text}',
    comma: '，',
    basedIn: '常驻{home}'
  },
  'zh-Hant': {
    showcaseModel: '模型',
    showcaseApp: '應用',
    servicesDetails: '詳情',
    labelled: '{label}：{text}',
    comma: '，',
    basedIn: '常駐{home}'
  },
  ja: {
    showcaseModel: 'モデル',
    showcaseApp: 'アプリ',
    servicesDetails: '詳細',
    labelled: '{label}: {text}',
    comma: '、',
    basedIn: '{home} を拠点に活動'
  },
  ko: {
    showcaseModel: '모델',
    showcaseApp: '앱',
    servicesDetails: '자세히',
    labelled: '{label}: {text}',
    comma: ', ',
    basedIn: '{home} 기반'
  },
  pt: {
    showcaseModel: 'Modelo',
    showcaseApp: 'App',
    servicesDetails: 'Detalhes',
    labelled: '{label}: {text}',
    comma: ', ',
    basedIn: 'Baseado em {home}'
  },
  ru: {
    showcaseModel: 'Модель',
    showcaseApp: 'Приложение',
    servicesDetails: 'Подробнее',
    labelled: '{label}: {text}',
    comma: ', ',
    basedIn: 'Работаю из: {home}'
  }
};
