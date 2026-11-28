<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**設定ファイル 1 つで、自分だけのポートフォリオサイト。無料、オープンソース、プライベート。**<br>
自分のパソコン上のビルダーで作るか、AI エージェントに書かせます。ワンクリックで無料で公開できます。

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · **日本語** · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[実例][live-example] · [クイックスタート](#quick-start) · [公開する](#put-it-online) · [AI エージェント](#build-it-with-claude-code-or-codex) · [機能](#features) · [FAQ](#faq) · [ヘルプ](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge は 1 つのファイルからポートフォリオサイトを作ります。自分のパソコンで動くビルダーに入力すると、入力しながらページが変わるのを見られます。最後に、ボタン 1 つでサイトを無料で公開できます。

- **対象：** 開発者、デザイナー、学生、そしてサイトビルダーにお金を払わずに個人サイトを持ちたいすべての人。
- **できるもの：** 速い静的サイト（ただの HTML、CSS、画像）。SEO 用のファイル、404 ページ、GitHub プロフィール README も付きます。
- **いらないもの：** 私たちのアカウント、サーバー、ドメイン、コーディングの知識。AI は任意です。

**実物を見る：** [PortfolioForge で作ったポートフォリオを開く][live-example]。

[live-example]: https://hassaan.space

![ビルダー：左にセクション、中央にライブプレビュー、右にプロフィールフォーム](../../docs/images/screenshots/builder.png)

<a id="how-it-works"></a>

## しくみ

1. 自分のパソコンで **ビルダーを起動します**。ブラウザで開きます。
2. **自分の情報を入力します。** テーマを選び、仕事、プロジェクト、画像を追加します。すべては 1 つのファイル `apps/site/portfolio.config.json` に入ります。
3. **「エクスポート」を押し、「GitHub Pages に公開」か「Vercel に公開」を押します。** 1〜2 分後にサイトが公開されます。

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

<a id="requirements"></a>

### 必要なもの

| 必要なもの                                     | 用途                | 入手方法                                     |
| ---------------------------------------------- | ------------------- | -------------------------------------------- |
| [Node.js](https://nodejs.org) 22.12 以降       | すべて              | **LTS** 版をインストール                     |
| [Git](https://git-scm.com)                     | GitHub Pages に公開 | 一度インストール                             |
| [GitHub CLI](https://cli.github.com) (`gh`)    | GitHub Pages に公開 | インストールして、`gh auth login` を一度実行 |
| 無料の [GitHub](https://github.com) アカウント | GitHub Pages に公開 | 登録                                         |
| 無料の [Vercel](https://vercel.com) アカウント | Vercel に公開       | 登録して、キーを作る                         |

サイトを作るのに必要なのは Node.js だけです。残りはワンクリック公開のためのものです。GitHub Pages には Git、GitHub CLI、GitHub が、Vercel には Vercel のアカウントだけが必要です。

### 方法 1：ターミナルなしで

1. このページの緑の **Code** ボタンをクリックし、次に **Download ZIP** をクリックします。
2. 展開します。
3. 自分のパソコン用のスタートファイルをダブルクリックします：`start-windows.bat`、`start-mac.command` または `start-linux.sh`。
4. 待ちます。初回はビルダーに必要なものをインストールするので、数分かかります。
5. ブラウザで `http://127.0.0.1:3200` にビルダーが開きます。作業中は黒いウィンドウを開いたままにしてください。

うまくいかないときは [コードなしで始める](../../docs/start-without-coding.md) を読んでください。

### 方法 2：ターミナルで

このリポジトリをクローンして（アドレスは緑の **Code** ボタンからコピーします）、次を実行します。

```bash
cd PortfolioForge
corepack enable   # または: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

`http://127.0.0.1:3200` を開きます。最初の読み込みには 1 分ほどかかることがあります。

### ページを作る

1. ようこそ画面で名前と肩書きを入力し、テーマを選びます。どちらもあとで変えられます。
2. 左で **プロフィール** やセクションなどの部分をクリックし、右のフォームに入力します。
3. デモの人物の情報を自分のものに置き換えます。**スコア** には、まだ足りないものが並びます。
4. **サイトに保存** を押します。変更が `apps/site/portfolio.config.json` に書き込まれます。

訪問者と同じように完成したサイトを見るには、`pnpm dev` を実行して `http://127.0.0.1:3100` を開きます。

<a id="put-it-online"></a>

## 公開する

### ワンクリック：GitHub Pages に公開（おすすめ）

1. Git と GitHub CLI をインストールします（[必要なもの](#requirements) を見てください）。
2. ターミナルで `gh auth login` を一度実行し、手順に従います。
3. ビルダーで **エクスポート** を押し、次に **GitHub Pages に公開** を押します。
4. リポジトリの名前を入力します。たとえば `portfolio` です。ダイアログにサイトのアドレスが出ます。
5. **公開** を押します。

ビルダーはサイトのアドレスを設定し、サイトをビルドし、自分のアカウントに公開リポジトリを作り、GitHub Pages をオンにして、ファイルをプッシュします。サイトは 1 分ほどで公開されます。変更したら、もう一度 **公開** を押します。

> [!NOTE]
> ビルダーは GitHub CLI 自身のログインを使います。読むのは GitHub のユーザー名と ID だけです。トークンを読んだり保存したりすることはなく、強制プッシュもしません。

### ワンクリック：Vercel に公開（GitHub は不要）

1. [vercel.com](https://vercel.com) で登録します。無料の Hobby プランは、個人の非商用サイト向けです。
2. [vercel.com/account/tokens](https://vercel.com/account/tokens) でキーを作ります。
3. ビルダーで **エクスポート** を押し、次に **Vercel に公開** を押します。キーを貼り付けて **キーを保存** を押します。
4. プロジェクト名を入力します。たとえば `portfolio` です。そして **公開** を押します。

ビルダーは自分の Vercel アカウントにプロジェクトを作り、サイトのアドレスをそこに設定し、サイトをビルドして、サイトのファイルだけをアップロードします。1〜2 分後、`https://portfolio.vercel.app` のようなアドレスでサイトが公開されます。変更したら、もう一度 **公開** を押します。

> [!NOTE]
> キーは自分のパソコンの `.portfolioforge.local.json` に残り、Vercel にだけ送られます。Vercel が受け取るのはビルドしたサイトだけで、設定ファイルやビルダーは受け取りません。なので `apps/site/portfolio.config.json` と `apps/site/public/uploads` は自分でコピーを残しておいてください。

### 手作業で

ビルダーで **エクスポート** を押します。完成したサイトのフォルダができます。ただのファイルで、ビルドの手順はいりません。フォルダ内の `DEPLOY.md` にすべての手順があります。

- **GitHub Pages。** フォルダを新しい公開リポジトリにアップロードします。**Settings**、**Pages** で **Source** を **GitHub Actions** にします。
- **Vercel。** フォルダを GitHub リポジトリに入れます。Vercel で、プリセット **Other**、ビルドコマンドなしでインポートします。
- **Netlify または Cloudflare Pages。** フォルダをそれぞれのアップロードページにドロップします。

手作業でエクスポートする前に、ビルダーでサイトのアドレスを設定します（**サイト**、**ウェブアドレス**）。ビルドはそのアドレス向けに作られます。詳しくは [GitHub Pages にデプロイする](../../docs/deploy-github-pages.md) を見てください。

<a id="build-it-with-claude-code-or-codex"></a>

## Claude Code や Codex で作る

AI コーディングエージェントにページを作らせることができます。エージェントがやることは [AGENTS.md](../../AGENTS.md) に書いてあります。エージェントはあなたの情報を聞き、設定ファイルだけを編集し、`pnpm validate` で確認します。

1. このフォルダを [Claude Code](https://claude.com/claude-code) か [Codex](https://openai.com/codex) で開きます。
2. たとえば、こう頼みます。

```text
私のポートフォリオを作って。まず私の情報を聞いて。Terminal テーマを使って。
```

```text
これはテキストにした私の CV です。これでポートフォリオを埋めて、pnpm validate を実行して。
```

```text
サイトを起動して、私に見せて。
```

エージェントはあなたについての事実を作りません。聞いてきます。サイトを公開するには、ビルダーの **GitHub Pages に公開** か **Vercel に公開** を使います。

ビルダー自身の AI ボタン（「履歴書から入力」「AI で編集」「翻訳」）も、インストールした `claude` か `codex` プログラム、または API キーを使えます。どの変更も、受け入れる前に確認できます。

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

使うには、**エクスポート** を押し、次に **GitHub README** を押します。ファイルはエクスポートフォルダの `github-profile/` に入ります。それを、自分の GitHub ユーザー名と同じ名前の公開リポジトリに入れます。

<a id="features"></a>

## 機能

- **5 つのテーマ**。それぞれに専用のパレット、フォント、レイアウトがあり、ライトとダークに対応します。自分の 2 色を使うこともできます。
- **22 種類のセクション**。プロジェクトや経歴から、ブログ、ギャラリー、動画まで。
- ヒーロー用の **9 つの小さなゲーム**、または 20 のパノラマのシーン。
- ビルダーとページは **11 の言語** に対応し、右から左に書く言語も使えます。サイトにはさらに 7 つまで言語を追加できます。
- **自分の写真**：ビルダーで切り抜き、小さくし、カメラのデータを消します。
- コンテンツ、SEO、アクセシビリティ、デザインの **スコア**（0〜100）と、その修正。
- **AI は任意**：CV からページを埋める、どの部分でも編集する、サイトを翻訳する。
- **SEO 用のファイル** を自動で作ります：サイトマップ、ファビコン、共有画像、404 ページ。
- GitHub Pages への **ワンクリック公開**。無料です。

すべてのオプションは [AGENTS.md](../../AGENTS.md) にあります。

<a id="faq"></a>

## FAQ

<details>
<summary><b>無料ですか？</b></summary>

はい。PortfolioForge は無料のオープンソースです（[MIT](../../LICENSE)）。GitHub Pages は、公開リポジトリのサイトを無料でホストします。

</details>

<details>
<summary><b>コーディングの知識は必要ですか？</b></summary>

いいえ。ZIP をダウンロードし、スタートファイルをダブルクリックして、フォームに入力するだけです。[コードなしで始める](../../docs/start-without-coding.md) を見てください。

</details>

<details>
<summary><b>AI や API キーは必要ですか？</b></summary>

いいえ。どの部分も AI なしで動きます。AI は、文章を速く書いたり直したりするのを手伝うだけです。

</details>

<details>
<summary><b>自分のドメインを使えますか？</b></summary>

はい、手作業で使えます。ビルダー（**サイト**）でウェブアドレスを自分のドメインにし、**エクスポート** を押して、フォルダをプッシュします。そのあと [GitHub Pages にデプロイする](../../docs/deploy-github-pages.md) の "Your own domain" に従ってください。ワンクリックの **公開** は、`github.io` のアドレス向けにしかビルドしません。

</details>

<details>
<summary><b>あとでサイトを変えるには？</b></summary>

ビルダーをもう一度起動し、変更して、もう一度 **公開** を押します。あなたの情報は `apps/site/portfolio.config.json` に残っています。

</details>

<details>
<summary><b>自分の写真を追加できますか？</b></summary>

はい。ビルダーの画像の欄で「画像をアップロード」を使い、**サイトに保存** を押します。ビルダーが切り抜き、小さくし、カメラのデータを消します。

</details>

<details>
<summary><b>データはパソコンの外に出ますか？</b></summary>

そのためのボタンを押したときだけです。たとえば **公開**、「ロゴを取得」、AI のボタンです。各 AI ボタンの下の行に、何を送るかが書いてあります。[プライバシー](#privacy) を見てください。

</details>

<a id="troubleshooting"></a>

## トラブルシューティング

| 問題                                                                             | 対処                                                                                                               |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| "Node.js is missing or too old"                                                  | [nodejs.org](https://nodejs.org) から LTS 版をインストールし、もう一度起動します。                                 |
| "Port 3200 is already in use"                                                    | ビルダーがすでに動いているかもしれません：`http://127.0.0.1:3200` を開きます。または、ほかのプログラムを閉じます。 |
| ブラウザのタブが真っ白のまま                                                     | 待ちます。最初の読み込みは、ビルダーのコンパイル中に 1 分ほどかかることがあります。                                |
| 公開で gh が「インストールされていません」または「サインインしていません」と出る | [GitHub CLI](https://cli.github.com) をインストールし、`gh auth login` を実行して、もう一度試します。              |
| 公開で、ログインに「workflow ファイルを変更する権限がありません」と出る          | `gh auth refresh -s workflow` を実行して、もう一度試します。                                                       |
| Vercel に公開で、Vercel が「このキーを受け付けませんでした」と出る               | [vercel.com/account/tokens](https://vercel.com/account/tokens) で新しいキーを作り、もう一度保存します。            |
| `pnpm validate` が問題を並べる                                                   | 各行にパスと使える値が出ます。1 つずつ直します。                                                                   |

スタートファイルを開いたときの Windows や Mac の警告については、[コードなしで始める](../../docs/start-without-coding.md) を見てください。

<a id="privacy"></a>

## プライバシー

- **サイト** には解析ツールがなく、ほかのサイトを呼び出しません。例外は、自分で追加したお問い合わせフォームのサービスと、YouTube や Vimeo の動画だけです。
- **ビルダー** は自分のパソコンの上だけで動きます。ほかのサイトに接続するのは、「ロゴを取得」や **公開** のような、そのためのボタンを押したときだけです。
- **AI は任意です。** 自分の `claude` か `codex` プログラム、または API キーを使います。キーは自分のパソコンに残り、サイトには入りません。

詳しくは [SECURITY.md](../../SECURITY.md) を見てください。

<a id="help-and-contributing"></a>

## ヘルプとコントリビュート

- バグやアイデアは [issue を開く](../../../../issues/new/choose)。質問は [Discussions](../../../../discussions) へ。
- セキュリティの問題は issue ではなく、[SECURITY.md](../../SECURITY.md) に従ってください。
- コントリビュートするには、[CONTRIBUTING.md](../../CONTRIBUTING.md) と [行動規範](../../CODE_OF_CONDUCT.md) を読んでください。
- すべてのドキュメントは [ドキュメントの目次](../../docs/README.md) にあります。

<a id="licence"></a>

## ライセンス

[MIT](../../LICENSE)。フォントとアートワーク：[docs/assets.md](../../docs/assets.md)。
