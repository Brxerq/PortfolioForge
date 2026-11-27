<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Votre propre site portfolio, à partir d'un seul fichier de configuration. Gratuit, open source et privé.**<br>
Créez-le dans un éditeur sur votre ordinateur, ou laissez un agent d'IA l'écrire. Hébergez le site statique où vous voulez.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · **Français** · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Démarrage rapide](#quick-start) · [Thèmes](#themes) · [README GitHub](#github-profile-readme) · [Créer votre site](#make-your-site) · [Fonctions](#features) · [Déployer](#put-it-online) · [Confidentialité](#privacy) · [Aide](#help) · [Contribuer](#contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge transforme un fichier JSON, `apps/site/portfolio.config.json`, en site portfolio statique. Vous remplissez ce fichier dans un éditeur qui tourne sur votre ordinateur, à la main, ou avec un agent de code comme Claude Code ou Codex. Ensuite vous générez le site et vous hébergez les fichiers.

Il vous convient si vous voulez un portfolio qui vous appartient : des fichiers simples, sans compte, sans serveur et sans base de données. Il n'existe pas de version hébergée. Vous le lancez depuis une copie de ce dépôt, il vous faut donc Node.js sur votre ordinateur.

![L'éditeur : les sections à gauche, l'aperçu en direct au milieu, le formulaire Profil à droite](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## Thèmes

|                                                             Classic                                                             |                                                              Terminal                                                               |
| :-----------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------: |
|        ![Thème Classic, mode sombre, avec le jeu de football en haut de page](../../docs/images/screenshots/classic.png)        | ![Thème Terminal, palette Phosphor, mode sombre, avec le jeu de course en haut de page](../../docs/images/screenshots/terminal.png) |
|                                                          **Midnight**                                                           |                                                              **Paper**                                                              |
|     ![Thème Midnight, palette Ember, mode sombre, avec la scène Crimson rooftops](../../docs/images/screenshots/forge.png)      |             ![Thème Paper, palette Ivory, mode clair, avec la scène Ink ronin](../../docs/images/screenshots/paper.png)             |
|                                                           **Studio**                                                            |                                                                                                                                     |
| ![Thème Studio, palette Poster, mode clair, avec le jeu Poster chase en haut de page](../../docs/images/screenshots/studio.png) |                                                                                                                                     |

Chaque capture montre la personne de démonstration, Hassaan. Dans la configuration, Midnight a l'id `forge`. Le haut de page peut s'ouvrir sur un petit jeu (ici Classic, Terminal et Studio) ou sur une scène panoramique (ici Midnight et Paper).

<a id="github-profile-readme"></a>

## README de profil GitHub

L'éditeur peut aussi écrire un README pour votre profil GitHub. C'est du Markdown pour votre bio et vos liens, plus des cartes SVG dans le thème de votre site : un en-tête, les compétences, les chiffres, les emplois, les projets, et les écoles et certificats. La carte d'en-tête montre la scène de votre haut de page. Sans scène, elle montre une courte boucle du jeu de votre haut de page.

|                                                                                                                                      En-tête avec jeu                                                                                                                                       |                                                                                                                                  En-tête avec scène                                                                                                                                   |
| :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|  <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Carte d'en-tête Classic : un match de football en pixels au-dessus du nom" src="../../docs/images/github-readme/classic-football-light.svg"></picture>  | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Carte d'en-tête Midnight : une ville éclairée de rouge la nuit au-dessus du nom" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Carte d'en-tête Terminal : un jeu de serpent au-dessus d'une invite avec le nom" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |          <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Carte d'en-tête Paper : un paysage à l'encre au-dessus du nom" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>          |

- Chaque carte a un fichier clair et un fichier sombre. GitHub montre celui qui correspond au thème du visiteur.
- Les cartes bougent en CSS seulement : pas de scripts et pas de liens externes. Chaque fichier fait moins de 300 Ko. Le mouvement s'arrête pour les visiteurs qui demandent moins d'animations.
- Activez ou désactivez chaque carte et mettez-les dans l'ordre que vous voulez. Ajoutez vos propres blocs de texte, ou modifiez le Markdown à la main.
- Une carte peut dire autre chose que votre site, et le README peut avoir son propre design. Le site ne lit jamais les réglages du README.

Pour le créer, cliquez sur **Export** dans l'éditeur, puis sur **GitHub README**. Il écrit `README.md` et les cartes dans `github-profile/` dans le dossier d'export. Mettez ces fichiers dans un dépôt qui porte le même nom que votre nom d'utilisateur GitHub.

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="Le haut d'un vrai profil GitHub, avec la carte d'en-tête du jeu de football" src="../../docs/images/github-readme/profile-example-light.png"></picture>

Un vrai profil avec un README PortfolioForge : [l'ouvrir sur GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="quick-start"></a>

## Démarrage rapide

Il vous faut Node.js 22.12 ou plus récent. PortfolioForge utilise pnpm 12.5.1.

**Sans terminal**

1. Sur cette page, cliquez sur **Code**, puis sur **Download ZIP**, et décompressez le fichier.
2. Double-cliquez sur le fichier de démarrage dans le dossier : `start-windows.bat`, `start-mac.command` ou `start-linux.sh`.

Le fichier de démarrage vérifie Node.js. Si pnpm manque, il installe pnpm pour tout l'ordinateur et le dit d'abord. Le premier lancement installe les dépendances et prend quelques minutes. Ensuite votre navigateur ouvre l'éditeur. Si quelque chose échoue, lisez [Start without coding](../../docs/start-without-coding.md).

**Avec un terminal**

Pour obtenir pnpm, lancez `corepack enable` si votre Node.js inclut Corepack, ou `npm install -g pnpm@12.5.1`. Ensuite clonez ce dépôt et lancez ceci dans son dossier :

```bash
pnpm install
pnpm dev:builder
```

Ouvrez `http://127.0.0.1:3200`. La première ouverture peut prendre jusqu'à une minute pendant que l'éditeur compile. L'onglet reste vide jusque-là.

<a id="make-your-site"></a>

## Créer votre site

Il y a trois façons de modifier la configuration. Vous pouvez les mélanger.

**Dans l'éditeur.** Un court accueil vous demande votre nom et votre titre, puis un thème. Vous pouvez passer chaque étape. Ensuite vous modifiez chaque section dans un formulaire et vous voyez la page changer à côté.

- L'éditeur garde votre brouillon dans le navigateur. Cliquez sur "Save to site" pour l'écrire dans la configuration.
- Cliquez sur "Load from site" pour relire la configuration après une modification du fichier par vous ou par un agent.

**Avec un agent de code.** Ouvrez le dépôt dans Claude Code ou Codex et demandez-lui de créer votre portfolio. [AGENTS.md](../../AGENTS.md) dit à l'agent quoi vous demander, quel fichier modifier et comment le vérifier.

**À la main.** Modifiez `apps/site/portfolio.config.json`.

- Chaque champ et ses valeurs autorisées se trouvent dans `packages/schema/portfolio.config.schema.json`. Ce fichier est généré depuis `packages/schema/src/config.ts`.
- `pnpm validate` vérifie le fichier. Il liste chaque problème avec son chemin et les valeurs autorisées.
- `pnpm format:config` écrit le fichier dans sa mise en forme standard.

Pour voir le site lui-même, comme un visiteur le voit, lancez `pnpm dev` et ouvrez `http://127.0.0.1:3100`.

<a id="features"></a>

## Fonctions

[AGENTS.md](../../AGENTS.md) décrit chaque option en entier. En bref :

- **Apparence.** Chacun des 5 thèmes a ses propres palettes, polices et mises en page de section, en mode clair et sombre. Vous pouvez utiliser deux couleurs à vous au lieu d'une palette : le thème garde le texte lisible (WCAG AA). Vous pouvez laisser les visiteurs passer à 3 autres thèmes au plus.
- **Sections.** 22 types : hero, about, socials, experience, projects, skills, education, activity, testimonials, clients, open source, showcase, writing, services, stats, certificates, contact, custom, gallery, highlights, blog et video. Ajoutez-les, masquez-les et réordonnez-les comme vous voulez.
- **Blog.** Les articles se trouvent sur le site lui-même. Chaque article a sa propre page, et `/blog/` les liste, du plus récent au plus ancien.
- **Haut de page.** Une scène panoramique, ou jusqu'à 4 des 9 petits jeux sous forme d'onglets. Un jeu ne se charge que quand un visiteur clique sur Play.
- **Langues.** L'éditeur et les textes propres à la page (navigation, noms des sections, barre de jeu) existent en 11 langues : anglais, arabe, espagnol, français, allemand, portugais, russe, japonais, coréen, chinois simplifié et chinois traditionnel. Une langue qui se lit de droite à gauche règle le sens de la page. Un site peut ajouter jusqu'à 7 langues de plus, chacune comme sa propre page à `/<language>/`, avec un menu de langues pour les visiteurs.
- **Images et vidéo.** L'éditeur réencode une photo importée en WebP, retire ses données d'appareil photo et propose un recadrage. "Get logo" récupère l'icône d'une entreprise, et "Get screenshot" prend une capture de la page en ligne d'un projet. Une galerie, un projet et la section vidéo acceptent aussi un MP4.
- **Contact.** Un formulaire qui envoie vers un service de formulaires de votre choix, ou qui ouvre le programme de messagerie du visiteur. Vous pouvez ajouter un téléchargement de CV.
- **Score.** Un nombre de 0 à 100 pour le contenu, le SEO, l'accessibilité et le design, à partir de vérifications qui tournent sur votre ordinateur. Chaque suggestion ouvre son champ.
- **Recherche et partage.** La génération écrit `robots.txt`, un manifeste web, un favicon, une page 404, et `sitemap.xml` quand `site.url` est défini. La page a un style d'impression. L'éditeur crée un favicon et une image de partage à partir de vos initiales et des couleurs du thème.
- **Aide IA.** Facultative, et seulement dans l'éditeur. "Fill from my CV" crée la page depuis un fichier PDF, Word, `.txt` ou `.md`. "Edit with AI" modifie une partie, ou un seul élément d'une liste. "Translate" traduit chaque texte de la page. Vous voyez chaque changement avant de l'accepter.
- **Export.** Le bouton Export écrit un dossier ou un zip prêt à héberger. Il peut aussi écrire un [README de profil GitHub](#github-profile-readme).

Le mouvement s'arrête pour les visiteurs qui demandent moins d'animations.

<a id="put-it-online"></a>

## Mettre en ligne

La génération produit des fichiers statiques simples, donc n'importe quel hébergeur statique convient. GitHub Pages est gratuit et ce dépôt a un workflow pour lui, `.github/workflows/pages.yml`. Il génère et déploie le site à chaque push sur `main`.

1. Cliquez sur "Save to site" dans l'éditeur.
2. Mettez le dépôt sur votre propre compte GitHub : faites un fork, ou poussez votre copie vers un nouveau dépôt.
3. Dans le dépôt, ouvrez **Settings**, puis **Pages**, et réglez **Source** sur **GitHub Actions**. Dans un fork, activez aussi les workflows dans l'onglet **Actions**.
4. Poussez sur `main` et attendez que l'exécution passe au vert. La page de l'exécution montre l'adresse de votre site.
5. Mettez cette adresse dans `site.url` dans la configuration et poussez de nouveau. Le sitemap et les aperçus de partage en ont besoin.

[Deploy to GitHub Pages](../../docs/deploy-github-pages.md) donne les détails, un domaine personnalisé et quoi faire quand une exécution échoue.

**Sans étape de génération.** Définissez d'abord `site.url`, puis cliquez sur Export dans l'éditeur. L'export génère le site pour le chemin de cette adresse. Le dossier qu'il écrit est un dépôt prêt, avec le site généré, un workflow Pages et `DEPLOY.md`, qui liste les étapes.

**Sur un autre hébergeur.** Lancez `pnpm build:site` et envoyez `apps/site/out`. Le site est généré pour la racine d'un domaine. Pour un sous-chemin, réglez `PAGES_BASE_PATH` sur celui-ci, par exemple `PAGES_BASE_PATH=my-repo`.

<a id="privacy"></a>

## Confidentialité

**Votre site.** Aucun outil d'analyse et aucune requête vers des tiers, avec deux exceptions que vous choisissez :

- Le formulaire de contact, si vous définissez `form.action` : un POST vers cette adresse quand un visiteur clique sur Send.
- Une vidéo YouTube ou Vimeo, si vous en ajoutez une : le lecteur ne se charge qu'après un clic du visiteur sur Play.

**L'éditeur.** Il tourne sur votre ordinateur et n'écoute que sur `127.0.0.1`, donc les autres ordinateurs du réseau ne peuvent pas l'atteindre. Il ne contacte un autre site que quand vous cliquez sur un bouton :

- "Get logo" : le site de l'entreprise que vous avez saisi.
- "Get screenshot" : le lien du projet que vous avez saisi, et ce que cette page charge.
- "Get from GitHub" : github.com, avec le nom d'utilisateur que vous avez saisi.
- Un bouton IA : le fournisseur que vous avez connecté. La ligne sous le bouton dit ce qui est envoyé.

**IA.** Le site généré n'appelle jamais d'IA. Dans l'éditeur, vous pouvez en connecter une de deux façons :

- Votre propre programme `claude` (Claude Code) ou `codex` (expérimental). Il tourne avec votre propre connexion et votre forfait. Savoir si votre forfait permet l'usage depuis une autre application relève du fournisseur : lisez ses conditions.
- Une clé d'API pour Anthropic, OpenAI, Gemini ou un service compatible OpenAI. La clé est enregistrée dans `.portfolioforge.local.json` à la racine du dépôt (ignoré par git), jamais dans le navigateur ni dans le site.

[SECURITY.md](../../SECURITY.md) explique comment les deux programmes sont verrouillés et ce qui n'est pas encore vérifié à la main.

**Télémétrie de Next.js.** Next.js fait tourner l'éditeur et le serveur de développement, et peut envoyer des données d'usage anonymes à Vercel. Ce dépôt la désactive dans les fichiers de démarrage et dans les deux générations. Il reste un cas : `pnpm dev` ou `pnpm dev:builder` tapé dans un terminal peut encore envoyer des données d'usage. [SECURITY.md](../../SECURITY.md) donne la commande qui la désactive aussi. Le site généré ne contient aucune télémétrie.

<a id="help"></a>

## Aide

- Un bug ou une idée : [ouvrez une issue](../../../../issues/new/choose).
- Une question : [Discussions](../../../../discussions).
- Un problème de sécurité : n'ouvrez pas d'issue. Suivez [SECURITY.md](../../SECURITY.md).
- Plus de guides et de références : l'[index de la documentation](../../docs/README.md).

<a id="contributing"></a>

## Contribuer

Lisez d'abord [CONTRIBUTING.md](../../CONTRIBUTING.md) et le [Code de conduite](../../CODE_OF_CONDUCT.md). CONTRIBUTING.md liste les vérifications que chaque changement doit passer. [AGENTS.md](../../AGENTS.md) contient des recettes pas à pas pour un nouveau type de section, une variante, un thème, une image intégrée ou un jeu. Le travail prévu est dans la [feuille de route](../../docs/ROADMAP.md), et les changements dans le [journal des modifications](../../CHANGELOG.md).

<details>
<summary>Organisation du dépôt</summary>

- `apps/site` : le site, généré depuis la configuration.
- `apps/builder` : l'éditeur local.
- `packages/schema` : le schéma de la configuration et son JSON Schema.
- `packages/sections` : un dossier par type de section.
- `packages/themes` : les thèmes et leurs palettes.
- `packages/engine` : transforme une configuration en page, et les images intégrées.
- `packages/decor` : cadre, grille et autres décors de la page.
- `packages/ui` : les contrôles de formulaire de l'éditeur.
- `packages/export` : les fichiers en plus de l'export et le README de profil GitHub.
- `packages/demo-data` : la personne de démonstration, Hassaan.

</details>

<a id="licence"></a>

## Licence

[MIT](../../LICENSE). Les polices et les illustrations ont leurs propres entrées dans [docs/assets.md](../../docs/assets.md).
