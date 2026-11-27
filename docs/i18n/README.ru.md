<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Ваш собственный сайт-портфолио из одного файла настроек. Бесплатно, с открытым кодом и приватно.**<br>
Соберите его в конструкторе на своём компьютере или поручите это ИИ-агенту. Статический сайт можно разместить где угодно.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Русский** · [العربية](README.ar.md)

[Живой пример][live-example] · [Темы](#themes) · [Быстрый старт](#quick-start) · [Публикация](#put-it-online) · [README для GitHub](#github-profile-readme) · [Возможности](#features) · [Приватность](#privacy) · [Помощь](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge делает сайт-портфолио из одного файла. Редактируйте его в конструкторе на своём компьютере, экспортируйте и бесплатно разместите в сети. Без аккаунта, без сервера, без слежки.

**Посмотрите на настоящий:** [откройте живое портфолио, сделанное в PortfolioForge][live-example].

[live-example]: https://hassaan.space

![Конструктор: разделы слева, живой предпросмотр в центре, форма Profile справа](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## Темы

|                                                          Classic                                                           |                                                          Terminal                                                          |
| :------------------------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------------------------: |
|          ![Тема Classic, тёмный режим, игра в футбол в главном блоке](../../docs/images/screenshots/classic.png)           | ![Тема Terminal, палитра Phosphor, тёмный режим, игра-бегалка в главном блоке](../../docs/images/screenshots/terminal.png) |
|                                                        **Midnight**                                                        |                                                         **Paper**                                                          |
|       ![Тема Midnight, палитра Ember, тёмный режим, сцена Crimson rooftops](../../docs/images/screenshots/forge.png)       |           ![Тема Paper, палитра Ivory, светлый режим, сцена Ink ronin](../../docs/images/screenshots/paper.png)            |
|                                                         **Studio**                                                         |                                                                                                                            |
| ![Тема Studio, палитра Poster, светлый режим, игра Poster chase в главном блоке](../../docs/images/screenshots/studio.png) |                                                                                                                            |

Главный блок открывается небольшой игрой, в которую можно сыграть (Classic, Terminal, Studio), или панорамной сценой (Midnight, Paper). На всех снимках экрана — демо-персона Hassaan.

<a id="quick-start"></a>

## Быстрый старт

Нужен [Node.js](https://nodejs.org) 22.12 или новее.

**Без терминала:** нажмите **Code**, затем **Download ZIP** и распакуйте архив. Дважды щёлкните `start-windows.bat`, `start-mac.command` или `start-linux.sh`. Первый запуск занимает несколько минут, затем конструктор открывается в браузере. Что-то не так? Прочитайте [Start without coding](../../docs/start-without-coding.md).

**С терминалом:** клонируйте этот репозиторий и выполните:

```bash
corepack enable   # или: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Откройте `http://127.0.0.1:3200`. Первая загрузка может занять до минуты.

Чтобы увидеть готовый сайт глазами посетителя, запустите `pnpm dev` и откройте `http://127.0.0.1:3100`.

В конструкторе заполняйте каждый раздел и смотрите, как страница меняется рядом. Можно также попросить агента для кода, например Claude Code или Codex, собрать сайт: [AGENTS.md](../../AGENTS.md) говорит ему, что делать.

<a id="put-it-online"></a>

## Публикация

Нажмите **Export** в конструкторе. Вы получите папку с готовым сайтом: обычные файлы, без шага сборки. Разместите её на любом из этих сервисов, бесплатно:

- **GitHub Pages.** Загрузите папку в новый публичный репозиторий GitHub. В **Settings**, **Pages** установите **Source** в **GitHub Actions**. Workflow в папке публикует сайт, и каждый push обновляет его.
- **Vercel.** Положите папку в репозиторий GitHub. В Vercel нажмите **Add New**, **Project** и импортируйте его. Оставьте пресет **Other**, без команды сборки, и нажмите **Deploy**.
- **Netlify или Cloudflare Pages.** Перетащите папку на их страницу загрузки.

Перед экспортом укажите адрес сайта в конструкторе (Site, Web address): сборка делается для этого адреса. В `DEPLOY.md` в папке есть все шаги. Подробнее в [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="github-profile-readme"></a>

## README для профиля GitHub

Экспорт может также сделать README для вашего профиля GitHub, с движущимися карточками в теме вашего сайта. Карточка-шапка показывает игру или сцену вашего главного блока.

|                                                                                                                                    Шапка с игрой                                                                                                                                    |                                                                                                                            Шапка со сценой                                                                                                                             |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|    <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Карточка-шапка Classic: пиксельный футбольный матч над именем" src="../../docs/images/github-readme/classic-football-light.svg"></picture>    | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Карточка-шапка Midnight: ночной город в красном свете над именем" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Карточка-шапка Terminal: игра «змейка» над строкой приглашения с именем" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |          <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Карточка-шапка Paper: пейзаж тушью над именем" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>           |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="Верх настоящего профиля GitHub с README от PortfolioForge: карточка-шапка с игрой в футбол над именем" src="../../docs/images/github-readme/profile-example-light.png"></picture>

Настоящий профиль, сделанный в PortfolioForge: [откройте его на GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="features"></a>

## Возможности

- **5 тем** со своими палитрами, шрифтами и раскладками, в светлом и тёмном режиме. Или используйте два своих цвета.
- **22 вида разделов**, от проектов и опыта работы до блога, галереи и видео.
- **9 небольших игр** для главного блока или 16 панорамных сцен.
- **11 языков** для конструктора и страницы, в том числе справа налево. Сайт может добавить ещё до 7.
- **Ваши собственные изображения**: в конструкторе они обрезаются, уменьшаются и очищаются от данных камеры.
- **Оценка** от 0 до 100 за содержание, SEO, доступность и дизайн, с исправлениями.
- **ИИ по желанию**: заполните страницу по своему резюме, отредактируйте любую часть или переведите сайт. Вы видите каждое изменение, прежде чем принять его.
- **Файлы для SEO** делаются за вас: карта сайта, иконка сайта, картинка для соцсетей, страница 404.

Все настройки описаны в [AGENTS.md](../../AGENTS.md).

<a id="privacy"></a>

## Приватность

- **Сайт** не содержит аналитики и не обращается к другим сайтам, кроме сервиса контактной формы или видео с YouTube или Vimeo, которые вы добавляете сами.
- **Конструктор** работает только на вашем компьютере. Он обращается к другому сайту, только когда вы нажимаете для этого кнопку, например "Get logo".
- **ИИ не обязателен.** Используйте свою программу `claude` или `codex` или ключ API. Ключ остаётся на вашем компьютере и никогда не попадает на сайт.

Подробности в [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## Помощь и участие

- Ошибка или идея: [откройте issue](../../../../issues/new/choose). Вопрос: [Discussions](../../../../discussions).
- Проблема безопасности: следуйте [SECURITY.md](../../SECURITY.md), а не открывайте issue.
- Чтобы внести вклад, прочитайте [CONTRIBUTING.md](../../CONTRIBUTING.md). Вся документация собрана в [указателе документации](../../docs/README.md).

<a id="licence"></a>

## Лицензия

[MIT](../../LICENSE). Шрифты и графика: [docs/assets.md](../../docs/assets.md).
