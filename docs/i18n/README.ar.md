<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**موقع أعمالك الخاص، من ملف إعدادات واحد. مجاني ومفتوح المصدر وخاص.**<br>
ابنِه في محرر على حاسوبك، أو دع وكيل ذكاء اصطناعي يكتبه. انشره على الإنترنت مجانًا بنقرة واحدة.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · **العربية**

[مثال حي][live-example] · [البدء السريع](#quick-start) · [النشر](#put-it-online) · [وكلاء الذكاء الاصطناعي](#build-it-with-claude-code-or-codex) · [الميزات](#features) · [الأسئلة الشائعة](#faq) · [المساعدة](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

<div dir="rtl">

يصنع PortfolioForge موقع أعمالك من ملف واحد. تملأ محررًا يعمل على حاسوبك، وترى الصفحة تتغير وأنت تكتب. ثم يضع زر واحد الموقع على الإنترنت مجانًا.

- **لمن:** المطورون والمصممون والطلاب وكل من يريد موقعًا شخصيًا دون أن يدفع لأداة بناء مواقع.
- **ما تحصل عليه:** موقع ثابت سريع (HTML وCSS وصور عادية)، مع ملفات SEO وصفحة 404 وملف README لحسابك على GitHub.
- **ما لا تحتاج إليه:** حساب لدينا، أو خادم، أو نطاق، أو مهارات برمجة. الذكاء الاصطناعي اختياري.

**شاهد موقعًا حقيقيًا:** [افتح موقع أعمال حيًا صُنع بـ PortfolioForge][live-example].

[live-example]: https://hassaan.space

![المحرر: الأقسام على اليسار، والمعاينة الحية في الوسط، ونموذج الملف الشخصي على اليمين](../../docs/images/screenshots/builder.png)

<a id="how-it-works"></a>

## كيف يعمل

1. **شغّل المحرر** على حاسوبك. يفتح في متصفحك.
2. **املأ بياناتك.** اختر سمة، وأضف عملك ومشاريعك وصورك. كل شيء يذهب إلى ملف واحد، `apps/site/portfolio.config.json`.
3. **اضغط «تصدير»، ثم «النشر على GitHub Pages» أو «النشر على Vercel».** يصبح موقعك على الإنترنت بعد دقيقة أو دقيقتين.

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

<a id="requirements"></a>

### المتطلبات

| تحتاج إلى                                   | من أجل                 | كيف تحصل عليه                          |
| ------------------------------------------- | ---------------------- | -------------------------------------- |
| [Node.js](https://nodejs.org) 22.12 أو أحدث | كل شيء                 | ثبّت إصدار **LTS**                      |
| [Git](https://git-scm.com)                  | النشر على GitHub Pages | ثبّته مرة واحدة                         |
| [GitHub CLI](https://cli.github.com) (`gh`) | النشر على GitHub Pages | ثبّته، ثم شغّل `gh auth login` مرة واحدة |
| حساب [GitHub](https://github.com) مجاني     | النشر على GitHub Pages | أنشئ حسابًا                             |
| حساب [Vercel](https://vercel.com) مجاني     | النشر على Vercel       | أنشئ حسابًا، ثم أنشئ مفتاحًا             |

تحتاج إلى Node.js فقط لصنع الموقع. الباقي للنشر بنقرة واحدة: Git وGitHub CLI وGitHub من أجل GitHub Pages، أو حساب Vercel فقط من أجل Vercel.

### الخيار 1: بلا طرفية

1. اضغط الزر الأخضر **Code** في هذه الصفحة، ثم **Download ZIP**.
2. فك ضغط الملف.
3. انقر نقرًا مزدوجًا على ملف التشغيل الخاص بحاسوبك: `start-windows.bat` أو `start-mac.command` أو `start-linux.sh`.
4. انتظر. يثبّت التشغيل الأول ما يحتاجه المحرر ويستغرق بضع دقائق.
5. يفتح المحرر في متصفحك على `http://127.0.0.1:3200`. أبقِ النافذة السوداء مفتوحة أثناء عملك.

هل واجهت مشكلة؟ اقرأ [Start without coding](../../docs/start-without-coding.md).

### الخيار 2: مع طرفية

انسخ هذا المستودع (انسخ عنوانه من الزر الأخضر **Code**)، ثم شغّل:

```bash
cd PortfolioForge
corepack enable   # أو: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

افتح `http://127.0.0.1:3200`. قد يستغرق التحميل الأول حتى دقيقة.

### اصنع صفحتك

1. في شاشة الترحيب، اكتب اسمك وعنوانك التعريفي، ثم اختر سمة. يمكنك تغيير الاثنين لاحقًا.
2. اضغط جزءًا على اليسار، مثل **الملف الشخصي** أو قسم، واملأ النموذج على اليمين.
3. استبدل بيانات الشخص التجريبي ببياناتك. يعرض **التقييم** ما زال ناقصًا.
4. اضغط **حفظ في الموقع**. يكتب ذلك تغييراتك في `apps/site/portfolio.config.json`.

لترى الموقع النهائي كما يراه الزائر، شغّل `pnpm dev` وافتح `http://127.0.0.1:3100`.

<a id="put-it-online"></a>

## انشره على الإنترنت

### بنقرة واحدة: النشر على GitHub Pages (موصى به)

1. ثبّت Git وGitHub CLI (انظر [المتطلبات](#requirements)).
2. في طرفية، شغّل `gh auth login` مرة واحدة واتبع الخطوات.
3. في المحرر، اضغط **تصدير**، ثم **النشر على GitHub Pages**.
4. اكتب اسمًا للمستودع، مثل `portfolio`. تعرض النافذة عنوان موقعك.
5. اضغط **نشر**.

يضبط المحرر عنوان موقعك، ويبني الموقع، وينشئ مستودعًا عامًا في حسابك، ويشغّل GitHub Pages، ويرفع الملفات. يصبح الموقع على الإنترنت بعد دقيقة تقريبًا. بعد أي تغيير، اضغط **نشر** مرة أخرى.

> [!NOTE]
> يستخدم المحرر تسجيل الدخول الخاص بـ GitHub CLI نفسه. لا يقرأ إلا اسم المستخدم والمعرّف على GitHub. لا يقرأ رمز وصول ولا يحتفظ به أبدًا، ولا يرفع بالقوة (force push) أبدًا.

### بنقرة واحدة: النشر على Vercel (بلا حاجة إلى GitHub)

1. أنشئ حسابًا على [vercel.com](https://vercel.com). خطة Hobby المجانية مخصصة للمواقع الشخصية غير التجارية.
2. أنشئ مفتاحًا على [vercel.com/account/tokens](https://vercel.com/account/tokens).
3. في المحرر، اضغط **تصدير**، ثم **النشر على Vercel**. الصق المفتاح واضغط **حفظ المفتاح**.
4. اكتب اسمًا للمشروع، مثل `portfolio`، واضغط **نشر**.

ينشئ المحرر المشروع في حسابك على Vercel، ويضبط عنوان موقعك عليه، ويبني الموقع، ويرفع ملفات الموقع فقط. يصبح الموقع على الإنترنت على عنوان مثل `https://portfolio.vercel.app` بعد دقيقة أو دقيقتين. بعد أي تغيير، اضغط **نشر** مرة أخرى.

> [!NOTE]
> يبقى المفتاح في `.portfolioforge.local.json` على حاسوبك ولا يذهب إلا إلى Vercel. لا يحصل Vercel إلا على الموقع المبني، لا على ملف الإعدادات ولا على المحرر، لذا احتفظ بنسختك من `apps/site/portfolio.config.json` و`apps/site/public/uploads`.

### يدويًا

اضغط **تصدير** في المحرر. تحصل على مجلد هو موقع جاهز: ملفات عادية، بلا خطوة بناء. يحوي `DEPLOY.md` في المجلد كل الخطوات.

- **GitHub Pages.** ارفع المجلد إلى مستودع عام جديد. في **Settings**، ثم **Pages**، اضبط **Source** على **GitHub Actions**.
- **Vercel.** ضع المجلد في مستودع GitHub. في Vercel، استورده بالإعداد المسبق **Other** وبلا أمر بناء.
- **Netlify أو Cloudflare Pages.** أسقط المجلد على صفحة الرفع لديهما.

قبل التصدير اليدوي، اضبط عنوان موقعك في المحرر (**الموقع**، **عنوان الويب**). يُبنى الموقع لذلك العنوان. المزيد في [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="build-it-with-claude-code-or-codex"></a>

## ابنِه مع Claude Code أو Codex

يمكن لوكيل برمجة بالذكاء الاصطناعي أن يبني الصفحة لك. يخبر [AGENTS.md](../../AGENTS.md) الوكيل بما يفعل. يسألك عن بياناتك، ولا يعدّل إلا ملف الإعدادات، ويفحصه بـ `pnpm validate`.

1. افتح هذا المجلد في [Claude Code](https://claude.com/claude-code) أو [Codex](https://openai.com/codex).
2. اطلب منه مثلًا:

```text
ابنِ موقع أعمالي. اسألني عن بياناتي أولًا. استخدم سمة Terminal.
```

```text
هذه سيرتي الذاتية نصًا. املأ موقع أعمالي منها، ثم شغّل pnpm validate.
```

```text
شغّل الموقع واعرضه عليّ.
```

لا يخترع الوكيل حقائق عنك: إنه يسأل. لوضع الموقع على الإنترنت، استخدم **النشر على GitHub Pages** أو **النشر على Vercel** في المحرر.

يمكن لأزرار الذكاء الاصطناعي في المحرر نفسه («الملء من سيرتي الذاتية» و«تحرير بالذكاء الاصطناعي» و«ترجمة») أن تستخدم أيضًا برنامجك المثبّت `claude` أو `codex`، أو مفتاح API. ترى كل تغيير قبل أن تقبله.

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

لاستخدامه، اضغط **تصدير**، ثم **README لـ GitHub**. تذهب الملفات إلى `github-profile/` في مجلد التصدير. ضعها في مستودع عام له نفس اسم المستخدم الخاص بك على GitHub.

<a id="features"></a>

## الميزات

- **5 سمات** لكل منها لوحات ألوانها وخطوطها وتخطيطاتها، في الوضع الفاتح والداكن. أو استخدم لونين من اختيارك.
- **22 نوعًا من الأقسام**، من المشاريع والخبرة إلى مدونة ومعرض صور وفيديو.
- **9 ألعاب صغيرة** لرأس الصفحة، أو 20 مشهدًا بانوراميًا.
- **11 لغة** للمحرر والصفحة، ومنها لغات تُكتب من اليمين إلى اليسار. ويمكن للموقع إضافة حتى 7 لغات أخرى.
- **صورك الخاصة**: تُقصّ وتُصغَّر وتُزال منها بيانات الكاميرا في المحرر.
- **تقييم** من 0 إلى 100 للمحتوى وSEO وإمكانية الوصول والتصميم، مع إصلاحات.
- **ذكاء اصطناعي اختياري**: املأ الصفحة من سيرتك الذاتية، أو عدّل أي جزء، أو ترجم الموقع.
- **ملفات SEO** تُصنع لك: خريطة الموقع، وأيقونة الموقع، وصورة المشاركة، وصفحة 404.
- **نشر بنقرة واحدة** على GitHub Pages، مجانًا.

كل خيار موجود في [AGENTS.md](../../AGENTS.md).

<a id="faq"></a>

## الأسئلة الشائعة

<details>
<summary><b>هل هو مجاني؟</b></summary>

نعم. PortfolioForge مجاني ومفتوح المصدر ([MIT](../../LICENSE)). يستضيف GitHub Pages موقع المستودع العام مجانًا.

</details>

<details>
<summary><b>هل أحتاج إلى معرفة البرمجة؟</b></summary>

لا. نزّل ملف ZIP، وانقر نقرًا مزدوجًا على ملف التشغيل، واملأ النماذج. انظر [Start without coding](../../docs/start-without-coding.md).

</details>

<details>
<summary><b>هل أحتاج إلى ذكاء اصطناعي أو مفتاح API؟</b></summary>

لا. كل جزء يعمل بلا ذكاء اصطناعي. الذكاء الاصطناعي يساعدك فقط على كتابة النص وتعديله أسرع.

</details>

<details>
<summary><b>هل يمكنني استخدام نطاقي الخاص؟</b></summary>

نعم، يدويًا. اضبط عنوان الويب في المحرر (**الموقع**) على نطاقك، واضغط **تصدير** وارفع المجلد. ثم اتبع "Your own domain" في [Deploy to GitHub Pages](../../docs/deploy-github-pages.md). النشر بنقرة واحدة (**نشر**) يبني الموقع لعنوان `github.io` فقط.

</details>

<details>
<summary><b>كيف أغيّر موقعي لاحقًا؟</b></summary>

شغّل المحرر مرة أخرى، وأجرِ التغيير، واضغط **نشر** مرة أخرى. تبقى بياناتك في `apps/site/portfolio.config.json`.

</details>

<details>
<summary><b>هل يمكنني إضافة صورتي الخاصة؟</b></summary>

نعم. استخدم «ارفع صورة» في حقل صورة في المحرر، ثم اضغط **حفظ في الموقع**. يقصّها المحرر ويصغّرها ويزيل منها بيانات الكاميرا.

</details>

<details>
<summary><b>هل تغادر بياناتي حاسوبي؟</b></summary>

فقط عندما تضغط زرًا لذلك، مثل **نشر** أو «جلب الشعار» أو زر ذكاء اصطناعي. يقول السطر تحت كل زر ذكاء اصطناعي ما يرسله. انظر [الخصوصية](#privacy).

</details>

<a id="troubleshooting"></a>

## حل المشكلات

| المشكلة                                                   | الحل                                                                                                  |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| "Node.js is missing or too old"                           | ثبّت إصدار LTS من [nodejs.org](https://nodejs.org)، ثم ابدأ مرة أخرى.                                  |
| "Port 3200 is already in use"                             | ربما يعمل المحرر بالفعل: افتح `http://127.0.0.1:3200`. أو أغلق البرنامج الآخر.                        |
| تبقى علامة تبويب المتصفح فارغة                            | انتظر. قد يستغرق التحميل الأول حتى دقيقة بينما يُترجم المحرر شيفرته.                                   |
| يقول النشر إن gh "is not installed" أو "is not signed in" | ثبّت [GitHub CLI](https://cli.github.com)، وشغّل `gh auth login`، ثم حاول مرة أخرى.                     |
| يقول النشر إن تسجيل دخولك "may not change workflow files" | شغّل `gh auth refresh -s workflow`، ثم حاول مرة أخرى.                                                  |
| يقول النشر على Vercel إن Vercel "did not take this key"   | أنشئ مفتاحًا جديدًا على [vercel.com/account/tokens](https://vercel.com/account/tokens) واحفظه مرة أخرى. |
| يعرض `pnpm validate` قائمة مشكلات                         | كل سطر يذكر المسار والقيم المسموح بها. أصلح كل واحدة.                                                 |

تحذيرات Windows وMac عند فتح ملف التشغيل: انظر [Start without coding](../../docs/start-without-coding.md).

<a id="privacy"></a>

## الخصوصية

- **الموقع** بلا أدوات تحليل ولا يتصل بأي موقع آخر، إلا خدمة نموذج تواصل أو فيديو من YouTube أو Vimeo تضيفه بنفسك.
- **المحرر** يعمل على حاسوبك فقط. ولا يتصل بموقع آخر إلا عندما تضغط زرًا لذلك، مثل «جلب الشعار» أو **نشر**.
- **الذكاء الاصطناعي اختياري.** استخدم برنامجك `claude` أو `codex`، أو مفتاح API. يبقى المفتاح على حاسوبك، ولا يكون أبدًا في الموقع.

التفاصيل في [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## المساعدة والمساهمة

- خطأ أو فكرة: [افتح مشكلة](../../../../issues/new/choose). سؤال: [Discussions](../../../../discussions).
- مشكلة أمنية: اتبع [SECURITY.md](../../SECURITY.md)، لا تفتح مشكلة.
- للمساهمة، اقرأ [CONTRIBUTING.md](../../CONTRIBUTING.md) و[قواعد السلوك](../../CODE_OF_CONDUCT.md).
- كل الوثائق في [فهرس الوثائق](../../docs/README.md).

<a id="licence"></a>

## الترخيص

[MIT](../../LICENSE). الخطوط والرسوم: [docs/assets.md](../../docs/assets.md).

</div>
