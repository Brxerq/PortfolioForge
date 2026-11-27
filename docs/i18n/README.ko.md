<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**설정 파일 하나로 만드는 나만의 포트폴리오 사이트. 무료, 오픈 소스, 비공개.**<br>
내 컴퓨터의 빌더로 만들거나 AI 에이전트에게 맡기세요. 정적 사이트는 어디에나 호스팅할 수 있습니다.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[빠른 시작](#quick-start) · [테마](#themes) · [GitHub README](#github-profile-readme) · [사이트 만들기](#make-your-site) · [기능](#features) · [배포](#put-it-online) · [개인정보](#privacy) · [도움말](#help) · [기여하기](#contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge는 JSON 파일 하나, `apps/site/portfolio.config.json`을 정적 포트폴리오 사이트로 바꿉니다. 이 파일은 내 컴퓨터에서 실행되는 빌더로 채우거나, 직접 쓰거나, Claude Code나 Codex 같은 코딩 에이전트에게 맡깁니다. 그다음 사이트를 빌드하고 파일을 호스팅합니다.

내가 소유하는 포트폴리오를 원한다면 잘 맞습니다. 평범한 파일뿐이고, 계정도 서버도 데이터베이스도 없습니다. 호스팅 버전은 없습니다. 이 저장소의 사본에서 실행하므로 컴퓨터에 Node.js가 필요합니다.

![빌더: 왼쪽에 섹션, 가운데에 실시간 미리보기, 오른쪽에 프로필 양식](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## 테마

|                                                     Classic                                                      |                                                   Terminal                                                   |
| :--------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------: |
|            ![Classic 테마, 다크 모드, 히어로에 축구 게임](../../docs/images/screenshots/classic.png)             | ![Terminal 테마, Phosphor 팔레트, 다크 모드, 히어로에 러너 게임](../../docs/images/screenshots/terminal.png) |
|                                                   **Midnight**                                                   |                                                  **Paper**                                                   |
|    ![Midnight 테마, Ember 팔레트, 다크 모드, Crimson rooftops 장면](../../docs/images/screenshots/forge.png)     |      ![Paper 테마, Ivory 팔레트, 라이트 모드, Ink ronin 장면](../../docs/images/screenshots/paper.png)       |
|                                                    **Studio**                                                    |                                                                                                              |
| ![Studio 테마, Poster 팔레트, 라이트 모드, 히어로에 Poster chase 게임](../../docs/images/screenshots/studio.png) |                                                                                                              |

모든 스크린샷은 데모 인물 Hassaan을 보여 줍니다. 설정에서 Midnight의 id는 `forge`입니다. 히어로는 작은 게임(여기서는 Classic, Terminal, Studio)이나 파노라마 장면(여기서는 Midnight와 Paper)으로 시작할 수 있습니다.

<a id="github-profile-readme"></a>

## GitHub 프로필 README

빌더는 GitHub 프로필용 README도 만들 수 있습니다. 소개와 링크를 담은 Markdown에, 사이트 테마로 만든 SVG 카드가 더해집니다. 카드는 헤더, 기술, 숫자, 경력, 프로젝트, 학교와 자격증입니다. 헤더 카드에는 히어로의 장면이 나옵니다. 장면이 없으면 히어로 게임의 짧은 반복 영상이 나옵니다.

|                                                                                                                               게임 헤더                                                                                                                               |                                                                                                                        장면 헤더                                                                                                                        |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|      <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Classic 헤더 카드: 이름 위의 픽셀 축구 경기" src="../../docs/images/github-readme/classic-football-light.svg"></picture>      | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Midnight 헤더 카드: 이름 위의 붉게 물든 밤의 도시" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Terminal 헤더 카드: 이름이 든 프롬프트 위의 스네이크 게임" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |       <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Paper 헤더 카드: 이름 위의 수묵 풍경" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>        |

- 카드마다 라이트 파일과 다크 파일이 있습니다. GitHub는 방문자의 테마에 맞는 파일을 보여 줍니다.
- 카드는 CSS만으로 움직입니다. 스크립트도 외부 링크도 없습니다. 파일은 각각 300 KB 미만입니다. 움직임 줄이기를 요청한 방문자에게는 움직임이 멈춥니다.
- 카드마다 켜거나 끄고, 원하는 순서로 놓을 수 있습니다. 내 텍스트 블록을 추가하거나 Markdown을 직접 편집할 수도 있습니다.
- 카드에 사이트와 다른 내용을 담을 수 있고, README에 별도의 디자인을 줄 수도 있습니다. 사이트는 README 설정을 읽지 않습니다.

만들려면 빌더에서 **Export**를 누른 다음 **GitHub README**를 누르세요. `README.md`와 카드가 내보내기 폴더의 `github-profile/`에 저장됩니다. 이 파일들을 GitHub 사용자 이름과 같은 이름의 저장소에 넣으세요.

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="실제 GitHub 프로필의 위쪽 절반, 축구 게임 헤더 카드 포함" src="../../docs/images/github-readme/profile-example-light.png"></picture>

PortfolioForge README를 쓴 실제 프로필: [GitHub에서 열기][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="quick-start"></a>

## 빠른 시작

Node.js 22.12 이상이 필요합니다. PortfolioForge는 pnpm 12.5.1을 사용합니다.

**터미널 없이**

1. 이 페이지에서 **Code**를 누른 다음 **Download ZIP**을 누르고, 압축을 풉니다.
2. 폴더에 있는 시작 파일을 더블클릭합니다: `start-windows.bat`, `start-mac.command` 또는 `start-linux.sh`.

시작 파일은 Node.js를 확인합니다. pnpm이 없으면 먼저 그 사실을 알린 뒤 컴퓨터 전체에 pnpm을 설치합니다. 처음 실행할 때는 의존성을 설치하느라 몇 분이 걸립니다. 그다음 브라우저에서 빌더가 열립니다. 문제가 생기면 [Start without coding](../../docs/start-without-coding.md)을 읽어 보세요.

**터미널로**

pnpm을 설치하려면 Node.js에 Corepack이 포함되어 있으면 `corepack enable`을, 아니면 `npm install -g pnpm@12.5.1`을 실행하세요. 그다음 이 저장소를 클론하고 그 폴더에서 다음을 실행합니다:

```bash
pnpm install
pnpm dev:builder
```

`http://127.0.0.1:3200`을 엽니다. 처음 열 때는 빌더가 컴파일되는 동안 최대 1분이 걸릴 수 있습니다. 그때까지 탭은 빈 화면입니다.

<a id="make-your-site"></a>

## 사이트 만들기

설정을 편집하는 방법은 세 가지입니다. 섞어서 써도 됩니다.

**빌더에서.** 짧은 환영 화면에서 이름과 한 줄 소개를 묻고, 이어서 테마를 고릅니다. 모든 단계는 건너뛸 수 있습니다. 그다음 각 섹션을 양식에서 편집하고, 옆에서 페이지가 바뀌는 것을 봅니다.

- 빌더는 초안을 브라우저에 보관합니다. "Save to site"를 누르면 설정 파일에 저장됩니다.
- 내가 또는 에이전트가 파일을 바꾼 뒤에는 "Load from site"를 눌러 설정을 다시 읽습니다.

**코딩 에이전트로.** Claude Code나 Codex에서 저장소를 열고 포트폴리오를 만들어 달라고 요청하세요. [AGENTS.md](../../AGENTS.md)가 에이전트에게 무엇을 물어볼지, 어떤 파일을 편집할지, 어떻게 검사할지 알려 줍니다.

**직접.** `apps/site/portfolio.config.json`을 편집합니다.

- 모든 필드와 허용 값은 `packages/schema/portfolio.config.schema.json`에 있습니다. 이 파일은 `packages/schema/src/config.ts`에서 생성됩니다.
- `pnpm validate`가 파일을 검사합니다. 문제마다 경로와 허용 값을 알려 줍니다.
- `pnpm format:config`가 파일을 표준 형식으로 다시 씁니다.

방문자가 보는 그대로 사이트를 보려면 `pnpm dev`를 실행하고 `http://127.0.0.1:3100`을 여세요.

<a id="features"></a>

## 기능

[AGENTS.md](../../AGENTS.md)에 모든 옵션이 자세히 나와 있습니다. 요약하면:

- **모양.** 5개 테마마다 고유한 팔레트, 글꼴, 섹션 레이아웃이 있으며 라이트와 다크 모드를 지원합니다. 팔레트 대신 내 색 두 가지를 쓸 수 있습니다. 테마가 글자를 읽기 쉽게 유지합니다(WCAG AA). 방문자가 최대 3개의 다른 테마로 바꾸게 할 수도 있습니다.
- **섹션.** 22종류: hero, about, socials, experience, projects, skills, education, activity, testimonials, clients, open source, showcase, writing, services, stats, certificates, contact, custom, gallery, highlights, blog, video. 원하는 대로 추가하고, 숨기고, 순서를 바꿀 수 있습니다.
- **블로그.** 글은 사이트 안에 있습니다. 글마다 전용 페이지가 있고, `/blog/`가 최신 글부터 목록으로 보여 줍니다.
- **히어로.** 파노라마 장면, 또는 작은 게임 9개 중 최대 4개를 탭으로. 게임은 방문자가 재생을 누를 때만 불러옵니다.
- **언어.** 빌더와 페이지 자체의 문구(내비게이션, 섹션 이름, 게임 바)는 11개 언어로 제공됩니다: 영어, 아랍어, 스페인어, 프랑스어, 독일어, 포르투갈어, 러시아어, 일본어, 한국어, 중국어 간체, 중국어 번체. 오른쪽에서 왼쪽으로 쓰는 언어는 페이지 방향도 바꿉니다. 사이트에 언어를 최대 7개까지 더할 수 있으며, 각각 `/<language>/`에 별도 페이지가 생기고 방문자용 언어 메뉴가 붙습니다.
- **사진과 영상.** 빌더는 업로드한 사진을 WebP로 다시 인코딩하고, 카메라 데이터를 지우고, 자르기를 제안합니다. "Get logo"는 회사 아이콘을 가져오고, "Get screenshot"은 프로젝트의 실제 페이지를 찍습니다. 갤러리, 프로젝트, 영상 섹션은 MP4도 받습니다.
- **연락처.** 내가 고른 양식 서비스로 보내는 양식, 또는 방문자의 이메일 프로그램을 여는 양식. 이력서 다운로드도 추가할 수 있습니다.
- **점수.** 콘텐츠, SEO, 접근성, 디자인에 대한 0~100점 점수로, 내 컴퓨터에서 실행되는 검사로 매깁니다. 제안마다 해당 필드가 열립니다.
- **검색과 공유.** 빌드는 `robots.txt`, 웹 매니페스트, 파비콘, 404 페이지를 만들고, `site.url`이 설정되어 있으면 `sitemap.xml`도 만듭니다. 페이지에는 인쇄용 스타일이 있습니다. 빌더는 이니셜과 테마 색상으로 파비콘과 공유 이미지를 만듭니다.
- **AI 도우미.** 선택 사항이며 빌더에서만 씁니다. "Fill from my CV"는 PDF, Word, `.txt` 또는 `.md` 파일로 페이지를 만듭니다. "Edit with AI"는 한 부분이나 목록 항목 하나를 바꿉니다. "Translate"는 페이지의 모든 텍스트를 번역합니다. 모든 변경 사항은 수락하기 전에 확인할 수 있습니다.
- **내보내기.** Export 버튼은 바로 호스팅할 수 있는 폴더나 zip을 만듭니다. [GitHub 프로필 README](#github-profile-readme)도 만들 수 있습니다.

움직임 줄이기를 요청한 방문자에게는 움직임이 멈춥니다.

<a id="put-it-online"></a>

## 온라인에 올리기

빌드 결과는 평범한 정적 파일이므로 어떤 정적 호스트에서도 됩니다. GitHub Pages는 무료이며, 이 저장소에는 이를 위한 워크플로 `.github/workflows/pages.yml`이 있습니다. `main`에 push할 때마다 사이트를 빌드하고 배포합니다.

1. 빌더에서 "Save to site"를 누릅니다.
2. 저장소를 내 GitHub 계정에 올립니다: 포크하거나, 사본을 새 저장소에 push합니다.
3. 저장소에서 **Settings**, 이어서 **Pages**를 열고 **Source**를 **GitHub Actions**로 설정합니다. 포크라면 **Actions** 탭에서 워크플로도 켭니다.
4. `main`에 push하고 실행이 초록색이 될 때까지 기다립니다. 실행 페이지에 사이트 주소가 나옵니다.
5. 그 주소를 설정의 `site.url`에 넣고 다시 push합니다. 사이트맵과 공유 미리보기에 필요합니다.

자세한 내용, 사용자 도메인, 실행이 실패했을 때 할 일은 [Deploy to GitHub Pages](../../docs/deploy-github-pages.md)에 있습니다.

**빌드 단계 없이.** 먼저 `site.url`을 설정한 다음 빌더에서 Export를 누릅니다. 내보내기는 그 주소의 경로에 맞게 사이트를 빌드합니다. 만들어진 폴더는 바로 쓸 수 있는 저장소로, 빌드된 사이트, Pages 워크플로, 단계를 적은 `DEPLOY.md`가 들어 있습니다.

**다른 호스트에서.** `pnpm build:site`를 실행하고 `apps/site/out`을 업로드합니다. 사이트는 도메인의 루트용으로 빌드됩니다. 하위 경로에 올리려면 `PAGES_BASE_PATH`에 그 경로를 설정하세요. 예: `PAGES_BASE_PATH=my-repo`.

<a id="privacy"></a>

## 개인정보

**내 사이트.** 분석 도구도, 제3자 요청도 없습니다. 내가 선택하는 두 가지 예외만 있습니다:

- 문의 양식(`form.action`을 설정한 경우): 방문자가 보내기를 누르면 그 주소로 POST를 한 번 보냅니다.
- YouTube 또는 Vimeo 영상(추가한 경우): 방문자가 재생을 누른 뒤에만 플레이어를 불러옵니다.

**빌더.** 내 컴퓨터에서 실행되며 `127.0.0.1`에서만 수신하므로, 네트워크의 다른 컴퓨터는 접속할 수 없습니다. 다른 사이트에 접속하는 것은 버튼을 누를 때뿐입니다:

- "Get logo": 입력한 회사 사이트.
- "Get screenshot": 입력한 프로젝트 링크와 그 페이지가 불러오는 것.
- "Get from GitHub": github.com, 입력한 사용자 이름으로.
- AI 버튼: 연결한 제공자. 버튼 아래 한 줄에 무엇을 보내는지 적혀 있습니다.

**AI.** 빌드된 사이트는 AI를 호출하지 않습니다. 빌더에서는 두 가지 방법으로 연결할 수 있습니다:

- 내 `claude`(Claude Code) 또는 `codex`(실험적) 프로그램. 내 로그인과 요금제로 실행됩니다. 요금제가 다른 앱에서의 사용을 허용하는지는 제공자의 규칙이니 약관을 확인하세요.
- Anthropic, OpenAI, Gemini 또는 OpenAI 호환 호스트의 API 키. 키는 저장소 루트의 `.portfolioforge.local.json`(gitignore 처리됨)에 저장되며, 브라우저나 사이트에는 절대 저장되지 않습니다.

[SECURITY.md](../../SECURITY.md)에 두 프로그램을 어떻게 제한하는지, 아직 사람이 직접 확인하지 않은 부분이 무엇인지 적혀 있습니다.

**Next.js 원격 분석.** Next.js는 빌더와 개발 서버를 실행하며, 익명 사용 데이터를 Vercel에 보낼 수 있습니다. 이 저장소는 시작 파일과 두 빌드 모두에서 이를 꺼 두었습니다. 한 가지 경우가 남아 있습니다. 터미널에 직접 입력한 `pnpm dev` 또는 `pnpm dev:builder`는 여전히 사용 데이터를 보낼 수 있습니다. [SECURITY.md](../../SECURITY.md)에 이것까지 끄는 명령이 있습니다. 빌드된 사이트에는 원격 분석이 없습니다.

<a id="help"></a>

## 도움말

- 버그나 아이디어: [이슈 열기](../../../../issues/new/choose).
- 질문: [Discussions](../../../../discussions).
- 보안 문제: 이슈를 열지 마세요. [SECURITY.md](../../SECURITY.md)를 따르세요.
- 더 많은 가이드와 참고 자료: [문서 목차](../../docs/README.md).

<a id="contributing"></a>

## 기여하기

먼저 [CONTRIBUTING.md](../../CONTRIBUTING.md)와 [행동 강령](../../CODE_OF_CONDUCT.md)을 읽어 주세요. CONTRIBUTING.md에는 모든 변경이 통과해야 하는 검사가 나와 있습니다. [AGENTS.md](../../AGENTS.md)에는 새 섹션 종류, 변형, 테마, 내장 그림, 게임을 추가하는 단계별 방법이 있습니다. 계획된 작업은 [로드맵](../../docs/ROADMAP.md)에, 변경 사항은 [변경 기록](../../CHANGELOG.md)에 있습니다.

<details>
<summary>저장소 구조</summary>

- `apps/site`: 설정으로 빌드되는 사이트.
- `apps/builder`: 로컬 빌더.
- `packages/schema`: 설정 스키마와 그 JSON Schema.
- `packages/sections`: 섹션 종류마다 폴더 하나.
- `packages/themes`: 테마와 그 팔레트.
- `packages/engine`: 설정을 페이지로 렌더링하는 부분과 내장 그림.
- `packages/decor`: 프레임, 그리드 등 페이지 장식.
- `packages/ui`: 빌더의 양식 컨트롤.
- `packages/export`: 내보내기의 추가 파일과 GitHub 프로필 README.
- `packages/demo-data`: 데모 인물 Hassaan.

</details>

<a id="licence"></a>

## 라이선스

[MIT](../../LICENSE). 글꼴과 아트워크는 [docs/assets.md](../../docs/assets.md)에 각각 항목이 있습니다.
