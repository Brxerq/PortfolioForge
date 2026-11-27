<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Seu próprio site de portfólio, a partir de um só arquivo de configuração. Grátis, de código aberto e privado.**<br>
Monte no editor no seu computador, ou deixe um agente de IA escrever. Hospede o site estático onde quiser.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · **Português** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Início rápido](#quick-start) · [Temas](#themes) · [README do GitHub](#github-profile-readme) · [Monte seu site](#make-your-site) · [Recursos](#features) · [Publicar](#put-it-online) · [Privacidade](#privacy) · [Ajuda](#help) · [Contribuir](#contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Temas: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Idiomas: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![Sem rastreamento](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

O PortfolioForge transforma um arquivo JSON, `apps/site/portfolio.config.json`, em um site de portfólio estático. Você preenche esse arquivo em um editor que roda no seu computador, à mão, ou com um agente de programação como Claude Code ou Codex. Depois você gera o site e hospeda os arquivos.

Ele serve para você se quer um portfólio que seja seu: arquivos simples, sem conta, sem servidor e sem banco de dados. Não existe versão hospedada. Você roda a partir de uma cópia deste repositório, então precisa do Node.js no seu computador.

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

Cada captura de tela mostra a pessoa de demonstração, Hassaan. Na configuração, Midnight tem o id `forge`. O topo da página pode abrir com um pequeno jogo (aqui Classic, Terminal e Studio) ou com uma cena panorâmica (aqui Midnight e Paper).

<a id="github-profile-readme"></a>

## README de perfil do GitHub

O editor também pode escrever um README para o seu perfil do GitHub. É Markdown para sua bio e seus links, mais cards SVG no tema do seu site: um cabeçalho, habilidades, números, empregos, projetos, e formação e certificados. O card de cabeçalho mostra a cena do seu topo. Sem cena, mostra um loop curto do jogo do seu topo.

|                                                                                                                                    Cabeçalho com jogo                                                                                                                                    |                                                                                                                                 Cabeçalho com cena                                                                                                                                 |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Card de cabeçalho Classic: uma partida de futebol em pixels sobre o nome" src="../../docs/images/github-readme/classic-football-light.svg"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Card de cabeçalho Midnight: uma cidade à noite com luz vermelha sobre o nome" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
|  <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Card de cabeçalho Terminal: um jogo da cobrinha sobre um prompt com o nome" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture>  |         <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Card de cabeçalho Paper: uma paisagem a nanquim sobre o nome" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>         |

- Cada card tem um arquivo claro e um escuro. O GitHub mostra o que combina com o tema do visitante.
- Os cards se movem só com CSS: sem scripts e sem links externos. Cada arquivo tem menos de 300 KB. O movimento para para visitantes que pedem movimento reduzido.
- Ligue ou desligue cada card e coloque-os em qualquer ordem. Adicione seus próprios blocos de texto, ou edite o Markdown à mão.
- Um card pode dizer coisas diferentes do seu site, e o README pode ter seu próprio design. O site nunca lê as configurações do README.

Para criar, clique em **Export** no editor e depois em **GitHub README**. Ele grava `README.md` e os cards em `github-profile/` na pasta de exportação. Coloque esses arquivos em um repositório com o mesmo nome do seu nome de usuário do GitHub.

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="O topo de um perfil real do GitHub, com o cartão de cabeçalho do jogo de futebol" src="../../docs/images/github-readme/profile-example-light.png"></picture>

Um perfil real com um README do PortfolioForge: [abra no GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="quick-start"></a>

## Início rápido

Você precisa do Node.js 22.12 ou mais recente. O PortfolioForge usa o pnpm 12.5.1.

**Sem terminal**

1. Nesta página, clique em **Code**, depois em **Download ZIP**, e descompacte.
2. Clique duas vezes no arquivo de início da pasta: `start-windows.bat`, `start-mac.command` ou `start-linux.sh`.

O arquivo de início verifica o Node.js. Se o pnpm estiver faltando, ele instala o pnpm para o computador inteiro e avisa antes. A primeira execução instala as dependências e leva alguns minutos. Depois o navegador abre o editor. Se algo falhar, leia [Start without coding](../../docs/start-without-coding.md).

**Com terminal**

Para instalar o pnpm, rode `corepack enable` se o seu Node.js incluir o Corepack, ou `npm install -g pnpm@12.5.1`. Depois clone este repositório e rode isto na pasta dele:

```bash
pnpm install
pnpm dev:builder
```

Abra `http://127.0.0.1:3200`. A primeira abertura pode levar até um minuto enquanto o editor compila. A aba fica em branco até lá.

<a id="make-your-site"></a>

## Monte seu site

Há três formas de editar a configuração. Você pode combiná-las.

**No editor.** Uma breve boas-vindas pede seu nome e título, e depois um tema. Você pode pular cada passo. Depois você edita cada seção em um formulário e vê a página mudar ao lado.

- O editor guarda seu rascunho no navegador. Clique em "Save to site" para gravá-lo na configuração.
- Clique em "Load from site" para ler a configuração de novo depois que você ou um agente mudou o arquivo.

**Com um agente de programação.** Abra o repositório no Claude Code ou no Codex e peça para ele montar seu portfólio. O [AGENTS.md](../../AGENTS.md) diz ao agente o que perguntar a você, qual arquivo editar e como verificá-lo.

**À mão.** Edite `apps/site/portfolio.config.json`.

- Cada campo e seus valores permitidos estão em `packages/schema/portfolio.config.schema.json`. Esse arquivo é gerado a partir de `packages/schema/src/config.ts`.
- `pnpm validate` verifica o arquivo. Ele lista cada problema com seu caminho e os valores permitidos.
- `pnpm format:config` grava o arquivo no formato padrão.

Para ver o site em si, como um visitante o recebe, rode `pnpm dev` e abra `http://127.0.0.1:3100`.

<a id="features"></a>

## Recursos

O [AGENTS.md](../../AGENTS.md) descreve cada opção por completo. Em resumo:

- **Visual.** Cada um dos 5 temas tem suas próprias paletas, fontes e layouts de seção, no modo claro e escuro. Você pode usar duas cores próprias no lugar de uma paleta: o tema mantém o texto legível (WCAG AA). Você pode deixar os visitantes trocarem para até 3 outros temas.
- **Seções.** 22 tipos: hero, about, socials, experience, projects, skills, education, activity, testimonials, clients, open source, showcase, writing, services, stats, certificates, contact, custom, gallery, highlights, blog e video. Adicione, oculte e reordene como quiser.
- **Blog.** Os posts ficam no próprio site. Cada post tem sua própria página, e `/blog/` lista todos, o mais novo primeiro.
- **Topo.** Uma cena panorâmica, ou até 4 dos 9 pequenos jogos como abas. Um jogo só carrega quando um visitante clica em Play.
- **Idiomas.** O editor e os textos próprios da página (navegação, nomes de seção, barra do jogo) vêm em 11 idiomas: inglês, árabe, espanhol, francês, alemão, português, russo, japonês, coreano, chinês simplificado e chinês tradicional. Um idioma da direita para a esquerda define a direção da página. Um site pode adicionar até mais 7 idiomas, cada um como sua própria página em `/<language>/`, com um menu de idiomas para os visitantes.
- **Imagens e vídeo.** O editor converte uma foto enviada para WebP, remove os dados da câmera e oferece um recorte. "Get logo" busca o ícone de uma empresa, e "Get screenshot" tira uma captura da página ao vivo de um projeto. Uma galeria, um projeto e a seção de vídeo também aceitam um MP4.
- **Contato.** Um formulário que envia para um serviço de formulários que você escolhe, ou abre o programa de e-mail do visitante. Você pode adicionar um download do currículo.
- **Nota.** Um número de 0 a 100 para conteúdo, SEO, acessibilidade e design, a partir de verificações que rodam no seu computador. Cada sugestão abre o campo dela.
- **Busca e compartilhamento.** A geração grava `robots.txt`, um manifesto web, um favicon, uma página 404 e `sitemap.xml` quando `site.url` está definido. A página tem um estilo de impressão. O editor cria um favicon e uma imagem de compartilhamento a partir das suas iniciais e das cores do tema.
- **Assistente de IA.** Opcional, e só no editor. "Fill from my CV" monta a página a partir de um arquivo PDF, Word, `.txt` ou `.md`. "Edit with AI" muda uma parte, ou um item de uma lista. "Translate" traduz todo o texto da página. Você vê cada mudança antes de aceitar.
- **Exportar.** O botão Export grava uma pasta ou um zip prontos para hospedar. Ele também pode gravar um [README de perfil do GitHub](#github-profile-readme).

O movimento para para visitantes que pedem movimento reduzido.

<a id="put-it-online"></a>

## Coloque no ar

A geração cria arquivos estáticos simples, então qualquer hospedagem estática funciona. O GitHub Pages é grátis e este repositório tem um workflow para ele, `.github/workflows/pages.yml`. Ele gera e publica o site a cada push para `main`.

1. Clique em "Save to site" no editor.
2. Coloque o repositório na sua própria conta do GitHub: faça um fork, ou envie sua cópia para um repositório novo.
3. No repositório, abra **Settings**, depois **Pages**, e defina **Source** como **GitHub Actions**. Em um fork, ative também os workflows na aba **Actions**.
4. Faça push para `main` e espere a execução ficar verde. A página da execução mostra o endereço do seu site.
5. Coloque esse endereço em `site.url` na configuração e faça push de novo. O sitemap e as prévias de compartilhamento precisam dele.

[Deploy to GitHub Pages](../../docs/deploy-github-pages.md) tem os detalhes, um domínio próprio e o que fazer quando uma execução falha.

**Sem etapa de geração.** Defina `site.url` primeiro e depois clique em Export no editor. A exportação gera o site para o caminho desse endereço. A pasta que ela grava é um repositório pronto com o site gerado, um workflow do Pages e o `DEPLOY.md`, que lista os passos.

**Em outra hospedagem.** Rode `pnpm build:site` e envie `apps/site/out`. O site é gerado para a raiz de um domínio. Para um subcaminho, defina `PAGES_BASE_PATH` com ele, por exemplo `PAGES_BASE_PATH=my-repo`.

<a id="privacy"></a>

## Privacidade

**Seu site.** Sem analytics e sem requisições a terceiros, com duas exceções que você escolhe:

- O formulário de contato, quando você define `form.action`: um POST para esse endereço quando um visitante clica em Send.
- Um vídeo do YouTube ou do Vimeo, quando você adiciona um: o player só carrega depois que um visitante clica em Play.

**O editor.** Ele roda no seu computador e escuta só em `127.0.0.1`, então outros computadores da rede não conseguem acessá-lo. Ele só contata outro site quando você clica em um botão:

- "Get logo": o site da empresa que você digitou.
- "Get screenshot": o link do projeto que você digitou, e o que essa página carrega.
- "Get from GitHub": github.com, com o nome de usuário que você digitou.
- Um botão de IA: o provedor que você conectou. A linha abaixo do botão diz o que é enviado.

**IA.** O site gerado nunca chama uma IA. No editor você pode conectar uma de duas formas:

- Seu próprio programa `claude` (Claude Code) ou `codex` (experimental). Ele roda com o seu próprio login e o seu plano. Se o seu plano permite o uso a partir de outro app é regra do provedor: confira os termos dele.
- Uma chave de API da Anthropic, OpenAI, Gemini ou de um serviço compatível com OpenAI. A chave fica salva em `.portfolioforge.local.json` na raiz do repositório (ignorado pelo git), nunca no navegador nem no site.

O [SECURITY.md](../../SECURITY.md) explica como os dois programas são restringidos e o que ainda não foi verificado à mão.

**Telemetria do Next.js.** O Next.js roda o editor e o servidor de desenvolvimento, e pode enviar dados de uso anônimos para a Vercel. Este repositório desliga isso nos arquivos de início e nas duas gerações. Sobra um caso: `pnpm dev` ou `pnpm dev:builder` digitados em um terminal ainda podem enviar dados de uso. O [SECURITY.md](../../SECURITY.md) tem o comando que desliga isso também. O site gerado não tem telemetria.

<a id="help"></a>

## Ajuda

- Um bug ou uma ideia: [abra uma issue](../../../../issues/new/choose).
- Uma pergunta: [Discussions](../../../../discussions).
- Um problema de segurança: não abra uma issue. Siga o [SECURITY.md](../../SECURITY.md).
- Mais guias e referência: o [índice da documentação](../../docs/README.md).

<a id="contributing"></a>

## Contribuir

Leia primeiro o [CONTRIBUTING.md](../../CONTRIBUTING.md) e o [Código de conduta](../../CODE_OF_CONDUCT.md). O CONTRIBUTING.md lista as verificações que toda mudança precisa passar. O [AGENTS.md](../../AGENTS.md) tem receitas passo a passo para um novo tipo de seção, variante, tema, imagem embutida ou jogo. O trabalho planejado está no [roadmap](../../docs/ROADMAP.md), e as mudanças no [changelog](../../CHANGELOG.md).

<details>
<summary>Estrutura do repositório</summary>

- `apps/site`: o site, gerado a partir da configuração.
- `apps/builder`: o editor local.
- `packages/schema`: o schema da configuração e seu JSON Schema.
- `packages/sections`: uma pasta por tipo de seção.
- `packages/themes`: os temas e suas paletas.
- `packages/engine`: transforma uma configuração em uma página, e as imagens embutidas.
- `packages/decor`: moldura, grade e outras decorações da página.
- `packages/ui`: controles de formulário para o editor.
- `packages/export`: os arquivos extras da exportação e o README de perfil do GitHub.
- `packages/demo-data`: a pessoa de demonstração, Hassaan.

</details>

<a id="licence"></a>

## Licença

[MIT](../../LICENSE). As fontes e as artes têm suas próprias entradas em [docs/assets.md](../../docs/assets.md).
