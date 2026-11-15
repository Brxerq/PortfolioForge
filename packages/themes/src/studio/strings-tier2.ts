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
  comma: ', '
};

export const tier2: ThemeWords<typeof en> = {
  en,
  ur: {
    showcaseModel: 'ماڈل',
    showcaseApp: 'ایپ',
    servicesDetails: 'تفصیل',
    labelled: '{label}: {text}',
    comma: '، '
  },
  ar: {
    showcaseModel: 'نموذج',
    showcaseApp: 'تطبيق',
    servicesDetails: 'التفاصيل',
    labelled: '{label}: {text}',
    comma: '، '
  },
  es: {
    showcaseModel: 'Modelo',
    showcaseApp: 'App',
    servicesDetails: 'Detalles',
    labelled: '{label}: {text}',
    comma: ', '
  },
  fr: {
    showcaseModel: 'Modèle',
    showcaseApp: 'Appli',
    servicesDetails: 'Détails',
    labelled: '{label} : {text}',
    comma: ', '
  },
  de: {
    showcaseModel: 'Modell',
    showcaseApp: 'App',
    servicesDetails: 'Details',
    labelled: '{label}: {text}',
    comma: ', '
  },
  'zh-Hans': {
    showcaseModel: '模型',
    showcaseApp: '应用',
    servicesDetails: '详情',
    labelled: '{label}：{text}',
    comma: '，'
  },
  'zh-Hant': {
    showcaseModel: '模型',
    showcaseApp: '應用',
    servicesDetails: '詳情',
    labelled: '{label}：{text}',
    comma: '，'
  }
};
