import type { ThemeWords } from '../theme-words';

/**
 * Paper's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it).
 */
const en = {
  /** The atlas plate, for a screen reader. */
  osSeeAlso: 'see also',
  showcaseModel: 'Model',
  showcaseApp: 'Demo app',
  servicesEnquire: 'Enquire',
  certsName: 'Credential',
  certsIssuer: 'Issued by',
  certsDate: 'Date',
  certsVerify: 'Verify',
  galleryPlate: 'Plate {n} of {count}',
  galleryPrevious: 'Previous plate',
  galleryNext: 'Next plate'
};

export const tier2: ThemeWords<typeof en> = {
  en,
  ar: {
    osSeeAlso: 'انظر أيضًا',
    showcaseModel: 'نموذج',
    showcaseApp: 'تطبيق تجريبي',
    servicesEnquire: 'استفسر',
    certsName: 'الشهادة',
    certsIssuer: 'الجهة المانحة',
    certsDate: 'التاريخ',
    certsVerify: 'تحقّق',
    galleryPlate: 'اللوحة {n} من {count}',
    galleryPrevious: 'اللوحة السابقة',
    galleryNext: 'اللوحة التالية'
  },
  es: {
    osSeeAlso: 'véase también',
    showcaseModel: 'Modelo',
    showcaseApp: 'App de demostración',
    servicesEnquire: 'Consultar',
    certsName: 'Credencial',
    certsIssuer: 'Emitido por',
    certsDate: 'Fecha',
    certsVerify: 'Verificar',
    galleryPlate: 'Lámina {n} de {count}',
    galleryPrevious: 'Lámina anterior',
    galleryNext: 'Lámina siguiente'
  },
  fr: {
    osSeeAlso: 'voir aussi',
    showcaseModel: 'Modèle',
    showcaseApp: 'Appli de démo',
    servicesEnquire: 'Se renseigner',
    certsName: 'Certificat',
    certsIssuer: 'Délivré par',
    certsDate: 'Date',
    certsVerify: 'Vérifier',
    galleryPlate: 'Planche {n} sur {count}',
    galleryPrevious: 'Planche précédente',
    galleryNext: 'Planche suivante'
  },
  de: {
    osSeeAlso: 'siehe auch',
    showcaseModel: 'Modell',
    showcaseApp: 'Demo-App',
    servicesEnquire: 'Anfragen',
    certsName: 'Nachweis',
    certsIssuer: 'Ausgestellt von',
    certsDate: 'Datum',
    certsVerify: 'Prüfen',
    galleryPlate: 'Tafel {n} von {count}',
    galleryPrevious: 'Vorige Tafel',
    galleryNext: 'Nächste Tafel'
  },
  'zh-Hans': {
    osSeeAlso: '另见',
    showcaseModel: '模型',
    showcaseApp: '演示应用',
    servicesEnquire: '咨询',
    certsName: '证书',
    certsIssuer: '颁发机构',
    certsDate: '日期',
    certsVerify: '验证',
    galleryPlate: '第 {n} 幅，共 {count} 幅',
    galleryPrevious: '上一幅',
    galleryNext: '下一幅'
  },
  'zh-Hant': {
    osSeeAlso: '另見',
    showcaseModel: '模型',
    showcaseApp: '示範應用',
    servicesEnquire: '洽詢',
    certsName: '證書',
    certsIssuer: '頒發機構',
    certsDate: '日期',
    certsVerify: '驗證',
    galleryPlate: '第 {n} 幅，共 {count} 幅',
    galleryPrevious: '上一幅',
    galleryNext: '下一幅'
  },
  ja: {
    osSeeAlso: '関連項目',
    showcaseModel: 'モデル',
    showcaseApp: 'デモアプリ',
    servicesEnquire: '問い合わせる',
    certsName: '資格',
    certsIssuer: '発行元',
    certsDate: '日付',
    certsVerify: '確認する',
    galleryPlate: '図版 {n} / {count}',
    galleryPrevious: '前の図版',
    galleryNext: '次の図版'
  },
  ko: {
    osSeeAlso: '함께 보기',
    showcaseModel: '모델',
    showcaseApp: '데모 앱',
    servicesEnquire: '문의하기',
    certsName: '자격',
    certsIssuer: '발급 기관',
    certsDate: '날짜',
    certsVerify: '확인하기',
    galleryPlate: '도판 {n} / {count}',
    galleryPrevious: '이전 도판',
    galleryNext: '다음 도판'
  },
  pt: {
    osSeeAlso: 'veja também',
    showcaseModel: 'Modelo',
    showcaseApp: 'App de demonstração',
    servicesEnquire: 'Consultar',
    certsName: 'Credencial',
    certsIssuer: 'Emitido por',
    certsDate: 'Data',
    certsVerify: 'Verificar',
    galleryPlate: 'Prancha {n} de {count}',
    galleryPrevious: 'Prancha anterior',
    galleryNext: 'Próxima prancha'
  },
  ru: {
    osSeeAlso: 'см. также',
    showcaseModel: 'Модель',
    showcaseApp: 'Демо-приложение',
    servicesEnquire: 'Узнать подробнее',
    certsName: 'Документ',
    certsIssuer: 'Кем выдан',
    certsDate: 'Дата',
    certsVerify: 'Проверить',
    galleryPlate: 'Иллюстрация {n} из {count}',
    galleryPrevious: 'Предыдущая иллюстрация',
    galleryNext: 'Следующая иллюстрация'
  }
};
