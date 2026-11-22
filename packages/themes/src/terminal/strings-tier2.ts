import type { ThemeWords } from '../theme-words';

/**
 * Terminal's Tier 2 words, in English, merged into `words` in ./strings.ts. Add a key here and the same key in every
 * language below (the type and `theme-words.test.ts` check it). Keys start with `t2` so they never meet Tier 1's.
 * Commands, flags and file names (`git log`, `curl -sI`, `.txt`) are code and stay as typed; these are the labels.
 */
const en = {
  t2Docs: 'docs',
  t2KindApp: 'app',
  t2KindModel: 'model',
  t2CarouselKeys: 'The left and right arrow keys turn the pictures.'
};

export const tier2: ThemeWords<typeof en> = {
  en,
  ar: {
    t2Docs: 'التوثيق',
    t2KindApp: 'تطبيق',
    t2KindModel: 'نموذج',
    t2CarouselKeys: 'مفتاحا السهم الأيسر والأيمن يقلّبان الصور.'
  },
  es: {
    t2Docs: 'docs',
    t2KindApp: 'app',
    t2KindModel: 'modelo',
    t2CarouselKeys: 'Las flechas izquierda y derecha pasan las imágenes.'
  },
  fr: {
    t2Docs: 'docs',
    t2KindApp: 'appli',
    t2KindModel: 'modèle',
    t2CarouselKeys: 'Les flèches gauche et droite font défiler les images.'
  },
  de: {
    t2Docs: 'Doku',
    t2KindApp: 'App',
    t2KindModel: 'Modell',
    t2CarouselKeys: 'Die Pfeiltasten links und rechts blättern durch die Bilder.'
  },
  'zh-Hans': {
    t2Docs: '文档',
    t2KindApp: '应用',
    t2KindModel: '模型',
    t2CarouselKeys: '左右方向键可切换图片。'
  },
  'zh-Hant': {
    t2Docs: '文件',
    t2KindApp: '應用',
    t2KindModel: '模型',
    t2CarouselKeys: '左右方向鍵可切換圖片。'
  },
  ja: {
    t2Docs: 'docs',
    t2KindApp: 'app',
    t2KindModel: 'モデル',
    t2CarouselKeys: '左右の矢印キーで画像を切り替えます。'
  },
  ko: {
    t2Docs: '문서',
    t2KindApp: '앱',
    t2KindModel: '모델',
    t2CarouselKeys: '왼쪽과 오른쪽 화살표 키로 사진을 넘깁니다.'
  },
  pt: {
    t2Docs: 'docs',
    t2KindApp: 'app',
    t2KindModel: 'modelo',
    t2CarouselKeys: 'As setas para a esquerda e para a direita passam as imagens.'
  },
  ru: {
    t2Docs: 'docs',
    t2KindApp: 'приложение',
    t2KindModel: 'модель',
    t2CarouselKeys: 'Стрелки влево и вправо листают изображения.'
  }
};
