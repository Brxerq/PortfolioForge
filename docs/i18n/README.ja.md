<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**設定ファイル 1 つで、自分だけのポートフォリオサイト。無料、オープンソース、プライベート。**<br>
自分のパソコン上のビルダーで作るか、AI エージェントに書かせます。静的サイトはどこにでもホストできます。

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · **日本語** · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[実例][live-example] · [テーマ](#themes) · [クイックスタート](#quick-start) · [公開する](#put-it-online) · [GitHub README](#github-profile-readme) · [機能](#features) · [プライバシー](#privacy) · [ヘルプ](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge は 1 つのファイルからポートフォリオサイトを作ります。自分のパソコン上のビルダーで編集し、エクスポートして、無料で公開できます。アカウントもサーバーもトラッキングもありません。

**実物を見る：** [PortfolioForge で作ったポートフォリオを開く][live-example]。

[live-example]: https://hassaan.space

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

ヒーローは、遊べる小さなゲーム（Classic、Terminal、Studio）か、パノラマのシーン（Midnight、Paper）で始まります。どのスクリーンショットにも、デモの人物 Hassaan が写っています。

<a id="quick-start"></a>

## クイックスタート

[Node.js](https://nodejs.org) 22.12 以降が必要です。

**ターミナルなしで：** **Code**、次に **Download ZIP** をクリックし、展開します。`start-windows.bat`、`start-mac.command` または `start-linux.sh` をダブルクリックします。初回は数分かかり、そのあとブラウザでビルダーが開きます。うまくいかないときは [コードなしで始める](../../docs/start-without-coding.md) を読んでください。

**ターミナルで：** このリポジトリをクローンして、次を実行します。

```bash
corepack enable   # または: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

`http://127.0.0.1:3200` を開きます。最初の読み込みには 1 分ほどかかることがあります。

訪問者と同じように完成したサイトを見るには、`pnpm dev` を実行して `http://127.0.0.1:3100` を開きます。

ビルダーで各セクションを埋めると、横のページがその場で変わります。Claude Code や Codex などのコーディングエージェントに作らせることもできます。やることは [AGENTS.md](../../AGENTS.md) に書いてあります。

<a id="put-it-online"></a>

## 公開する

ビルダーで **Export** を押します。完成したサイトのフォルダができます。ただのファイルで、ビルドの手順はいりません。次のどれかに無料で置けます。

- **GitHub Pages。** フォルダを新しい公開 GitHub リポジトリにアップロードします。**Settings**、**Pages** で **Source** を **GitHub Actions** にします。フォルダ内のワークフローがサイトを公開し、プッシュするたびに更新します。
- **Vercel。** フォルダを GitHub リポジトリに入れます。Vercel で **Add New**、**Project** をクリックして、それをインポートします。プリセットは **Other** のまま、ビルドコマンドなしで、**Deploy** をクリックします。
- **Netlify または Cloudflare Pages。** フォルダをそれぞれのアップロードページにドロップします。

エクスポートの前に、ビルダーでサイトのアドレスを設定します（Site、Web address）。ビルドはそのアドレス向けに作られます。フォルダ内の `DEPLOY.md` にすべての手順があります。詳しくは [GitHub Pages にデプロイする](../../docs/deploy-github-pages.md) を見てください。

<a id="github-profile-readme"></a>

## GitHub プロフィール README

エクスポートでは、GitHub プロフィール用の README も作れます。サイトのテーマで動くカードが入ります。ヘッダーカードには、ヒーローのゲームかシーンが出ます。

|                                                                                                                                 ゲームのヘッダー                                                                                                                                  |                                                                                                                        シーンのヘッダー                                                                                                                         |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|   <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Classic のヘッダーカード：名前の上にピクセルのサッカーの試合" src="../../docs/images/github-readme/classic-football-light.svg"></picture>    | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight のヘッダーカード：名前の上に赤く照らされた夜の街" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal のヘッダーカード：名前の入ったプロンプトの上にスネークゲーム" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |        <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper のヘッダーカード：名前の上に墨の風景" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>         |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="PortfolioForge の README がある実際の GitHub プロフィールの上部：名前の上にサッカーゲームのヘッダーカード" src="../../docs/images/github-readme/profile-example-light.png"></picture>

PortfolioForge で作った実際のプロフィール：[GitHub で開く][profile-example]。

[profile-example]: https://github.com/Brxerq

<a id="features"></a>

## 機能

- **5 つのテーマ**。それぞれに専用のパレット、フォント、レイアウトがあり、ライトとダークに対応します。自分の 2 色を使うこともできます。
- **22 種類のセクション**。プロジェクトや経歴から、ブログ、ギャラリー、動画まで。
- ヒーロー用の **9 つの小さなゲーム**、または 16 のパノラマのシーン。
- ビルダーとページは **11 の言語** に対応し、右から左に書く言語も使えます。サイトにはさらに 7 つまで言語を追加できます。
- **自分の写真**：ビルダーで切り抜き、小さくし、カメラのデータを消します。
- コンテンツ、SEO、アクセシビリティ、デザインの **スコア**（0〜100）と、その修正。
- **AI は任意**：CV からページを埋める、どの部分でも編集する、サイトを翻訳する。どの変更も、受け入れる前に確認できます。
- **SEO 用のファイル** を自動で作ります：サイトマップ、ファビコン、共有画像、404 ページ。

すべてのオプションは [AGENTS.md](../../AGENTS.md) にあります。

<a id="privacy"></a>

## プライバシー

- **サイト** には解析ツールがなく、ほかのサイトを呼び出しません。例外は、自分で追加したお問い合わせフォームのサービスと、YouTube や Vimeo の動画だけです。
- **ビルダー** は自分のパソコンの上だけで動きます。ほかのサイトに接続するのは、"Get logo" のようなそのためのボタンを押したときだけです。
- **AI は任意です。** 自分の `claude` か `codex` プログラム、または API キーを使います。キーは自分のパソコンに残り、サイトには入りません。

詳しくは [SECURITY.md](../../SECURITY.md) を見てください。

<a id="help-and-contributing"></a>

## ヘルプとコントリビュート

- バグやアイデアは [issue を開く](../../../../issues/new/choose)。質問は [Discussions](../../../../discussions) へ。
- セキュリティの問題は issue ではなく、[SECURITY.md](../../SECURITY.md) に従ってください。
- コントリビュートするには [CONTRIBUTING.md](../../CONTRIBUTING.md) を読んでください。すべてのドキュメントは [ドキュメントの目次](../../docs/README.md) にあります。

<a id="licence"></a>

## ライセンス

[MIT](../../LICENSE)。フォントとアートワーク：[docs/assets.md](../../docs/assets.md)。
