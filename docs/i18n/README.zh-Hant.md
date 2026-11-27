<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**你自己的作品集網站，只要一個設定檔。免費、開源、私密。**<br>
在你電腦上的建構器裡製作，或讓 AI 代理來寫。靜態網站可以託管在任何地方。

[English](../../README.md) · [简体中文](README.zh-Hans.md) · **繁體中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[快速開始](#quick-start) · [主題](#themes) · [GitHub README](#github-profile-readme) · [製作網站](#make-your-site) · [功能](#features) · [部署](#put-it-online) · [隱私](#privacy) · [說明](#help) · [參與貢獻](#contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge 把一個 JSON 檔案 `apps/site/portfolio.config.json` 變成一個靜態作品集網站。你可以在電腦上執行的建構器裡填寫這個檔案，也可以手動編輯，或透過 Claude Code、Codex 這類程式設計代理來完成。然後建構網站並託管這些檔案。

如果你想要一個完全屬於自己的作品集，它很適合你：只有一般檔案，不需要帳號、伺服器或資料庫。沒有託管版本。你從這個儲存庫的副本執行它，所以電腦上需要安裝 Node.js。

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

所有截圖顯示的都是示範人物 Hassaan。在設定檔中，Midnight 的 id 是 `forge`。首屏可以從一個小遊戲開始（這裡是 Classic、Terminal 和 Studio），也可以是一幅全景場景（這裡是 Midnight 和 Paper）。

<a id="github-profile-readme"></a>

## GitHub 個人檔案 README

建構器也可以為你的 GitHub 個人檔案寫一份 README。它包含你的簡介和連結的 Markdown，以及使用你網站主題的 SVG 卡片：頁首、技能、數字、工作經歷、專案，以及學校和證書。頁首卡片顯示你首屏的場景。沒有場景時，它顯示你首屏遊戲的一小段循環動畫。

|                                                                                                                            遊戲頁首                                                                                                                             |                                                                                                                       場景頁首                                                                                                                        |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|  <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Classic 頁首卡片：名字上方是一場像素足球比賽" src="../../docs/images/github-readme/classic-football-light.svg"></picture>   | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight 頁首卡片：名字上方是一座紅光映照的夜城" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal 頁首卡片：帶名字的提示字元上方是貪食蛇遊戲" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |     <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper 頁首卡片：名字上方是一幅水墨風景" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>      |

- 每張卡片都有淺色和深色兩個檔案。GitHub 會顯示與訪客主題相符的那一個。
- 卡片只用 CSS 動起來：沒有指令碼，也沒有外部連結。每個檔案都小於 300 KB。對要求減少動態效果的訪客，動畫會停止。
- 每張卡片都可以開啟或關閉，並依任意順序排列。可以加入你自己的文字區塊，或手動編輯 Markdown。
- 卡片可以寫與網站不同的內容，README 也可以有自己的設計。網站從不讀取 README 的設定。

製作方法：在建構器中按下 **Export**，然後按下 **GitHub README**。它會把 `README.md` 和卡片寫入匯出資料夾中的 `github-profile/`。把這些檔案放進一個與你的 GitHub 使用者名稱同名的儲存庫。

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="一個真實 GitHub 個人頁面的上半部，帶有足球遊戲頁首卡片" src="../../docs/images/github-readme/profile-example-light.png"></picture>

一個使用 PortfolioForge README 的真實個人頁面：[在 GitHub 上開啟][profile-example]。

[profile-example]: https://github.com/Brxerq

<a id="quick-start"></a>

## 快速開始

你需要 Node.js 22.12 或更新版本。PortfolioForge 使用 pnpm 12.5.1。

**不用終端機**

1. 在本頁面按下 **Code**，然後按下 **Download ZIP**，並解壓縮。
2. 按兩下資料夾裡的啟動檔：`start-windows.bat`、`start-mac.command` 或 `start-linux.sh`。

啟動檔會檢查 Node.js。如果缺少 pnpm，它會先告訴你，然後為整台電腦安裝 pnpm。第一次執行會安裝相依套件，需要幾分鐘。之後瀏覽器會開啟建構器。如果出了問題，請閱讀 [Start without coding](../../docs/start-without-coding.md)。

**使用終端機**

要取得 pnpm，如果你的 Node.js 內建 Corepack，請執行 `corepack enable`；否則執行 `npm install -g pnpm@12.5.1`。然後複製（clone）這個儲存庫，並在它的資料夾裡執行：

```bash
pnpm install
pnpm dev:builder
```

開啟 `http://127.0.0.1:3200`。第一次開啟時建構器需要編譯，可能要等一分鐘。在那之前分頁會一直是空白的。

<a id="make-your-site"></a>

## 製作網站

編輯設定檔有三種方式，可以混合使用。

**在建構器中。** 一個簡短的歡迎精靈會詢問你的名字和職稱，然後選擇主題。每一步都可以略過。之後你在表單中編輯每個區塊，並在旁邊看到頁面的變化。

- 建構器把你的草稿保存在瀏覽器中。按下 "Save to site" 把它寫入設定檔。
- 在你或代理修改了檔案之後，按下 "Load from site" 重新讀取設定檔。

**使用程式設計代理。** 在 Claude Code 或 Codex 中開啟這個儲存庫，請它建構你的作品集。[AGENTS.md](../../AGENTS.md) 告訴代理要問你什麼、編輯哪個檔案以及如何檢查。

**手動編輯。** 編輯 `apps/site/portfolio.config.json`。

- 每個欄位及其允許的值都在 `packages/schema/portfolio.config.schema.json` 中。該檔案由 `packages/schema/src/config.ts` 產生。
- `pnpm validate` 會檢查檔案。它列出每個問題的路徑和允許的值。
- `pnpm format:config` 依標準格式寫入檔案。

要像訪客那樣查看網站本身，請執行 `pnpm dev` 並開啟 `http://127.0.0.1:3100`。

<a id="features"></a>

## 功能

[AGENTS.md](../../AGENTS.md) 完整描述了每個選項。簡單來說：

- **外觀。** 5 個主題各有自己的配色、字型和區塊版面，支援淺色和深色模式。你可以用自己的兩種顏色取代配色：主題會讓文字保持清晰易讀（WCAG AA）。你可以讓訪客切換到最多 3 個其他主題。
- **區塊。** 22 種：hero、about、socials、experience、projects、skills、education、activity、testimonials、clients、open source、showcase、writing、services、stats、certificates、contact、custom、gallery、highlights、blog 和 video。可以隨意新增、隱藏和重新排序。
- **部落格。** 文章就在網站本身。每篇文章都有自己的頁面，`/blog/` 依從新到舊列出它們。
- **首屏。** 一幅全景場景，或 9 款小遊戲中最多 4 款，以分頁形式顯示。只有訪客按下 Play 時遊戲才會載入。
- **語言。** 建構器和頁面本身的文字（導覽、區塊名稱、遊戲列）提供 11 種語言：英文、阿拉伯文、西班牙文、法文、德文、葡萄牙文、俄文、日文、韓文、簡體中文和繁體中文。由右至左的語言會設定頁面方向。網站最多可以再加入 7 種語言，每種語言都有自己的頁面 `/<language>/`，並為訪客提供語言選單。
- **圖片和影片。** 建構器把上傳的照片重新編碼為 WebP，移除相機資料，並提供裁切。"Get logo" 取得公司的圖示，"Get screenshot" 為專案的線上頁面截圖。相簿、專案和影片區塊也接受 MP4。
- **聯絡。** 一個表單，送到你選擇的表單服務，或開啟訪客的電子郵件程式。你可以加入履歷下載。
- **評分。** 從 0 到 100 的評分，涵蓋內容、SEO、無障礙和設計，來自在你電腦上執行的檢查。每條建議都會開啟對應的欄位。
- **搜尋和分享。** 建構會寫出 `robots.txt`、Web 資訊清單、網站圖示、404 頁面，以及在設定了 `site.url` 時寫出 `sitemap.xml`。頁面有列印樣式。建構器用你的姓名縮寫和主題顏色製作網站圖示和分享圖片。
- **AI 助手。** 選用，而且只在建構器中。"Fill from my CV" 從 PDF、Word、`.txt` 或 `.md` 檔案建構頁面。"Edit with AI" 修改一個部分或一個清單項目。"Translate" 翻譯頁面的所有文字。每個變更你都會先看到，然後再決定是否接受。
- **匯出。** Export 按鈕寫出一個可直接託管的資料夾或 zip。它也可以寫出 [GitHub 個人檔案 README](#github-profile-readme)。

對要求減少動態效果的訪客，動畫會停止。

<a id="put-it-online"></a>

## 上線

建構產生的是一般靜態檔案，所以任何靜態託管都可以。GitHub Pages 是免費的，這個儲存庫有它的工作流程 `.github/workflows/pages.yml`。每次推送到 `main` 時，它都會建構並部署網站。

1. 在建構器中按下 "Save to site"。
2. 把儲存庫放到你自己的 GitHub 帳號上：fork 它，或把你的副本推送到一個新儲存庫。
3. 在儲存庫中開啟 **Settings**，然後 **Pages**，把 **Source** 設為 **GitHub Actions**。如果是 fork，還要在 **Actions** 分頁中啟用工作流程。
4. 推送到 `main`，等待執行變綠。執行頁面會顯示你網站的網址。
5. 把該網址寫入設定檔中的 `site.url`，然後再次推送。網站地圖和分享預覽需要它。

[Deploy to GitHub Pages](../../docs/deploy-github-pages.md) 有詳細說明、自訂網域，以及執行失敗時該怎麼做。

**不需要建構步驟。** 先設定 `site.url`，然後在建構器中按下 Export。匯出會依該網址的路徑建構網站。它寫出的資料夾是一個現成的儲存庫，包含建構好的網站、Pages 工作流程和列出步驟的 `DEPLOY.md`。

**在其他託管上。** 執行 `pnpm build:site` 並上傳 `apps/site/out`。網站依網域根路徑建構。如果是子路徑，請把 `PAGES_BASE_PATH` 設為該路徑，例如 `PAGES_BASE_PATH=my-repo`。

<a id="privacy"></a>

## 隱私

**你的網站。** 沒有流量分析，也沒有第三方請求，只有兩個由你選擇的例外：

- 聯絡表單，當你設定了 `form.action` 時：訪客按下傳送時，向該網址送出一次 POST。
- YouTube 或 Vimeo 影片，當你加入了影片時：只有在訪客按下播放後才載入播放器。

**建構器。** 它在你的電腦上執行，只監聽 `127.0.0.1`，所以網路中的其他電腦無法連到它。只有在你按下按鈕時，它才會連線到其他網站：

- "Get logo"：你輸入的公司網站。
- "Get screenshot"：你輸入的專案連結，以及該頁面載入的內容。
- "Get from GitHub"：github.com，使用你輸入的使用者名稱。
- AI 按鈕：你連接的服務商。按鈕下方的一行文字會說明送出了什麼。

**AI。** 建構出的網站從不呼叫 AI。在建構器中，你可以用兩種方式連接 AI：

- 你自己的 `claude`（Claude Code）或 `codex`（實驗性）程式。它使用你自己的登入和方案執行。你的方案是否允許在其他應用程式中使用，由服務商規定：請查看其條款。
- Anthropic、OpenAI、Gemini 或相容 OpenAI 的服務的 API 金鑰。金鑰保存在儲存庫根目錄的 `.portfolioforge.local.json` 中（已被 gitignore），絕不會存在瀏覽器或網站裡。

[SECURITY.md](../../SECURITY.md) 說明了這兩個程式是如何被限制的，以及哪些部分還沒有經過人工檢查。

**Next.js 遙測。** Next.js 執行建構器和開發伺服器，可能會向 Vercel 傳送匿名使用資料。本儲存庫在啟動檔和兩種建構中都關閉了它。只剩一種情況：在終端機中輸入的 `pnpm dev` 或 `pnpm dev:builder` 仍可能傳送使用資料。[SECURITY.md](../../SECURITY.md) 提供了把它也關閉的指令。建構出的網站不含任何遙測。

<a id="help"></a>

## 說明

- 發現 bug 或有想法：[開一個 issue](../../../../issues/new/choose)。
- 有問題：[Discussions](../../../../discussions)。
- 安全問題：請不要開 issue。請依照 [SECURITY.md](../../SECURITY.md) 處理。
- 更多指南和參考資料：[文件索引](../../docs/README.md)。

<a id="contributing"></a>

## 參與貢獻

請先閱讀 [CONTRIBUTING.md](../../CONTRIBUTING.md) 和 [行為準則](../../CODE_OF_CONDUCT.md)。CONTRIBUTING.md 列出了每個變更都必須通過的檢查。[AGENTS.md](../../AGENTS.md) 有逐步說明，介紹如何新增區塊類型、變體、主題、內建圖片或遊戲。計畫中的工作在 [路線圖](../../docs/ROADMAP.md) 中，變更記錄在 [更新日誌](../../CHANGELOG.md) 中。

<details>
<summary>儲存庫結構</summary>

- `apps/site`：網站，由設定檔建構。
- `apps/builder`：本機建構器。
- `packages/schema`：設定檔的 schema 及其 JSON Schema。
- `packages/sections`：每種區塊一個資料夾。
- `packages/themes`：主題及其配色。
- `packages/engine`：把設定檔轉譯成頁面，以及內建圖片。
- `packages/decor`：邊框、格線和其他頁面裝飾。
- `packages/ui`：建構器的表單控制項。
- `packages/export`：匯出的附加檔案和 GitHub 個人檔案 README。
- `packages/demo-data`：示範人物 Hassaan。

</details>

<a id="licence"></a>

## 授權

[MIT](../../LICENSE)。字型和圖稿在 [docs/assets.md](../../docs/assets.md) 中有各自的條目。
