<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**Seu próprio site de portfólio, a partir de um só arquivo de configuração. Grátis, de código aberto e privado.**<br>
Monte no editor no seu computador, ou deixe um agente de IA escrever. Hospede o site estático onde quiser.

[English](README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · **Português** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Início rápido](#quick-start) · [Temas](#themes) · [Recursos](#features) · [Privacidade](#privacy) · [Publicar](#build-and-deploy) · [Ajuda](#help) · [Contribuir](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)

</div>

![O editor: seções à esquerda, pré-visualização ao vivo no meio, o formulário de perfil à direita](docs/screenshots/builder.png)

## Por que PortfolioForge

- **Um arquivo é o site inteiro.** Tudo fica em `apps/site/portfolio.config.json`. `pnpm validate` verifica o arquivo e aponta cada problema.
- **Um editor no seu computador.** Pré-visualização ao vivo, desfazer, arrastar para reordenar, suas próprias imagens e uma nota com sugestões que você pode corrigir.
- **5 temas, 22 tipos de seção.** Classic, Terminal, Midnight, Paper e Studio, cada um com suas próprias paletas, fontes e layouts, no modo claro e escuro.
- **11 idiomas.** O editor e os textos da página vêm em 11 idiomas, incluindo os da direita para a esquerda. Um site pode adicionar até mais 7 idiomas próprios.
- **IA se você quiser.** Preencha a página a partir do seu currículo, edite qualquer parte com IA ou traduza o site inteiro. Use seu próprio programa `claude` ou `codex`, ou uma chave de API. O site gerado nunca chama uma IA.
- **Sem rastreamento, sem conta, sem cobrança.** O site é estático e não tem analytics. O GitHub Pages hospeda de graça.
- **Extras.** 9 jogos jogáveis no topo da página, um blog com páginas próprias, galerias, um vídeo de apresentação e um README de perfil do GitHub com cards no seu tema.

<a id="themes"></a>

## Temas

|                                 Classic                                 |                                   Terminal                                    |
| :---------------------------------------------------------------------: | :---------------------------------------------------------------------------: |
|       ![Tema Classic, modo escuro](docs/screenshots/classic.png)        | ![Tema Terminal, paleta Phosphor, modo escuro](docs/screenshots/terminal.png) |
|                              **Midnight**                               |                                   **Paper**                                   |
| ![Tema Midnight, paleta Ember, modo escuro](docs/screenshots/forge.png) |      ![Tema Paper, paleta Ivory, modo claro](docs/screenshots/paper.png)      |
|                               **Studio**                                |                                                                               |
| ![Tema Studio, paleta Poster, modo claro](docs/screenshots/studio.png)  |                                                                               |

Você pode deixar os visitantes trocarem para até 3 outros temas, e entre claro e escuro. Cada captura de tela mostra a pessoa de demonstração, Hassaan.

<a id="quick-start"></a>

## Início rápido

Você precisa do Node 22.12 ou mais recente e do pnpm 12.5.1. Para instalar o pnpm, rode `corepack enable` se o seu Node incluir o Corepack, ou `npm install -g pnpm@12.5.1`.

1. Clone ou baixe este repositório.
2. Na pasta dele, rode:

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. Abra `http://127.0.0.1:3200` no navegador. A primeira abertura pode levar até um minuto enquanto o editor compila; a aba fica em branco até lá.
4. Uma breve boas-vindas pede seu nome e título (ou seu currículo, com uma IA conectada) e depois um tema. Você pode pular cada passo.
5. Clique em "Save to site" (Salvar no site) para gravar sua página na configuração. "Load from site" lê o arquivo de novo depois que você o edita à mão.

Para ver o site em si, rode `pnpm dev` e abra `http://127.0.0.1:3100`. Não programa? Leia [Start without coding](docs/start-without-coding.md).

<a id="features"></a>

## Recursos

**Montar**

- Comece pelo seu nome e título, e depois escolha um tema.
- Edite cada seção com pré-visualização ao vivo. Envie suas próprias imagens (com recorte) e vídeos.
- Pegue logos de empresas e capturas de tela de projetos com um botão.
- Crie um favicon e uma imagem de compartilhamento a partir das suas iniciais e das cores do tema.
- Adicione até 4 jogos ao topo da página como abas, e escolha um efeito para a troca entre claro e escuro.

**Verificar**

- Uma nota de 0 a 100 para conteúdo, SEO, acessibilidade e design, com uma correção para cada sugestão.
- Uma lista do que ainda falta na sua página.

**Com uma IA (opcional)**

- Preencha a página inteira a partir do seu currículo (PDF, Word, `.txt` ou `.md`).
- Edite com IA qualquer parte, ou um único item de uma lista.
- Traduza o site inteiro para outro idioma.
- Você vê cada mudança primeiro, e aceita ou rejeita.

**Idiomas**

- Use o editor em inglês, árabe, espanhol, francês, alemão, português, russo, japonês, coreano, chinês simplificado ou chinês tradicional.
- Defina o idioma próprio do site. Árabe, urdu, persa e hebraico são lidos da direita para a esquerda.

**Publicar**

- Exporte uma pasta ou um zip prontos para hospedar, com `DEPLOY.md` e um workflow do GitHub Pages.
- Exporte um README de perfil do GitHub com cards de imagem no seu tema.

<a id="privacy"></a>

## Privacidade

**Seu site.** Sem analytics e sem requisições a terceiros, com duas exceções que você escolhe:

- O formulário de contato, quando você define `form.action`: um POST para esse endereço quando um visitante clica em Enviar.
- Um vídeo do YouTube ou do Vimeo, quando você adiciona um: o player só carrega depois que um visitante clica em Play.

**O editor.** Ele roda no seu computador e escuta só em `127.0.0.1`. Ele só acessa outro site quando você clica em um botão:

- "Get logo": o site da empresa que você digitou.
- "Get screenshot": o link do projeto que você digitou, e o que essa página carrega.
- "Get from GitHub": github.com, com o nome de usuário que você digitou.
- Um botão de IA: o provedor que você conectou. A linha embaixo do botão diz o que é enviado.

**IA.** É opcional, e o site gerado nunca chama uma IA. Você pode conectar uma de duas formas:

- Seu próprio programa `claude` (Claude Code) ou `codex` (experimental). Ele roda com seu próprio login e plano. Se o seu plano permite uso a partir de outro app é regra do provedor: confira os termos dele.
- Uma chave de API da Anthropic, OpenAI, Gemini ou de um serviço compatível com a OpenAI. A chave fica salva em `.portfolioforge.local.json` na raiz do repositório (no gitignore), nunca no navegador nem no site.

[SECURITY.md](SECURITY.md) explica como os dois programas são restringidos e o que ainda não foi verificado à mão.

**Telemetria do Next.js.** O Next.js roda o editor e o servidor de desenvolvimento, e pode enviar dados de uso anônimos. Este repositório desliga isso, com um caso restante: `pnpm dev` ou `pnpm dev:builder` digitados em um terminal ainda podem enviar dados de uso. [SECURITY.md](SECURITY.md) tem o comando que desliga isso também.

## Outras formas de editar

**Com um agente de IA.** Peça ao Claude Code ou ao Codex para montar seu portfólio. [AGENTS.md](AGENTS.md) diz a ele o que perguntar a você e como editar e verificar a configuração.

**À mão.** Edite `apps/site/portfolio.config.json`.

- Cada campo e seus valores permitidos: `packages/schema/portfolio.config.schema.json` (gerado) e `packages/schema/src/config.ts`.
- Verifique o arquivo: `pnpm validate`. Ele aponta o caminho de cada problema e os valores permitidos.
- Organize o arquivo: `pnpm format:config`.

<a id="build-and-deploy"></a>

## Gerar e publicar

```bash
pnpm build:site
```

O site estático fica em `apps/site/out`. Para colocá-lo no ar de graça, veja [Deploy to GitHub Pages](docs/deploy-github-pages.md), ou clique em Export no editor.

<a id="help"></a>

## Ajuda

- Um bug ou uma ideia: [abra uma issue](../../issues/new/choose).
- Uma pergunta: [Discussions](../../discussions).
- Um problema de segurança: não abra uma issue. Siga o [SECURITY.md](SECURITY.md).

<a id="contributing"></a>

## Contribuir

Leia o [CONTRIBUTING.md](CONTRIBUTING.md) e o [Código de Conduta](CODE_OF_CONDUCT.md). O trabalho planejado está no [roadmap](docs/ROADMAP.md), e as mudanças estão no [changelog](CHANGELOG.md).

<details>
<summary>Estrutura do repositório</summary>

- `apps/site`: o site, gerado a partir da configuração.
- `apps/builder`: o editor local.
- `packages/schema`: o schema da configuração e seu JSON Schema.
- `packages/sections`: uma pasta por tipo de seção.
- `packages/themes`: temas e paletas: Classic, Terminal, Midnight (id `forge`), Paper e Studio.
- `packages/engine`: transforma uma configuração em uma página, e as imagens embutidas.
- `packages/decor`: moldura, grade e outras decorações da página.
- `packages/ui`: controles de formulário do editor.
- `packages/export`: os arquivos extras da exportação e o README de perfil do GitHub.
- `packages/demo-data`: a pessoa de demonstração, Hassaan.

</details>

## Licença

[MIT](LICENSE). Fontes e ilustrações têm suas próprias entradas em [docs/assets.md](docs/assets.md).
