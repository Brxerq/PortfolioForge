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
  servicesDetails: 'Details'
};

export const tier2: ThemeWords<typeof en> = {
  en,
  ur: {
    showcaseModel: 'ماڈل',
    showcaseApp: 'ایپ',
    servicesDetails: 'تفصیل'
  },
  ar: {
    showcaseModel: 'نموذج',
    showcaseApp: 'تطبيق',
    servicesDetails: 'التفاصيل'
  },
  es: {
    showcaseModel: 'Modelo',
    showcaseApp: 'App',
    servicesDetails: 'Detalles'
  },
  fr: {
    showcaseModel: 'Modèle',
    showcaseApp: 'Appli',
    servicesDetails: 'Détails'
  },
  de: {
    showcaseModel: 'Modell',
    showcaseApp: 'App',
    servicesDetails: 'Details'
  },
  'zh-Hans': {
    showcaseModel: '模型',
    showcaseApp: '应用',
    servicesDetails: '详情'
  },
  'zh-Hant': {
    showcaseModel: '模型',
    showcaseApp: '應用',
    servicesDetails: '詳情'
  }
};
