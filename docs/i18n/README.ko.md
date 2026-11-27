<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**설정 파일 하나로 만드는 나만의 포트폴리오 사이트. 무료, 오픈 소스, 비공개.**<br>
내 컴퓨터의 빌더로 만들거나 AI 에이전트에게 맡기세요. 정적 사이트는 어디에나 호스팅할 수 있습니다.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[실제 예시][live-example] · [테마](#themes) · [빠른 시작](#quick-start) · [온라인에 올리기](#put-it-online) · [GitHub README](#github-profile-readme) · [기능](#features) · [개인정보](#privacy) · [도움말](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge는 파일 하나로 포트폴리오 웹사이트를 만듭니다. 내 컴퓨터의 빌더에서 편집하고, 내보내고, 무료로 온라인에 올리세요. 계정도, 서버도, 추적도 없습니다.

**실제 사이트 보기:** [PortfolioForge로 만든 포트폴리오 열기][live-example].

[live-example]: https://hassaan.space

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

히어로는 직접 해 볼 수 있는 작은 게임(Classic, Terminal, Studio)이나 파노라마 장면(Midnight, Paper)으로 시작합니다. 모든 스크린샷에는 데모 인물 Hassaan이 나옵니다.

<a id="quick-start"></a>

## 빠른 시작

[Node.js](https://nodejs.org) 22.12 이상이 필요합니다.

**터미널 없이:** **Code**, 이어서 **Download ZIP**을 클릭하고 압축을 풉니다. `start-windows.bat`, `start-mac.command` 또는 `start-linux.sh`를 더블클릭합니다. 처음 실행은 몇 분 걸리고, 그다음 브라우저에서 빌더가 열립니다. 문제가 있나요? [코딩 없이 시작하기](../../docs/start-without-coding.md)를 읽어 보세요.

**터미널로:** 이 저장소를 클론한 다음 실행합니다.

```bash
corepack enable   # 또는: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

`http://127.0.0.1:3200`을 엽니다. 처음 불러오기는 1분까지 걸릴 수 있습니다.

방문자가 보는 그대로 완성된 사이트를 보려면 `pnpm dev`를 실행하고 `http://127.0.0.1:3100`을 여세요.

빌더에서 각 섹션을 채우면 옆의 페이지가 바로 바뀝니다. Claude Code나 Codex 같은 코딩 에이전트에게 만들게 할 수도 있습니다. 할 일은 [AGENTS.md](../../AGENTS.md)에 적혀 있습니다.

<a id="put-it-online"></a>

## 온라인에 올리기

빌더에서 **Export**를 누릅니다. 완성된 사이트인 폴더가 생깁니다. 그냥 파일이고, 빌드 단계는 없습니다. 다음 중 어디에나 무료로 올릴 수 있습니다.

- **GitHub Pages.** 폴더를 새 공개 GitHub 저장소에 업로드합니다. **Settings**, **Pages**에서 **Source**를 **GitHub Actions**로 설정합니다. 폴더 안의 워크플로가 사이트를 공개하고, 푸시할 때마다 업데이트합니다.
- **Vercel.** 폴더를 GitHub 저장소에 넣습니다. Vercel에서 **Add New**, **Project**를 클릭해 가져옵니다. 프리셋은 **Other**로 두고, 빌드 명령 없이 **Deploy**를 클릭합니다.
- **Netlify 또는 Cloudflare Pages.** 폴더를 각 서비스의 업로드 페이지에 끌어다 놓습니다.

내보내기 전에 빌더에서 사이트 주소를 설정하세요(Site, Web address). 빌드는 그 주소에 맞게 만들어집니다. 폴더 안의 `DEPLOY.md`에 모든 단계가 있습니다. 자세한 내용은 [GitHub Pages에 배포하기](../../docs/deploy-github-pages.md)를 보세요.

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

<a id="features"></a>

## 기능

- **테마 5개**. 각각 고유한 팔레트, 글꼴, 레이아웃이 있고 라이트와 다크를 지원합니다. 직접 고른 두 가지 색을 쓸 수도 있습니다.
- **섹션 종류 22개**. 프로젝트와 경력부터 블로그, 갤러리, 동영상까지.
- 히어로용 **작은 게임 9개**, 또는 파노라마 장면 16개.
- 빌더와 페이지는 **11개 언어**를 지원하며, 오른쪽에서 왼쪽으로 쓰는 언어도 됩니다. 사이트에 언어를 최대 7개 더 추가할 수 있습니다.
- **내 사진**: 빌더에서 자르고, 작게 만들고, 카메라 데이터를 지웁니다.
- 콘텐츠, SEO, 접근성, 디자인에 대한 0~100의 **점수**와 수정 방법.
- **AI는 선택 사항**: CV로 페이지 채우기, 어떤 부분이든 편집하기, 사이트 번역하기. 모든 변경은 수락하기 전에 확인할 수 있습니다.
- 자동으로 만들어지는 **SEO 파일**: 사이트맵, 파비콘, 공유 이미지, 404 페이지.

모든 옵션은 [AGENTS.md](../../AGENTS.md)에 있습니다.

<a id="privacy"></a>

## 개인정보

- **사이트**에는 분석 도구가 없고 다른 사이트를 호출하지 않습니다. 예외는 직접 추가한 문의 양식 서비스나 YouTube 또는 Vimeo 동영상뿐입니다.
- **빌더**는 내 컴퓨터에서만 실행됩니다. "Get logo"처럼 그 일을 하는 버튼을 누를 때만 다른 사이트에 연결합니다.
- **AI는 선택 사항입니다.** 내 `claude` 또는 `codex` 프로그램이나 API 키를 쓰세요. 키는 내 컴퓨터에만 남고, 사이트에는 들어가지 않습니다.

자세한 내용은 [SECURITY.md](../../SECURITY.md)에 있습니다.

<a id="help-and-contributing"></a>

## 도움말과 기여하기

- 버그나 아이디어: [이슈 열기](../../../../issues/new/choose). 질문: [Discussions](../../../../discussions).
- 보안 문제: 이슈가 아니라 [SECURITY.md](../../SECURITY.md)를 따르세요.
- 기여하려면 [CONTRIBUTING.md](../../CONTRIBUTING.md)를 읽어 보세요. 모든 문서는 [문서 목차](../../docs/README.md)에 있습니다.

<a id="licence"></a>

## 라이선스

[MIT](../../LICENSE). 글꼴과 아트워크: [docs/assets.md](../../docs/assets.md).
