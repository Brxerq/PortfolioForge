<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**你自己的作品集网站，只需一个配置文件。免费、开源、私密。**<br>
在你电脑上的构建器里制作，或者让 AI 代理来写。静态网站可以托管在任何地方。

[English](../../README.md) · **简体中文** · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[快速开始](#quick-start) · [主题](#themes) · [GitHub README](#github-profile-readme) · [制作网站](#make-your-site) · [功能](#features) · [部署](#put-it-online) · [隐私](#privacy) · [帮助](#help) · [参与贡献](#contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge 把一个 JSON 文件 `apps/site/portfolio.config.json` 变成一个静态作品集网站。你可以在电脑上运行的构建器里填写这个文件，也可以手动编辑，或者通过 Claude Code、Codex 这样的编程代理来完成。然后构建网站并托管这些文件。

如果你想要一个完全属于自己的作品集，它很适合你：只有普通文件，不需要账号、服务器或数据库。没有托管版本。你从这个仓库的副本运行它，所以电脑上需要安装 Node.js。

![构建器：左侧是区块，中间是实时预览，右侧是个人资料表单](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## 主题

|                                                  Classic                                                  |                                               Terminal                                                |
| :-------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------: |
|           ![Classic 主题，深色模式，首屏是足球游戏](../../docs/images/screenshots/classic.png)            | ![Terminal 主题，Phosphor 配色，深色模式，首屏是跑酷游戏](../../docs/images/screenshots/terminal.png) |
|                                               **Midnight**                                                |                                               **Paper**                                               |
| ![Midnight 主题，Ember 配色，深色模式，配 Crimson rooftops 场景](../../docs/images/screenshots/forge.png) |    ![Paper 主题，Ivory 配色，浅色模式，配 Ink ronin 场景](../../docs/images/screenshots/paper.png)    |
|                                                **Studio**                                                 |                                                                                                       |
| ![Studio 主题，Poster 配色，浅色模式，首屏是 Poster chase 游戏](../../docs/images/screenshots/studio.png) |                                                                                                       |

所有截图展示的都是演示人物 Hassaan。在配置中，Midnight 的 id 是 `forge`。首屏可以从一个小游戏开始（这里是 Classic、Terminal 和 Studio），也可以是一幅全景场景（这里是 Midnight 和 Paper）。

<a id="github-profile-readme"></a>

## GitHub 个人资料 README

构建器还可以为你的 GitHub 个人资料写一份 README。它包含你的简介和链接的 Markdown，以及使用你网站主题的 SVG 卡片：页眉、技能、数字、工作经历、项目，以及学校和证书。页眉卡片显示你首屏的场景。没有场景时，它显示你首屏游戏的一小段循环动画。

|                                                                                                                           游戏页眉                                                                                                                            |                                                                                                                       场景页眉                                                                                                                        |
| :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Classic 页眉卡片：名字上方是一场像素足球比赛" src="../../docs/images/github-readme/classic-football-light.svg"></picture>  | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight 页眉卡片：名字上方是一座红光映照的夜城" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal 页眉卡片：带名字的提示符上方是贪吃蛇游戏" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |     <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper 页眉卡片：名字上方是一幅水墨风景" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>      |

- 每张卡片都有浅色和深色两个文件。GitHub 会显示与访客主题相符的那一个。
- 卡片只用 CSS 动起来：没有脚本，也没有外部链接。每个文件都小于 300 KB。对要求减少动态效果的访客，动画会停止。
- 每张卡片都可以打开或关闭，并按任意顺序排列。可以添加你自己的文字块，或者手动编辑 Markdown。
- 卡片可以写与网站不同的内容，README 也可以有自己的设计。网站从不读取 README 的设置。

制作方法：在构建器中点击 **Export**，然后点击 **GitHub README**。它会把 `README.md` 和卡片写入导出文件夹中的 `github-profile/`。把这些文件放进一个与你的 GitHub 用户名同名的仓库。

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="一个真实 GitHub 主页的上半部分，带有足球游戏头部卡片" src="../../docs/images/github-readme/profile-example-light.png"></picture>

一个使用 PortfolioForge README 的真实主页：[在 GitHub 上打开][profile-example]。

[profile-example]: https://github.com/Brxerq

<a id="quick-start"></a>

## 快速开始

你需要 Node.js 22.12 或更高版本。PortfolioForge 使用 pnpm 12.5.1。

**不用终端**

1. 在本页面点击 **Code**，然后点击 **Download ZIP**，并解压。
2. 双击文件夹里的启动文件：`start-windows.bat`、`start-mac.command` 或 `start-linux.sh`。

启动文件会检查 Node.js。如果缺少 pnpm，它会先告诉你，然后为整台电脑安装 pnpm。第一次运行会安装依赖，需要几分钟。之后浏览器会打开构建器。如果出了问题，请阅读 [Start without coding](../../docs/start-without-coding.md)。

**使用终端**

要获取 pnpm，如果你的 Node.js 自带 Corepack，运行 `corepack enable`；否则运行 `npm install -g pnpm@12.5.1`。然后克隆这个仓库，并在它的文件夹里运行：

```bash
pnpm install
pnpm dev:builder
```

打开 `http://127.0.0.1:3200`。第一次打开时构建器需要编译，可能要等一分钟。在此之前标签页会一直是空白的。

<a id="make-your-site"></a>

## 制作网站

编辑配置有三种方式，可以混合使用。

**在构建器中。** 一个简短的欢迎向导会询问你的名字和头衔，然后选择主题。每一步都可以跳过。之后你在表单中编辑每个区块，并在旁边看到页面的变化。

- 构建器把你的草稿保存在浏览器中。点击 "Save to site" 把它写入配置。
- 在你或代理修改了文件之后，点击 "Load from site" 重新读取配置。

**使用编程代理。** 在 Claude Code 或 Codex 中打开这个仓库，让它构建你的作品集。[AGENTS.md](../../AGENTS.md) 告诉代理要问你什么、编辑哪个文件以及如何检查。

**手动编辑。** 编辑 `apps/site/portfolio.config.json`。

- 每个字段及其允许的值都在 `packages/schema/portfolio.config.schema.json` 中。该文件由 `packages/schema/src/config.ts` 生成。
- `pnpm validate` 会检查文件。它列出每个问题的路径和允许的值。
- `pnpm format:config` 按标准格式写入文件。

要像访客那样查看网站本身，运行 `pnpm dev` 并打开 `http://127.0.0.1:3100`。

<a id="features"></a>

## 功能

[AGENTS.md](../../AGENTS.md) 完整描述了每个选项。简而言之：

- **外观。** 5 个主题各有自己的配色、字体和区块布局，支持浅色和深色模式。你可以用自己的两种颜色代替配色：主题会保持文字清晰可读（WCAG AA）。你可以让访客切换到最多 3 个其他主题。
- **区块。** 22 种：hero、about、socials、experience、projects、skills、education、activity、testimonials、clients、open source、showcase、writing、services、stats、certificates、contact、custom、gallery、highlights、blog 和 video。可以随意添加、隐藏和重新排序。
- **博客。** 文章就在网站本身。每篇文章都有自己的页面，`/blog/` 按从新到旧列出它们。
- **首屏。** 一幅全景场景，或者 9 个小游戏中最多 4 个，以标签页形式显示。只有访客点击 Play 时游戏才会加载。
- **语言。** 构建器和页面自身的文字（导航、区块名称、游戏栏）提供 11 种语言：英语、阿拉伯语、西班牙语、法语、德语、葡萄牙语、俄语、日语、韩语、简体中文和繁体中文。从右到左的语言会设置页面方向。网站最多可以再添加 7 种语言，每种语言都有自己的页面 `/<language>/`，并为访客提供语言菜单。
- **图片和视频。** 构建器把上传的照片重新编码为 WebP，删除相机数据，并提供裁剪。"Get logo" 获取公司的图标，"Get screenshot" 为项目的在线页面截图。图库、项目和视频区块也接受 MP4。
- **联系。** 一个表单，发送到你选择的表单服务，或者打开访客的邮件程序。你可以添加简历下载。
- **评分。** 从 0 到 100 的评分，涵盖内容、SEO、无障碍和设计，来自在你电脑上运行的检查。每条建议都会打开对应的字段。
- **搜索和分享。** 构建会写出 `robots.txt`、Web 清单、网站图标、404 页面，以及在设置了 `site.url` 时写出 `sitemap.xml`。页面有打印样式。构建器用你的姓名首字母和主题颜色制作网站图标和分享图片。
- **AI 助手。** 可选，并且只在构建器中。"Fill from my CV" 从 PDF、Word、`.txt` 或 `.md` 文件构建页面。"Edit with AI" 修改一个部分或一个列表项。"Translate" 翻译页面的所有文字。每个更改你都会先看到，然后再决定是否接受。
- **导出。** Export 按钮写出一个可直接托管的文件夹或 zip。它还可以写出 [GitHub 个人资料 README](#github-profile-readme)。

对要求减少动态效果的访客，动画会停止。

<a id="put-it-online"></a>

## 上线

构建生成的是普通静态文件，所以任何静态托管都可以。GitHub Pages 是免费的，这个仓库有它的工作流 `.github/workflows/pages.yml`。每次推送到 `main` 时，它都会构建并部署网站。

1. 在构建器中点击 "Save to site"。
2. 把仓库放到你自己的 GitHub 账号上：fork 它，或者把你的副本推送到一个新仓库。
3. 在仓库中打开 **Settings**，然后 **Pages**，把 **Source** 设为 **GitHub Actions**。如果是 fork，还要在 **Actions** 标签页中启用工作流。
4. 推送到 `main`，等待运行变绿。运行页面会显示你网站的地址。
5. 把该地址写入配置中的 `site.url`，然后再次推送。站点地图和分享预览需要它。

[Deploy to GitHub Pages](../../docs/deploy-github-pages.md) 有详细说明、自定义域名，以及运行失败时该怎么做。

**不需要构建步骤。** 先设置 `site.url`，然后在构建器中点击 Export。导出会按该地址的路径构建网站。它写出的文件夹是一个现成的仓库，包含构建好的网站、Pages 工作流和列出步骤的 `DEPLOY.md`。

**在其他托管上。** 运行 `pnpm build:site` 并上传 `apps/site/out`。网站按域名根路径构建。如果是子路径，把 `PAGES_BASE_PATH` 设为该路径，例如 `PAGES_BASE_PATH=my-repo`。

<a id="privacy"></a>

## 隐私

**你的网站。** 没有统计分析，也没有第三方请求，只有两个由你选择的例外：

- 联系表单，当你设置了 `form.action` 时：访客点击发送时，向该地址发送一次 POST。
- YouTube 或 Vimeo 视频，当你添加了视频时：只有在访客点击播放后才加载播放器。

**构建器。** 它在你的电脑上运行，只监听 `127.0.0.1`，所以网络中的其他电脑无法访问它。只有在你点击按钮时，它才会联系其他网站：

- "Get logo"：你输入的公司网站。
- "Get screenshot"：你输入的项目链接，以及该页面加载的内容。
- "Get from GitHub"：github.com，使用你输入的用户名。
- AI 按钮：你连接的服务商。按钮下方的一行文字会说明发送了什么。

**AI。** 构建出的网站从不调用 AI。在构建器中，你可以用两种方式连接 AI：

- 你自己的 `claude`（Claude Code）或 `codex`（实验性）程序。它使用你自己的登录和套餐运行。你的套餐是否允许在其他应用中使用，由服务商规定：请查看其条款。
- Anthropic、OpenAI、Gemini 或兼容 OpenAI 的服务的 API 密钥。密钥保存在仓库根目录的 `.portfolioforge.local.json` 中（已被 gitignore），绝不会存在浏览器或网站里。

[SECURITY.md](../../SECURITY.md) 说明了这两个程序是如何被限制的，以及哪些部分还没有经过人工检查。

**Next.js 遥测。** Next.js 运行构建器和开发服务器，可能会向 Vercel 发送匿名使用数据。本仓库在启动文件和两种构建中都关闭了它。只剩一种情况：在终端中输入的 `pnpm dev` 或 `pnpm dev:builder` 仍可能发送使用数据。[SECURITY.md](../../SECURITY.md) 提供了把它也关闭的命令。构建出的网站不包含任何遥测。

<a id="help"></a>

## 帮助

- 发现 bug 或有想法：[提交 issue](../../../../issues/new/choose)。
- 有问题：[Discussions](../../../../discussions)。
- 安全问题：请不要提交 issue。请按照 [SECURITY.md](../../SECURITY.md) 操作。
- 更多指南和参考：[文档索引](../../docs/README.md)。

<a id="contributing"></a>

## 参与贡献

请先阅读 [CONTRIBUTING.md](../../CONTRIBUTING.md) 和 [行为准则](../../CODE_OF_CONDUCT.md)。CONTRIBUTING.md 列出了每个更改都必须通过的检查。[AGENTS.md](../../AGENTS.md) 有分步说明，介绍如何添加新的区块类型、变体、主题、内置图片或游戏。计划中的工作在 [路线图](../../docs/ROADMAP.md) 中，变更记录在 [更新日志](../../CHANGELOG.md) 中。

<details>
<summary>仓库结构</summary>

- `apps/site`：网站，由配置文件构建。
- `apps/builder`：本地构建器。
- `packages/schema`：配置的 schema 及其 JSON Schema。
- `packages/sections`：每种区块一个文件夹。
- `packages/themes`：主题及其配色。
- `packages/engine`：把配置渲染成页面，以及内置图片。
- `packages/decor`：边框、网格和其他页面装饰。
- `packages/ui`：构建器的表单控件。
- `packages/export`：导出的附加文件和 GitHub 个人资料 README。
- `packages/demo-data`：演示人物 Hassaan。

</details>

<a id="licence"></a>

## 许可证

[MIT](../../LICENSE)。字体和图稿在 [docs/assets.md](../../docs/assets.md) 中有各自的条目。
