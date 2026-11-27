<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**你自己的作品集网站，只需一个配置文件。免费、开源、私密。**<br>
在你电脑上的构建器里制作，或者让 AI 代理来写。静态网站可以托管在任何地方。

[English](README.md) · **简体中文** · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[快速开始](#quick-start) · [主题](#themes) · [功能](#features) · [隐私](#privacy) · [部署](#build-and-deploy) · [帮助](#help) · [参与贡献](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)

</div>

![构建器：左侧是区块，中间是实时预览，右侧是个人资料表单](docs/screenshots/builder.png)

## 为什么选择 PortfolioForge

- **一个文件就是整个网站。** 所有内容都在 `apps/site/portfolio.config.json` 里。`pnpm validate` 会检查它，并指出每个问题。
- **在你电脑上运行的构建器。** 实时预览、撤销、拖动排序、使用你自己的图片，还有一个评分，附带可以一键修复的建议。
- **5 个主题，22 种区块。** Classic、Terminal、Midnight、Paper 和 Studio，各有自己的配色、字体和布局，支持浅色和深色。
- **11 种语言。** 构建器和页面文字提供 11 种语言，包括从右到左的语言。网站还可以自己再添加最多 7 种语言。
- **需要时再用 AI。** 从你的简历填充页面，用 AI 编辑任意部分，或翻译整个网站。可以使用你自己的 `claude` 或 `codex` 程序，或者一个 API 密钥。构建出的网站从不调用 AI。
- **不追踪、无需账号、不花钱。** 网站是静态的，没有统计分析。GitHub Pages 免费托管。
- **更多内容。** 9 个可玩的首屏小游戏、带独立页面的博客、图库、介绍视频，以及使用你的主题卡片的 GitHub 个人资料 README。

<a id="themes"></a>

## 主题

|                              Classic                               |                                 Terminal                                 |
| :----------------------------------------------------------------: | :----------------------------------------------------------------------: |
|      ![Classic 主题，深色模式](docs/screenshots/classic.png)       | ![Terminal 主题，Phosphor 配色，深色模式](docs/screenshots/terminal.png) |
|                            **Midnight**                            |                                **Paper**                                 |
| ![Midnight 主题，Ember 配色，深色模式](docs/screenshots/forge.png) |     ![Paper 主题，Ivory 配色，浅色模式](docs/screenshots/paper.png)      |
|                             **Studio**                             |                                                                          |
| ![Studio 主题，Poster 配色，浅色模式](docs/screenshots/studio.png) |                                                                          |

你可以让访客切换到最多 3 个其他主题，也可以在浅色和深色之间切换。所有截图展示的都是演示人物 Hassaan。

<a id="quick-start"></a>

## 快速开始

你需要 Node 22.12 或更高版本，以及 pnpm 12.5.1。要获取 pnpm，如果你的 Node 自带 Corepack，运行 `corepack enable`；否则运行 `npm install -g pnpm@12.5.1`。

1. 克隆或下载这个仓库。
2. 在它的文件夹里运行：

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. 在浏览器中打开 `http://127.0.0.1:3200`。第一次打开时构建器需要编译，可能要等一分钟；在此之前标签页会一直是空白的。
4. 一个简短的欢迎向导会询问你的名字和头衔（连接 AI 后也可以用简历），然后选择主题。每一步都可以跳过。
5. 点击 "Save to site"（保存到网站）把页面写入配置文件。手动编辑文件后，"Load from site"（从网站加载）会重新读取它。

要查看网站本身，运行 `pnpm dev` 并打开 `http://127.0.0.1:3100`。不会写代码？请阅读 [Start without coding](docs/start-without-coding.md)。

<a id="features"></a>

## 功能

**构建**

- 从你的名字和头衔开始，然后选择主题。
- 在实时预览中编辑每个区块。上传你自己的图片（可裁剪）和视频。
- 一个按钮即可获取公司 Logo 和项目截图。
- 用你的姓名首字母和主题颜色制作网站图标和分享图片。
- 在首屏添加最多 4 个游戏作为标签页，并选择浅色和深色切换效果。

**检查**

- 从 0 到 100 的评分，涵盖内容、SEO、无障碍和设计，每条建议都有修复方法。
- 列出你的页面还缺少什么。

**使用 AI（可选）**

- 从你的简历填充整个页面（PDF、Word、`.txt` 或 `.md`）。
- 在任意部分或单个列表项上使用 AI 编辑。
- 把整个网站翻译成另一种语言。
- 每个更改你都会先看到，然后决定接受或拒绝。

**语言**

- 构建器可使用英语、阿拉伯语、西班牙语、法语、德语、葡萄牙语、俄语、日语、韩语、简体中文或繁体中文。
- 设置网站自己的语言。阿拉伯语、乌尔都语、波斯语和希伯来语从右到左阅读。

**发布**

- 导出一个可直接托管的文件夹或 zip，包含 `DEPLOY.md` 和 GitHub Pages 工作流。
- 导出 GitHub 个人资料 README，带有使用你的主题的图片卡片。

<a id="privacy"></a>

## 隐私

**你的网站。** 没有统计分析，也没有第三方请求，只有两个由你选择的例外：

- 联系表单，当你设置了 `form.action` 时：访客点击发送时，向该地址发送一次 POST。
- YouTube 或 Vimeo 视频，当你添加了视频时：只有在访客点击播放后才加载播放器。

**构建器。** 它在你的电脑上运行，只监听 `127.0.0.1`。只有在你点击按钮时，它才会联系其他网站：

- "Get logo"（获取 Logo）：你输入的公司网站。
- "Get screenshot"（获取截图）：你输入的项目链接，以及该页面加载的内容。
- "Get from GitHub"（从 GitHub 获取）：github.com，使用你输入的用户名。
- AI 按钮：你连接的服务商。按钮下方的一行文字会说明发送了什么。

**AI。** 它是可选的，构建出的网站从不调用 AI。你可以用两种方式连接：

- 你自己的 `claude`（Claude Code）或 `codex`（实验性）程序。它使用你自己的登录和套餐运行。你的套餐是否允许在其他应用中使用，由服务商规定：请查看其条款。
- Anthropic、OpenAI、Gemini 或兼容 OpenAI 的服务的 API 密钥。密钥保存在仓库根目录的 `.portfolioforge.local.json` 中（已被 gitignore），绝不会存在浏览器或网站里。

[SECURITY.md](SECURITY.md) 说明了这两个程序是如何被限制的，以及哪些部分还没有经过人工检查。

**Next.js 遥测。** Next.js 运行构建器和开发服务器，可能会发送匿名使用数据。本仓库关闭了它，只剩一种情况：在终端中输入的 `pnpm dev` 或 `pnpm dev:builder` 仍可能发送使用数据。[SECURITY.md](SECURITY.md) 提供了关闭它的命令。

## 其他编辑方式

**使用 AI 代理。** 让 Claude Code 或 Codex 构建你的作品集。[AGENTS.md](AGENTS.md) 告诉它要问你什么，以及如何编辑和检查配置。

**手动编辑。** 编辑 `apps/site/portfolio.config.json`。

- 每个字段及其允许的值：`packages/schema/portfolio.config.schema.json`（自动生成）和 `packages/schema/src/config.ts`。
- 检查文件：`pnpm validate`。它会给出每个问题的路径和允许的值。
- 整理文件：`pnpm format:config`。

<a id="build-and-deploy"></a>

## 构建与部署

```bash
pnpm build:site
```

静态网站位于 `apps/site/out`。要免费上线，请参阅 [Deploy to GitHub Pages](docs/deploy-github-pages.md)，或在构建器中点击 Export（导出）。

<a id="help"></a>

## 帮助

- 发现 bug 或有想法：[提交 issue](../../issues/new/choose)。
- 有问题：[Discussions](../../discussions)。
- 安全问题：请不要提交 issue。请按照 [SECURITY.md](SECURITY.md) 操作。

<a id="contributing"></a>

## 参与贡献

请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 和 [行为准则](CODE_OF_CONDUCT.md)。计划中的工作在 [路线图](docs/ROADMAP.md) 中，变更记录在 [更新日志](CHANGELOG.md) 中。

<details>
<summary>仓库结构</summary>

- `apps/site`：网站，由配置文件构建。
- `apps/builder`：本地构建器。
- `packages/schema`：配置的 schema 及其 JSON Schema。
- `packages/sections`：每种区块一个文件夹。
- `packages/themes`：主题和配色：Classic、Terminal、Midnight（id 为 `forge`）、Paper 和 Studio。
- `packages/engine`：把配置渲染成页面，以及内置图片。
- `packages/decor`：边框、网格和其他页面装饰。
- `packages/ui`：构建器的表单控件。
- `packages/export`：导出的附加文件和 GitHub 个人资料 README。
- `packages/demo-data`：演示人物 Hassaan。

</details>

## 许可证

[MIT](LICENSE)。字体和图稿在 [docs/assets.md](docs/assets.md) 中有各自的条目。
