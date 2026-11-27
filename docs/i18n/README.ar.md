<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**موقع أعمالك الخاص، من ملف إعدادات واحد. مجاني ومفتوح المصدر وخاص.**<br>
ابنِه في محرر على حاسوبك، أو دع وكيل ذكاء اصطناعي يكتبه. استضف الموقع الثابت في أي مكان.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · **العربية**

[البدء السريع](#quick-start) · [السمات](#themes) · [README لـ GitHub](#github-profile-readme) · [اصنع موقعك](#make-your-site) · [الميزات](#features) · [النشر](#put-it-online) · [الخصوصية](#privacy) · [المساعدة](#help) · [المساهمة](#contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

<div dir="rtl">

يحوّل PortfolioForge ملف JSON واحدًا، `apps/site/portfolio.config.json`، إلى موقع أعمال ثابت. تملأ هذا الملف في محرر يعمل على حاسوبك، أو يدويًا، أو عبر وكيل برمجة مثل Claude Code أو Codex. ثم تبني الموقع وتستضيف ملفاته.

يناسبك إن أردت موقع أعمال تملكه: ملفات عادية، بلا حساب، بلا خادم وبلا قاعدة بيانات. لا توجد نسخة مستضافة. تشغّله من نسخة من هذا المستودع، لذا تحتاج إلى Node.js على حاسوبك.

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

كل لقطة شاشة تعرض الشخص التجريبي، Hassaan. في الإعدادات، معرّف Midnight هو `forge`. يمكن أن يبدأ رأس الصفحة بلعبة صغيرة (Classic وTerminal وStudio هنا) أو بمشهد بانورامي (Midnight وPaper هنا).

<a id="github-profile-readme"></a>

## ملف README لحسابك على GitHub

يمكن للمحرر أيضًا أن يكتب ملف README لحسابك على GitHub. هو Markdown لنبذتك وروابطك، مع بطاقات SVG بسمة موقعك: رأس، ومهارات، وأرقام، ووظائف، ومشاريع، ومدارس وشهادات. تعرض بطاقة الرأس مشهد رأس صفحتك. وبلا مشهد، تعرض حلقة قصيرة من لعبة رأس صفحتك.

|                                                                                                                              رأس بلعبة                                                                                                                              |                                                                                                                          رأس بمشهد                                                                                                                           |
| :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="بطاقة رأس Classic: مباراة كرة قدم بالبكسل فوق الاسم" src="../../docs/images/github-readme/classic-football-light.svg"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="بطاقة رأس Midnight: مدينة ليلية بإضاءة حمراء فوق الاسم" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
|  <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="بطاقة رأس Terminal: لعبة الثعبان فوق سطر أوامر بالاسم" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture>  |      <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="بطاقة رأس Paper: منظر طبيعي بالحبر فوق الاسم" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>      |

- لكل بطاقة ملف فاتح وملف داكن. يعرض GitHub الملف الذي يطابق سمة الزائر.
- تتحرك البطاقات بـ CSS فقط: بلا نصوص برمجية وبلا روابط خارجية. حجم كل ملف أقل من 300 كيلوبايت. تتوقف الحركة للزوار الذين يطلبون تقليل الحركة.
- شغّل كل بطاقة أو أوقفها، ورتّبها بأي ترتيب. أضف كتل نصوصك الخاصة، أو عدّل Markdown يدويًا.
- يمكن للبطاقة أن تقول أشياء غير ما يقوله موقعك، ويمكن أن يكون لملف README تصميمه الخاص. لا يقرأ الموقع إعدادات README أبدًا.

لإنشائه، اضغط **Export** في المحرر، ثم **GitHub README**. يكتب `README.md` والبطاقات في `github-profile/` داخل مجلد التصدير. ضع هذه الملفات في مستودع له اسم مستخدمك نفسه على GitHub.

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="الجزء العلوي من ملف شخصي حقيقي على GitHub، مع بطاقة رأس لعبة كرة القدم" src="../../docs/images/github-readme/profile-example-light.png"></picture>

ملف شخصي حقيقي مع README من PortfolioForge: [افتحه على GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="quick-start"></a>

## البدء السريع

تحتاج إلى Node.js 22.12 أو أحدث. يستخدم PortfolioForge الإصدار pnpm 12.5.1.

**بلا طرفية**

1. في هذه الصفحة، اضغط **Code**، ثم **Download ZIP**، وفك ضغط الملف.
2. انقر نقرًا مزدوجًا على ملف التشغيل في المجلد: `start-windows.bat` أو `start-mac.command` أو `start-linux.sh`.

يفحص ملف التشغيل Node.js. إن لم يكن pnpm موجودًا، يثبّت pnpm للحاسوب كله ويخبرك بذلك أولًا. يثبّت التشغيل الأول الاعتماديات ويستغرق بضع دقائق. ثم يفتح متصفحك المحرر. إن فشل شيء، اقرأ [Start without coding](../../docs/start-without-coding.md).

**مع طرفية**

للحصول على pnpm، شغّل `corepack enable` إن كان Node.js لديك يتضمن Corepack، أو `npm install -g pnpm@12.5.1`. ثم انسخ هذا المستودع وشغّل هذا في مجلده:

```bash
pnpm install
pnpm dev:builder
```

افتح `http://127.0.0.1:3200`. قد يستغرق الفتح الأول حتى دقيقة بينما يُترجَم المحرر. وتبقى علامة التبويب فارغة حتى ذلك الحين.

<a id="make-your-site"></a>

## اصنع موقعك

هناك ثلاث طرق لتعديل الإعدادات. ويمكنك الجمع بينها.

**في المحرر.** ترحيب قصير يطلب اسمك وعنوانك المهني، ثم سمة. يمكنك تخطي كل خطوة. بعد ذلك تعدّل كل قسم في نموذج وترى الصفحة تتغير بجانبه.

- يحفظ المحرر مسودتك في المتصفح. اضغط "Save to site" لكتابتها في الإعدادات.
- اضغط "Load from site" لقراءة الإعدادات مجددًا بعد أن تغيّر أنت أو وكيل الملف.

**مع وكيل برمجة.** افتح المستودع في Claude Code أو Codex واطلب منه بناء موقع أعمالك. يخبر [AGENTS.md](../../AGENTS.md) الوكيل بما يسألك عنه، وأي ملف يعدّل، وكيف يفحصه.

**يدويًا.** عدّل `apps/site/portfolio.config.json`.

- كل حقل وقيمه المسموحة موجودة في `packages/schema/portfolio.config.schema.json`. هذا الملف مولَّد من `packages/schema/src/config.ts`.
- يفحص `pnpm validate` الملف. ويسرد كل مشكلة مع مسارها والقيم المسموحة.
- يكتب `pnpm format:config` الملف بتنسيقه القياسي.

لرؤية الموقع نفسه كما يراه الزائر، شغّل `pnpm dev` وافتح `http://127.0.0.1:3100`.

<a id="features"></a>

## الميزات

يصف [AGENTS.md](../../AGENTS.md) كل خيار بالتفصيل. باختصار:

- **المظهر.** لكل سمة من السمات الخمس لوحات ألوانها وخطوطها وتخطيطات أقسامها، في الوضع الفاتح والداكن. يمكنك استخدام لونين من اختيارك بدل لوحة ألوان: تبقي السمة النص مقروءًا (WCAG AA). ويمكنك أن تسمح للزوار بالتبديل إلى ما يصل إلى 3 سمات أخرى.
- **الأقسام.** 22 نوعًا: hero وabout وsocials وexperience وprojects وskills وeducation وactivity وtestimonials وclients وopen source وshowcase وwriting وservices وstats وcertificates وcontact وcustom وgallery وhighlights وblog وvideo. أضفها وأخفها وأعد ترتيبها كما تشاء.
- **المدونة.** تعيش التدوينات على الموقع نفسه. لكل تدوينة صفحتها الخاصة، وتسردها `/blog/` من الأحدث إلى الأقدم.
- **رأس الصفحة.** مشهد بانورامي، أو ما يصل إلى 4 من الألعاب الصغيرة التسع كعلامات تبويب. لا تُحمَّل اللعبة إلا عندما يضغط الزائر تشغيل.
- **اللغات.** يأتي المحرر ونصوص الصفحة الخاصة (التنقل، وأسماء الأقسام، وشريط اللعبة) بـ11 لغة: الإنجليزية والعربية والإسبانية والفرنسية والألمانية والبرتغالية والروسية واليابانية والكورية والصينية المبسطة والصينية التقليدية. تضبط اللغة التي تُكتب من اليمين إلى اليسار اتجاه الصفحة. ويمكن للموقع إضافة حتى 7 لغات أخرى، لكل منها صفحتها الخاصة في `/<language>/`، مع قائمة لغات للزوار.
- **الصور والفيديو.** يعيد المحرر ترميز الصورة المرفوعة إلى WebP، ويزيل بيانات الكاميرا منها، ويعرض قصّها. يجلب "Get logo" أيقونة الشركة، ويلتقط "Get screenshot" صورة لصفحة المشروع الحية. ويقبل المعرض والمشروع وقسم الفيديو أيضًا ملفات MP4.
- **التواصل.** نموذج يرسل إلى خدمة نماذج تختارها، أو يفتح برنامج البريد لدى الزائر. ويمكنك إضافة تنزيل للسيرة الذاتية.
- **التقييم.** رقم من 0 إلى 100 للمحتوى وتحسين محركات البحث (SEO) وإمكانية الوصول والتصميم، من فحوص تعمل على حاسوبك. كل اقتراح يفتح حقله.
- **البحث والمشاركة.** يكتب البناء `robots.txt` وملف بيان الويب وأيقونة الموقع وصفحة 404، و`sitemap.xml` عند ضبط `site.url`. للصفحة نمط طباعة. وينشئ المحرر أيقونة موقع وصورة مشاركة من أحرفك الأولى وألوان السمة.
- **مساعد الذكاء الاصطناعي.** اختياري، وفي المحرر فقط. يبني "Fill from my CV" الصفحة من ملف PDF أو Word أو `.txt` أو `.md`. ويغيّر "Edit with AI" جزءًا واحدًا، أو عنصرًا واحدًا من قائمة. ويترجم "Translate" كل نصوص الصفحة. ترى كل تغيير قبل أن تقبله.
- **التصدير.** يكتب زر Export مجلدًا أو ملف zip جاهزًا للاستضافة. ويمكنه أيضًا كتابة [ملف README لحسابك على GitHub](#github-profile-readme).

تتوقف الحركة للزوار الذين يطلبون تقليل الحركة.

<a id="put-it-online"></a>

## انشره على الإنترنت

يصنع البناء ملفات ثابتة عادية، لذا تصلح أي استضافة ثابتة. GitHub Pages مجانية، وفي هذا المستودع سير عمل لها، `.github/workflows/pages.yml`. يبني الموقع وينشره مع كل push إلى `main`.

1. اضغط "Save to site" في المحرر.
2. ضع المستودع في حسابك على GitHub: انسخه بـ fork، أو ادفع نسختك إلى مستودع جديد.
3. في المستودع، افتح **Settings**، ثم **Pages**، واضبط **Source** على **GitHub Actions**. في الـ fork، شغّل أيضًا سير العمل في علامة التبويب **Actions**.
4. ادفع إلى `main` وانتظر حتى يصبح التشغيل أخضر. تعرض صفحة التشغيل عنوان موقعك.
5. ضع ذلك العنوان في `site.url` في الإعدادات وادفع مجددًا. تحتاجه خريطة الموقع ومعاينات المشاركة.

يحوي [Deploy to GitHub Pages](../../docs/deploy-github-pages.md) التفاصيل، والنطاق المخصص، وما تفعله عندما يفشل التشغيل.

**بلا خطوة بناء.** اضبط `site.url` أولًا، ثم اضغط Export في المحرر. يبني التصدير الموقع لمسار ذلك العنوان. المجلد الذي يكتبه مستودع جاهز فيه الموقع المبني، وسير عمل Pages، و`DEPLOY.md` الذي يسرد الخطوات.

**على استضافة أخرى.** شغّل `pnpm build:site` وارفع `apps/site/out`. يُبنى الموقع لجذر النطاق. لمسار فرعي، اضبط `PAGES_BASE_PATH` عليه، مثلًا `PAGES_BASE_PATH=my-repo`.

<a id="privacy"></a>

## الخصوصية

**موقعك.** بلا أدوات تحليل وبلا طلبات إلى أطراف ثالثة، مع استثناءين تختارهما أنت:

- نموذج التواصل، عندما تضبط `form.action`: طلب POST واحد إلى ذلك العنوان عندما يضغط الزائر إرسال.
- فيديو من YouTube أو Vimeo، عندما تضيف واحدًا: لا يُحمَّل المشغّل إلا بعد أن يضغط الزائر تشغيل.

**المحرر.** يعمل على حاسوبك ويستمع على `127.0.0.1` فقط، فلا تستطيع الحواسيب الأخرى على الشبكة الوصول إليه. ولا يتصل بموقع آخر إلا عندما تضغط زرًا:

- "Get logo": موقع الشركة الذي كتبته.
- "Get screenshot": رابط المشروع الذي كتبته، وما تحمّله تلك الصفحة.
- "Get from GitHub": موقع github.com، مع اسم المستخدم الذي كتبته.
- زر ذكاء اصطناعي: المزوّد الذي وصلته. ويوضح السطر تحت الزر ما يُرسَل.

**الذكاء الاصطناعي.** الموقع المبني لا يستدعي أي ذكاء اصطناعي أبدًا. في المحرر يمكنك وصل واحد بطريقتين:

- برنامجك `claude` (Claude Code) أو `codex` (تجريبي). يعمل بتسجيل دخولك وخطتك. أما هل تسمح خطتك بالاستخدام من تطبيق آخر فهذه قاعدة المزوّد: راجع شروطه.
- مفتاح API لـ Anthropic أو OpenAI أو Gemini أو خدمة متوافقة مع OpenAI. يُحفظ المفتاح في `.portfolioforge.local.json` في جذر المستودع (يتجاهله git)، ولا يُحفظ أبدًا في المتصفح أو في الموقع.

يشرح [SECURITY.md](../../SECURITY.md) كيف يُقيَّد البرنامجان، وما لم يُفحص يدويًا بعد.

**قياس الاستخدام في Next.js.** يشغّل Next.js المحرر وخادم التطوير، وقد يرسل بيانات استخدام مجهولة إلى Vercel. هذا المستودع يوقف ذلك في ملفات التشغيل وفي البناءين كليهما. تبقى حالة واحدة: `pnpm dev` أو `pnpm dev:builder` المكتوبان في الطرفية قد يرسلان بيانات استخدام. ويحوي [SECURITY.md](../../SECURITY.md) الأمر الذي يوقف ذلك أيضًا. الموقع المبني لا يحوي أي قياس للاستخدام.

<a id="help"></a>

## المساعدة

- خطأ أو فكرة: [افتح مشكلة](../../../../issues/new/choose).
- سؤال: [Discussions](../../../../discussions).
- مشكلة أمنية: لا تفتح مشكلة. اتبع [SECURITY.md](../../SECURITY.md).
- مزيد من الأدلة والمراجع: [فهرس الوثائق](../../docs/README.md).

<a id="contributing"></a>

## المساهمة

اقرأ أولًا [CONTRIBUTING.md](../../CONTRIBUTING.md) و[مدونة السلوك](../../CODE_OF_CONDUCT.md). يسرد CONTRIBUTING.md الفحوص التي يجب أن يجتازها كل تغيير. ويحوي [AGENTS.md](../../AGENTS.md) وصفات خطوة بخطوة لنوع قسم جديد، أو نسخة تخطيط، أو سمة، أو صورة مدمجة، أو لعبة. العمل المخطط له في [خارطة الطريق](../../docs/ROADMAP.md)، والتغييرات في [سجل التغييرات](../../CHANGELOG.md).

<details>
<summary>بنية المستودع</summary>

- `apps/site`: الموقع، مبني من الإعدادات.
- `apps/builder`: المحرر المحلي.
- `packages/schema`: مخطط الإعدادات وJSON Schema الخاص به.
- `packages/sections`: مجلد لكل نوع من الأقسام.
- `packages/themes`: السمات ولوحات ألوانها.
- `packages/engine`: يحوّل الإعدادات إلى صفحة، والصور المدمجة.
- `packages/decor`: الإطار والشبكة وزخارف الصفحة الأخرى.
- `packages/ui`: عناصر النماذج للمحرر.
- `packages/export`: الملفات الإضافية للتصدير، وملف README لحساب GitHub.
- `packages/demo-data`: الشخص التجريبي، Hassaan.

</details>

<a id="licence"></a>

## الترخيص

[MIT](../../LICENSE). للخطوط والرسوم مداخلها الخاصة في [docs/assets.md](../../docs/assets.md).

</div>
