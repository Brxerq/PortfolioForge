import type { ThemeWords } from '../theme-words';

/**
 * Studio's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it).
 */
const en = {
  /** The language tag the writing date stamp is formatted in (Intl): this record's own language. */
  dateLocale: 'en',
  /** The corner sticker of a showcase item, by its kind. */
  showcaseModel: 'Model',
  showcaseApp: 'App',
  /** A service's link button. */
  servicesDetails: 'Details'
};

export const tier2: ThemeWords<typeof en> = {
  en,
  ur: {
    dateLocale: 'ur',
    showcaseModel: 'ماڈل',
    showcaseApp: 'ایپ',
    servicesDetails: 'تفصیل'
  },
  ar: {
    dateLocale: 'ar',
    showcaseModel: 'نموذج',
    showcaseApp: 'تطبيق',
    servicesDetails: 'التفاصيل'
  },
  es: {
    dateLocale: 'es',
    showcaseModel: 'Modelo',
    showcaseApp: 'App',
    servicesDetails: 'Detalles'
  },
  fr: {
    dateLocale: 'fr',
    showcaseModel: 'Modèle',
    showcaseApp: 'Appli',
    servicesDetails: 'Détails'
  },
  de: {
    dateLocale: 'de',
    showcaseModel: 'Modell',
    showcaseApp: 'App',
    servicesDetails: 'Details'
  },
  'zh-Hans': {
    dateLocale: 'zh-Hans',
    showcaseModel: '模型',
    showcaseApp: '应用',
    servicesDetails: '详情'
  },
  'zh-Hant': {
    dateLocale: 'zh-Hant',
    showcaseModel: '模型',
    showcaseApp: '應用',
    servicesDetails: '詳情'
  }
};
