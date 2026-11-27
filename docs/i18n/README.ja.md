<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**設定ファイル 1 つで、自分だけのポートフォリオサイト。無料、オープンソース、プライベート。**<br>
自分のパソコン上のビルダーで作るか、AI エージェントに書かせます。静的サイトはどこにでもホストできます。

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · **日本語** · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[クイックスタート](#quick-start) · [テーマ](#themes) · [GitHub README](#github-profile-readme) · [サイトを作る](#make-your-site) · [機能](#features) · [デプロイ](#put-it-online) · [プライバシー](#privacy) · [ヘルプ](#help) · [コントリビュート](#contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge は 1 つの JSON ファイル `apps/site/portfolio.config.json` を、静的なポートフォリオサイトに変えます。このファイルは、自分のパソコンで動くビルダーで埋めるか、手で書くか、Claude Code や Codex などのコーディングエージェントに書かせます。そのあとサイトをビルドし、ファイルをホストします。

自分のものと言えるポートフォリオがほしい人に向いています。ただのファイルで、アカウントもサーバーもデータベースもいりません。ホスト版はありません。このリポジトリのコピーから動かすので、パソコンに Node.js が必要です。

![ビルダー：左にセクション、中央にライブプレビュー、右にプロフィールフォーム](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## テーマ

|                                                          Classic                                                          |                                                         Terminal                                                          |
| :-----------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------: |
|           ![Classic テーマ、ダークモード、ヒーローにサッカーゲーム](../../docs/images/screenshots/classic.png)            | ![Terminal テーマ、Phosphor パレット、ダークモード、ヒーローにランナーゲーム](../../docs/images/screenshots/terminal.png) |
|                                                       **Midnight**                                                        |                                                         **Paper**                                                         |
|   ![Midnight テーマ、Ember パレット、ダークモード、Crimson rooftops のシーン](../../docs/images/screenshots/forge.png)    |        ![Paper テーマ、Ivory パレット、ライトモード、Ink ronin のシーン](../../docs/images/screenshots/paper.png)         |
|                                                        **Studio**                                                         |                                                                                                                           |
| ![Studio テーマ、Poster パレット、ライトモード、ヒーローに Poster chase ゲーム](../../docs/images/screenshots/studio.png) |                                                                                                                           |

スクリーンショットはすべてデモの人物 Hassaan です。設定では Midnight の id は `forge` です。ヒーローは小さなゲーム（ここでは Classic、Terminal、Studio）か、パノラマのシーン（ここでは Midnight と Paper）で始められます。

<a id="github-profile-readme"></a>

## GitHub プロフィール README

ビルダーは GitHub プロフィール用の README も書けます。自己紹介とリンクの Markdown に加えて、サイトのテーマで作った SVG カードが入ります。カードはヘッダー、スキル、数字、職歴、プロジェクト、学校と資格です。ヘッダーカードにはヒーローのシーンが出ます。シーンがなければ、ヒーローのゲームの短いループが出ます。

|                                                                                                                                 ゲームのヘッダー                                                                                                                                  |                                                                                                                        シーンのヘッダー                                                                                                                         |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|   <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Classic のヘッダーカード：名前の上でピクセルのサッカーの試合" src="../../docs/images/github-readme/classic-football-light.svg"></picture>    | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight のヘッダーカード：名前の上に赤く照らされた夜の街" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal のヘッダーカード：名前の入ったプロンプトの上でスネークゲーム" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |        <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper のヘッダーカード：名前の上に墨の風景" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>         |

- どのカードにもライトとダークのファイルがあります。GitHub は訪問者のテーマに合う方を表示します。
- カードは CSS だけで動きます。スクリプトも外部リンクもありません。各ファイルは 300 KB 未満です。動きを減らす設定の訪問者には、動きが止まります。
- カードごとにオンとオフを切り替え、好きな順に並べられます。自分のテキストブロックを足すことも、Markdown を手で編集することもできます。
- カードにはサイトと違う内容を書けます。README に独自のデザインを持たせることもできます。サイトが README の設定を読むことはありません。

作るには、ビルダーで **Export** を押し、次に **GitHub README** を押します。`README.md` とカードが、エクスポートフォルダの `github-profile/` に書き込まれます。それらのファイルを、GitHub のユーザー名と同じ名前のリポジトリに入れます。

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="実際の GitHub プロフィールの上半分。サッカーゲームのヘッダーカード付き" src="../../docs/images/github-readme/profile-example-light.png"></picture>

PortfolioForge の README を使った実際のプロフィール：[GitHub で開く][profile-example]。

[profile-example]: https://github.com/Brxerq

<a id="quick-start"></a>

## クイックスタート

Node.js 22.12 以降が必要です。PortfolioForge は pnpm 12.5.1 を使います。

**ターミナルを使わない場合**

1. このページで **Code**、次に **Download ZIP** をクリックし、展開します。
2. フォルダにある起動ファイルをダブルクリックします：`start-windows.bat`、`start-mac.command` または `start-linux.sh`。

起動ファイルは Node.js を確認します。pnpm がなければ、まずそう伝えてから、パソコン全体に pnpm を入れます。初回は依存関係を入れるので数分かかります。そのあとブラウザでビルダーが開きます。うまくいかないときは [Start without coding](../../docs/start-without-coding.md) をお読みください。

**ターミナルを使う場合**

pnpm を入れるには、Node.js に Corepack が含まれていれば `corepack enable` を、そうでなければ `npm install -g pnpm@12.5.1` を実行します。次にこのリポジトリをクローンし、そのフォルダで次を実行します：

```bash
pnpm install
pnpm dev:builder
```

`http://127.0.0.1:3200` を開きます。初回はビルダーのコンパイルに最大 1 分かかります。それまでタブは空白のままです。

<a id="make-your-site"></a>

## サイトを作る

設定を編集する方法は 3 つあります。組み合わせても使えます。

**ビルダーで。** 短いウェルカム画面で名前と肩書きを聞かれ、次にテーマを選びます。どのステップも飛ばせます。そのあとは各セクションをフォームで編集し、隣でページが変わるのを見ます。

- ビルダーは下書きをブラウザに保存します。"Save to site" を押すと、設定ファイルに書き込まれます。
- 自分やエージェントがファイルを変えたあとは、"Load from site" を押して設定を読み直します。

**コーディングエージェントで。** Claude Code か Codex でリポジトリを開き、ポートフォリオを作るよう頼みます。[AGENTS.md](../../AGENTS.md) が、あなたに何を聞くか、どのファイルを編集するか、どうチェックするかをエージェントに伝えます。

**手で。** `apps/site/portfolio.config.json` を編集します。

- すべてのフィールドと使える値は `packages/schema/portfolio.config.schema.json` にあります。このファイルは `packages/schema/src/config.ts` から生成されます。
- `pnpm validate` がファイルをチェックします。問題ごとにパスと使える値を示します。
- `pnpm format:config` がファイルを標準の形に整えて書き込みます。

訪問者が見るとおりのサイトそのものを見るには、`pnpm dev` を実行して `http://127.0.0.1:3100` を開きます。

<a id="features"></a>

## 機能

[AGENTS.md](../../AGENTS.md) にすべてのオプションが詳しく書かれています。要点は次のとおりです：

- **見た目。** 5 つのテーマそれぞれに、独自のパレット、フォント、セクションレイアウトがあり、ライトとダークに対応します。パレットの代わりに自分の 2 色を使えます。テーマが文字を読みやすく保ちます（WCAG AA）。訪問者が最大 3 つの別のテーマに切り替えられるようにもできます。
- **セクション。** 22 種類：hero、about、socials、experience、projects、skills、education、activity、testimonials、clients、open source、showcase、writing、services、stats、certificates、contact、custom、gallery、highlights、blog、video。自由に追加、非表示、並べ替えができます。
- **ブログ。** 記事はサイトそのものに置かれます。記事ごとに専用ページがあり、`/blog/` が新しい順に一覧にします。
- **ヒーロー。** パノラマのシーン、または 9 本の小さなゲームのうち最大 4 本をタブで。ゲームは訪問者が再生を押したときだけ読み込まれます。
- **言語。** ビルダーとページ自身の文言（ナビ、セクション名、ゲームバー）は 11 の言語で使えます：英語、アラビア語、スペイン語、フランス語、ドイツ語、ポルトガル語、ロシア語、日本語、韓国語、簡体字中国語、繁体字中国語。右から左に書く言語では、ページの向きもそうなります。サイトには最大 7 つの言語を追加でき、それぞれ `/<language>/` に専用ページができ、訪問者用の言語メニューが付きます。
- **画像と動画。** ビルダーはアップロードした写真を WebP に変換し、カメラのデータを取り除き、切り抜きを提案します。"Get logo" は会社のアイコンを取得し、"Get screenshot" はプロジェクトの公開ページを撮影します。ギャラリー、プロジェクト、動画セクションは MP4 も受け付けます。
- **お問い合わせ。** 自分で選んだフォームサービスへ送信するフォーム、または訪問者のメールソフトを開くフォーム。履歴書のダウンロードも追加できます。
- **スコア。** コンテンツ、SEO、アクセシビリティ、デザインの 0 から 100 までの数字で、パソコン上で動くチェックから出します。提案ごとに、そのフィールドが開きます。
- **検索と共有。** ビルドは `robots.txt`、ウェブマニフェスト、ファビコン、404 ページ、そして `site.url` を設定していれば `sitemap.xml` を書き出します。ページには印刷用のスタイルがあります。ビルダーはイニシャルとテーマの色から、ファビコンと共有用画像を作ります。
- **AI ヘルパー。** 任意で、ビルダーの中だけです。"Fill from my CV" は PDF、Word、`.txt` または `.md` ファイルからページを作ります。"Edit with AI" は 1 つの部分、またはリストの 1 項目を変えます。"Translate" はページのすべてのテキストを翻訳します。変更は受け入れる前にすべて確認できます。
- **エクスポート。** Export ボタンは、すぐホストできるフォルダか zip を書き出します。[GitHub プロフィール README](#github-profile-readme) も書き出せます。

動きを減らす設定の訪問者には、動きが止まります。

<a id="put-it-online"></a>

## 公開する

ビルドはただの静的ファイルを作るので、どの静的ホストでも動きます。GitHub Pages は無料で、このリポジトリにはそのためのワークフロー `.github/workflows/pages.yml` があります。`main` へ push するたびに、サイトをビルドしてデプロイします。

1. ビルダーで "Save to site" を押します。
2. リポジトリを自分の GitHub アカウントに置きます：フォークするか、コピーを新しいリポジトリに push します。
3. リポジトリで **Settings**、次に **Pages** を開き、**Source** を **GitHub Actions** にします。フォークでは、**Actions** タブでワークフローもオンにします。
4. `main` に push し、実行が緑になるまで待ちます。実行のページにサイトのアドレスが出ます。
5. そのアドレスを設定の `site.url` に入れ、もう一度 push します。サイトマップと共有プレビューに必要です。

詳しい手順、独自ドメイン、実行が失敗したときの対処は [Deploy to GitHub Pages](../../docs/deploy-github-pages.md) にあります。

**ビルドの手順なしで。** まず `site.url` を設定し、ビルダーで Export を押します。エクスポートは、そのアドレスのパスに合わせてサイトをビルドします。書き出されるフォルダはそのまま使えるリポジトリで、ビルド済みのサイト、Pages のワークフロー、手順を書いた `DEPLOY.md` が入っています。

**ほかのホストで。** `pnpm build:site` を実行し、`apps/site/out` をアップロードします。サイトはドメインのルート向けにビルドされます。サブパスに置くときは、`PAGES_BASE_PATH` にそのパスを設定します。例：`PAGES_BASE_PATH=my-repo`。

<a id="privacy"></a>

## プライバシー

**あなたのサイト。** アクセス解析もサードパーティへのリクエストもありません。例外はあなたが選ぶ 2 つだけです：

- お問い合わせフォーム（`form.action` を設定した場合）：訪問者が送信を押したときに、そのアドレスへ POST を 1 回送ります。
- YouTube または Vimeo の動画（追加した場合）：訪問者が再生を押してから、プレーヤーを読み込みます。

**ビルダー。** あなたのパソコン上で動き、`127.0.0.1` でのみ待ち受けるので、ネットワーク上のほかのパソコンからは届きません。ほかのサイトに接続するのは、ボタンを押したときだけです：

- "Get logo"：入力した会社のサイト。
- "Get screenshot"：入力したプロジェクトのリンクと、そのページが読み込むもの。
- "Get from GitHub"：github.com。入力したユーザー名を使います。
- AI ボタン：接続したプロバイダー。ボタンの下の 1 行に、何を送るかが書かれています。

**AI。** ビルドしたサイトが AI を呼ぶことはありません。ビルダーでは 2 つの方法で接続できます：

- 自分の `claude`（Claude Code）または `codex`（実験的）プログラム。自分のログインとプランで動きます。プランがほかのアプリからの利用を認めるかどうかはプロバイダーの規則なので、利用規約を確認してください。
- Anthropic、OpenAI、Gemini、または OpenAI 互換ホストの API キー。キーはリポジトリのルートにある `.portfolioforge.local.json`（gitignore 済み）に保存され、ブラウザやサイトには保存されません。

[SECURITY.md](../../SECURITY.md) に、2 つのプログラムをどう制限しているか、まだ人の手で確認していない点は何かが書かれています。

**Next.js のテレメトリ。** Next.js はビルダーと開発サーバーを動かしており、匿名の利用データを Vercel に送ることがあります。このリポジトリでは、起動ファイルと両方のビルドでそれをオフにしています。1 つだけ例外が残っています。ターミナルで入力した `pnpm dev` や `pnpm dev:builder` は、まだ利用データを送ることがあります。[SECURITY.md](../../SECURITY.md) に、それもオフにするコマンドがあります。ビルドしたサイトにテレメトリはありません。

<a id="help"></a>

## ヘルプ

- バグやアイデア：[issue を作成](../../../../issues/new/choose)。
- 質問：[Discussions](../../../../discussions)。
- セキュリティの問題：issue は作らないでください。[SECURITY.md](../../SECURITY.md) に従ってください。
- ほかのガイドとリファレンス：[ドキュメントの目次](../../docs/README.md)。

<a id="contributing"></a>

## コントリビュート

まず [CONTRIBUTING.md](../../CONTRIBUTING.md) と [行動規範](../../CODE_OF_CONDUCT.md) をお読みください。CONTRIBUTING.md には、どの変更も通すべきチェックが書かれています。[AGENTS.md](../../AGENTS.md) には、新しいセクションの種類、バリアント、テーマ、組み込みの画像、ゲームを足す手順があります。予定している作業は [ロードマップ](../../docs/ROADMAP.md) に、変更点は [変更履歴](../../CHANGELOG.md) にあります。

<details>
<summary>リポジトリの構成</summary>

- `apps/site`：設定から作られるサイト。
- `apps/builder`：ローカルのビルダー。
- `packages/schema`：設定のスキーマとその JSON Schema。
- `packages/sections`：セクションの種類ごとに 1 フォルダ。
- `packages/themes`：テーマとそのパレット。
- `packages/engine`：設定をページに描画する処理と、組み込みの画像。
- `packages/decor`：フレーム、グリッドなどのページ装飾。
- `packages/ui`：ビルダーのフォーム部品。
- `packages/export`：エクスポートの追加ファイルと GitHub プロフィール README。
- `packages/demo-data`：デモの人物 Hassaan。

</details>

<a id="licence"></a>

## ライセンス

[MIT](../../LICENSE)。フォントとアートワークは [docs/assets.md](../../docs/assets.md) にそれぞれの項目があります。
