<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**موقع أعمالك الخاص، من ملف إعدادات واحد. مجاني ومفتوح المصدر وخاص.**<br>
ابنِه في محرر على حاسوبك، أو دع وكيل ذكاء اصطناعي يكتبه. استضف الموقع الثابت في أي مكان.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · **العربية**

[مثال حي][live-example] · [السمات](#themes) · [البدء السريع](#quick-start) · [النشر](#put-it-online) · [README لـ GitHub](#github-profile-readme) · [الميزات](#features) · [الخصوصية](#privacy) · [المساعدة](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

<div dir="rtl">

يصنع PortfolioForge موقع أعمالك من ملف واحد. عدّله في محرر على حاسوبك، وصدّره، وانشره على الإنترنت مجانًا. بلا حساب، بلا خادم، بلا تتبع.

**شاهد موقعًا حقيقيًا:** [افتح موقع أعمال حيًا صُنع بـ PortfolioForge][live-example].

[live-example]: https://hassaan.space

![المحرر: الأقسام على اليسار، والمعاينة الحية في الوسط، ونموذج Profile على اليمين](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## السمات

|                                                        Classic                                                         |                                                       Terminal                                                        |
| :--------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------: |
|        ![سمة Classic، الوضع الداكن، مع لعبة كرة القدم في رأس الصفحة](../../docs/images/screenshots/classic.png)        | ![سمة Terminal، لوحة Phosphor، الوضع الداكن، مع لعبة الجري في رأس الصفحة](../../docs/images/screenshots/terminal.png) |
|                                                      **Midnight**                                                      |                                                       **Paper**                                                       |
|      ![سمة Midnight، لوحة Ember، الوضع الداكن، مع مشهد Crimson rooftops](../../docs/images/screenshots/forge.png)      |          ![سمة Paper، لوحة Ivory، الوضع الفاتح، مع مشهد Ink ronin](../../docs/images/screenshots/paper.png)           |
|                                                       **Studio**                                                       |                                                                                                                       |
| ![سمة Studio، لوحة Poster، الوضع الفاتح، مع لعبة Poster chase في رأس الصفحة](../../docs/images/screenshots/studio.png) |                                                                                                                       |

يبدأ رأس الصفحة بلعبة صغيرة يمكنك لعبها (Classic وTerminal وStudio) أو بمشهد بانورامي (Midnight وPaper). كل لقطة شاشة تعرض الشخص التجريبي، Hassaan.

<a id="quick-start"></a>

## البدء السريع

تحتاج إلى [Node.js](https://nodejs.org) 22.12 أو أحدث.

**بلا طرفية:** اضغط **Code**، ثم **Download ZIP**، وفك ضغط الملف. انقر نقرًا مزدوجًا على `start-windows.bat` أو `start-mac.command` أو `start-linux.sh`. يستغرق التشغيل الأول بضع دقائق، ثم يفتح المحرر في متصفحك. هل واجهت مشكلة؟ اقرأ [Start without coding](../../docs/start-without-coding.md).

**مع طرفية:** انسخ هذا المستودع، ثم شغّل:

```bash
corepack enable   # أو: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

افتح `http://127.0.0.1:3200`. قد يستغرق التحميل الأول حتى دقيقة.

لترى الموقع النهائي كما يراه الزائر، شغّل `pnpm dev` وافتح `http://127.0.0.1:3100`.

في المحرر، املأ كل قسم وشاهد الصفحة تتغير بجانبه. يمكنك أيضًا أن تطلب من وكيل برمجة مثل Claude Code أو Codex بناءه: يخبره [AGENTS.md](../../AGENTS.md) بما يفعل.

<a id="put-it-online"></a>

## انشره على الإنترنت

اضغط **Export** في المحرر. تحصل على مجلد هو موقع جاهز: ملفات عادية، بلا خطوة بناء. ضعه على أي من هذه الخدمات، مجانًا:

- **GitHub Pages.** ارفع المجلد إلى مستودع GitHub عام جديد. في **Settings**، ثم **Pages**، اضبط **Source** على **GitHub Actions**. ينشر سير العمل الموجود في المجلد الموقع، وكل push يحدّثه.
- **Vercel.** ضع المجلد في مستودع GitHub. في Vercel، اضغط **Add New**، ثم **Project**، واستورده. أبقِ الإعداد المسبق **Other**، بلا أمر بناء، واضغط **Deploy**.
- **Netlify أو Cloudflare Pages.** أسقط المجلد على صفحة الرفع لديهما.

قبل التصدير، اضبط عنوان موقعك في المحرر (Site، Web address): يُبنى الموقع لذلك العنوان. يحوي `DEPLOY.md` في المجلد كل الخطوات. المزيد في [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="github-profile-readme"></a>

## ملف README لحسابك على GitHub

يمكن للتصدير أيضًا أن يصنع ملف README لحسابك على GitHub، مع بطاقات متحركة بسمة موقعك. تعرض بطاقة الرأس لعبة رأس صفحتك أو مشهده.

|                                                                                                                              رأس بلعبة                                                                                                                              |                                                                                                                          رأس بمشهد                                                                                                                           |
| :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="بطاقة رأس Classic: مباراة كرة قدم بالبكسل فوق الاسم" src="../../docs/images/github-readme/classic-football-light.svg"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="بطاقة رأس Midnight: مدينة ليلية بإضاءة حمراء فوق الاسم" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
|  <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="بطاقة رأس Terminal: لعبة الثعبان فوق سطر أوامر بالاسم" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture>  |      <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="بطاقة رأس Paper: منظر طبيعي بالحبر فوق الاسم" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>      |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="الجزء العلوي من ملف شخصي حقيقي على GitHub مع README من PortfolioForge: بطاقة رأس لعبة كرة القدم فوق الاسم" src="../../docs/images/github-readme/profile-example-light.png"></picture>

ملف شخصي حقيقي صُنع بـ PortfolioForge: [افتحه على GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="features"></a>

## الميزات

- **5 سمات** لكل منها لوحات ألوانها وخطوطها وتخطيطاتها، في الوضع الفاتح والداكن. أو استخدم لونين من اختيارك.
- **22 نوعًا من الأقسام**، من المشاريع والخبرة إلى مدونة ومعرض صور وفيديو.
- **9 ألعاب صغيرة** لرأس الصفحة، أو 16 مشهدًا بانوراميًا.
- **11 لغة** للمحرر والصفحة، ومنها لغات تُكتب من اليمين إلى اليسار. ويمكن للموقع إضافة حتى 7 لغات أخرى.
- **صورك الخاصة**: تُقصّ وتُصغَّر وتُزال منها بيانات الكاميرا في المحرر.
- **تقييم** من 0 إلى 100 للمحتوى وSEO وإمكانية الوصول والتصميم، مع إصلاحات.
- **ذكاء اصطناعي اختياري**: املأ الصفحة من سيرتك الذاتية، أو عدّل أي جزء، أو ترجم الموقع. ترى كل تغيير قبل أن تقبله.
- **ملفات SEO** تُصنع لك: خريطة الموقع، وأيقونة الموقع، وصورة المشاركة، وصفحة 404.

كل خيار موجود في [AGENTS.md](../../AGENTS.md).

<a id="privacy"></a>

## الخصوصية

- **الموقع** بلا أدوات تحليل ولا يتصل بأي موقع آخر، إلا خدمة نموذج تواصل أو فيديو من YouTube أو Vimeo تضيفه بنفسك.
- **المحرر** يعمل على حاسوبك فقط. ولا يتصل بموقع آخر إلا عندما تضغط زرًا لذلك، مثل "Get logo".
- **الذكاء الاصطناعي اختياري.** استخدم برنامجك `claude` أو `codex`، أو مفتاح API. يبقى المفتاح على حاسوبك، ولا يكون أبدًا في الموقع.

التفاصيل في [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## المساعدة والمساهمة

- خطأ أو فكرة: [افتح مشكلة](../../../../issues/new/choose). سؤال: [Discussions](../../../../discussions).
- مشكلة أمنية: اتبع [SECURITY.md](../../SECURITY.md)، لا تفتح مشكلة.
- للمساهمة، اقرأ [CONTRIBUTING.md](../../CONTRIBUTING.md). كل الوثائق في [فهرس الوثائق](../../docs/README.md).

<a id="licence"></a>

## الترخيص

[MIT](../../LICENSE). الخطوط والرسوم: [docs/assets.md](../../docs/assets.md).

</div>
