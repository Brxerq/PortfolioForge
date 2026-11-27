<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Seu próprio site de portfólio, a partir de um só arquivo de configuração. Grátis, de código aberto e privado.**<br>
Monte no editor no seu computador, ou deixe um agente de IA escrever. Hospede o site estático onde quiser.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · **Português** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Exemplo ao vivo][live-example] · [Temas](#themes) · [Início rápido](#quick-start) · [Coloque no ar](#put-it-online) · [README do GitHub](#github-profile-readme) · [Recursos](#features) · [Privacidade](#privacy) · [Ajuda](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Temas: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Idiomas: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![Sem rastreamento](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

O PortfolioForge cria o seu site de portfólio a partir de um só arquivo. Edite no editor no seu computador, exporte e coloque no ar de graça. Sem conta, sem servidor, sem rastreamento.

**Veja um de verdade:** [abra um portfólio ao vivo feito com o PortfolioForge][live-example].

[live-example]: https://hassaan.space

![O editor: seções à esquerda, pré-visualização ao vivo no meio, o formulário de perfil à direita](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## Temas

|                                                       Classic                                                        |                                                         Terminal                                                          |
| :------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------: |
|        ![Tema Classic, modo escuro, com o jogo de futebol no topo](../../docs/images/screenshots/classic.png)        | ![Tema Terminal, paleta Phosphor, modo escuro, com o jogo de corrida no topo](../../docs/images/screenshots/terminal.png) |
|                                                     **Midnight**                                                     |                                                         **Paper**                                                         |
|  ![Tema Midnight, paleta Ember, modo escuro, com a cena Crimson rooftops](../../docs/images/screenshots/forge.png)   |          ![Tema Paper, paleta Ivory, modo claro, com a cena Ink ronin](../../docs/images/screenshots/paper.png)           |
|                                                      **Studio**                                                      |                                                                                                                           |
| ![Tema Studio, paleta Poster, modo claro, com o jogo Poster chase no topo](../../docs/images/screenshots/studio.png) |                                                                                                                           |

O topo abre com um pequeno jogo que dá para jogar (Classic, Terminal, Studio) ou com uma cena panorâmica (Midnight, Paper). Cada captura mostra a pessoa de demonstração, Hassaan.

<a id="quick-start"></a>

## Início rápido

Você precisa do [Node.js](https://nodejs.org) 22.12 ou mais recente.

**Sem terminal:** clique em **Code**, depois em **Download ZIP**, e descompacte. Clique duas vezes em `start-windows.bat`, `start-mac.command` ou `start-linux.sh`. A primeira execução leva alguns minutos, e depois o editor abre no seu navegador. Problemas? Leia [Start without coding](../../docs/start-without-coding.md).

**Com terminal:** clone este repositório e rode:

```bash
corepack enable   # ou: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Abra `http://127.0.0.1:3200`. A primeira abertura pode levar até um minuto.

Para ver o site pronto como um visitante vê, rode `pnpm dev` e abra `http://127.0.0.1:3100`.

No editor, preencha cada seção e veja a página mudar ao lado. Você também pode pedir a um agente de programação como Claude Code ou Codex que monte o site: o [AGENTS.md](../../AGENTS.md) diz a ele o que fazer.

<a id="put-it-online"></a>

## Coloque no ar

Clique em **Export** no editor. Você recebe uma pasta que é um site pronto: arquivos simples, sem etapa de geração. Coloque em qualquer um destes, de graça:

- **GitHub Pages.** Envie a pasta para um novo repositório público do GitHub. Em **Settings**, **Pages**, defina **Source** como **GitHub Actions**. O workflow da pasta coloca o site no ar, e cada push o atualiza.
- **Vercel.** Coloque a pasta em um repositório do GitHub. Na Vercel, clique em **Add New**, **Project**, e importe. Mantenha o preset **Other**, sem comando de build, e clique em **Deploy**.
- **Netlify ou Cloudflare Pages.** Arraste a pasta para a página de upload deles.

Antes de exportar, defina o endereço do seu site no editor (Site, Web address): a geração é feita para esse endereço. O `DEPLOY.md` na pasta tem cada passo. Mais em [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="github-profile-readme"></a>

## README de perfil do GitHub

A exportação também pode criar um README para o seu perfil do GitHub, com cards animados no tema do seu site. O card de cabeçalho mostra o jogo ou a cena do seu topo.

|                                                                                                                                    Cabeçalho com jogo                                                                                                                                    |                                                                                                                                 Cabeçalho com cena                                                                                                                                 |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Card de cabeçalho Classic: uma partida de futebol em pixels sobre o nome" src="../../docs/images/github-readme/classic-football-light.svg"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Card de cabeçalho Midnight: uma cidade à noite com luz vermelha sobre o nome" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
|  <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Card de cabeçalho Terminal: um jogo da cobrinha sobre um prompt com o nome" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture>  |         <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Card de cabeçalho Paper: uma paisagem em tinta sobre o nome" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>          |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="O topo de um perfil real do GitHub com um README do PortfolioForge: o card de cabeçalho do jogo de futebol sobre o nome" src="../../docs/images/github-readme/profile-example-light.png"></picture>

Um perfil real feito com o PortfolioForge: [abra no GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="features"></a>

## Recursos

- **5 temas** com suas próprias paletas, fontes e layouts, no modo claro e escuro. Ou use duas cores suas.
- **22 tipos de seção**, de projetos e experiência a um blog, uma galeria e um vídeo.
- **9 pequenos jogos** para o topo, ou 16 cenas panorâmicas.
- **11 idiomas** para o editor e a página, inclusive da direita para a esquerda. Um site pode adicionar até mais 7.
- **Suas próprias imagens**: recortadas, reduzidas e sem dados da câmera no editor.
- **Uma pontuação** de 0 a 100 em conteúdo, SEO, acessibilidade e design, com correções.
- **IA opcional**: preencha a página a partir do seu currículo, edite qualquer parte ou traduza o site. Você vê cada mudança antes de aceitar.
- **Arquivos de SEO** feitos para você: sitemap, favicon, imagem de compartilhamento, página 404.

Todas as opções estão no [AGENTS.md](../../AGENTS.md).

<a id="privacy"></a>

## Privacidade

- **O site** não tem analytics e não chama nenhum outro site, exceto um serviço de formulário de contato ou um vídeo do YouTube ou Vimeo que você mesmo adiciona.
- **O editor** roda só no seu computador. Ele só contata outro site quando você clica em um botão para isso, como "Get logo".
- **A IA é opcional.** Use seu próprio programa `claude` ou `codex`, ou uma chave de API. A chave fica no seu computador, nunca no site.

Detalhes no [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## Ajuda e contribuições

- Um bug ou uma ideia: [abra uma issue](../../../../issues/new/choose). Uma pergunta: [Discussions](../../../../discussions).
- Um problema de segurança: siga o [SECURITY.md](../../SECURITY.md), não abra uma issue.
- Para contribuir, leia o [CONTRIBUTING.md](../../CONTRIBUTING.md). Toda a documentação está no [índice da documentação](../../docs/README.md).

<a id="licence"></a>

## Licença

[MIT](../../LICENSE). Fontes e ilustrações: [docs/assets.md](../../docs/assets.md).
