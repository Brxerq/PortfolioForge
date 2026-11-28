<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**你自己的作品集网站，只需一个配置文件。免费、开源、私密。**<br>
在你电脑上的构建器里制作，或者让 AI 代理来写。一键免费放到网上。

[English](../../README.md) · **简体中文** · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[在线示例][live-example] · [快速开始](#quick-start) · [部署上线](#put-it-online) · [AI 代理](#build-it-with-claude-code-or-codex) · [功能](#features) · [常见问题](#faq) · [帮助](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge 用一个文件生成你的作品集网站。你在自己电脑上运行的构建器里填写内容，边输入边看到页面变化。然后一个按钮就能把网站免费放到网上。

- **适合：** 开发者、设计师、学生，以及任何想要个人网站又不想为建站工具付费的人。
- **你会得到：** 一个快速的静态网站（普通的 HTML、CSS 和图片），带有 SEO 文件、404 页面和 GitHub 个人资料 README。
- **你不需要：** 我们的账号、服务器、域名或编程技能。AI 是可选的。

**看一个真实的例子：**[打开一个用 PortfolioForge 制作的在线作品集][live-example]。

[live-example]: https://hassaan.space

![构建器：左侧是区块，中间是实时预览，右侧是个人资料表单](../../docs/images/screenshots/builder.png)

<a id="how-it-works"></a>

## 工作原理

1. **启动构建器**，它运行在你的电脑上，并在浏览器中打开。
2. **填写你的信息。** 选择一个主题，添加你的工作经历、项目和图片。所有内容都写入一个文件：`apps/site/portfolio.config.json`。
3. **点击“导出”，然后点击“发布到 GitHub Pages”或“发布到 Vercel”。** 一两分钟后你的网站就上线了。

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

<a id="requirements"></a>

### 准备工作

| 你需要                                         | 用途                | 获取方式                       |
| ---------------------------------------------- | ------------------- | ------------------------------ |
| [Node.js](https://nodejs.org) 22.12 或更高版本 | 所有功能            | 安装 **LTS** 版本              |
| [Git](https://git-scm.com)                     | 发布到 GitHub Pages | 安装一次即可                   |
| [GitHub CLI](https://cli.github.com)（`gh`）   | 发布到 GitHub Pages | 安装后运行一次 `gh auth login` |
| 一个免费的 [GitHub](https://github.com) 账号   | 发布到 GitHub Pages | 注册                           |
| 一个免费的 [Vercel](https://vercel.com) 账号   | 发布到 Vercel       | 注册，然后创建一个密钥         |

制作网站只需要 Node.js。其余的用于一键发布：GitHub Pages 需要 Git、GitHub CLI 和 GitHub；Vercel 只需要一个 Vercel 账号。

### 方式一：不用终端

1. 点击本页绿色的 **Code** 按钮，然后点击 **Download ZIP**。
2. 解压。
3. 双击适合你电脑的启动文件：`start-windows.bat`、`start-mac.command` 或 `start-linux.sh`。
4. 等待。第一次运行会安装构建器需要的东西，需要几分钟。
5. 构建器会在浏览器中打开，地址是 `http://127.0.0.1:3200`。工作时请保持那个黑色窗口打开。

遇到问题？请阅读 [Start without coding](../../docs/start-without-coding.md)。

### 方式二：使用终端

克隆这个仓库（从绿色的 **Code** 按钮复制地址），然后运行：

```bash
cd PortfolioForge
corepack enable   # 或者：npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

打开 `http://127.0.0.1:3200`。第一次加载可能要等一分钟。

### 制作你的页面

1. 在欢迎页面输入你的名字和标题，然后选择一个主题。两者之后都可以修改。
2. 点击左侧的一个部分，例如 **个人资料** 或某个区块，然后填写右侧的表单。
3. 把演示人物的信息换成你自己的。**评分** 会列出还缺少什么。
4. 点击 **保存到网站**。它会把你的更改写入 `apps/site/portfolio.config.json`。

要像访客一样查看完成的网站，运行 `pnpm dev` 并打开 `http://127.0.0.1:3100`。

<a id="put-it-online"></a>

## 部署上线

### 一键：发布到 GitHub Pages（推荐）

1. 安装 Git 和 GitHub CLI（见[准备工作](#requirements)）。
2. 在终端中运行一次 `gh auth login`，并按步骤操作。
3. 在构建器中点击 **导出**，然后点击 **发布到 GitHub Pages**。
4. 输入仓库名称，例如 `portfolio`。对话框会显示你的网站地址。
5. 点击 **发布**。

构建器会设置你的网站地址、构建网站、在你的账号上创建一个公开仓库、开启 GitHub Pages 并推送文件。大约一分钟后网站就上线了。修改之后，再点击一次 **发布** 即可。

> [!NOTE]
> 构建器使用 GitHub CLI 自己的登录。它只读取你的 GitHub 用户名和 ID。它从不读取或保存令牌，也从不强制推送。

### 一键：发布到 Vercel（不需要 GitHub）

1. 在 [vercel.com](https://vercel.com) 注册。免费的 Hobby 方案适用于个人、非商业网站。
2. 在 [vercel.com/account/tokens](https://vercel.com/account/tokens) 创建一个密钥。
3. 在构建器中点击 **导出**，然后点击 **发布到 Vercel**。粘贴密钥并点击 **保存密钥**。
4. 输入项目名称，例如 `portfolio`，然后点击 **发布**。

构建器会在你的 Vercel 账户中创建项目，把网站地址设为它，构建网站，并且只上传网站文件。一两分钟后，网站会在类似 `https://portfolio.vercel.app` 的地址上线。修改之后，再点击一次 **发布** 即可。

> [!NOTE]
> 密钥保存在你电脑上的 `.portfolioforge.local.json` 中，只发送给 Vercel。Vercel 只收到构建好的网站，不会收到你的配置文件或构建器，所以请自己保留 `apps/site/portfolio.config.json` 和 `apps/site/public/uploads` 的副本。

### 手动部署

在构建器中点击 **导出**。你会得到一个文件夹，它就是一个完成的网站：普通文件，不需要构建步骤。文件夹里的 `DEPLOY.md` 列出了每一步。

- **GitHub Pages。** 把文件夹上传到一个新的公开仓库。在 **Settings**、**Pages** 中，把 **Source** 设为 **GitHub Actions**。
- **Vercel。** 把文件夹放进一个 GitHub 仓库。在 Vercel 中导入它，选择预设 **Other**，不填构建命令。
- **Netlify 或 Cloudflare Pages。** 把文件夹拖到它们的上传页面。

手动导出之前，先在构建器中设置你的网站地址（**网站**、**网址**）。构建是按这个地址生成的。更多内容见 [Deploy to GitHub Pages](../../docs/deploy-github-pages.md)。

<a id="build-it-with-claude-code-or-codex"></a>

## 用 Claude Code 或 Codex 制作

AI 编程代理可以帮你制作页面。[AGENTS.md](../../AGENTS.md) 告诉代理该做什么。它会询问你的信息，只编辑配置文件，并用 `pnpm validate` 检查。

1. 在 [Claude Code](https://claude.com/claude-code) 或 [Codex](https://openai.com/codex) 中打开这个文件夹。
2. 向它提出请求，例如：

```text
帮我制作作品集。先问我的个人信息。使用 Terminal 主题。
```

```text
这是我的简历文本。用它填写我的作品集，然后运行 pnpm validate。
```

```text
启动网站并给我看看。
```

代理不会编造关于你的事实：它会先问你。要把网站放到网上，请使用构建器中的 **发布到 GitHub Pages** 或 **发布到 Vercel**。

构建器自带的 AI 按钮（“根据我的简历填写”“用 AI 编辑”“翻译”）也可以使用你已安装的 `claude` 或 `codex` 程序，或者一个 API 密钥。每个更改你都会先看到，再决定是否接受。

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

使用方法：点击 **导出**，然后点击 **GitHub README**。文件会写入导出文件夹中的 `github-profile/`。把它们放进一个与你的 GitHub 用户名同名的公开仓库。

<a id="features"></a>

## 功能

- **5 个主题**，各有自己的配色、字体和布局，支持浅色和深色。也可以用你自己的两种颜色。
- **22 种区块**，从项目和工作经历到博客、相册和视频。
- **9 个小游戏**可放在首屏，或者 20 幅全景场景。
- **11 种语言**用于构建器和页面，也支持从右到左的语言。一个网站最多还可以再加 7 种。
- **你自己的图片**：在构建器中裁剪、缩小并清除相机数据。
- **评分**从 0 到 100，涵盖内容、SEO、无障碍和设计，并附带修复建议。
- **可选的 AI**：用你的简历填充页面、编辑任意部分，或翻译网站。
- **SEO 文件**自动生成：站点地图、网站图标、分享图片、404 页面。
- **一键发布**到 GitHub Pages，免费。

所有选项都在 [AGENTS.md](../../AGENTS.md) 中。

<a id="faq"></a>

## 常见问题

<details>
<summary><b>免费吗？</b></summary>

是的。PortfolioForge 免费且开源（[MIT](../../LICENSE)）。GitHub Pages 会免费托管公开仓库的网站。

</details>

<details>
<summary><b>我需要会编程吗？</b></summary>

不需要。下载 ZIP，双击启动文件，然后填写表单。见 [Start without coding](../../docs/start-without-coding.md)。

</details>

<details>
<summary><b>我需要 AI 或 API 密钥吗？</b></summary>

不需要。每个部分不用 AI 都能使用。AI 只是帮你更快地撰写和编辑文字。

</details>

<details>
<summary><b>可以使用我自己的域名吗？</b></summary>

可以，但要手动操作。在构建器中把网址（**网站**）设为你的域名，点击 **导出** 并推送文件夹。然后按照 [Deploy to GitHub Pages](../../docs/deploy-github-pages.md) 中的 “Your own domain” 操作。一键 **发布** 只会按 `github.io` 地址构建。

</details>

<details>
<summary><b>以后怎么修改我的网站？</b></summary>

再次启动构建器，做出修改，然后再点击一次 **发布**。你的信息保存在 `apps/site/portfolio.config.json` 中。

</details>

<details>
<summary><b>可以添加我自己的照片吗？</b></summary>

可以。在构建器中的图片字段上使用“上传图片”，然后点击 **保存到网站**。构建器会裁剪、缩小图片并移除相机数据。

</details>

<details>
<summary><b>我的数据会离开我的电脑吗？</b></summary>

只有当你点击相应按钮时才会，例如 **发布**、“获取标志”或某个 AI 按钮。每个 AI 按钮下方的说明会写明它发送什么。见[隐私](#privacy)。

</details>

<a id="troubleshooting"></a>

## 故障排除

| 问题                                       | 解决方法                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------- |
| “Node.js is missing or too old”            | 从 [nodejs.org](https://nodejs.org) 安装 LTS 版本，然后重新启动。                        |
| “Port 3200 is already in use”              | 构建器可能已经在运行：打开 `http://127.0.0.1:3200`。或者关闭另一个程序。                 |
| 浏览器标签页一直是空白                     | 请等待。构建器编译时，第一次加载可能要一分钟。                                           |
| 发布提示 gh 未安装或未登录                 | 安装 [GitHub CLI](https://cli.github.com)，运行 `gh auth login`，然后重试。              |
| 发布提示你的 gh 登录无权更改 workflow 文件 | 运行 `gh auth refresh -s workflow`，然后重试。                                           |
| 发布到 Vercel 提示 Vercel 不接受这个密钥   | 在 [vercel.com/account/tokens](https://vercel.com/account/tokens) 创建新密钥并重新保存。 |
| `pnpm validate` 列出了问题                 | 每一行都给出路径和允许的值。逐个修正。                                                   |

打开启动文件时 Windows 和 Mac 出现警告：见 [Start without coding](../../docs/start-without-coding.md)。

<a id="privacy"></a>

## 隐私

- **网站**没有统计分析，也不调用其他网站，除非是你自己添加的联系表单服务或 YouTube、Vimeo 视频。
- **构建器**只在你的电脑上运行。只有当你点击相应按钮（例如“获取标志”或 **发布**）时，它才会联系其他网站。
- **AI 是可选的。** 使用你自己的 `claude` 或 `codex` 程序，或者一个 API 密钥。密钥留在你的电脑上，从不进入网站。

详情见 [SECURITY.md](../../SECURITY.md)。

<a id="help-and-contributing"></a>

## 帮助与参与贡献

- 发现 bug 或有想法：[提交 issue](../../../../issues/new/choose)。有问题：[Discussions](../../../../discussions)。
- 安全问题：请按照 [SECURITY.md](../../SECURITY.md) 操作，不要提交 issue。
- 想参与贡献，请阅读 [CONTRIBUTING.md](../../CONTRIBUTING.md) 和[行为准则](../../CODE_OF_CONDUCT.md)。
- 所有文档都在[文档索引](../../docs/README.md)中。

<a id="licence"></a>

## 许可证

[MIT](../../LICENSE)。字体和图稿：[docs/assets.md](../../docs/assets.md)。
