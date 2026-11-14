import type { ThemeWords } from '../theme-words';

/**
 * Midnight's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it).
 */
const en = {
  /** The showcase label of an item of kind `model`. */
  kindModel: 'Model',
  /** The showcase label of an item of kind `app`. */
  kindApp: 'Demo app',
  /** The BCP 47 tag dates are written in (Intl.DateTimeFormat), never shown. */
  locale: 'en'
};

export const tier2: ThemeWords<typeof en> = {
  en,
  ur: { kindModel: 'ماڈل', kindApp: 'ڈیمو ایپ', locale: 'ur' },
  ar: { kindModel: 'نموذج', kindApp: 'تطبيق تجريبي', locale: 'ar' },
  es: { kindModel: 'Modelo', kindApp: 'App de demostración', locale: 'es' },
  fr: { kindModel: 'Modèle', kindApp: 'App de démo', locale: 'fr' },
  de: { kindModel: 'Modell', kindApp: 'Demo-App', locale: 'de' },
  'zh-Hans': { kindModel: '模型', kindApp: '演示应用', locale: 'zh-Hans' },
  'zh-Hant': { kindModel: '模型', kindApp: '示範應用', locale: 'zh-Hant' }
};
