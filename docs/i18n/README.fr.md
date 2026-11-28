<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Votre propre site portfolio, à partir d'un seul fichier de configuration. Gratuit, open source et privé.**<br>
Créez-le dans un éditeur sur votre ordinateur, ou laissez un agent d'IA l'écrire. Mettez-le en ligne gratuitement en un clic.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · **Français** · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Exemple en ligne][live-example] · [Démarrage rapide](#quick-start) · [Mettre en ligne](#put-it-online) · [Agents d'IA](#build-it-with-claude-code-or-codex) · [Fonctions](#features) · [FAQ](#faq) · [Aide](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge crée votre site portfolio à partir d'un seul fichier. Vous remplissez un éditeur qui tourne sur votre propre ordinateur, et vous voyez la page changer pendant que vous tapez. Ensuite, un bouton met le site en ligne gratuitement.

- **Pour :** les développeurs, les designers, les étudiants et toute personne qui veut un site personnel sans payer un créateur de sites.
- **Vous obtenez :** un site statique rapide (du HTML, du CSS et des images, tout simplement), avec des fichiers SEO, une page 404 et un README de profil GitHub.
- **Vous n'avez pas besoin :** d'un compte chez nous, d'un serveur, d'un nom de domaine ni de savoir coder. L'IA est facultative.

**Voir un vrai site :** [ouvrir un portfolio en ligne fait avec PortfolioForge][live-example].

[live-example]: https://hassaan.space

![L'éditeur : les sections à gauche, l'aperçu en direct au milieu, le formulaire Profil à droite](../../docs/images/screenshots/builder.png)

<a id="how-it-works"></a>

## Comment ça marche

1. **Lancez l'éditeur** sur votre ordinateur. Il s'ouvre dans votre navigateur.
2. **Remplissez vos informations.** Choisissez un thème, ajoutez votre parcours, vos projets et vos images. Tout va dans un seul fichier, `apps/site/portfolio.config.json`.
3. **Appuyez sur Exporter, puis sur Publier sur GitHub Pages ou Publier sur Vercel.** Votre site est en ligne une ou deux minutes plus tard.

<a id="themes"></a>

## Thèmes

|                                                           Classic                                                            |                                                           Terminal                                                            |
| :--------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------: |
|        ![Thème Classic, mode sombre, avec le jeu de football dans le hero](../../docs/images/screenshots/classic.png)        | ![Thème Terminal, palette Phosphor, mode sombre, avec le jeu runner dans le hero](../../docs/images/screenshots/terminal.png) |
|                                                         **Midnight**                                                         |                                                           **Paper**                                                           |
|    ![Thème Midnight, palette Ember, mode sombre, avec la scène Crimson rooftops](../../docs/images/screenshots/forge.png)    |          ![Thème Paper, palette Ivory, mode clair, avec la scène Ink ronin](../../docs/images/screenshots/paper.png)          |
|                                                          **Studio**                                                          |                                                                                                                               |
| ![Thème Studio, palette Poster, mode clair, avec le jeu Poster chase dans le hero](../../docs/images/screenshots/studio.png) |                                                                                                                               |

Le hero s'ouvre sur un petit jeu auquel vous pouvez jouer (Classic, Terminal, Studio) ou sur une scène panoramique (Midnight, Paper). Chaque capture d'écran montre la personne de démonstration, Hassaan.

<a id="quick-start"></a>

## Démarrage rapide

<a id="requirements"></a>

### Prérequis

| Il vous faut                                       | Pour                     | Comment l'obtenir                                  |
| -------------------------------------------------- | ------------------------ | -------------------------------------------------- |
| [Node.js](https://nodejs.org) 22.12 ou plus récent | Tout                     | Installez la version **LTS**                       |
| [Git](https://git-scm.com)                         | Publier sur GitHub Pages | Installez-le une fois                              |
| [GitHub CLI](https://cli.github.com) (`gh`)        | Publier sur GitHub Pages | Installez-le, puis lancez `gh auth login` une fois |
| Un compte [GitHub](https://github.com) gratuit     | Publier sur GitHub Pages | Inscrivez-vous                                     |
| Un compte [Vercel](https://vercel.com) gratuit     | Publier sur Vercel       | Inscrivez-vous, puis créez une clé                 |

Pour créer le site, il vous faut seulement Node.js. Le reste sert à la publication en un clic : Git, la GitHub CLI et GitHub pour GitHub Pages, ou seulement un compte Vercel pour Vercel.

### Option 1 : sans terminal

1. Cliquez sur le bouton vert **Code** de cette page, puis sur **Download ZIP**.
2. Décompressez le fichier.
3. Double-cliquez sur le fichier de démarrage de votre ordinateur : `start-windows.bat`, `start-mac.command` ou `start-linux.sh`.
4. Patientez. Le premier lancement installe ce dont l'éditeur a besoin et prend quelques minutes.
5. L'éditeur s'ouvre dans votre navigateur à l'adresse `http://127.0.0.1:3200`. Gardez la fenêtre noire ouverte pendant que vous travaillez.

Un problème ? Lisez [Start without coding](../../docs/start-without-coding.md).

### Option 2 : avec un terminal

Clonez ce dépôt (copiez son adresse depuis le bouton vert **Code**), puis lancez :

```bash
cd PortfolioForge
corepack enable   # ou : npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Ouvrez `http://127.0.0.1:3200`. Le premier chargement peut prendre jusqu'à une minute.

### Créer votre page

1. Sur l'écran d'accueil, tapez votre nom et votre accroche, puis choisissez un thème. Vous pourrez changer les deux plus tard.
2. Cliquez sur une partie à gauche, comme **Profil** ou une section, et remplissez le formulaire à droite.
3. Remplacez les informations de la personne de démonstration par les vôtres. **Score** liste ce qui manque encore.
4. Appuyez sur **Enregistrer dans le site**. Vos changements sont écrits dans `apps/site/portfolio.config.json`.

Pour voir le site fini comme un visiteur, lancez `pnpm dev` et ouvrez `http://127.0.0.1:3100`.

<a id="put-it-online"></a>

## Mettre en ligne

### En un clic : Publier sur GitHub Pages (recommandé)

1. Installez Git et la GitHub CLI (voir [Prérequis](#requirements)).
2. Dans un terminal, lancez `gh auth login` une fois et suivez les étapes.
3. Dans l'éditeur, appuyez sur **Exporter**, puis sur **Publier sur GitHub Pages**.
4. Tapez un nom pour le dépôt, par exemple `portfolio`. La fenêtre montre l'adresse de votre site.
5. Appuyez sur **Publier**.

L'éditeur règle l'adresse de votre site, construit le site, crée un dépôt public sur votre compte, active GitHub Pages et envoie les fichiers. Le site est en ligne environ une minute plus tard. Après un changement, appuyez de nouveau sur **Publier**.

> [!NOTE]
> L'éditeur utilise la connexion de la GitHub CLI elle-même. Il lit seulement votre nom d'utilisateur et votre identifiant GitHub. Il ne lit et ne garde jamais de jeton, et il ne fait jamais de push forcé.

### En un clic : Publier sur Vercel (sans GitHub)

1. Inscrivez-vous sur [vercel.com](https://vercel.com). L'offre gratuite Hobby est pour les sites personnels, non commerciaux.
2. Créez une clé sur [vercel.com/account/tokens](https://vercel.com/account/tokens).
3. Dans l'éditeur, appuyez sur **Exporter**, puis sur **Publier sur Vercel**. Collez la clé et appuyez sur **Enregistrer la clé**.
4. Tapez un nom de projet, par exemple `portfolio`, et appuyez sur **Publier**.

L'éditeur crée le projet sur votre compte Vercel, y règle l'adresse de votre site, construit le site et envoie seulement les fichiers du site. Le site est en ligne à une adresse comme `https://portfolio.vercel.app` une ou deux minutes plus tard. Après un changement, appuyez de nouveau sur **Publier**.

> [!NOTE]
> La clé reste dans `.portfolioforge.local.json` sur votre ordinateur et ne va qu'à Vercel. Vercel reçoit seulement le site construit, pas votre fichier de configuration ni l'éditeur. Gardez donc votre propre copie de `apps/site/portfolio.config.json` et de `apps/site/public/uploads`.

### À la main

Appuyez sur **Exporter** dans l'éditeur. Vous obtenez un dossier qui est un site fini : des fichiers simples, sans étape de build. `DEPLOY.md` dans le dossier donne chaque étape.

- **GitHub Pages.** Envoyez le dossier dans un nouveau dépôt public. Dans **Settings**, **Pages**, réglez **Source** sur **GitHub Actions**.
- **Vercel.** Mettez le dossier dans un dépôt GitHub. Dans Vercel, importez-le avec le preset **Other** et sans commande de build.
- **Netlify ou Cloudflare Pages.** Déposez le dossier sur leur page d'envoi.

Avant d'exporter à la main, indiquez l'adresse de votre site dans l'éditeur (**Site**, **Adresse web**). Le build est fait pour cette adresse. Plus de détails dans [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="build-it-with-claude-code-or-codex"></a>

## Le créer avec Claude Code ou Codex

Un agent de code IA peut créer la page pour vous. [AGENTS.md](../../AGENTS.md) dit à l'agent quoi faire. Il vous demande vos informations, modifie seulement le fichier de configuration et le vérifie avec `pnpm validate`.

1. Ouvrez ce dossier dans [Claude Code](https://claude.com/claude-code) ou [Codex](https://openai.com/codex).
2. Demandez-lui, par exemple :

```text
Crée mon portfolio. Demande-moi d'abord mes informations. Utilise le thème Terminal.
```

```text
Voici mon CV en texte. Remplis mon portfolio à partir de lui, puis lance pnpm validate.
```

```text
Lance le site et montre-le-moi.
```

L'agent n'invente rien sur vous : il demande. Pour mettre le site en ligne, utilisez **Publier sur GitHub Pages** ou **Publier sur Vercel** dans l'éditeur.

Les boutons d'IA de l'éditeur ("Remplir depuis mon CV", "Modifier avec l'IA", "Traduire") peuvent aussi utiliser votre programme `claude` ou `codex` installé, ou une clé d'API. Vous voyez chaque changement avant de l'accepter.

<a id="github-profile-readme"></a>

## README de profil GitHub

L'export peut aussi créer un README pour votre profil GitHub, avec des cartes animées dans le thème de votre site. La carte d'en-tête montre le jeu ou la scène de votre hero.

|                                                                                                                                      En-tête avec jeu                                                                                                                                       |                                                                                                                                  En-tête avec scène                                                                                                                                   |
| :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|  <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Carte d'en-tête Classic : un match de football en pixels au-dessus du nom" src="../../docs/images/github-readme/classic-football-light.svg"></picture>  | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Carte d'en-tête Midnight : une ville éclairée en rouge la nuit au-dessus du nom" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Carte d'en-tête Terminal : un jeu de serpent au-dessus d'une invite avec le nom" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |          <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Carte d'en-tête Paper : un paysage à l'encre au-dessus du nom" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>          |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="Le haut d'un vrai profil GitHub avec un README PortfolioForge : la carte d'en-tête du jeu de football au-dessus du nom" src="../../docs/images/github-readme/profile-example-light.png"></picture>

Un vrai profil fait avec PortfolioForge : [l'ouvrir sur GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

Pour l'utiliser, appuyez sur **Exporter**, puis sur **README GitHub**. Les fichiers vont dans `github-profile/` du dossier d'export. Mettez-les dans un dépôt public qui porte le même nom que votre nom d'utilisateur GitHub.

<a id="features"></a>

## Fonctions

- **5 thèmes** avec leurs propres palettes, polices et mises en page, en clair et en sombre. Ou utilisez deux couleurs à vous.
- **22 types de section**, des projets et de l'expérience jusqu'à un blog, une galerie et une vidéo.
- **9 petits jeux** pour le hero, ou 20 scènes panoramiques.
- **11 langues** pour l'éditeur et la page, aussi de droite à gauche. Un site peut en ajouter jusqu'à 7 de plus.
- **Vos propres images** : recadrées, réduites et nettoyées des données de l'appareil photo dans l'éditeur.
- **Un score** de 0 à 100 pour le contenu, le SEO, l'accessibilité et le design, avec des corrections.
- **IA facultative** : remplissez la page depuis votre CV, modifiez n'importe quelle partie ou traduisez le site.
- **Fichiers SEO** faits pour vous : sitemap, favicon, image de partage, page 404.
- **Publication en un clic** sur GitHub Pages, gratuite.

Toutes les options sont dans [AGENTS.md](../../AGENTS.md).

<a id="faq"></a>

## FAQ

<details>
<summary><b>Est-ce gratuit ?</b></summary>

Oui. PortfolioForge est gratuit et open source ([MIT](../../LICENSE)). GitHub Pages héberge gratuitement le site d'un dépôt public.

</details>

<details>
<summary><b>Dois-je savoir coder ?</b></summary>

Non. Téléchargez le ZIP, double-cliquez sur le fichier de démarrage et remplissez les formulaires. Voir [Start without coding](../../docs/start-without-coding.md).

</details>

<details>
<summary><b>Ai-je besoin de l'IA ou d'une clé d'API ?</b></summary>

Non. Chaque partie marche sans IA. L'IA vous aide seulement à écrire et à modifier le texte plus vite.

</details>

<details>
<summary><b>Puis-je utiliser mon propre nom de domaine ?</b></summary>

Oui, à la main. Réglez l'adresse web dans l'éditeur (**Site**) sur votre domaine, appuyez sur **Exporter** et envoyez le dossier. Suivez ensuite "Your own domain" dans [Deploy to GitHub Pages](../../docs/deploy-github-pages.md). **Publier** en un clic construit seulement pour l'adresse `github.io`.

</details>

<details>
<summary><b>Comment changer mon site plus tard ?</b></summary>

Relancez l'éditeur, faites le changement et appuyez de nouveau sur **Publier**. Vos informations restent dans `apps/site/portfolio.config.json`.

</details>

<details>
<summary><b>Puis-je ajouter ma propre photo ?</b></summary>

Oui. Utilisez "Envoyer une image" sur un champ d'image dans l'éditeur, puis appuyez sur **Enregistrer dans le site**. L'éditeur la recadre, la réduit et retire les données de l'appareil photo.

</details>

<details>
<summary><b>Mes données quittent-elles mon ordinateur ?</b></summary>

Seulement quand vous appuyez sur un bouton prévu pour cela, comme **Publier**, "Obtenir le logo" ou un bouton d'IA. La ligne sous chaque bouton d'IA dit ce qu'il envoie. Voir [Confidentialité](#privacy).

</details>

<a id="troubleshooting"></a>

## Dépannage

| Problème                                                                      | Solution                                                                                                               |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| "Node.js is missing or too old"                                               | Installez la version LTS depuis [nodejs.org](https://nodejs.org), puis relancez.                                       |
| "Port 3200 is already in use"                                                 | L'éditeur tourne peut-être déjà : ouvrez `http://127.0.0.1:3200`. Ou fermez l'autre programme.                         |
| L'onglet du navigateur reste vide                                             | Patientez. Le premier chargement peut prendre jusqu'à une minute pendant que l'éditeur compile.                        |
| Publier dit que gh n'est pas installé ou pas connecté                         | Installez la [GitHub CLI](https://cli.github.com), lancez `gh auth login`, puis réessayez.                             |
| Publier dit que votre connexion ne peut pas modifier les fichiers de workflow | Lancez `gh auth refresh -s workflow`, puis réessayez.                                                                  |
| Publier sur Vercel dit que Vercel n'a pas accepté la clé                      | Créez une nouvelle clé sur [vercel.com/account/tokens](https://vercel.com/account/tokens) et enregistrez-la à nouveau. |
| `pnpm validate` liste des problèmes                                           | Chaque ligne donne le chemin et les valeurs permises. Corrigez chacun.                                                 |

Avertissements de Windows et de Mac à l'ouverture d'un fichier de démarrage : voir [Start without coding](../../docs/start-without-coding.md).

<a id="privacy"></a>

## Confidentialité

- **Le site** n'a aucune mesure d'audience et n'appelle aucun autre site, sauf un service de formulaire de contact ou une vidéo YouTube ou Vimeo que vous ajoutez vous-même.
- **L'éditeur** tourne seulement sur votre ordinateur. Il contacte un autre site seulement quand vous appuyez sur un bouton prévu pour cela, comme "Obtenir le logo" ou **Publier**.
- **L'IA est facultative.** Utilisez votre propre programme `claude` ou `codex`, ou une clé d'API. La clé reste sur votre ordinateur, jamais dans le site.

Détails dans [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## Aide et contribution

- Un bug ou une idée : [ouvrez une issue](../../../../issues/new/choose). Une question : [Discussions](../../../../discussions).
- Un problème de sécurité : suivez [SECURITY.md](../../SECURITY.md), pas une issue.
- Pour contribuer, lisez [CONTRIBUTING.md](../../CONTRIBUTING.md) et le [Code de conduite](../../CODE_OF_CONDUCT.md).
- Toute la documentation est dans l'[index de la documentation](../../docs/README.md).

<a id="licence"></a>

## Licence

[MIT](../../LICENSE). Polices et illustrations : [docs/assets.md](../../docs/assets.md).
