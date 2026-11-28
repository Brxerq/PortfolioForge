<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Seu próprio site de portfólio, a partir de um só arquivo de configuração. Grátis, de código aberto e privado.**<br>
Monte no editor no seu computador, ou deixe um agente de IA escrever. Coloque no ar de graça com um clique.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · **Português** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Exemplo ao vivo][live-example] · [Início rápido](#quick-start) · [Coloque no ar](#put-it-online) · [Agentes de IA](#build-it-with-claude-code-or-codex) · [Recursos](#features) · [Perguntas frequentes](#faq) · [Ajuda](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Temas: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Idiomas: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![Sem rastreamento](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

O PortfolioForge cria o seu site de portfólio a partir de um só arquivo. Você preenche um editor que roda no seu próprio computador e vê a página mudar enquanto digita. Depois, um botão coloca o site no ar de graça.

- **Para:** desenvolvedores, designers, estudantes e qualquer pessoa que queira um site pessoal sem pagar por um criador de sites.
- **Você recebe:** um site estático rápido (HTML, CSS e imagens simples), com arquivos de SEO, uma página 404 e um README de perfil do GitHub.
- **Você não precisa de:** uma conta conosco, um servidor, um domínio ou saber programar. A IA é opcional.

**Veja um de verdade:** [abra um portfólio ao vivo feito com o PortfolioForge][live-example].

[live-example]: https://hassaan.space

![O editor: seções à esquerda, pré-visualização ao vivo no meio, o formulário de perfil à direita](../../docs/images/screenshots/builder.png)

<a id="how-it-works"></a>

## Como funciona

1. **Inicie o editor** no seu computador. Ele abre no seu navegador.
2. **Preencha seus dados.** Escolha um tema, adicione seu trabalho, seus projetos e suas imagens. Tudo vai para um só arquivo, `apps/site/portfolio.config.json`.
3. **Clique em Exportar, depois em Publicar no GitHub Pages ou Publicar na Vercel.** Seu site fica no ar um ou dois minutos depois.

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

<a id="requirements"></a>

### Requisitos

| Você precisa de                                     | Para                     | Como obter                                    |
| --------------------------------------------------- | ------------------------ | --------------------------------------------- |
| [Node.js](https://nodejs.org) 22.12 ou mais recente | Tudo                     | Instale a versão **LTS**                      |
| [Git](https://git-scm.com)                          | Publicar no GitHub Pages | Instale uma vez                               |
| [GitHub CLI](https://cli.github.com) (`gh`)         | Publicar no GitHub Pages | Instale e depois rode `gh auth login` uma vez |
| Uma conta grátis no [GitHub](https://github.com)    | Publicar no GitHub Pages | Cadastre-se                                   |
| Uma conta grátis na [Vercel](https://vercel.com)    | Publicar na Vercel       | Cadastre-se e depois crie uma chave           |

Você só precisa do Node.js para criar o site. O resto é para publicar com um clique: Git, GitHub CLI e GitHub para o GitHub Pages, ou só uma conta na Vercel para a Vercel.

### Opção 1: sem terminal

1. Clique no botão verde **Code** desta página, depois em **Download ZIP**.
2. Descompacte.
3. Clique duas vezes no arquivo de início do seu computador: `start-windows.bat`, `start-mac.command` ou `start-linux.sh`.
4. Espere. A primeira execução instala o que o editor precisa e leva alguns minutos.
5. O editor abre no seu navegador em `http://127.0.0.1:3200`. Deixe a janela preta aberta enquanto trabalha.

Problemas? Leia [Start without coding](../../docs/start-without-coding.md).

### Opção 2: com terminal

Clone este repositório (copie o endereço no botão verde **Code**), depois rode:

```bash
cd PortfolioForge
corepack enable   # ou: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Abra `http://127.0.0.1:3200`. A primeira abertura pode levar até um minuto.

### Monte sua página

1. Na tela de boas-vindas, digite seu nome e seu título, depois escolha um tema. Você pode mudar os dois depois.
2. Clique em uma parte à esquerda, como **Perfil** ou uma seção, e preencha o formulário à direita.
3. Troque os dados da pessoa de demonstração pelos seus. **Nota** mostra o que ainda falta.
4. Clique em **Salvar no site**. Isso grava suas mudanças em `apps/site/portfolio.config.json`.

Para ver o site pronto como um visitante vê, rode `pnpm dev` e abra `http://127.0.0.1:3100`.

<a id="put-it-online"></a>

## Coloque no ar

### Um clique: Publicar no GitHub Pages (recomendado)

1. Instale o Git e o GitHub CLI (veja os [Requisitos](#requirements)).
2. Em um terminal, rode `gh auth login` uma vez e siga os passos.
3. No editor, clique em **Exportar**, depois em **Publicar no GitHub Pages**.
4. Digite um nome para o repositório, por exemplo `portfolio`. A janela mostra o endereço do seu site.
5. Clique em **Publicar**.

O editor define o endereço do seu site, gera o site, cria um repositório público na sua conta, ativa o GitHub Pages e envia os arquivos. O site fica no ar cerca de um minuto depois. Depois de uma mudança, clique em **Publicar** de novo.

> [!NOTE]
> O editor usa o próprio login do GitHub CLI. Ele lê só o seu nome de usuário e o seu id do GitHub. Ele nunca lê nem guarda um token, e nunca faz force push.

### Um clique: Publicar na Vercel (sem GitHub)

1. Cadastre-se em [vercel.com](https://vercel.com). O plano grátis Hobby é para sites pessoais, não comerciais.
2. Crie uma chave em [vercel.com/account/tokens](https://vercel.com/account/tokens).
3. No editor, clique em **Exportar**, depois em **Publicar na Vercel**. Cole a chave e clique em **Salvar chave**.
4. Digite um nome de projeto, por exemplo `portfolio`, e clique em **Publicar**.

O editor cria o projeto na sua conta da Vercel, define o endereço do seu site para ele, gera o site e envia só os arquivos do site. O site fica no ar em um endereço como `https://portfolio.vercel.app` um ou dois minutos depois. Depois de uma mudança, clique em **Publicar** de novo.

> [!NOTE]
> A chave fica em `.portfolioforge.local.json` no seu computador e vai só para a Vercel. A Vercel recebe só o site pronto, não o seu arquivo de configuração nem o editor, então guarde sua própria cópia de `apps/site/portfolio.config.json` e `apps/site/public/uploads`.

### Manualmente

Clique em **Exportar** no editor. Você recebe uma pasta que é um site pronto: arquivos simples, sem etapa de geração. O `DEPLOY.md` na pasta tem cada passo.

- **GitHub Pages.** Envie a pasta para um novo repositório público. Em **Settings**, **Pages**, defina **Source** como **GitHub Actions**.
- **Vercel.** Coloque a pasta em um repositório do GitHub. Na Vercel, importe com o preset **Other** e sem comando de build.
- **Netlify ou Cloudflare Pages.** Arraste a pasta para a página de upload deles.

Antes de exportar manualmente, defina o endereço do seu site no editor (**Site**, **Endereço web**). A geração é feita para esse endereço. Mais em [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="build-it-with-claude-code-or-codex"></a>

## Monte com Claude Code ou Codex

Um agente de programação com IA pode montar a página para você. O [AGENTS.md](../../AGENTS.md) diz ao agente o que fazer. Ele pede seus dados, edita só o arquivo de configuração e confere com `pnpm validate`.

1. Abra esta pasta no [Claude Code](https://claude.com/claude-code) ou no [Codex](https://openai.com/codex).
2. Peça, por exemplo:

```text
Monte meu portfólio. Peça meus dados primeiro. Use o tema Terminal.
```

```text
Aqui está meu currículo em texto. Preencha meu portfólio com ele, depois rode pnpm validate.
```

```text
Inicie o site e me mostre.
```

O agente não inventa fatos sobre você: ele pergunta. Para colocar o site no ar, use **Publicar no GitHub Pages** ou **Publicar na Vercel** no editor.

Os botões de IA do próprio editor ("Preencher com meu CV", "Editar com IA", "Traduzir") também podem usar o seu programa `claude` ou `codex` instalado, ou uma chave de API. Você vê cada mudança antes de aceitar.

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

Para usar, clique em **Exportar**, depois em **README do GitHub**. Os arquivos vão para `github-profile/` na pasta de exportação. Coloque-os em um repositório público com o mesmo nome do seu usuário do GitHub.

<a id="features"></a>

## Recursos

- **5 temas** com suas próprias paletas, fontes e layouts, no modo claro e escuro. Ou use duas cores suas.
- **22 tipos de seção**, de projetos e experiência a um blog, uma galeria e um vídeo.
- **9 pequenos jogos** para o topo, ou 20 cenas panorâmicas.
- **11 idiomas** para o editor e a página, inclusive da direita para a esquerda. Um site pode adicionar até mais 7.
- **Suas próprias imagens**: recortadas, reduzidas e sem dados da câmera no editor.
- **Uma nota** de 0 a 100 em conteúdo, SEO, acessibilidade e design, com correções.
- **IA opcional**: preencha a página a partir do seu currículo, edite qualquer parte ou traduza o site.
- **Arquivos de SEO** feitos para você: sitemap, favicon, imagem de compartilhamento, página 404.
- **Publicação com um clique** no GitHub Pages, de graça.

Todas as opções estão no [AGENTS.md](../../AGENTS.md).

<a id="faq"></a>

## Perguntas frequentes

<details>
<summary><b>É grátis?</b></summary>

Sim. O PortfolioForge é grátis e de código aberto ([MIT](../../LICENSE)). O GitHub Pages hospeda de graça o site de um repositório público.

</details>

<details>
<summary><b>Preciso saber programar?</b></summary>

Não. Baixe o ZIP, clique duas vezes no arquivo de início e preencha os formulários. Veja [Start without coding](../../docs/start-without-coding.md).

</details>

<details>
<summary><b>Preciso de IA ou de uma chave de API?</b></summary>

Não. Todas as partes funcionam sem IA. A IA só ajuda você a escrever e editar texto mais rápido.

</details>

<details>
<summary><b>Posso usar meu próprio domínio?</b></summary>

Sim, manualmente. Defina o seu domínio como endereço web no editor (**Site**), clique em **Exportar** e envie a pasta. Depois siga "Your own domain" em [Deploy to GitHub Pages](../../docs/deploy-github-pages.md). **Publicar** com um clique gera só para o endereço `github.io`.

</details>

<details>
<summary><b>Como mudo meu site depois?</b></summary>

Inicie o editor de novo, faça a mudança e clique em **Publicar** de novo. Seus dados ficam em `apps/site/portfolio.config.json`.

</details>

<details>
<summary><b>Posso adicionar minha própria foto?</b></summary>

Sim. Use "Enviar uma imagem" em um campo de imagem no editor, depois clique em **Salvar no site**. O editor recorta, reduz e remove os dados da câmera.

</details>

<details>
<summary><b>Meus dados saem do meu computador?</b></summary>

Só quando você clica em um botão para isso, como **Publicar**, "Buscar logo" ou um botão de IA. A linha abaixo de cada botão de IA diz o que ele envia. Veja [Privacidade](#privacy).

</details>

<a id="troubleshooting"></a>

## Solução de problemas

| Problema                                                                   | Solução                                                                                                |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| "Node.js is missing or too old"                                            | Instale a versão LTS em [nodejs.org](https://nodejs.org), depois comece de novo.                       |
| "Port 3200 is already in use"                                              | O editor pode já estar rodando: abra `http://127.0.0.1:3200`. Ou feche o outro programa.               |
| A aba do navegador fica em branco                                          | Espere. A primeira abertura pode levar até um minuto enquanto o editor compila.                        |
| Publicar diz que o gh "não está instalado" ou "não está conectado"         | Instale o [GitHub CLI](https://cli.github.com), rode `gh auth login`, depois tente de novo.            |
| Publicar diz que o seu login do gh "não pode alterar arquivos de workflow" | Rode `gh auth refresh -s workflow`, depois tente de novo.                                              |
| Publicar na Vercel diz que a Vercel "não aceitou esta chave"               | Crie uma nova chave em [vercel.com/account/tokens](https://vercel.com/account/tokens) e salve de novo. |
| `pnpm validate` lista problemas                                            | Cada linha dá o caminho e os valores permitidos. Corrija cada um.                                      |

Avisos do Windows e do Mac ao abrir um arquivo de início: veja [Start without coding](../../docs/start-without-coding.md).

<a id="privacy"></a>

## Privacidade

- **O site** não tem analytics e não chama nenhum outro site, exceto um serviço de formulário de contato ou um vídeo do YouTube ou Vimeo que você mesmo adiciona.
- **O editor** roda só no seu computador. Ele só contata outro site quando você clica em um botão para isso, como "Buscar logo" ou **Publicar**.
- **A IA é opcional.** Use seu próprio programa `claude` ou `codex`, ou uma chave de API. A chave fica no seu computador, nunca no site.

Detalhes no [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## Ajuda e contribuições

- Um bug ou uma ideia: [abra uma issue](../../../../issues/new/choose). Uma pergunta: [Discussions](../../../../discussions).
- Um problema de segurança: siga o [SECURITY.md](../../SECURITY.md), não abra uma issue.
- Para contribuir, leia o [CONTRIBUTING.md](../../CONTRIBUTING.md) e o [Código de Conduta](../../CODE_OF_CONDUCT.md).
- Toda a documentação está no [índice da documentação](../../docs/README.md).

<a id="licence"></a>

## Licença

[MIT](../../LICENSE). Fontes e ilustrações: [docs/assets.md](../../docs/assets.md).
