<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**설정 파일 하나로 만드는 나만의 포트폴리오 사이트. 무료, 오픈 소스, 비공개.**<br>
내 컴퓨터의 빌더로 만들거나 AI 에이전트에게 맡기세요. 클릭 한 번으로 무료로 온라인에 올릴 수 있습니다.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[실제 예시][live-example] · [빠른 시작](#quick-start) · [온라인에 올리기](#put-it-online) · [AI 에이전트](#build-it-with-claude-code-or-codex) · [기능](#features) · [FAQ](#faq) · [도움말](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge는 파일 하나로 포트폴리오 웹사이트를 만듭니다. 내 컴퓨터에서 실행되는 빌더를 채우면, 입력하는 대로 페이지가 바뀌는 것을 볼 수 있습니다. 그다음 버튼 하나로 사이트를 무료로 온라인에 올립니다.

- **대상:** 개발자, 디자이너, 학생, 그리고 사이트 빌더에 돈을 내지 않고 개인 사이트를 갖고 싶은 모든 사람.
- **얻는 것:** 빠른 정적 사이트(그냥 HTML, CSS, 사진). SEO 파일, 404 페이지, GitHub 프로필 README도 함께 만들어집니다.
- **필요 없는 것:** 저희 계정, 서버, 도메인, 코딩 실력. AI는 선택 사항입니다.

**실제 사이트 보기:** [PortfolioForge로 만든 포트폴리오 열기][live-example].

[live-example]: https://hassaan.space

![빌더: 왼쪽에 섹션, 가운데에 실시간 미리보기, 오른쪽에 프로필 양식](../../docs/images/screenshots/builder.png)

<a id="how-it-works"></a>

## 작동 방식

1. 내 컴퓨터에서 **빌더를 시작합니다**. 브라우저에서 열립니다.
2. **내 정보를 채웁니다.** 테마를 고르고, 경력, 프로젝트, 사진을 추가합니다. 모든 내용은 파일 하나, `apps/site/portfolio.config.json`에 들어갑니다.
3. **'내보내기'를 누른 다음 'GitHub Pages에 게시'나 'Vercel에 게시'를 누릅니다.** 1~2분 뒤 사이트가 온라인에 올라갑니다.

<a id="themes"></a>

## 테마

|                                                     Classic                                                      |                                                   Terminal                                                   |
| :--------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------: |
|            ![Classic 테마, 다크 모드, 히어로에 축구 게임](../../docs/images/screenshots/classic.png)             | ![Terminal 테마, Phosphor 팔레트, 다크 모드, 히어로에 러너 게임](../../docs/images/screenshots/terminal.png) |
|                                                   **Midnight**                                                   |                                                  **Paper**                                                   |
|    ![Midnight 테마, Ember 팔레트, 다크 모드, Crimson rooftops 장면](../../docs/images/screenshots/forge.png)     |      ![Paper 테마, Ivory 팔레트, 라이트 모드, Ink ronin 장면](../../docs/images/screenshots/paper.png)       |
|                                                    **Studio**                                                    |                                                                                                              |
| ![Studio 테마, Poster 팔레트, 라이트 모드, 히어로에 Poster chase 게임](../../docs/images/screenshots/studio.png) |                                                                                                              |

히어로는 직접 해 볼 수 있는 작은 게임(Classic, Terminal, Studio)이나 파노라마 장면(Midnight, Paper)으로 시작합니다. 모든 스크린샷에는 데모 인물 Hassaan이 나옵니다.

<a id="quick-start"></a>

## 빠른 시작

<a id="requirements"></a>

### 필요한 것

| 필요한 것                                   | 용도                | 받는 방법                              |
| ------------------------------------------- | ------------------- | -------------------------------------- |
| [Node.js](https://nodejs.org) 22.12 이상    | 모든 것             | **LTS** 버전 설치                      |
| [Git](https://git-scm.com)                  | GitHub Pages에 게시 | 한 번 설치                             |
| [GitHub CLI](https://cli.github.com) (`gh`) | GitHub Pages에 게시 | 설치한 뒤 `gh auth login`을 한 번 실행 |
| 무료 [GitHub](https://github.com) 계정      | GitHub Pages에 게시 | 가입                                   |
| 무료 [Vercel](https://vercel.com) 계정      | Vercel에 게시       | 가입한 뒤 키 만들기                    |

사이트를 만드는 데는 Node.js만 있으면 됩니다. 나머지는 원클릭 게시용입니다. GitHub Pages에는 Git, GitHub CLI, GitHub가 필요하고, Vercel에는 Vercel 계정만 있으면 됩니다.

### 방법 1: 터미널 없이

1. 이 페이지의 초록색 **Code** 버튼을 클릭한 다음 **Download ZIP**을 클릭합니다.
2. 압축을 풉니다.
3. 내 컴퓨터에 맞는 시작 파일을 더블클릭합니다: `start-windows.bat`, `start-mac.command` 또는 `start-linux.sh`.
4. 기다립니다. 처음 실행할 때는 빌더에 필요한 것을 설치하므로 몇 분 걸립니다.
5. 브라우저에서 `http://127.0.0.1:3200`에 빌더가 열립니다. 작업하는 동안 검은 창을 열어 두세요.

문제가 있나요? [코딩 없이 시작하기](../../docs/start-without-coding.md)를 읽어 보세요.

### 방법 2: 터미널로

이 저장소를 클론한 다음(주소는 초록색 **Code** 버튼에서 복사합니다) 실행합니다.

```bash
cd PortfolioForge
corepack enable   # 또는: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

`http://127.0.0.1:3200`을 엽니다. 처음 불러오기는 1분까지 걸릴 수 있습니다.

### 내 페이지 만들기

1. 시작 화면에서 이름과 한 줄 소개를 입력하고 테마를 고릅니다. 둘 다 나중에 바꿀 수 있습니다.
2. 왼쪽에서 **프로필**이나 섹션 같은 부분을 클릭하고, 오른쪽 양식을 채웁니다.
3. 데모 인물의 정보를 내 정보로 바꿉니다. **점수**에 아직 빠진 것이 나옵니다.
4. **사이트에 저장**을 누릅니다. 변경 내용이 `apps/site/portfolio.config.json`에 저장됩니다.

방문자가 보는 그대로 완성된 사이트를 보려면 `pnpm dev`를 실행하고 `http://127.0.0.1:3100`을 여세요.

<a id="put-it-online"></a>

## 온라인에 올리기

### 원클릭: GitHub Pages에 게시 (추천)

1. Git과 GitHub CLI를 설치합니다([필요한 것](#requirements) 참고).
2. 터미널에서 `gh auth login`을 한 번 실행하고 안내를 따릅니다.
3. 빌더에서 **내보내기**를 누른 다음 **GitHub Pages에 게시**를 누릅니다.
4. 저장소 이름을 입력합니다. 예: `portfolio`. 대화 상자에 사이트 주소가 나옵니다.
5. **게시**를 누릅니다.

빌더가 사이트 주소를 설정하고, 사이트를 빌드하고, 내 계정에 공개 저장소를 만들고, GitHub Pages를 켜고, 파일을 푸시합니다. 사이트는 1분쯤 뒤 온라인에 올라갑니다. 바꾼 뒤에는 **게시**를 다시 누르세요.

> [!NOTE]
> 빌더는 GitHub CLI 자체의 로그인을 사용합니다. GitHub 사용자 이름과 ID만 읽습니다. 토큰을 읽거나 저장하지 않으며, 강제 푸시도 하지 않습니다.

### 원클릭: Vercel에 게시 (GitHub 필요 없음)

1. [vercel.com](https://vercel.com)에서 가입합니다. 무료 Hobby 요금제는 개인의 비상업 사이트용입니다.
2. [vercel.com/account/tokens](https://vercel.com/account/tokens)에서 키를 만듭니다.
3. 빌더에서 **내보내기**를 누른 다음 **Vercel에 게시**를 누릅니다. 키를 붙여 넣고 **키 저장**을 누릅니다.
4. 프로젝트 이름을 입력하고(예: `portfolio`) **게시**를 누릅니다.

빌더가 내 Vercel 계정에 프로젝트를 만들고, 사이트 주소를 그 프로젝트로 설정하고, 사이트를 빌드한 뒤 사이트 파일만 업로드합니다. 1~2분 뒤 `https://portfolio.vercel.app` 같은 주소로 사이트가 온라인에 올라갑니다. 바꾼 뒤에는 **게시**를 다시 누르세요.

> [!NOTE]
> 키는 내 컴퓨터의 `.portfolioforge.local.json`에 남고 Vercel에만 갑니다. Vercel은 빌드된 사이트만 받고, 설정 파일이나 빌더는 받지 않습니다. 그러니 `apps/site/portfolio.config.json`과 `apps/site/public/uploads`는 직접 사본을 보관하세요.

### 직접 하기

빌더에서 **내보내기**를 누릅니다. 완성된 사이트인 폴더가 생깁니다. 그냥 파일이고, 빌드 단계는 없습니다. 폴더 안의 `DEPLOY.md`에 모든 단계가 있습니다.

- **GitHub Pages.** 폴더를 새 공개 저장소에 업로드합니다. **Settings**, **Pages**에서 **Source**를 **GitHub Actions**로 설정합니다.
- **Vercel.** 폴더를 GitHub 저장소에 넣습니다. Vercel에서 프리셋 **Other**, 빌드 명령 없이 가져옵니다.
- **Netlify 또는 Cloudflare Pages.** 폴더를 각 서비스의 업로드 페이지에 끌어다 놓습니다.

직접 내보내기 전에 빌더에서 사이트 주소를 설정하세요(**사이트**, **웹 주소**). 빌드는 그 주소에 맞게 만들어집니다. 자세한 내용은 [GitHub Pages에 배포하기](../../docs/deploy-github-pages.md)를 보세요.

<a id="build-it-with-claude-code-or-codex"></a>

## Claude Code나 Codex로 만들기

AI 코딩 에이전트가 페이지를 대신 만들어 줄 수 있습니다. 에이전트가 할 일은 [AGENTS.md](../../AGENTS.md)에 적혀 있습니다. 에이전트는 내 정보를 묻고, 설정 파일만 편집하고, `pnpm validate`로 확인합니다.

1. 이 폴더를 [Claude Code](https://claude.com/claude-code)나 [Codex](https://openai.com/codex)에서 엽니다.
2. 예를 들어 이렇게 요청합니다.

```text
내 포트폴리오를 만들어 줘. 먼저 내 정보를 물어봐. Terminal 테마를 써 줘.
```

```text
텍스트로 된 내 CV야. 이걸로 포트폴리오를 채우고 pnpm validate를 실행해 줘.
```

```text
사이트를 시작해서 나에게 보여 줘.
```

에이전트는 나에 대한 사실을 지어내지 않고, 물어봅니다. 사이트를 온라인에 올리려면 빌더의 **GitHub Pages에 게시**나 **Vercel에 게시**를 쓰세요.

빌더 자체의 AI 버튼('이력서로 채우기', 'AI로 편집', '번역')도 설치된 `claude`나 `codex` 프로그램, 또는 API 키를 쓸 수 있습니다. 모든 변경은 수락하기 전에 확인할 수 있습니다.

<a id="github-profile-readme"></a>

## GitHub 프로필 README

내보내기로 GitHub 프로필용 README도 만들 수 있습니다. 사이트 테마로 된 움직이는 카드가 들어갑니다. 헤더 카드에는 히어로의 게임이나 장면이 나옵니다.

|                                                                                                                                게임 헤더                                                                                                                                |                                                                                                                        장면 헤더                                                                                                                        |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|       <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Classic 헤더 카드: 이름 위의 픽셀 축구 경기" src="../../docs/images/github-readme/classic-football-light.svg"></picture>       | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight 헤더 카드: 이름 위의 붉게 물든 밤의 도시" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal 헤더 카드: 이름이 있는 프롬프트 위의 스네이크 게임" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |       <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper 헤더 카드: 이름 위의 수묵 풍경" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>        |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="PortfolioForge README가 있는 실제 GitHub 프로필의 윗부분: 이름 위의 축구 게임 헤더 카드" src="../../docs/images/github-readme/profile-example-light.png"></picture>

PortfolioForge로 만든 실제 프로필: [GitHub에서 열기][profile-example].

[profile-example]: https://github.com/Brxerq

사용하려면 **내보내기**를 누른 다음 **GitHub README**를 누릅니다. 파일은 내보내기 폴더의 `github-profile/`에 들어갑니다. 이 파일들을 내 GitHub 사용자 이름과 같은 이름의 공개 저장소에 넣으세요.

<a id="features"></a>

## 기능

- **테마 5개**. 각각 고유한 팔레트, 글꼴, 레이아웃이 있고 라이트와 다크를 지원합니다. 직접 고른 두 가지 색을 쓸 수도 있습니다.
- **섹션 종류 22개**. 프로젝트와 경력부터 블로그, 갤러리, 동영상까지.
- 히어로용 **작은 게임 9개**, 또는 파노라마 장면 20개.
- 빌더와 페이지는 **11개 언어**를 지원하며, 오른쪽에서 왼쪽으로 쓰는 언어도 됩니다. 사이트에 언어를 최대 7개 더 추가할 수 있습니다.
- **내 사진**: 빌더에서 자르고, 작게 만들고, 카메라 데이터를 지웁니다.
- 콘텐츠, SEO, 접근성, 디자인에 대한 0~100의 **점수**와 수정 방법.
- **AI는 선택 사항**: CV로 페이지 채우기, 어떤 부분이든 편집하기, 사이트 번역하기.
- 자동으로 만들어지는 **SEO 파일**: 사이트맵, 파비콘, 공유 이미지, 404 페이지.
- GitHub Pages에 **원클릭 게시**. 무료입니다.

모든 옵션은 [AGENTS.md](../../AGENTS.md)에 있습니다.

<a id="faq"></a>

## FAQ

<details>
<summary><b>무료인가요?</b></summary>

네. PortfolioForge는 무료 오픈 소스입니다([MIT](../../LICENSE)). GitHub Pages는 공개 저장소의 사이트를 무료로 호스팅합니다.

</details>

<details>
<summary><b>코딩을 할 줄 알아야 하나요?</b></summary>

아니요. ZIP을 내려받고, 시작 파일을 더블클릭하고, 양식을 채우면 됩니다. [코딩 없이 시작하기](../../docs/start-without-coding.md)를 보세요.

</details>

<details>
<summary><b>AI나 API 키가 필요한가요?</b></summary>

아니요. 모든 부분이 AI 없이 작동합니다. AI는 글을 더 빨리 쓰고 고치도록 도와줄 뿐입니다.

</details>

<details>
<summary><b>내 도메인을 쓸 수 있나요?</b></summary>

네, 직접 하면 됩니다. 빌더(**사이트**)에서 웹 주소를 내 도메인으로 설정하고, **내보내기**를 누르고, 폴더를 푸시합니다. 그다음 [GitHub Pages에 배포하기](../../docs/deploy-github-pages.md)의 "Your own domain"을 따르세요. 원클릭 **게시**는 `github.io` 주소용으로만 빌드합니다.

</details>

<details>
<summary><b>나중에 사이트를 어떻게 바꾸나요?</b></summary>

빌더를 다시 시작하고, 바꾸고, **게시**를 다시 누릅니다. 내 정보는 `apps/site/portfolio.config.json`에 그대로 있습니다.

</details>

<details>
<summary><b>내 사진을 넣을 수 있나요?</b></summary>

네. 빌더의 사진 필드에서 '사진 올리기'를 쓰고 **사이트에 저장**을 누릅니다. 빌더가 사진을 자르고, 작게 만들고, 카메라 데이터를 지웁니다.

</details>

<details>
<summary><b>내 데이터가 컴퓨터 밖으로 나가나요?</b></summary>

그 일을 하는 버튼을 누를 때만 나갑니다. 예를 들면 **게시**, '로고 가져오기', AI 버튼입니다. 각 AI 버튼 아래 줄에 무엇을 보내는지 적혀 있습니다. [개인정보](#privacy)를 보세요.

</details>

<a id="troubleshooting"></a>

## 문제 해결

| 문제                                                                            | 해결                                                                                                  |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| "Node.js is missing or too old"                                                 | [nodejs.org](https://nodejs.org)에서 LTS 버전을 설치하고 다시 시작합니다.                             |
| "Port 3200 is already in use"                                                   | 빌더가 이미 실행 중일 수 있습니다: `http://127.0.0.1:3200`을 여세요. 아니면 다른 프로그램을 닫습니다. |
| 브라우저 탭이 빈 화면으로 남아 있음                                             | 기다리세요. 빌더가 컴파일하는 동안 처음 불러오기는 1분까지 걸릴 수 있습니다.                          |
| 게시에서 gh가 '설치되어 있지 않습니다' 또는 '로그인되어 있지 않습니다'라고 나옴 | [GitHub CLI](https://cli.github.com)를 설치하고 `gh auth login`을 실행한 뒤 다시 시도합니다.          |
| 게시에서 로그인에 'workflow 파일을 바꿀 권한이 없습니다'라고 나옴               | `gh auth refresh -s workflow`를 실행한 뒤 다시 시도합니다.                                            |
| Vercel에 게시에서 Vercel이 '이 키를 받지 않았습니다'라고 나옴                   | [vercel.com/account/tokens](https://vercel.com/account/tokens)에서 새 키를 만들고 다시 저장합니다.    |
| `pnpm validate`가 문제를 나열함                                                 | 각 줄에 경로와 허용되는 값이 나옵니다. 하나씩 고치세요.                                               |

시작 파일을 열 때 나오는 Windows와 Mac 경고는 [코딩 없이 시작하기](../../docs/start-without-coding.md)를 보세요.

<a id="privacy"></a>

## 개인정보

- **사이트**에는 분석 도구가 없고 다른 사이트를 호출하지 않습니다. 예외는 직접 추가한 문의 양식 서비스나 YouTube 또는 Vimeo 동영상뿐입니다.
- **빌더**는 내 컴퓨터에서만 실행됩니다. '로고 가져오기'나 **게시**처럼 그 일을 하는 버튼을 누를 때만 다른 사이트에 연결합니다.
- **AI는 선택 사항입니다.** 내 `claude` 또는 `codex` 프로그램이나 API 키를 쓰세요. 키는 내 컴퓨터에만 남고, 사이트에는 들어가지 않습니다.

자세한 내용은 [SECURITY.md](../../SECURITY.md)에 있습니다.

<a id="help-and-contributing"></a>

## 도움말과 기여하기

- 버그나 아이디어: [이슈 열기](../../../../issues/new/choose). 질문: [Discussions](../../../../discussions).
- 보안 문제: 이슈가 아니라 [SECURITY.md](../../SECURITY.md)를 따르세요.
- 기여하려면 [CONTRIBUTING.md](../../CONTRIBUTING.md)와 [행동 강령](../../CODE_OF_CONDUCT.md)을 읽어 보세요.
- 모든 문서는 [문서 목차](../../docs/README.md)에 있습니다.

<a id="licence"></a>

## 라이선스

[MIT](../../LICENSE). 글꼴과 아트워크: [docs/assets.md](../../docs/assets.md).
