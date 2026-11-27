<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**你自己的作品集網站，只需一個設定檔。免費、開源、私密。**<br>
在你電腦上的建構器裡製作，或讓 AI 代理來寫。靜態網站可以託管在任何地方。

[English](../../README.md) · [简体中文](README.zh-Hans.md) · **繁體中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[線上範例][live-example] · [主題](#themes) · [快速開始](#quick-start) · [上線](#put-it-online) · [GitHub README](#github-profile-readme) · [功能](#features) · [隱私](#privacy) · [說明](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge 用一個檔案產生你的作品集網站。在你電腦上的建構器裡編輯它，匯出，然後免費放到網路上。不需要帳號，不需要伺服器，沒有追蹤。

**看一個真實的例子：**[開啟一個用 PortfolioForge 製作的線上作品集][live-example]。

[live-example]: https://hassaan.space

![建構器：左邊是區塊，中間是即時預覽，右邊是個人資料表單](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## 主題

|                                                   Classic                                                   |                                               Terminal                                                |
| :---------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------: |
|            ![Classic 主題，深色模式，首屏是足球遊戲](../../docs/images/screenshots/classic.png)             | ![Terminal 主題，Phosphor 配色，深色模式，首屏是跑酷遊戲](../../docs/images/screenshots/terminal.png) |
|                                                **Midnight**                                                 |                                               **Paper**                                               |
| ![Midnight 主題，Ember 配色，深色模式，搭配 Crimson rooftops 場景](../../docs/images/screenshots/forge.png) |   ![Paper 主題，Ivory 配色，淺色模式，搭配 Ink ronin 場景](../../docs/images/screenshots/paper.png)   |
|                                                 **Studio**                                                  |                                                                                                       |
|  ![Studio 主題，Poster 配色，淺色模式，首屏是 Poster chase 遊戲](../../docs/images/screenshots/studio.png)  |                                                                                                       |

首屏可以從一個能玩的小遊戲開始（Classic、Terminal、Studio），也可以是一幅全景場景（Midnight、Paper）。所有截圖展示的都是示範人物 Hassaan。

<a id="quick-start"></a>

## 快速開始

你需要 [Node.js](https://nodejs.org) 22.12 或更新版本。

**不用終端機：**按下 **Code**，然後按下 **Download ZIP**，並解壓縮。按兩下 `start-windows.bat`、`start-mac.command` 或 `start-linux.sh`。第一次執行需要幾分鐘，之後瀏覽器會開啟建構器。遇到問題？請閱讀 [Start without coding](../../docs/start-without-coding.md)。

**使用終端機：**複製（clone）這個儲存庫，然後執行：

```bash
corepack enable   # 或者：npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

開啟 `http://127.0.0.1:3200`。第一次載入可能要等一分鐘。

要像訪客一樣查看完成的網站，執行 `pnpm dev` 並開啟 `http://127.0.0.1:3100`。

在建構器中填寫每個區塊，並在旁邊看到頁面的變化。你也可以請 Claude Code 或 Codex 這類程式設計代理來製作：[AGENTS.md](../../AGENTS.md) 告訴它該做什麼。

<a id="put-it-online"></a>

## 上線

在建構器中按下 **Export**。你會得到一個資料夾，它就是一個完成的網站：一般檔案，不需要建構步驟。把它放到以下任一處，免費：

- **GitHub Pages。** 把資料夾上傳到一個新的公開 GitHub 儲存庫。在 **Settings**、**Pages** 中，把 **Source** 設為 **GitHub Actions**。資料夾裡的工作流程會讓網站上線，之後每次推送都會更新它。
- **Vercel。** 把資料夾放進一個 GitHub 儲存庫。在 Vercel 中按下 **Add New**、**Project**，然後匯入它。保留預設 **Other**，不填建構指令，然後按下 **Deploy**。
- **Netlify 或 Cloudflare Pages。** 把資料夾拖到它們的上傳頁面。

匯出之前，在建構器中設定網站的網址（Site、Web address）：建構是依這個網址產生的。資料夾裡的 `DEPLOY.md` 列出了每一步。更多內容請見 [Deploy to GitHub Pages](../../docs/deploy-github-pages.md)。

<a id="github-profile-readme"></a>

## GitHub 個人檔案 README

匯出也可以為你的 GitHub 個人檔案製作一份 README，帶有使用你網站主題的動態卡片。頁首卡片顯示你首屏的遊戲或場景。

|                                                                                                                            遊戲頁首                                                                                                                             |                                                                                                                       場景頁首                                                                                                                        |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|  <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Classic 頁首卡片：名字上方是一場像素足球比賽" src="../../docs/images/github-readme/classic-football-light.svg"></picture>   | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight 頁首卡片：名字上方是一座紅光映照的夜城" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal 頁首卡片：帶名字的提示字元上方是貪食蛇遊戲" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |     <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper 頁首卡片：名字上方是一幅水墨風景" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>      |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="一個真實 GitHub 個人檔案頁的上半部，帶有 PortfolioForge README：名字上方是足球遊戲頁首卡片" src="../../docs/images/github-readme/profile-example-light.png"></picture>

一個用 PortfolioForge 製作的真實個人檔案頁：[在 GitHub 上開啟][profile-example]。

[profile-example]: https://github.com/Brxerq

<a id="features"></a>

## 功能

- **5 個主題**，各有自己的配色、字型和版面，支援淺色和深色。也可以用你自己的兩種顏色。
- **22 種區塊**，從專案和工作經歷到部落格、相簿和影片。
- **9 個小遊戲**可放在首屏，或是 16 幅全景場景。
- **11 種語言**用於建構器和頁面，也支援由右至左的語言。一個網站最多還可以再加 7 種。
- **你自己的圖片**：在建構器中裁切、縮小並清除相機資料。
- **評分**從 0 到 100，涵蓋內容、SEO、無障礙和設計，並附上修正建議。
- **選用的 AI**：用你的履歷填入頁面、編輯任一部分，或翻譯網站。每個變更你都會先看到，再決定是否接受。
- **SEO 檔案**自動產生：網站地圖、網站圖示、分享圖片、404 頁面。

所有選項都在 [AGENTS.md](../../AGENTS.md) 中。

<a id="privacy"></a>

## 隱私

- **網站**沒有統計分析，也不呼叫其他網站，除非是你自己加入的聯絡表單服務或 YouTube、Vimeo 影片。
- **建構器**只在你的電腦上執行。只有當你按下相應按鈕（例如 "Get logo"）時，它才會連線到其他網站。
- **AI 是選用的。** 使用你自己的 `claude` 或 `codex` 程式，或一個 API 金鑰。金鑰留在你的電腦上，從不進入網站。

詳情請見 [SECURITY.md](../../SECURITY.md)。

<a id="help-and-contributing"></a>

## 說明與參與貢獻

- 發現 bug 或有想法：[開一個 issue](../../../../issues/new/choose)。有問題：[Discussions](../../../../discussions)。
- 安全問題：請依照 [SECURITY.md](../../SECURITY.md) 處理，不要開 issue。
- 想參與貢獻，請閱讀 [CONTRIBUTING.md](../../CONTRIBUTING.md)。所有文件都在[文件索引](../../docs/README.md)中。

<a id="licence"></a>

## 授權

[MIT](../../LICENSE)。字型和圖稿：[docs/assets.md](../../docs/assets.md)。
