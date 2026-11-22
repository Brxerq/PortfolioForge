import type { ThemeWords } from '../theme-words';

/**
 * Midnight's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it).
 */
const en = {
  /** The showcase label of an item of kind `model`. */
  kindModel: 'Model',
  /** The showcase label of an item of kind `app`. */
  kindApp: 'Demo app'
};

export const tier2: ThemeWords<typeof en> = {
  en,
  ar: { kindModel: 'نموذج', kindApp: 'تطبيق تجريبي' },
  es: { kindModel: 'Modelo', kindApp: 'App de demostración' },
  fr: { kindModel: 'Modèle', kindApp: 'App de démo' },
  de: { kindModel: 'Modell', kindApp: 'Demo-App' },
  'zh-Hans': { kindModel: '模型', kindApp: '演示应用' },
  'zh-Hant': { kindModel: '模型', kindApp: '示範應用' },
  ja: {
    kindModel: 'モデル',
    kindApp: 'デモアプリ'
  },
  ko: {
    kindModel: '모델',
    kindApp: '데모 앱'
  },
  pt: {
    kindModel: 'Modelo',
    kindApp: 'App de demonstração'
  },
  ru: {
    kindModel: 'Модель',
    kindApp: 'Демо-приложение'
  }
};
