<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**설정 파일 하나로 만드는 나만의 포트폴리오 사이트. 무료, 오픈 소스, 비공개.**<br>
내 컴퓨터의 빌더로 만들거나 AI 에이전트에게 맡기세요. 정적 사이트는 어디에나 호스팅할 수 있습니다.

[English](README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[빠른 시작](#quick-start) · [테마](#themes) · [기능](#features) · [개인정보](#privacy) · [배포](#build-and-deploy) · [도움말](#help) · [기여하기](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)

</div>

![빌더: 왼쪽에 섹션, 가운데에 실시간 미리보기, 오른쪽에 프로필 양식](docs/screenshots/builder.png)

## 왜 PortfolioForge인가

- **파일 하나가 사이트 전체입니다.** 모든 내용은 `apps/site/portfolio.config.json`에 있습니다. `pnpm validate`가 이 파일을 검사하고 문제를 모두 알려 줍니다.
- **내 컴퓨터에서 실행되는 빌더.** 실시간 미리보기, 실행 취소, 드래그로 순서 변경, 내 사진, 그리고 바로 고칠 수 있는 제안이 담긴 점수.
- **테마 5개, 섹션 종류 22개.** Classic, Terminal, Midnight, Paper, Studio. 각각 고유한 팔레트, 글꼴, 레이아웃이 있으며 라이트와 다크를 지원합니다.
- **11개 언어.** 빌더와 페이지 문구가 11개 언어로 제공되며, 오른쪽에서 왼쪽으로 쓰는 언어도 포함됩니다. 사이트에 자체 언어를 최대 7개까지 더 추가할 수 있습니다.
- **원할 때만 AI.** 이력서로 페이지를 채우고, 어느 부분이든 AI로 편집하고, 사이트 전체를 번역하세요. 내 `claude` 또는 `codex` 프로그램이나 API 키를 사용합니다. 빌드된 사이트는 AI를 호출하지 않습니다.
- **추적 없음, 계정 없음, 비용 없음.** 사이트는 정적이며 분석 도구가 없습니다. GitHub Pages에서 무료로 호스팅됩니다.
- **그 밖에.** 플레이할 수 있는 히어로 게임 9개, 전용 페이지가 있는 블로그, 갤러리, 소개 영상, 그리고 내 테마로 만든 카드가 들어간 GitHub 프로필 README.

<a id="themes"></a>

## 테마

|                                 Classic                                 |                                  Terminal                                   |
| :---------------------------------------------------------------------: | :-------------------------------------------------------------------------: |
|        ![Classic 테마, 다크 모드](docs/screenshots/classic.png)         | ![Terminal 테마, Phosphor 팔레트, 다크 모드](docs/screenshots/terminal.png) |
|                              **Midnight**                               |                                  **Paper**                                  |
|  ![Midnight 테마, Ember 팔레트, 다크 모드](docs/screenshots/forge.png)  |    ![Paper 테마, Ivory 팔레트, 라이트 모드](docs/screenshots/paper.png)     |
|                               **Studio**                                |                                                                             |
| ![Studio 테마, Poster 팔레트, 라이트 모드](docs/screenshots/studio.png) |                                                                             |

방문자가 최대 3개의 다른 테마로 바꾸거나 라이트와 다크를 전환하게 할 수 있습니다. 모든 스크린샷은 데모 인물 Hassaan을 보여 줍니다.

<a id="quick-start"></a>

## 빠른 시작

Node 22.12 이상과 pnpm 12.5.1이 필요합니다. pnpm을 설치하려면 Node에 Corepack이 포함되어 있으면 `corepack enable`을, 아니면 `npm install -g pnpm@12.5.1`을 실행하세요.

1. 이 저장소를 클론하거나 다운로드합니다.
2. 해당 폴더에서 다음을 실행합니다:

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. 브라우저에서 `http://127.0.0.1:3200`을 엽니다. 처음 열 때는 빌더가 컴파일되는 동안 최대 1분이 걸릴 수 있으며, 그때까지 탭은 빈 화면입니다.
4. 짧은 환영 화면에서 이름과 한 줄 소개(AI가 연결되어 있으면 이력서)를 묻고, 이어서 테마를 고릅니다. 모든 단계는 건너뛸 수 있습니다.
5. "Save to site"(사이트에 저장)를 누르면 페이지가 설정 파일에 저장됩니다. 파일을 직접 편집한 뒤에는 "Load from site"(사이트에서 불러오기)로 파일을 다시 읽습니다.

사이트 자체를 보려면 `pnpm dev`를 실행하고 `http://127.0.0.1:3100`을 여세요. 코딩을 모르시나요? [Start without coding](docs/start-without-coding.md)을 읽어 보세요.

<a id="features"></a>

## 기능

**만들기**

- 이름과 한 줄 소개로 시작한 뒤 테마를 고릅니다.
- 실시간 미리보기로 모든 섹션을 편집합니다. 내 사진(자르기 포함)과 영상을 업로드합니다.
- 버튼 하나로 회사 로고와 프로젝트 스크린샷을 가져옵니다.
- 이니셜과 테마 색상으로 파비콘과 공유 이미지를 만듭니다.
- 히어로에 게임을 탭으로 최대 4개 추가하고, 라이트와 다크 전환 효과를 고릅니다.

**점검하기**

- 콘텐츠, SEO, 접근성, 디자인에 대한 0~100점 점수. 제안마다 해결 방법이 있습니다.
- 페이지에 아직 부족한 항목 목록.

**AI와 함께(선택)**

- 이력서(PDF, Word, `.txt` 또는 `.md`)로 페이지 전체를 채웁니다.
- 어느 부분이든, 목록 항목 하나든 AI로 편집합니다.
- 사이트 전체를 다른 언어로 번역합니다.
- 모든 변경 사항을 먼저 확인하고, 수락하거나 거절합니다.

**언어**

- 빌더를 영어, 아랍어, 스페인어, 프랑스어, 독일어, 포르투갈어, 러시아어, 일본어, 한국어, 중국어 간체, 중국어 번체로 사용할 수 있습니다.
- 사이트 자체의 언어를 설정합니다. 아랍어, 우르두어, 페르시아어, 히브리어는 오른쪽에서 왼쪽으로 읽습니다.

**게시하기**

- `DEPLOY.md`와 GitHub Pages 워크플로가 포함된, 바로 호스팅할 수 있는 폴더나 zip을 내보냅니다.
- 내 테마로 만든 그림 카드가 들어간 GitHub 프로필 README를 내보냅니다.

<a id="privacy"></a>

## 개인정보

**내 사이트.** 분석 도구도, 제3자 요청도 없습니다. 내가 선택하는 두 가지 예외만 있습니다:

- 문의 양식(`form.action`을 설정한 경우): 방문자가 보내기를 누르면 그 주소로 POST를 한 번 보냅니다.
- YouTube 또는 Vimeo 영상(추가한 경우): 방문자가 재생을 누른 뒤에만 플레이어를 불러옵니다.

**빌더.** 내 컴퓨터에서 실행되며 `127.0.0.1`에서만 수신합니다. 다른 사이트에 접속하는 것은 버튼을 누를 때뿐입니다:

- "Get logo"(로고 가져오기): 입력한 회사 사이트.
- "Get screenshot"(스크린샷 가져오기): 입력한 프로젝트 링크와 그 페이지가 불러오는 것.
- "Get from GitHub"(GitHub에서 가져오기): github.com, 입력한 사용자 이름으로.
- AI 버튼: 연결한 제공자. 버튼 아래 한 줄에 무엇을 보내는지 적혀 있습니다.

**AI.** 선택 사항이며, 빌드된 사이트는 AI를 호출하지 않습니다. 연결 방법은 두 가지입니다:

- 내 `claude`(Claude Code) 또는 `codex`(실험적) 프로그램. 내 로그인과 요금제로 실행됩니다. 요금제가 다른 앱에서의 사용을 허용하는지는 제공자의 규칙이니 약관을 확인하세요.
- Anthropic, OpenAI, Gemini 또는 OpenAI 호환 호스트의 API 키. 키는 저장소 루트의 `.portfolioforge.local.json`(gitignore 처리됨)에 저장되며, 브라우저나 사이트에는 절대 저장되지 않습니다.

[SECURITY.md](SECURITY.md)에 두 프로그램을 어떻게 제한하는지, 아직 사람이 직접 확인하지 않은 부분이 무엇인지 적혀 있습니다.

**Next.js 원격 분석.** Next.js는 빌더와 개발 서버를 실행하며, 익명 사용 데이터를 보낼 수 있습니다. 이 저장소는 이를 꺼 두었지만 한 가지 경우가 남아 있습니다. 터미널에 직접 입력한 `pnpm dev` 또는 `pnpm dev:builder`는 여전히 사용 데이터를 보낼 수 있습니다. [SECURITY.md](SECURITY.md)에 이것까지 끄는 명령이 있습니다.

## 다른 편집 방법

**AI 에이전트로.** Claude Code나 Codex에게 포트폴리오를 만들어 달라고 요청하세요. [AGENTS.md](AGENTS.md)가 무엇을 물어볼지, 설정을 어떻게 편집하고 검사할지 알려 줍니다.

**직접.** `apps/site/portfolio.config.json`을 편집합니다.

- 모든 필드와 허용 값: `packages/schema/portfolio.config.schema.json`(생성됨)과 `packages/schema/src/config.ts`.
- 파일 검사: `pnpm validate`. 문제마다 경로와 허용 값을 알려 줍니다.
- 파일 정리: `pnpm format:config`.

<a id="build-and-deploy"></a>

## 빌드와 배포

```bash
pnpm build:site
```

정적 사이트는 `apps/site/out`에 생성됩니다. 무료로 온라인에 올리려면 [Deploy to GitHub Pages](docs/deploy-github-pages.md)를 보거나, 빌더에서 Export(내보내기)를 누르세요.

<a id="help"></a>

## 도움말

- 버그나 아이디어: [이슈 열기](../../issues/new/choose).
- 질문: [Discussions](../../discussions).
- 보안 문제: 이슈를 열지 마세요. [SECURITY.md](SECURITY.md)를 따르세요.

<a id="contributing"></a>

## 기여하기

[CONTRIBUTING.md](CONTRIBUTING.md)와 [행동 강령](CODE_OF_CONDUCT.md)을 읽어 주세요. 계획된 작업은 [로드맵](docs/ROADMAP.md)에, 변경 사항은 [변경 기록](CHANGELOG.md)에 있습니다.

<details>
<summary>저장소 구조</summary>

- `apps/site`: 설정으로 빌드되는 사이트.
- `apps/builder`: 로컬 빌더.
- `packages/schema`: 설정 스키마와 그 JSON Schema.
- `packages/sections`: 섹션 종류마다 폴더 하나.
- `packages/themes`: 테마와 팔레트: Classic, Terminal, Midnight(id `forge`), Paper, Studio.
- `packages/engine`: 설정을 페이지로 렌더링하는 부분과 내장 그림.
- `packages/decor`: 프레임, 그리드 등 페이지 장식.
- `packages/ui`: 빌더의 양식 컨트롤.
- `packages/export`: 내보내기의 추가 파일과 GitHub 프로필 README.
- `packages/demo-data`: 데모 인물 Hassaan.

</details>

## 라이선스

[MIT](LICENSE). 글꼴과 아트워크는 [docs/assets.md](docs/assets.md)에 각각 항목이 있습니다.
