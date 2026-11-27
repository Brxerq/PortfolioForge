<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**موقع أعمالك الخاص، من ملف إعدادات واحد. مجاني ومفتوح المصدر وخاص.**<br>
ابنِه في محرر على حاسوبك، أو دع وكيل ذكاء اصطناعي يكتبه. استضف الموقع الثابت في أي مكان.

[English](README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · **العربية**

[البدء السريع](#quick-start) · [السمات](#themes) · [الميزات](#features) · [الخصوصية](#privacy) · [النشر](#build-and-deploy) · [المساعدة](#help) · [المساهمة](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)

</div>

<div dir="rtl">

![المحرر: الأقسام على اليسار، والمعاينة الحية في الوسط، ونموذج الملف الشخصي على اليمين](docs/screenshots/builder.png)

## لماذا PortfolioForge

- **ملف واحد هو الموقع كله.** كل شيء موجود في `apps/site/portfolio.config.json`. يفحصه `pnpm validate` ويسمّي كل مشكلة.
- **محرر على حاسوبك.** معاينة حية، وتراجع، وسحب لإعادة الترتيب، وصورك الخاصة، وتقييم مع اقتراحات يمكنك إصلاحها.
- **5 سمات، و22 نوعًا من الأقسام.** Classic وTerminal وMidnight وPaper وStudio، لكل منها لوحات ألوانها وخطوطها وتخطيطاتها، في الوضع الفاتح والداكن.
- **11 لغة.** يأتي المحرر ونصوص الصفحة بـ11 لغة، منها لغات تُكتب من اليمين إلى اليسار. ويمكن للموقع إضافة حتى 7 لغات أخرى خاصة به.
- **ذكاء اصطناعي إن أردت.** املأ الصفحة من سيرتك الذاتية، أو عدّل أي جزء بالذكاء الاصطناعي، أو ترجم الموقع كله. استخدم برنامجك `claude` أو `codex`، أو مفتاح API. الموقع المبني لا يستدعي أي ذكاء اصطناعي أبدًا.
- **بلا تتبّع، بلا حساب، بلا فاتورة.** الموقع ثابت وبلا أدوات تحليل. تستضيفه GitHub Pages مجانًا.
- **إضافات.** 9 ألعاب قابلة للعب في رأس الصفحة، ومدونة بصفحاتها الخاصة، ومعارض صور، وفيديو تعريفي، وملف README لحسابك على GitHub ببطاقات بسمتك.

<a id="themes"></a>

## السمات

|                                Classic                                |                                  Terminal                                   |
| :-------------------------------------------------------------------: | :-------------------------------------------------------------------------: |
|      ![سمة Classic، الوضع الداكن](docs/screenshots/classic.png)       | ![سمة Terminal، لوحة Phosphor، الوضع الداكن](docs/screenshots/terminal.png) |
|                             **Midnight**                              |                                  **Paper**                                  |
| ![سمة Midnight، لوحة Ember، الوضع الداكن](docs/screenshots/forge.png) |     ![سمة Paper، لوحة Ivory، الوضع الفاتح](docs/screenshots/paper.png)      |
|                              **Studio**                               |                                                                             |
| ![سمة Studio، لوحة Poster، الوضع الفاتح](docs/screenshots/studio.png) |                                                                             |

يمكنك أن تسمح للزوار بالتبديل إلى ما يصل إلى 3 سمات أخرى، وبين الفاتح والداكن. كل لقطة شاشة تعرض الشخص التجريبي، Hassaan.

<a id="quick-start"></a>

## البدء السريع

تحتاج إلى Node 22.12 أو أحدث، وpnpm 12.5.1. للحصول على pnpm، شغّل `corepack enable` إن كان Node لديك يتضمن Corepack، أو `npm install -g pnpm@12.5.1`.

1. انسخ هذا المستودع أو نزّله.
2. في مجلده، شغّل:

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. افتح `http://127.0.0.1:3200` في متصفحك. قد يستغرق الفتح الأول حتى دقيقة بينما يُترجَم المحرر؛ وتبقى علامة التبويب فارغة حتى ذلك الحين.
4. ترحيب قصير يطلب اسمك وعنوانك المهني (أو سيرتك الذاتية، مع ذكاء اصطناعي متصل)، ثم سمة. يمكنك تخطي كل خطوة.
5. اضغط "Save to site" (حفظ في الموقع) لكتابة صفحتك في الإعدادات. ويعيد "Load from site" قراءة الملف بعد أن تعدّله يدويًا.

لرؤية الموقع نفسه، شغّل `pnpm dev` وافتح `http://127.0.0.1:3100`. لا تكتب الأكواد؟ اقرأ [Start without coding](docs/start-without-coding.md).

<a id="features"></a>

## الميزات

**البناء**

- ابدأ باسمك وعنوانك المهني، ثم اختر سمة.
- عدّل كل قسم مع معاينة حية. ارفع صورك الخاصة (مع القص) ومقاطع الفيديو.
- احصل على شعارات الشركات ولقطات شاشة المشاريع بزر واحد.
- أنشئ أيقونة موقع وصورة مشاركة من أحرفك الأولى وألوان السمة.
- أضف حتى 4 ألعاب إلى رأس الصفحة كعلامات تبويب، واختر تأثيرًا للتبديل بين الفاتح والداكن.

**الفحص**

- تقييم من 0 إلى 100 للمحتوى وتحسين محركات البحث (SEO) وإمكانية الوصول والتصميم، مع إصلاح لكل اقتراح.
- قائمة بما ينقص صفحتك بعد.

**مع ذكاء اصطناعي (اختياري)**

- املأ الصفحة كلها من سيرتك الذاتية (PDF أو Word أو `.txt` أو `.md`).
- عدّل بالذكاء الاصطناعي أي جزء، أو عنصرًا واحدًا من قائمة.
- ترجم الموقع كله إلى لغة أخرى.
- ترى كل تغيير أولًا، ثم تقبله أو ترفضه.

**اللغات**

- استخدم المحرر بالإنجليزية أو العربية أو الإسبانية أو الفرنسية أو الألمانية أو البرتغالية أو الروسية أو اليابانية أو الكورية أو الصينية المبسطة أو الصينية التقليدية.
- حدّد لغة الموقع الخاصة. تُقرأ العربية والأردية والفارسية والعبرية من اليمين إلى اليسار.

**النشر**

- صدّر مجلدًا أو ملف zip جاهزًا للاستضافة، مع `DEPLOY.md` وسير عمل GitHub Pages.
- صدّر ملف README لحسابك على GitHub ببطاقات مصورة بسمتك.

<a id="privacy"></a>

## الخصوصية

**موقعك.** بلا أدوات تحليل وبلا طلبات إلى أطراف ثالثة، مع استثناءين تختارهما أنت:

- نموذج التواصل، عندما تضبط `form.action`: طلب POST واحد إلى ذلك العنوان عندما يضغط الزائر إرسال.
- فيديو من YouTube أو Vimeo، عندما تضيف واحدًا: لا يُحمَّل المشغّل إلا بعد أن يضغط الزائر تشغيل.

**المحرر.** يعمل على حاسوبك ويستمع على `127.0.0.1` فقط. ولا يتصل بموقع آخر إلا عندما تضغط زرًا:

- "Get logo": موقع الشركة الذي كتبته.
- "Get screenshot": رابط المشروع الذي كتبته، وما تحمّله تلك الصفحة.
- "Get from GitHub": موقع github.com، مع اسم المستخدم الذي كتبته.
- زر ذكاء اصطناعي: المزوّد الذي وصلته. ويوضح السطر تحت الزر ما يُرسَل.

**الذكاء الاصطناعي.** هو اختياري، والموقع المبني لا يستدعي أي ذكاء اصطناعي أبدًا. يمكنك وصل واحد بطريقتين:

- برنامجك `claude` (Claude Code) أو `codex` (تجريبي). يعمل بتسجيل دخولك وخطتك. أما هل تسمح خطتك بالاستخدام من تطبيق آخر فهذه قاعدة المزوّد: راجع شروطه.
- مفتاح API لـ Anthropic أو OpenAI أو Gemini أو خدمة متوافقة مع OpenAI. يُحفظ المفتاح في `.portfolioforge.local.json` في جذر المستودع (يتجاهله git)، ولا يُحفظ أبدًا في المتصفح أو في الموقع.

يشرح [SECURITY.md](SECURITY.md) كيف يُقيَّد البرنامجان، وما لم يُفحص يدويًا بعد.

**قياس الاستخدام في Next.js.** يشغّل Next.js المحرر وخادم التطوير، وقد يرسل بيانات استخدام مجهولة. هذا المستودع يوقف ذلك، مع حالة واحدة متبقية: `pnpm dev` أو `pnpm dev:builder` المكتوبان في الطرفية قد يرسلان بيانات استخدام. ويحوي [SECURITY.md](SECURITY.md) الأمر الذي يوقف ذلك أيضًا.

## طرق أخرى للتعديل

**مع وكيل ذكاء اصطناعي.** اطلب من Claude Code أو Codex بناء موقع أعمالك. يخبره [AGENTS.md](AGENTS.md) بما يسألك عنه، وكيف يعدّل الإعدادات ويفحصها.

**يدويًا.** عدّل `apps/site/portfolio.config.json`.

- كل حقل وقيمه المسموحة: `packages/schema/portfolio.config.schema.json` (مولَّد) و`packages/schema/src/config.ts`.
- افحص الملف: `pnpm validate`. يسمّي مسار كل مشكلة والقيم المسموحة.
- نسّق الملف: `pnpm format:config`.

<a id="build-and-deploy"></a>

## البناء والنشر

```bash
pnpm build:site
```

الموقع الثابت موجود في `apps/site/out`. لنشره على الإنترنت مجانًا، راجع [Deploy to GitHub Pages](docs/deploy-github-pages.md)، أو اضغط Export في المحرر.

<a id="help"></a>

## المساعدة

- خطأ أو فكرة: [افتح مشكلة](../../issues/new/choose).
- سؤال: [Discussions](../../discussions).
- مشكلة أمنية: لا تفتح مشكلة. اتبع [SECURITY.md](SECURITY.md).

<a id="contributing"></a>

## المساهمة

اقرأ [CONTRIBUTING.md](CONTRIBUTING.md) و[مدونة السلوك](CODE_OF_CONDUCT.md). العمل المخطط له في [خارطة الطريق](docs/ROADMAP.md)، والتغييرات في [سجل التغييرات](CHANGELOG.md).

<details>
<summary>بنية المستودع</summary>

- `apps/site`: الموقع، مبني من الإعدادات.
- `apps/builder`: المحرر المحلي.
- `packages/schema`: مخطط الإعدادات وJSON Schema الخاص به.
- `packages/sections`: مجلد لكل نوع من الأقسام.
- `packages/themes`: السمات ولوحات الألوان: Classic وTerminal وMidnight (المعرّف `forge`) وPaper وStudio.
- `packages/engine`: يحوّل الإعدادات إلى صفحة، والصور المدمجة.
- `packages/decor`: الإطار والشبكة وزخارف الصفحة الأخرى.
- `packages/ui`: عناصر النماذج للمحرر.
- `packages/export`: الملفات الإضافية للتصدير، وملف README لحساب GitHub.
- `packages/demo-data`: الشخص التجريبي، Hassaan.

</details>

## الترخيص

[MIT](LICENSE). للخطوط والرسوم مداخلها الخاصة في [docs/assets.md](docs/assets.md).

</div>
