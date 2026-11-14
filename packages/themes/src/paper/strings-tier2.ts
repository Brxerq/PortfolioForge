import type { ThemeWords } from '../theme-words';

/**
 * Paper's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it).
 */
const en = {
  /** The almanac's month names, January first, split by `|`. */
  activityMonths: 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec',
  /** The atlas plate, for a screen reader. */
  clientsMap: 'Flat map. A numbered pin marks each of my {count} client places. The square marks {home}.',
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
    activityMonths: 'جنوری|فروری|مارچ|اپریل|مئی|جون|جولائی|اگست|ستمبر|اکتوبر|نومبر|دسمبر',
    clientsMap: 'سادہ نقشہ۔ ہر نمبر والی پن میرے {count} کلائنٹ مقامات میں سے ایک ہے۔ چوکور نشان {home} ہے۔',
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
    activityMonths: 'يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر',
    clientsMap: 'خريطة مسطحة. يشير دبوس مرقّم إلى كل مكان من أماكن عملائي الـ{count}. يشير المربع إلى {home}.',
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
    activityMonths: 'ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic',
    clientsMap:
      'Mapa plano. Un alfiler numerado marca cada uno de mis {count} lugares de clientes. El cuadrado marca {home}.',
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
    activityMonths: 'janv.|févr.|mars|avr.|mai|juin|juil.|août|sept.|oct.|nov.|déc.',
    clientsMap:
      'Carte plane. Une épingle numérotée marque chacun de mes {count} lieux de clients. Le carré marque {home}.',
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
    activityMonths: 'Jan.|Feb.|März|Apr.|Mai|Juni|Juli|Aug.|Sep.|Okt.|Nov.|Dez.',
    clientsMap:
      'Flache Karte. Eine nummerierte Nadel markiert jeden meiner {count} Kundenorte. Das Quadrat markiert {home}.',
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
    activityMonths: '1月|2月|3月|4月|5月|6月|7月|8月|9月|10月|11月|12月',
    clientsMap: '平面地图。每个带编号的图钉标出我的 {count} 个客户所在地之一。方块标出 {home}。',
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
    activityMonths: '1月|2月|3月|4月|5月|6月|7月|8月|9月|10月|11月|12月',
    clientsMap: '平面地圖。每個帶編號的圖釘標出我的 {count} 個客戶所在地之一。方塊標出 {home}。',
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
