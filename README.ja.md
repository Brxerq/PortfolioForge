<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**設定ファイル 1 つで、自分だけのポートフォリオサイト。無料、オープンソース、プライベート。**<br>
自分のパソコン上のビルダーで作るか、AI エージェントに書かせます。静的サイトはどこにでもホストできます。

[English](README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · **日本語** · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[クイックスタート](#quick-start) · [テーマ](#themes) · [機能](#features) · [プライバシー](#privacy) · [デプロイ](#build-and-deploy) · [ヘルプ](#help) · [コントリビュート](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)

</div>

![ビルダー：左にセクション、中央にライブプレビュー、右にプロフィールフォーム](docs/screenshots/builder.png)

## PortfolioForge を選ぶ理由

- **1 つのファイルがサイト全体。** すべては `apps/site/portfolio.config.json` にあります。`pnpm validate` がそれをチェックし、問題をすべて示します。
- **自分のパソコンで動くビルダー。** ライブプレビュー、元に戻す、ドラッグで並べ替え、自分の画像、そして修正できる提案付きのスコア。
- **5 つのテーマ、22 種類のセクション。** Classic、Terminal、Midnight、Paper、Studio。それぞれに独自のパレット、フォント、レイアウトがあり、ライトとダークに対応します。
- **11 の言語。** ビルダーとページの文言は 11 の言語で使えます。右から左に書く言語も含みます。サイトには独自の言語を最大 7 つ追加できます。
- **AI は使いたいときだけ。** 履歴書からページを埋める、どの部分も AI で編集する、サイト全体を翻訳する。自分の `claude` や `codex` プログラム、または API キーを使えます。ビルドしたサイトが AI を呼ぶことはありません。
- **トラッキングなし、アカウント不要、費用ゼロ。** サイトは静的で、アクセス解析はありません。GitHub Pages で無料でホストできます。
- **おまけ。** 遊べるヒーローゲーム 9 本、専用ページ付きのブログ、ギャラリー、紹介動画、そしてあなたのテーマのカードを使った GitHub プロフィール README。

<a id="themes"></a>

## テーマ

|                                   Classic                                    |                                      Terminal                                      |
| :--------------------------------------------------------------------------: | :--------------------------------------------------------------------------------: |
|        ![Classic テーマ、ダークモード](docs/screenshots/classic.png)         | ![Terminal テーマ、Phosphor パレット、ダークモード](docs/screenshots/terminal.png) |
|                                 **Midnight**                                 |                                     **Paper**                                      |
| ![Midnight テーマ、Ember パレット、ダークモード](docs/screenshots/forge.png) |     ![Paper テーマ、Ivory パレット、ライトモード](docs/screenshots/paper.png)      |
|                                  **Studio**                                  |                                                                                    |
| ![Studio テーマ、Poster パレット、ライトモード](docs/screenshots/studio.png) |                                                                                    |

訪問者が最大 3 つの別のテーマに切り替えたり、ライトとダークを切り替えたりできるようにできます。スクリーンショットはすべてデモの人物 Hassaan です。

<a id="quick-start"></a>

## クイックスタート

Node 22.12 以降と pnpm 12.5.1 が必要です。pnpm を入れるには、Node に Corepack が含まれていれば `corepack enable` を、そうでなければ `npm install -g pnpm@12.5.1` を実行します。

1. このリポジトリをクローンするか、ダウンロードします。
2. そのフォルダで次を実行します：

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. ブラウザで `http://127.0.0.1:3200` を開きます。初回はビルダーのコンパイルに最大 1 分かかります。それまでタブは空白のままです。
4. 短いウェルカム画面で名前と肩書き（AI を接続していれば履歴書）を聞かれ、次にテーマを選びます。どのステップも飛ばせます。
5. "Save to site"（サイトに保存）を押すと、ページが設定ファイルに書き込まれます。手でファイルを編集したあとは、"Load from site"（サイトから読み込む）でファイルを読み直します。

サイトそのものを見るには、`pnpm dev` を実行して `http://127.0.0.1:3100` を開きます。コードを書かない方は [Start without coding](docs/start-without-coding.md) をお読みください。

<a id="features"></a>

## 機能

**作る**

- 名前と肩書きから始めて、テーマを選びます。
- ライブプレビューを見ながら、すべてのセクションを編集します。自分の画像（切り抜き付き）と動画をアップロードできます。
- ボタン 1 つで会社のロゴとプロジェクトのスクリーンショットを取得します。
- イニシャルとテーマの色からファビコンと共有用画像を作ります。
- ヒーローにタブとしてゲームを最大 4 本追加し、ライトとダークの切り替え効果を選べます。

**チェックする**

- コンテンツ、SEO、アクセシビリティ、デザインの 0 から 100 までのスコア。提案ごとに修正があります。
- ページにまだ足りないもののリスト。

**AI と一緒に（任意）**

- 履歴書（PDF、Word、`.txt` または `.md`）からページ全体を埋めます。
- どの部分でも、リストの 1 項目だけでも、AI で編集します。
- サイト全体を別の言語に翻訳します。
- 変更はまず確認でき、受け入れるか却下するかを選べます。

**言語**

- ビルダーは英語、アラビア語、スペイン語、フランス語、ドイツ語、ポルトガル語、ロシア語、日本語、韓国語、簡体字中国語、繁体字中国語で使えます。
- サイト自体の言語を設定します。アラビア語、ウルドゥー語、ペルシア語、ヘブライ語は右から左に読みます。

**公開する**

- `DEPLOY.md` と GitHub Pages のワークフロー付きで、すぐホストできるフォルダか zip をエクスポートします。
- あなたのテーマの画像カード付きで GitHub プロフィール README をエクスポートします。

<a id="privacy"></a>

## プライバシー

**あなたのサイト。** アクセス解析もサードパーティへのリクエストもありません。例外はあなたが選ぶ 2 つだけです：

- お問い合わせフォーム（`form.action` を設定した場合）：訪問者が送信を押したときに、そのアドレスへ POST を 1 回送ります。
- YouTube または Vimeo の動画（追加した場合）：訪問者が再生を押してから、プレーヤーを読み込みます。

**ビルダー。** あなたのパソコン上で動き、`127.0.0.1` でのみ待ち受けます。ほかのサイトに接続するのは、ボタンを押したときだけです：

- "Get logo"（ロゴを取得）：入力した会社のサイト。
- "Get screenshot"（スクリーンショットを取得）：入力したプロジェクトのリンクと、そのページが読み込むもの。
- "Get from GitHub"（GitHub から取得）：github.com。入力したユーザー名を使います。
- AI ボタン：接続したプロバイダー。ボタンの下の 1 行に、何を送るかが書かれています。

**AI。** 任意で、ビルドしたサイトが AI を呼ぶことはありません。接続方法は 2 つです：

- 自分の `claude`（Claude Code）または `codex`（実験的）プログラム。自分のログインとプランで動きます。プランがほかのアプリからの利用を認めるかどうかはプロバイダーの規則なので、利用規約を確認してください。
- Anthropic、OpenAI、Gemini、または OpenAI 互換ホストの API キー。キーはリポジトリのルートにある `.portfolioforge.local.json`（gitignore 済み）に保存され、ブラウザやサイトには保存されません。

[SECURITY.md](SECURITY.md) に、2 つのプログラムをどう制限しているか、まだ人の手で確認していない点は何かが書かれています。

**Next.js のテレメトリ。** Next.js はビルダーと開発サーバーを動かしており、匿名の利用データを送ることがあります。このリポジトリではそれをオフにしていますが、1 つだけ例外が残っています。ターミナルで入力した `pnpm dev` や `pnpm dev:builder` は、まだ利用データを送ることがあります。[SECURITY.md](SECURITY.md) に、それもオフにするコマンドがあります。

## ほかの編集方法

**AI エージェントで。** Claude Code や Codex にポートフォリオを作るよう頼みます。[AGENTS.md](AGENTS.md) が、あなたに何を聞くか、設定をどう編集してチェックするかをエージェントに伝えます。

**手で。** `apps/site/portfolio.config.json` を編集します。

- すべてのフィールドと使える値：`packages/schema/portfolio.config.schema.json`（生成ファイル）と `packages/schema/src/config.ts`。
- ファイルをチェック：`pnpm validate`。問題ごとにパスと使える値を示します。
- ファイルを整形：`pnpm format:config`。

<a id="build-and-deploy"></a>

## ビルドとデプロイ

```bash
pnpm build:site
```

静的サイトは `apps/site/out` にできます。無料で公開するには [Deploy to GitHub Pages](docs/deploy-github-pages.md) を見るか、ビルダーで Export（エクスポート）を押します。

<a id="help"></a>

## ヘルプ

- バグやアイデア：[issue を作成](../../issues/new/choose)。
- 質問：[Discussions](../../discussions)。
- セキュリティの問題：issue は作らないでください。[SECURITY.md](SECURITY.md) に従ってください。

<a id="contributing"></a>

## コントリビュート

[CONTRIBUTING.md](CONTRIBUTING.md) と [行動規範](CODE_OF_CONDUCT.md) をお読みください。予定している作業は [ロードマップ](docs/ROADMAP.md) に、変更点は [変更履歴](CHANGELOG.md) にあります。

<details>
<summary>リポジトリの構成</summary>

- `apps/site`：設定から作られるサイト。
- `apps/builder`：ローカルのビルダー。
- `packages/schema`：設定のスキーマとその JSON Schema。
- `packages/sections`：セクションの種類ごとに 1 フォルダ。
- `packages/themes`：テーマとパレット：Classic、Terminal、Midnight（id は `forge`）、Paper、Studio。
- `packages/engine`：設定をページに描画する処理と、組み込みの画像。
- `packages/decor`：フレーム、グリッドなどのページ装飾。
- `packages/ui`：ビルダーのフォーム部品。
- `packages/export`：エクスポートの追加ファイルと GitHub プロフィール README。
- `packages/demo-data`：デモの人物 Hassaan。

</details>

## ライセンス

[MIT](LICENSE)。フォントとアートワークは [docs/assets.md](docs/assets.md) にそれぞれの項目があります。
