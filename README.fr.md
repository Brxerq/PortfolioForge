<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**Votre propre site portfolio, à partir d'un seul fichier de configuration. Gratuit, open source et privé.**<br>
Créez-le dans un éditeur sur votre ordinateur, ou laissez un agent d'IA l'écrire. Hébergez le site statique où vous voulez.

[English](README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · **Français** · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Démarrage rapide](#quick-start) · [Thèmes](#themes) · [Fonctions](#features) · [Confidentialité](#privacy) · [Déployer](#build-and-deploy) · [Aide](#help) · [Contribuer](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)

</div>

![L'éditeur : les sections à gauche, l'aperçu en direct au milieu, le formulaire Profil à droite](docs/screenshots/builder.png)

## Pourquoi PortfolioForge

- **Un seul fichier fait tout le site.** Tout se trouve dans `apps/site/portfolio.config.json`. `pnpm validate` le vérifie et nomme chaque problème.
- **Un éditeur sur votre ordinateur.** Aperçu en direct, annulation, glisser pour réordonner, vos propres images, et un score avec des suggestions à corriger.
- **5 thèmes, 22 types de section.** Classic, Terminal, Midnight, Paper et Studio, chacun avec ses palettes, ses polices et ses mises en page, en clair et en sombre.
- **11 langues.** L'éditeur et les textes de la page existent en 11 langues, de droite à gauche compris. Un site peut ajouter jusqu'à 7 langues de plus.
- **De l'IA si vous voulez.** Remplissez la page depuis votre CV, modifiez n'importe quelle partie avec l'IA ou traduisez tout le site. Utilisez votre propre programme `claude` ou `codex`, ou une clé d'API. Le site généré n'appelle jamais d'IA.
- **Pas de pistage, pas de compte, pas de facture.** Le site est statique, sans outil d'analyse. GitHub Pages l'héberge gratuitement.
- **En plus.** 9 jeux jouables en haut de page, un blog avec ses propres pages, des galeries, une vidéo de présentation et un README de profil GitHub avec des cartes dans votre thème.

<a id="themes"></a>

## Thèmes

|                                  Classic                                  |                                    Terminal                                     |
| :-----------------------------------------------------------------------: | :-----------------------------------------------------------------------------: |
|        ![Thème Classic, mode sombre](docs/screenshots/classic.png)        | ![Thème Terminal, palette Phosphor, mode sombre](docs/screenshots/terminal.png) |
|                               **Midnight**                                |                                    **Paper**                                    |
| ![Thème Midnight, palette Ember, mode sombre](docs/screenshots/forge.png) |      ![Thème Paper, palette Ivory, mode clair](docs/screenshots/paper.png)      |
|                                **Studio**                                 |                                                                                 |
| ![Thème Studio, palette Poster, mode clair](docs/screenshots/studio.png)  |                                                                                 |

Vous pouvez laisser les visiteurs passer à 3 autres thèmes au plus, et entre clair et sombre. Chaque capture montre la personne de démonstration, Hassaan.

<a id="quick-start"></a>

## Démarrage rapide

Il vous faut Node 22.12 ou plus récent et pnpm 12.5.1. Pour obtenir pnpm, lancez `corepack enable` si votre Node inclut Corepack, ou `npm install -g pnpm@12.5.1`.

1. Clonez ou téléchargez ce dépôt.
2. Dans son dossier, lancez :

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. Ouvrez `http://127.0.0.1:3200` dans votre navigateur. La première ouverture peut prendre jusqu'à une minute pendant que l'éditeur compile ; l'onglet reste vide jusque-là.
4. Un court accueil vous demande votre nom et votre titre (ou votre CV, avec une IA connectée), puis un thème. Vous pouvez passer chaque étape.
5. Cliquez sur "Save to site" (Enregistrer sur le site) pour écrire votre page dans la configuration. "Load from site" relit le fichier après une modification à la main.

Pour voir le site lui-même, lancez `pnpm dev` et ouvrez `http://127.0.0.1:3100`. Vous ne codez pas ? Lisez [Start without coding](docs/start-without-coding.md).

<a id="features"></a>

## Fonctions

**Créer**

- Partez de votre nom et de votre titre, puis choisissez un thème.
- Modifiez chaque section avec un aperçu en direct. Importez vos propres images (avec recadrage) et vidéos.
- Récupérez des logos d'entreprise et des captures de projet en un clic.
- Créez un favicon et une image de partage à partir de vos initiales et des couleurs du thème.
- Ajoutez jusqu'à 4 jeux en haut de page, sous forme d'onglets, et choisissez un effet pour le passage clair/sombre.

**Vérifier**

- Un score de 0 à 100 pour le contenu, le SEO, l'accessibilité et le design, avec une correction pour chaque suggestion.
- Une liste de ce qui manque encore à votre page.

**Avec une IA (facultatif)**

- Remplissez toute la page depuis votre CV (PDF, Word, `.txt` ou `.md`).
- Modifiez avec l'IA n'importe quelle partie, ou un seul élément d'une liste.
- Traduisez tout le site dans une autre langue.
- Vous voyez chaque changement d'abord, puis vous l'acceptez ou le refusez.

**Langues**

- Utilisez l'éditeur en anglais, arabe, espagnol, français, allemand, portugais, russe, japonais, coréen, chinois simplifié ou chinois traditionnel.
- Définissez la langue du site. L'arabe, l'ourdou, le persan et l'hébreu se lisent de droite à gauche.

**Publier**

- Exportez un dossier ou un zip prêt à héberger, avec `DEPLOY.md` et un workflow GitHub Pages.
- Exportez un README de profil GitHub avec des cartes en image dans votre thème.

<a id="privacy"></a>

## Confidentialité

**Votre site.** Aucun outil d'analyse et aucune requête vers des tiers, avec deux exceptions que vous choisissez :

- Le formulaire de contact, si vous définissez `form.action` : un POST vers cette adresse quand un visiteur clique sur Envoyer.
- Une vidéo YouTube ou Vimeo, si vous en ajoutez une : le lecteur ne se charge qu'après un clic du visiteur sur Lecture.

**L'éditeur.** Il tourne sur votre ordinateur et n'écoute que sur `127.0.0.1`. Il ne contacte un autre site que quand vous cliquez sur un bouton :

- "Get logo" : le site de l'entreprise que vous avez saisi.
- "Get screenshot" : le lien du projet que vous avez saisi, et ce que cette page charge.
- "Get from GitHub" : github.com, avec le nom d'utilisateur que vous avez saisi.
- Un bouton IA : le fournisseur que vous avez connecté. La ligne sous le bouton dit ce qui est envoyé.

**IA.** Elle est facultative, et le site généré n'appelle jamais d'IA. Vous pouvez en connecter une de deux façons :

- Votre propre programme `claude` (Claude Code) ou `codex` (expérimental). Il tourne avec votre propre connexion et votre forfait. Savoir si votre forfait permet l'usage depuis une autre application relève du fournisseur : lisez ses conditions.
- Une clé d'API pour Anthropic, OpenAI, Gemini ou un service compatible OpenAI. La clé est enregistrée dans `.portfolioforge.local.json` à la racine du dépôt (ignoré par git), jamais dans le navigateur ni dans le site.

[SECURITY.md](SECURITY.md) explique comment les deux programmes sont verrouillés et ce qui n'est pas encore vérifié à la main.

**Télémétrie de Next.js.** Next.js fait tourner l'éditeur et le serveur de développement, et peut envoyer des données d'usage anonymes. Ce dépôt la désactive, sauf dans un cas : `pnpm dev` ou `pnpm dev:builder` tapé dans un terminal peut encore envoyer des données d'usage. [SECURITY.md](SECURITY.md) donne la commande qui la désactive aussi.

## Autres façons de modifier

**Avec un agent d'IA.** Demandez à Claude Code ou à Codex de créer votre portfolio. [AGENTS.md](AGENTS.md) lui dit quoi vous demander et comment modifier et vérifier la configuration.

**À la main.** Modifiez `apps/site/portfolio.config.json`.

- Chaque champ et ses valeurs autorisées : `packages/schema/portfolio.config.schema.json` (généré) et `packages/schema/src/config.ts`.
- Vérifiez le fichier : `pnpm validate`. Il nomme le chemin de chaque problème et les valeurs autorisées.
- Remettez le fichier en forme : `pnpm format:config`.

<a id="build-and-deploy"></a>

## Générer et déployer

```bash
pnpm build:site
```

Le site statique se trouve dans `apps/site/out`. Pour le mettre en ligne gratuitement, voyez [Deploy to GitHub Pages](docs/deploy-github-pages.md), ou cliquez sur Export dans l'éditeur.

<a id="help"></a>

## Aide

- Un bug ou une idée : [ouvrez une issue](../../issues/new/choose).
- Une question : [Discussions](../../discussions).
- Un problème de sécurité : n'ouvrez pas d'issue. Suivez [SECURITY.md](SECURITY.md).

<a id="contributing"></a>

## Contribuer

Lisez [CONTRIBUTING.md](CONTRIBUTING.md) et le [Code de conduite](CODE_OF_CONDUCT.md). Le travail prévu est dans la [feuille de route](docs/ROADMAP.md), et les changements dans le [journal des modifications](CHANGELOG.md).

<details>
<summary>Organisation du dépôt</summary>

- `apps/site` : le site, généré depuis la configuration.
- `apps/builder` : l'éditeur local.
- `packages/schema` : le schéma de la configuration et son JSON Schema.
- `packages/sections` : un dossier par type de section.
- `packages/themes` : thèmes et palettes : Classic, Terminal, Midnight (id `forge`), Paper et Studio.
- `packages/engine` : transforme une configuration en page, et les images intégrées.
- `packages/decor` : cadre, grille et autres décors de la page.
- `packages/ui` : les contrôles de formulaire de l'éditeur.
- `packages/export` : les fichiers en plus de l'export et le README de profil GitHub.
- `packages/demo-data` : la personne de démonstration, Hassaan.

</details>

## Licence

[MIT](LICENSE). Les polices et les illustrations ont leurs propres entrées dans [docs/assets.md](docs/assets.md).
