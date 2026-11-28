<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**你自己的作品集網站，只需一個設定檔。免費、開源、私密。**<br>
在你電腦上的建構器裡製作，或讓 AI 代理來寫。一鍵免費放到網路上。

[English](../../README.md) · [简体中文](README.zh-Hans.md) · **繁體中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[線上範例][live-example] · [快速開始](#quick-start) · [上線](#put-it-online) · [AI 代理](#build-it-with-claude-code-or-codex) · [功能](#features) · [常見問題](#faq) · [說明](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge 用一個檔案產生你的作品集網站。你在自己電腦上執行的建構器裡填寫內容，邊輸入邊看到頁面變化。然後一個按鈕就能把網站免費放到網路上。

- **適合：** 開發者、設計師、學生，以及任何想要個人網站又不想為架站工具付費的人。
- **你會得到：** 一個快速的靜態網站（一般的 HTML、CSS 和圖片），附有 SEO 檔案、404 頁面和 GitHub 個人檔案 README。
- **你不需要：** 我們的帳號、伺服器、網域或程式設計技能。AI 是選用的。

**看一個真實的例子：**[開啟一個用 PortfolioForge 製作的線上作品集][live-example]。

[live-example]: https://hassaan.space

![建構器：左邊是區塊，中間是即時預覽，右邊是個人資料表單](../../docs/images/screenshots/builder.png)

<a id="how-it-works"></a>

## 運作方式

1. **啟動建構器**，它在你的電腦上執行，並在瀏覽器中開啟。
2. **填寫你的資料。** 選擇一個主題，加入你的工作經歷、專案和圖片。所有內容都寫入一個檔案：`apps/site/portfolio.config.json`。
3. **按下「匯出」，然後按下「發布到 GitHub Pages」或「發布到 Vercel」。** 一兩分鐘後你的網站就上線了。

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

<a id="requirements"></a>

### 事前準備

| 你需要                                         | 用途                | 取得方式                       |
| ---------------------------------------------- | ------------------- | ------------------------------ |
| [Node.js](https://nodejs.org) 22.12 或更新版本 | 所有功能            | 安裝 **LTS** 版本              |
| [Git](https://git-scm.com)                     | 發布到 GitHub Pages | 安裝一次即可                   |
| [GitHub CLI](https://cli.github.com)（`gh`）   | 發布到 GitHub Pages | 安裝後執行一次 `gh auth login` |
| 一個免費的 [GitHub](https://github.com) 帳號   | 發布到 GitHub Pages | 註冊                           |
| 一個免費的 [Vercel](https://vercel.com) 帳號   | 發布到 Vercel       | 註冊，然後建立一組金鑰         |

製作網站只需要 Node.js。其餘的用於一鍵發布：GitHub Pages 需要 Git、GitHub CLI 和 GitHub；Vercel 只需要一個 Vercel 帳號。

### 方式一：不用終端機

1. 按下本頁綠色的 **Code** 按鈕，然後按下 **Download ZIP**。
2. 解壓縮。
3. 按兩下適合你電腦的啟動檔：`start-windows.bat`、`start-mac.command` 或 `start-linux.sh`。
4. 等待。第一次執行會安裝建構器需要的東西，需要幾分鐘。
5. 建構器會在瀏覽器中開啟，網址是 `http://127.0.0.1:3200`。工作時請保持那個黑色視窗開著。

遇到問題？請閱讀 [Start without coding](../../docs/start-without-coding.md)。

### 方式二：使用終端機

複製（clone）這個儲存庫（從綠色的 **Code** 按鈕複製網址），然後執行：

```bash
cd PortfolioForge
corepack enable   # 或者：npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

開啟 `http://127.0.0.1:3200`。第一次載入可能要等一分鐘。

### 製作你的頁面

1. 在歡迎畫面輸入你的名字和標題，然後選擇一個主題。兩者之後都可以修改。
2. 按下左邊的一個部分，例如 **個人資料** 或某個區塊，然後填寫右邊的表單。
3. 把示範人物的資料換成你自己的。**評分** 會列出還缺少什麼。
4. 按下 **儲存至網站**。它會把你的變更寫入 `apps/site/portfolio.config.json`。

要像訪客一樣查看完成的網站，執行 `pnpm dev` 並開啟 `http://127.0.0.1:3100`。

<a id="put-it-online"></a>

## 上線

### 一鍵：發布到 GitHub Pages（推薦）

1. 安裝 Git 和 GitHub CLI（請見[事前準備](#requirements)）。
2. 在終端機中執行一次 `gh auth login`，並依步驟操作。
3. 在建構器中按下 **匯出**，然後按下 **發布到 GitHub Pages**。
4. 輸入儲存庫名稱，例如 `portfolio`。對話框會顯示你的網站網址。
5. 按下 **發布**。

建構器會設定你的網站網址、建構網站、在你的帳號上建立一個公開儲存庫、開啟 GitHub Pages 並推送檔案。大約一分鐘後網站就上線了。修改之後，再按一次 **發布** 即可。

> [!NOTE]
> 建構器使用 GitHub CLI 自己的登入。它只讀取你的 GitHub 使用者名稱和 ID。它從不讀取或保存權杖，也從不強制推送。

### 一鍵：發布到 Vercel（不需要 GitHub）

1. 在 [vercel.com](https://vercel.com) 註冊。免費的 Hobby 方案適用於個人、非商業網站。
2. 在 [vercel.com/account/tokens](https://vercel.com/account/tokens) 建立一組金鑰。
3. 在建構器中按下 **匯出**，然後按下 **發布到 Vercel**。貼上金鑰並按下 **儲存金鑰**。
4. 輸入專案名稱，例如 `portfolio`，然後按下 **發布**。

建構器會在你的 Vercel 帳號中建立專案，把網站網址設為它，建構網站，並且只上傳網站檔案。一兩分鐘後，網站會在類似 `https://portfolio.vercel.app` 的網址上線。修改之後，再按一次 **發布** 即可。

> [!NOTE]
> 金鑰保存在你電腦上的 `.portfolioforge.local.json` 中，只傳送給 Vercel。Vercel 只收到建構好的網站，不會收到你的設定檔或建構器，所以請自己保留 `apps/site/portfolio.config.json` 和 `apps/site/public/uploads` 的副本。

### 手動部署

在建構器中按下 **匯出**。你會得到一個資料夾，它就是一個完成的網站：一般檔案，不需要建構步驟。資料夾裡的 `DEPLOY.md` 列出了每一步。

- **GitHub Pages。** 把資料夾上傳到一個新的公開儲存庫。在 **Settings**、**Pages** 中，把 **Source** 設為 **GitHub Actions**。
- **Vercel。** 把資料夾放進一個 GitHub 儲存庫。在 Vercel 中匯入它，選擇預設 **Other**，不填建構指令。
- **Netlify 或 Cloudflare Pages。** 把資料夾拖到它們的上傳頁面。

手動匯出之前，先在建構器中設定你的網站網址（**網站**、**網址**）。建構是依這個網址產生的。更多內容請見 [Deploy to GitHub Pages](../../docs/deploy-github-pages.md)。

<a id="build-it-with-claude-code-or-codex"></a>

## 用 Claude Code 或 Codex 製作

AI 程式設計代理可以幫你製作頁面。[AGENTS.md](../../AGENTS.md) 告訴代理該做什麼。它會詢問你的資料，只編輯設定檔，並用 `pnpm validate` 檢查。

1. 在 [Claude Code](https://claude.com/claude-code) 或 [Codex](https://openai.com/codex) 中開啟這個資料夾。
2. 向它提出要求，例如：

```text
幫我製作作品集。先問我的個人資料。使用 Terminal 主題。
```

```text
這是我的履歷文字。用它填寫我的作品集，然後執行 pnpm validate。
```

```text
啟動網站並給我看看。
```

代理不會捏造關於你的事實：它會先問你。要把網站放到網路上，請使用建構器中的 **發布到 GitHub Pages** 或 **發布到 Vercel**。

建構器內建的 AI 按鈕（「從我的履歷填寫」「用 AI 編輯」「翻譯」）也可以使用你已安裝的 `claude` 或 `codex` 程式，或一組 API 金鑰。每個變更你都會先看到，再決定是否接受。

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

使用方法：按下 **匯出**，然後按下 **GitHub README**。檔案會寫入匯出資料夾中的 `github-profile/`。把它們放進一個與你的 GitHub 使用者名稱同名的公開儲存庫。

<a id="features"></a>

## 功能

- **5 個主題**，各有自己的配色、字型和版面，支援淺色和深色。也可以用你自己的兩種顏色。
- **22 種區塊**，從專案和工作經歷到部落格、相簿和影片。
- **9 個小遊戲**可放在首屏，或是 20 幅全景場景。
- **11 種語言**用於建構器和頁面，也支援由右至左的語言。一個網站最多還可以再加 7 種。
- **你自己的圖片**：在建構器中裁切、縮小並清除相機資料。
- **評分**從 0 到 100，涵蓋內容、SEO、無障礙和設計，並附上修正建議。
- **選用的 AI**：用你的履歷填入頁面、編輯任一部分，或翻譯網站。
- **SEO 檔案**自動產生：網站地圖、網站圖示、分享圖片、404 頁面。
- **一鍵發布**到 GitHub Pages，免費。

所有選項都在 [AGENTS.md](../../AGENTS.md) 中。

<a id="faq"></a>

## 常見問題

<details>
<summary><b>免費嗎？</b></summary>

是的。PortfolioForge 免費且開源（[MIT](../../LICENSE)）。GitHub Pages 會免費託管公開儲存庫的網站。

</details>

<details>
<summary><b>我需要會寫程式嗎？</b></summary>

不需要。下載 ZIP，按兩下啟動檔，然後填寫表單。請見 [Start without coding](../../docs/start-without-coding.md)。

</details>

<details>
<summary><b>我需要 AI 或 API 金鑰嗎？</b></summary>

不需要。每個部分不用 AI 都能使用。AI 只是幫你更快地撰寫和編輯文字。

</details>

<details>
<summary><b>可以使用我自己的網域嗎？</b></summary>

可以，但要手動操作。在建構器中把網址（**網站**）設為你的網域，按下 **匯出** 並推送資料夾。然後依照 [Deploy to GitHub Pages](../../docs/deploy-github-pages.md) 中的 “Your own domain” 操作。一鍵 **發布** 只會依 `github.io` 網址建構。

</details>

<details>
<summary><b>之後要怎麼修改我的網站？</b></summary>

再次啟動建構器，做出修改，然後再按一次 **發布**。你的資料保存在 `apps/site/portfolio.config.json` 中。

</details>

<details>
<summary><b>可以加入我自己的照片嗎？</b></summary>

可以。在建構器中的圖片欄位上使用「上傳圖片」，然後按下 **儲存至網站**。建構器會裁切、縮小圖片並移除相機資料。

</details>

<details>
<summary><b>我的資料會離開我的電腦嗎？</b></summary>

只有當你按下相應按鈕時才會，例如 **發布**、「取得標誌」或某個 AI 按鈕。每個 AI 按鈕下方的說明會寫明它傳送什麼。請見[隱私](#privacy)。

</details>

<a id="troubleshooting"></a>

## 疑難排解

| 問題                                         | 解決方法                                                                                 |
| -------------------------------------------- | ---------------------------------------------------------------------------------------- |
| “Node.js is missing or too old”              | 從 [nodejs.org](https://nodejs.org) 安裝 LTS 版本，然後重新啟動。                        |
| “Port 3200 is already in use”                | 建構器可能已經在執行：開啟 `http://127.0.0.1:3200`。或者關閉另一個程式。                 |
| 瀏覽器分頁一直是空白                         | 請等待。建構器編譯時，第一次載入可能要一分鐘。                                           |
| 發布時提示 gh 未安裝或未登入                 | 安裝 [GitHub CLI](https://cli.github.com)，執行 `gh auth login`，然後重試。              |
| 發布時提示你的 gh 登入無權變更 workflow 檔案 | 執行 `gh auth refresh -s workflow`，然後重試。                                           |
| 發布到 Vercel 時提示 Vercel 不接受這組金鑰   | 在 [vercel.com/account/tokens](https://vercel.com/account/tokens) 建立新金鑰並重新儲存。 |
| `pnpm validate` 列出了問題                   | 每一行都會列出路徑和允許的值。逐一修正。                                                 |

開啟啟動檔時 Windows 和 Mac 出現警告：請見 [Start without coding](../../docs/start-without-coding.md)。

<a id="privacy"></a>

## 隱私

- **網站**沒有統計分析，也不呼叫其他網站，除非是你自己加入的聯絡表單服務或 YouTube、Vimeo 影片。
- **建構器**只在你的電腦上執行。只有當你按下相應按鈕（例如「取得標誌」或 **發布**）時，它才會連線到其他網站。
- **AI 是選用的。** 使用你自己的 `claude` 或 `codex` 程式，或一組 API 金鑰。金鑰留在你的電腦上，從不進入網站。

詳情請見 [SECURITY.md](../../SECURITY.md)。

<a id="help-and-contributing"></a>

## 說明與參與貢獻

- 發現 bug 或有想法：[開一個 issue](../../../../issues/new/choose)。有問題：[Discussions](../../../../discussions)。
- 安全問題：請依照 [SECURITY.md](../../SECURITY.md) 處理，不要開 issue。
- 想參與貢獻，請閱讀 [CONTRIBUTING.md](../../CONTRIBUTING.md) 和[行為準則](../../CODE_OF_CONDUCT.md)。
- 所有文件都在[文件索引](../../docs/README.md)中。

<a id="licence"></a>

## 授權

[MIT](../../LICENSE)。字型和圖稿：[docs/assets.md](../../docs/assets.md)。
