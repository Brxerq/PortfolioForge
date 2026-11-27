<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**你自己的作品集網站，只要一個設定檔。免費、開源、私密。**<br>
在你電腦上的建構器裡製作，或讓 AI 代理來寫。靜態網站可以託管在任何地方。

[English](README.md) · [简体中文](README.zh-Hans.md) · **繁體中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[快速開始](#quick-start) · [主題](#themes) · [功能](#features) · [隱私](#privacy) · [部署](#build-and-deploy) · [說明](#help) · [參與貢獻](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)

</div>

![建構器：左邊是區塊，中間是即時預覽，右邊是個人資料表單](docs/screenshots/builder.png)

## 為什麼選擇 PortfolioForge

- **一個檔案就是整個網站。** 所有內容都在 `apps/site/portfolio.config.json` 裡。`pnpm validate` 會檢查它，並指出每個問題。
- **在你電腦上執行的建構器。** 即時預覽、復原、拖曳排序、使用你自己的圖片，還有一個評分，附上可以直接修正的建議。
- **5 個主題，22 種區塊。** Classic、Terminal、Midnight、Paper 和 Studio，各有自己的配色、字型和版面，支援淺色和深色。
- **11 種語言。** 建構器和頁面文字提供 11 種語言，包括由右至左的語言。網站還可以自己再加入最多 7 種語言。
- **需要時再用 AI。** 從你的履歷填入頁面，用 AI 編輯任何部分，或翻譯整個網站。可以使用你自己的 `claude` 或 `codex` 程式，或一組 API 金鑰。建構出的網站從不呼叫 AI。
- **不追蹤、免帳號、免費用。** 網站是靜態的，沒有流量分析。GitHub Pages 免費託管。
- **更多內容。** 9 款可以玩的首屏小遊戲、有獨立頁面的部落格、相簿、介紹影片，以及使用你的主題卡片的 GitHub 個人檔案 README。

<a id="themes"></a>

## 主題

|                              Classic                               |                                 Terminal                                 |
| :----------------------------------------------------------------: | :----------------------------------------------------------------------: |
|      ![Classic 主題，深色模式](docs/screenshots/classic.png)       | ![Terminal 主題，Phosphor 配色，深色模式](docs/screenshots/terminal.png) |
|                            **Midnight**                            |                                **Paper**                                 |
| ![Midnight 主題，Ember 配色，深色模式](docs/screenshots/forge.png) |     ![Paper 主題，Ivory 配色，淺色模式](docs/screenshots/paper.png)      |
|                             **Studio**                             |                                                                          |
| ![Studio 主題，Poster 配色，淺色模式](docs/screenshots/studio.png) |                                                                          |

你可以讓訪客切換到最多 3 個其他主題，也可以在淺色和深色之間切換。所有截圖顯示的都是示範人物 Hassaan。

<a id="quick-start"></a>

## 快速開始

你需要 Node 22.12 或更新版本，以及 pnpm 12.5.1。要取得 pnpm，如果你的 Node 內建 Corepack，請執行 `corepack enable`；否則執行 `npm install -g pnpm@12.5.1`。

1. 複製（clone）或下載這個儲存庫。
2. 在它的資料夾裡執行：

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. 在瀏覽器開啟 `http://127.0.0.1:3200`。第一次開啟時建構器需要編譯，可能要等一分鐘；在那之前分頁會一直是空白的。
4. 一個簡短的歡迎精靈會詢問你的名字和職稱（連接 AI 後也可以用履歷），然後選擇主題。每一步都可以略過。
5. 按下 "Save to site"（儲存到網站）把頁面寫入設定檔。手動編輯檔案後，"Load from site"（從網站載入）會重新讀取它。

要查看網站本身，請執行 `pnpm dev` 並開啟 `http://127.0.0.1:3100`。不會寫程式？請閱讀 [Start without coding](docs/start-without-coding.md)。

<a id="features"></a>

## 功能

**建構**

- 從你的名字和職稱開始，然後選擇主題。
- 在即時預覽中編輯每個區塊。上傳你自己的圖片（可裁切）和影片。
- 一個按鈕就能取得公司標誌和專案截圖。
- 用你的姓名縮寫和主題顏色製作網站圖示和分享圖片。
- 在首屏加入最多 4 款遊戲作為分頁，並選擇淺色和深色切換效果。

**檢查**

- 從 0 到 100 的評分，涵蓋內容、SEO、無障礙和設計，每項建議都有修正方式。
- 列出你的頁面還缺少什麼。

**使用 AI（選用）**

- 從你的履歷填入整個頁面（PDF、Word、`.txt` 或 `.md`）。
- 在任何部分或單一清單項目上使用 AI 編輯。
- 把整個網站翻譯成另一種語言。
- 每項變更你都會先看到，再決定接受或拒絕。

**語言**

- 建構器可使用英文、阿拉伯文、西班牙文、法文、德文、葡萄牙文、俄文、日文、韓文、簡體中文或繁體中文。
- 設定網站自己的語言。阿拉伯文、烏爾都文、波斯文和希伯來文由右至左閱讀。

**發布**

- 匯出可直接託管的資料夾或 zip，內含 `DEPLOY.md` 和 GitHub Pages 工作流程。
- 匯出 GitHub 個人檔案 README，附上使用你的主題的圖片卡片。

<a id="privacy"></a>

## 隱私

**你的網站。** 沒有流量分析，也沒有第三方請求，只有兩個由你決定的例外：

- 聯絡表單，當你設定了 `form.action` 時：訪客按下送出時，向該網址送出一次 POST。
- YouTube 或 Vimeo 影片，當你加入影片時：訪客按下播放後才會載入播放器。

**建構器。** 它在你的電腦上執行，只監聽 `127.0.0.1`。只有在你按下按鈕時，它才會連線到其他網站：

- "Get logo"（取得標誌）：你輸入的公司網站。
- "Get screenshot"（取得截圖）：你輸入的專案連結，以及該頁面載入的內容。
- "Get from GitHub"（從 GitHub 取得）：github.com，使用你輸入的使用者名稱。
- AI 按鈕：你連接的服務供應商。按鈕下方的一行文字會說明送出了什麼。

**AI。** 它是選用的，建構出的網站從不呼叫 AI。你可以用兩種方式連接：

- 你自己的 `claude`（Claude Code）或 `codex`（實驗性）程式。它以你自己的登入和方案執行。你的方案是否允許在其他應用程式中使用，由供應商規定：請查看其條款。
- Anthropic、OpenAI、Gemini 或相容 OpenAI 的服務的 API 金鑰。金鑰儲存在儲存庫根目錄的 `.portfolioforge.local.json` 中（已列入 gitignore），絕不會存在瀏覽器或網站裡。

[SECURITY.md](SECURITY.md) 說明這兩個程式如何被限制，以及哪些部分還沒有經過人工檢查。

**Next.js 遙測。** Next.js 執行建構器和開發伺服器，可能會傳送匿名使用資料。本儲存庫已關閉它，只剩一種情況：在終端機輸入的 `pnpm dev` 或 `pnpm dev:builder` 仍可能傳送使用資料。[SECURITY.md](SECURITY.md) 提供關閉它的指令。

## 其他編輯方式

**使用 AI 代理。** 請 Claude Code 或 Codex 建構你的作品集。[AGENTS.md](AGENTS.md) 告訴它要問你什麼，以及如何編輯和檢查設定檔。

**手動編輯。** 編輯 `apps/site/portfolio.config.json`。

- 每個欄位及其允許的值：`packages/schema/portfolio.config.schema.json`（自動產生）和 `packages/schema/src/config.ts`。
- 檢查檔案：`pnpm validate`。它會列出每個問題的路徑和允許的值。
- 整理檔案：`pnpm format:config`。

<a id="build-and-deploy"></a>

## 建構與部署

```bash
pnpm build:site
```

靜態網站位於 `apps/site/out`。要免費上線，請參閱 [Deploy to GitHub Pages](docs/deploy-github-pages.md)，或在建構器中按下 Export（匯出）。

<a id="help"></a>

## 說明

- 發現 bug 或有想法：[開一個 issue](../../issues/new/choose)。
- 有問題：[Discussions](../../discussions)。
- 安全性問題：請不要開 issue。請依照 [SECURITY.md](SECURITY.md) 處理。

<a id="contributing"></a>

## 參與貢獻

請閱讀 [CONTRIBUTING.md](CONTRIBUTING.md) 和 [行為準則](CODE_OF_CONDUCT.md)。規劃中的工作在 [路線圖](docs/ROADMAP.md)，變更記錄在 [更新日誌](CHANGELOG.md)。

<details>
<summary>儲存庫結構</summary>

- `apps/site`：網站，由設定檔建構。
- `apps/builder`：本機建構器。
- `packages/schema`：設定檔的 schema 及其 JSON Schema。
- `packages/sections`：每種區塊一個資料夾。
- `packages/themes`：主題和配色：Classic、Terminal、Midnight（id 為 `forge`）、Paper 和 Studio。
- `packages/engine`：把設定檔轉譯成頁面，以及內建圖片。
- `packages/decor`：邊框、格線和其他頁面裝飾。
- `packages/ui`：建構器的表單元件。
- `packages/export`：匯出的額外檔案和 GitHub 個人檔案 README。
- `packages/demo-data`：示範人物 Hassaan。

</details>

## 授權

[MIT](LICENSE)。字型和圖像在 [docs/assets.md](docs/assets.md) 中各有條目。
