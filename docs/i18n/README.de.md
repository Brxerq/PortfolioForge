<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Deine eigene Portfolio-Website, aus einer einzigen Konfigurationsdatei. Kostenlos, Open Source und privat.**<br>
Bau sie in einem Editor auf deinem Computer, oder lass einen KI-Agenten sie schreiben. Hoste die statische Website, wo du willst.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · **Deutsch** · [Русский](README.ru.md) · [العربية](README.ar.md)

[Live-Beispiel][live-example] · [Themes](#themes) · [Schnellstart](#quick-start) · [Veröffentlichen](#put-it-online) · [GitHub-README](#github-profile-readme) · [Funktionen](#features) · [Datenschutz](#privacy) · [Hilfe](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge macht deine Portfolio-Website aus einer einzigen Datei. Bearbeite sie in einem Editor auf deinem Computer, exportiere sie und stell sie kostenlos online. Kein Konto, kein Server, kein Tracking.

**Sieh dir eine echte an:** [ein Live-Portfolio öffnen, das mit PortfolioForge gemacht ist][live-example].

[live-example]: https://hassaan.space

![Der Editor: links die Abschnitte, in der Mitte die Live-Vorschau, rechts das Profil-Formular](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## Themes

|                                                           Classic                                                           |                                                           Terminal                                                           |
| :-------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------: |
|          ![Theme Classic, dunkler Modus, mit dem Fußballspiel im Hero](../../docs/images/screenshots/classic.png)           | ![Theme Terminal, Palette Phosphor, dunkler Modus, mit dem Runner-Spiel im Hero](../../docs/images/screenshots/terminal.png) |
|                                                        **Midnight**                                                         |                                                          **Paper**                                                           |
|  ![Theme Midnight, Palette Ember, dunkler Modus, mit der Szene Crimson rooftops](../../docs/images/screenshots/forge.png)   |        ![Theme Paper, Palette Ivory, heller Modus, mit der Szene Ink ronin](../../docs/images/screenshots/paper.png)         |
|                                                         **Studio**                                                          |                                                                                                                              |
| ![Theme Studio, Palette Poster, heller Modus, mit dem Spiel Poster chase im Hero](../../docs/images/screenshots/studio.png) |                                                                                                                              |

Der Hero öffnet mit einem kleinen Spiel, das du spielen kannst (Classic, Terminal, Studio), oder mit einer Panoramaszene (Midnight, Paper). Jeder Screenshot zeigt die Demo-Person Hassaan.

<a id="quick-start"></a>

## Schnellstart

Du brauchst [Node.js](https://nodejs.org) 22.12 oder neuer.

**Ohne Terminal:** Klick auf **Code**, dann auf **Download ZIP**, und entpacke die Datei. Doppelklick auf `start-windows.bat`, `start-mac.command` oder `start-linux.sh`. Der erste Start dauert ein paar Minuten, dann öffnet sich der Editor in deinem Browser. Probleme? Lies [Start without coding](../../docs/start-without-coding.md).

**Mit Terminal:** Klone dieses Repo und führe dann aus:

```bash
corepack enable   # oder: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Öffne `http://127.0.0.1:3200`. Das erste Laden kann bis zu einer Minute dauern.

Um die fertige Website so zu sehen wie ein Besucher, führe `pnpm dev` aus und öffne `http://127.0.0.1:3100`.

Füll im Editor jeden Abschnitt aus und sieh zu, wie sich die Seite daneben ändert. Du kannst auch einen Coding-Agenten wie Claude Code oder Codex bitten, sie zu bauen: [AGENTS.md](../../AGENTS.md) sagt ihm, was zu tun ist.

<a id="put-it-online"></a>

## Veröffentlichen

Drück im Editor auf **Export**. Du bekommst einen Ordner, der eine fertige Website ist: einfache Dateien, kein Build-Schritt. Stell ihn kostenlos auf einen dieser Dienste:

- **GitHub Pages.** Lade den Ordner in ein neues öffentliches GitHub-Repo hoch. Stell unter **Settings**, **Pages** die **Source** auf **GitHub Actions**. Der Workflow im Ordner stellt die Website online, und jeder Push aktualisiert sie.
- **Vercel.** Leg den Ordner in ein GitHub-Repo. Klick in Vercel auf **Add New**, **Project** und importiere es. Behalte das Preset **Other**, ohne Build-Befehl, und klick auf **Deploy**.
- **Netlify oder Cloudflare Pages.** Zieh den Ordner auf ihre Upload-Seite.

Bevor du exportierst, trag im Editor die Adresse deiner Website ein (Site, Web address): Der Build wird für diese Adresse gemacht. `DEPLOY.md` im Ordner enthält jeden Schritt. Mehr in [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="github-profile-readme"></a>

## GitHub-Profil-README

Der Export kann auch ein README für dein GitHub-Profil machen, mit bewegten Karten im Theme deiner Website. Die Kopfkarte zeigt das Spiel oder die Szene deines Hero.

|                                                                                                                                     Kopfkarte mit Spiel                                                                                                                                      |                                                                                                                              Kopfkarte mit Szene                                                                                                                              |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|           <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Kopfkarte Classic: ein Pixel-Fußballspiel über dem Namen" src="../../docs/images/github-readme/classic-football-light.svg"></picture>           | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Kopfkarte Midnight: eine rot beleuchtete Stadt bei Nacht über dem Namen" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Kopfkarte Terminal: ein Snake-Spiel über einer Eingabeaufforderung mit dem Namen" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |          <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Kopfkarte Paper: eine Tuschelandschaft über dem Namen" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>          |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="Der obere Teil eines echten GitHub-Profils mit einem PortfolioForge-README: die Kopfkarte mit dem Fußballspiel über dem Namen" src="../../docs/images/github-readme/profile-example-light.png"></picture>

Ein echtes Profil, gemacht mit PortfolioForge: [auf GitHub öffnen][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="features"></a>

## Funktionen

- **5 Themes** mit eigenen Paletten, Schriften und Layouts, hell und dunkel. Oder nimm zwei eigene Farben.
- **22 Abschnittsarten**, von Projekten und Berufserfahrung bis zu einem Blog, einer Galerie und einem Video.
- **9 kleine Spiele** für den Hero, oder 16 Panoramaszenen.
- **11 Sprachen** für den Editor und die Seite, auch von rechts nach links. Eine Website kann bis zu 7 weitere hinzufügen.
- **Deine eigenen Bilder**: im Editor zugeschnitten, verkleinert und von Kameradaten befreit.
- **Eine Bewertung** von 0 bis 100 für Inhalt, SEO, Barrierefreiheit und Design, mit Korrekturen.
- **Optionale KI**: Füll die Seite aus deinem Lebenslauf, bearbeite jeden Teil oder übersetze die Website. Du siehst jede Änderung, bevor du sie annimmst.
- **SEO-Dateien**, für dich erstellt: Sitemap, Favicon, Teilen-Bild, 404-Seite.

Jede Option steht in [AGENTS.md](../../AGENTS.md).

<a id="privacy"></a>

## Datenschutz

- **Die Website** hat keine Analyse und ruft keine andere Website auf, außer einem Kontaktformular-Dienst oder einem YouTube- oder Vimeo-Video, das du selbst hinzufügst.
- **Der Editor** läuft nur auf deinem Computer. Er kontaktiert eine andere Website nur, wenn du einen Knopf dafür drückst, etwa "Get logo".
- **KI ist optional.** Nutze dein eigenes `claude`- oder `codex`-Programm oder einen API-Schlüssel. Der Schlüssel bleibt auf deinem Computer, nie in der Website.

Details in [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## Hilfe und Mitmachen

- Ein Fehler oder eine Idee: [Issue öffnen](../../../../issues/new/choose). Eine Frage: [Discussions](../../../../discussions).
- Ein Sicherheitsproblem: Folge [SECURITY.md](../../SECURITY.md), kein Issue.
- Wenn du mitmachen willst, lies [CONTRIBUTING.md](../../CONTRIBUTING.md). Alle Dokumente stehen im [Dokumentationsindex](../../docs/README.md).

<a id="licence"></a>

## Lizenz

[MIT](../../LICENSE). Schriften und Grafiken: [docs/assets.md](../../docs/assets.md).
