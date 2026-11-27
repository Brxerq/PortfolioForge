<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**你自己的作品集网站，只需一个配置文件。免费、开源、私密。**<br>
在你电脑上的构建器里制作，或者让 AI 代理来写。静态网站可以托管在任何地方。

[English](../../README.md) · **简体中文** · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[在线示例][live-example] · [主题](#themes) · [快速开始](#quick-start) · [部署上线](#put-it-online) · [GitHub README](#github-profile-readme) · [功能](#features) · [隐私](#privacy) · [帮助](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge 用一个文件生成你的作品集网站。在你电脑上的构建器里编辑它，导出，然后免费放到网上。不需要账号，不需要服务器，没有跟踪。

**看一个真实的例子：**[打开一个用 PortfolioForge 制作的在线作品集][live-example]。

[live-example]: https://hassaan.space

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

首屏可以从一个能玩的小游戏开始（Classic、Terminal、Studio），也可以是一幅全景场景（Midnight、Paper）。所有截图展示的都是演示人物 Hassaan。

<a id="quick-start"></a>

## 快速开始

你需要 [Node.js](https://nodejs.org) 22.12 或更高版本。

**不用终端：**点击 **Code**，然后点击 **Download ZIP**，并解压。双击 `start-windows.bat`、`start-mac.command` 或 `start-linux.sh`。第一次运行需要几分钟，之后浏览器会打开构建器。遇到问题？请阅读 [Start without coding](../../docs/start-without-coding.md)。

**使用终端：**克隆这个仓库，然后运行：

```bash
corepack enable   # 或者：npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

打开 `http://127.0.0.1:3200`。第一次加载可能要等一分钟。

要像访客一样查看完成的网站，运行 `pnpm dev` 并打开 `http://127.0.0.1:3100`。

在构建器中填写每个区块，并在旁边看到页面的变化。你也可以让 Claude Code 或 Codex 这样的编程代理来制作：[AGENTS.md](../../AGENTS.md) 告诉它该做什么。

<a id="put-it-online"></a>

## 部署上线

在构建器中点击 **Export**。你会得到一个文件夹，它就是一个完成的网站：普通文件，不需要构建步骤。把它放到以下任意一处，免费：

- **GitHub Pages。** 把文件夹上传到一个新的公开 GitHub 仓库。在 **Settings**、**Pages** 中，把 **Source** 设为 **GitHub Actions**。文件夹里的工作流会让网站上线，之后每次推送都会更新它。
- **Vercel。** 把文件夹放进一个 GitHub 仓库。在 Vercel 中点击 **Add New**、**Project**，然后导入它。保留预设 **Other**，不填构建命令，然后点击 **Deploy**。
- **Netlify 或 Cloudflare Pages。** 把文件夹拖到它们的上传页面。

导出之前，在构建器中设置网站的地址（Site、Web address）：构建是按这个地址生成的。文件夹里的 `DEPLOY.md` 列出了每一步。更多内容见 [Deploy to GitHub Pages](../../docs/deploy-github-pages.md)。

<a id="github-profile-readme"></a>

## GitHub 个人资料 README

导出还可以为你的 GitHub 个人资料制作一份 README，带有使用你网站主题的动态卡片。页眉卡片显示你首屏的游戏或场景。

|                                                                                                                           游戏页眉                                                                                                                            |                                                                                                                       场景页眉                                                                                                                        |
| :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Classic 页眉卡片：名字上方是一场像素足球比赛" src="../../docs/images/github-readme/classic-football-light.svg"></picture>  | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight 页眉卡片：名字上方是一座红光映照的夜城" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal 页眉卡片：带名字的提示符上方是贪吃蛇游戏" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |     <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper 页眉卡片：名字上方是一幅水墨风景" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>      |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="一个真实 GitHub 个人资料页的上半部分，带有 PortfolioForge README：名字上方是足球游戏页眉卡片" src="../../docs/images/github-readme/profile-example-light.png"></picture>

一个用 PortfolioForge 制作的真实个人资料页：[在 GitHub 上打开][profile-example]。

[profile-example]: https://github.com/Brxerq

<a id="features"></a>

## 功能

- **5 个主题**，各有自己的配色、字体和布局，支持浅色和深色。也可以用你自己的两种颜色。
- **22 种区块**，从项目和工作经历到博客、相册和视频。
- **9 个小游戏**可放在首屏，或者 16 幅全景场景。
- **11 种语言**用于构建器和页面，也支持从右到左的语言。一个网站最多还可以再加 7 种。
- **你自己的图片**：在构建器中裁剪、缩小并清除相机数据。
- **评分**从 0 到 100，涵盖内容、SEO、无障碍和设计，并附带修复建议。
- **可选的 AI**：用你的简历填充页面、编辑任意部分，或翻译网站。每个更改你都会先看到，再决定是否接受。
- **SEO 文件**自动生成：站点地图、网站图标、分享图片、404 页面。

所有选项都在 [AGENTS.md](../../AGENTS.md) 中。

<a id="privacy"></a>

## 隐私

- **网站**没有统计分析，也不调用其他网站，除非是你自己添加的联系表单服务或 YouTube、Vimeo 视频。
- **构建器**只在你的电脑上运行。只有当你点击相应按钮（例如 "Get logo"）时，它才会联系其他网站。
- **AI 是可选的。** 使用你自己的 `claude` 或 `codex` 程序，或者一个 API 密钥。密钥留在你的电脑上，从不进入网站。

详情见 [SECURITY.md](../../SECURITY.md)。

<a id="help-and-contributing"></a>

## 帮助与参与贡献

- 发现 bug 或有想法：[提交 issue](../../../../issues/new/choose)。有问题：[Discussions](../../../../discussions)。
- 安全问题：请按照 [SECURITY.md](../../SECURITY.md) 操作，不要提交 issue。
- 想参与贡献，请阅读 [CONTRIBUTING.md](../../CONTRIBUTING.md)。所有文档都在[文档索引](../../docs/README.md)中。

<a id="licence"></a>

## 许可证

[MIT](../../LICENSE)。字体和图稿：[docs/assets.md](../../docs/assets.md)。
