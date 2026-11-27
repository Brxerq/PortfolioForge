<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Votre propre site portfolio, à partir d'un seul fichier de configuration. Gratuit, open source et privé.**<br>
Créez-le dans un éditeur sur votre ordinateur, ou laissez un agent d'IA l'écrire. Hébergez le site statique où vous voulez.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · **Français** · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Exemple en ligne][live-example] · [Thèmes](#themes) · [Démarrage rapide](#quick-start) · [Mettre en ligne](#put-it-online) · [README GitHub](#github-profile-readme) · [Fonctions](#features) · [Confidentialité](#privacy) · [Aide](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge crée votre site portfolio à partir d'un seul fichier. Modifiez-le dans un éditeur sur votre ordinateur, exportez-le et mettez-le en ligne gratuitement. Sans compte, sans serveur, sans pistage.

**Voir un vrai site :** [ouvrir un portfolio en ligne fait avec PortfolioForge][live-example].

[live-example]: https://hassaan.space

![L'éditeur : les sections à gauche, l'aperçu en direct au milieu, le formulaire Profil à droite](../../docs/images/screenshots/builder.png)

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

Il vous faut [Node.js](https://nodejs.org) 22.12 ou plus récent.

**Sans terminal :** cliquez sur **Code**, puis sur **Download ZIP**, et décompressez le fichier. Double-cliquez sur `start-windows.bat`, `start-mac.command` ou `start-linux.sh`. Le premier lancement prend quelques minutes, puis l'éditeur s'ouvre dans votre navigateur. Un problème ? Lisez [Start without coding](../../docs/start-without-coding.md).

**Avec un terminal :** clonez ce dépôt, puis lancez :

```bash
corepack enable   # ou : npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Ouvrez `http://127.0.0.1:3200`. Le premier chargement peut prendre jusqu'à une minute.

Pour voir le site fini comme un visiteur, lance `pnpm dev` et ouvre `http://127.0.0.1:3100`.

Dans l'éditeur, remplissez chaque section et regardez la page changer à côté. Vous pouvez aussi demander à un agent de code comme Claude Code ou Codex de la créer : [AGENTS.md](../../AGENTS.md) lui dit quoi faire.

<a id="put-it-online"></a>

## Mettre en ligne

Appuyez sur **Export** dans l'éditeur. Vous obtenez un dossier qui est un site fini : des fichiers simples, sans étape de build. Mettez-le sur l'un de ces services, gratuitement :

- **GitHub Pages.** Envoyez le dossier dans un nouveau dépôt GitHub public. Dans **Settings**, **Pages**, réglez **Source** sur **GitHub Actions**. Le workflow du dossier met le site en ligne, et chaque push le met à jour.
- **Vercel.** Mettez le dossier dans un dépôt GitHub. Dans Vercel, cliquez sur **Add New**, **Project**, et importez-le. Gardez le preset **Other**, sans commande de build, et cliquez sur **Deploy**.
- **Netlify ou Cloudflare Pages.** Déposez le dossier sur leur page d'envoi.

Avant d'exporter, indiquez l'adresse de votre site dans l'éditeur (Site, Web address) : le build est fait pour cette adresse. `DEPLOY.md` dans le dossier donne chaque étape. Plus de détails dans [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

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

<a id="features"></a>

## Fonctions

- **5 thèmes** avec leurs propres palettes, polices et mises en page, en clair et en sombre. Ou utilisez deux couleurs à vous.
- **22 types de section**, des projets et de l'expérience jusqu'à un blog, une galerie et une vidéo.
- **9 petits jeux** pour le hero, ou 16 scènes panoramiques.
- **11 langues** pour l'éditeur et la page, aussi de droite à gauche. Un site peut en ajouter jusqu'à 7 de plus.
- **Vos propres images** : recadrées, réduites et nettoyées des données de l'appareil photo dans l'éditeur.
- **Un score** de 0 à 100 pour le contenu, le SEO, l'accessibilité et le design, avec des corrections.
- **IA facultative** : remplissez la page depuis votre CV, modifiez n'importe quelle partie ou traduisez le site. Vous voyez chaque changement avant de l'accepter.
- **Fichiers SEO** faits pour vous : sitemap, favicon, image de partage, page 404.

Toutes les options sont dans [AGENTS.md](../../AGENTS.md).

<a id="privacy"></a>

## Confidentialité

- **Le site** n'a aucune mesure d'audience et n'appelle aucun autre site, sauf un service de formulaire de contact ou une vidéo YouTube ou Vimeo que vous ajoutez vous-même.
- **L'éditeur** tourne seulement sur votre ordinateur. Il contacte un autre site seulement quand vous appuyez sur un bouton prévu pour cela, comme "Get logo".
- **L'IA est facultative.** Utilisez votre propre programme `claude` ou `codex`, ou une clé d'API. La clé reste sur votre ordinateur, jamais dans le site.

Détails dans [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## Aide et contribution

- Un bug ou une idée : [ouvrez une issue](../../../../issues/new/choose). Une question : [Discussions](../../../../discussions).
- Un problème de sécurité : suivez [SECURITY.md](../../SECURITY.md), pas une issue.
- Pour contribuer, lisez [CONTRIBUTING.md](../../CONTRIBUTING.md). Toute la documentation est dans l'[index de la documentation](../../docs/README.md).

<a id="licence"></a>

## Licence

[MIT](../../LICENSE). Polices et illustrations : [docs/assets.md](../../docs/assets.md).
