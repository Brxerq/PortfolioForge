import type { ThemeWords } from '../theme-words';

/**
 * Paper's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it).
 */
const en = {
  /** The atlas plate, for a screen reader. */
  clientsHome: 'Home: {home}',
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
  ur: {
    clientsHome: 'گھر: {home}',
    osSeeAlso: 'یہ بھی دیکھیں',
    showcaseModel: 'ماڈل',
    showcaseApp: 'ڈیمو ایپ',
    servicesEnquire: 'پوچھیں',
    certsName: 'سند',
    certsIssuer: 'جاری کنندہ',
    certsDate: 'تاریخ',
    certsVerify: 'تصدیق کریں',
    galleryPlate: 'تصویر {n} از {count}',
    galleryPrevious: 'پچھلی تصویر',
    galleryNext: 'اگلی تصویر'
  },
  ar: {
    clientsHome: 'المقر: {home}',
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
    clientsHome: 'Base: {home}',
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
    clientsHome: 'Base : {home}',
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
    clientsHome: 'Sitz: {home}',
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
    clientsHome: '所在地：{home}',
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
    clientsHome: '所在地：{home}',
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
  }
};
