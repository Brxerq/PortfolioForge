import type { ThemeWords } from '../theme-words';

/**
 * Studio's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it).
 */
const en = {
  /** The writing date stamp's month names, January first, comma-separated. */
  writingMonths: 'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec',
  /** The corner sticker of a showcase item, by its kind. */
  showcaseModel: 'Model',
  showcaseApp: 'App',
  /** A service's link button. */
  servicesDetails: 'Details'
};

export const tier2: ThemeWords<typeof en> = {
  en,
  ur: {
    writingMonths: 'جنوری,فروری,مارچ,اپریل,مئی,جون,جولائی,اگست,ستمبر,اکتوبر,نومبر,دسمبر',
    showcaseModel: 'ماڈل',
    showcaseApp: 'ایپ',
    servicesDetails: 'تفصیل'
  },
  ar: {
    writingMonths: 'يناير,فبراير,مارس,أبريل,مايو,يونيو,يوليو,أغسطس,سبتمبر,أكتوبر,نوفمبر,ديسمبر',
    showcaseModel: 'نموذج',
    showcaseApp: 'تطبيق',
    servicesDetails: 'التفاصيل'
  },
  es: {
    writingMonths: 'ene,feb,mar,abr,may,jun,jul,ago,sept,oct,nov,dic',
    showcaseModel: 'Modelo',
    showcaseApp: 'App',
    servicesDetails: 'Detalles'
  },
  fr: {
    writingMonths: 'janv.,févr.,mars,avr.,mai,juin,juil.,août,sept.,oct.,nov.,déc.',
    showcaseModel: 'Modèle',
    showcaseApp: 'Appli',
    servicesDetails: 'Détails'
  },
  de: {
    writingMonths: 'Jan.,Feb.,März,Apr.,Mai,Juni,Juli,Aug.,Sept.,Okt.,Nov.,Dez.',
    showcaseModel: 'Modell',
    showcaseApp: 'App',
    servicesDetails: 'Details'
  },
  'zh-Hans': {
    writingMonths: '1月,2月,3月,4月,5月,6月,7月,8月,9月,10月,11月,12月',
    showcaseModel: '模型',
    showcaseApp: '应用',
    servicesDetails: '详情'
  },
  'zh-Hant': {
    writingMonths: '1月,2月,3月,4月,5月,6月,7月,8月,9月,10月,11月,12月',
    showcaseModel: '模型',
    showcaseApp: '應用',
    servicesDetails: '詳情'
  }
};
