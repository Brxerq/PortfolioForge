<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**Deine eigene Portfolio-Website, aus einer einzigen Konfigurationsdatei. Kostenlos, Open Source und privat.**<br>
Bau sie in einem Editor auf deinem Computer, oder lass einen KI-Agenten sie schreiben. Hoste die statische Website, wo du willst.

[English](README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · **Deutsch** · [Русский](README.ru.md) · [العربية](README.ar.md)

[Schnellstart](#quick-start) · [Themes](#themes) · [Funktionen](#features) · [Datenschutz](#privacy) · [Veröffentlichen](#build-and-deploy) · [Hilfe](#help) · [Mitmachen](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)

</div>

![Der Editor: Abschnitte links, Live-Vorschau in der Mitte, das Profil-Formular rechts](docs/screenshots/builder.png)

## Warum PortfolioForge

- **Eine Datei ist die ganze Website.** Alles steht in `apps/site/portfolio.config.json`. `pnpm validate` prüft sie und nennt jedes Problem.
- **Ein Editor auf deinem Computer.** Live-Vorschau, Rückgängig, Ziehen zum Umsortieren, eigene Bilder und eine Bewertung mit Vorschlägen, die du beheben kannst.
- **5 Themes, 22 Abschnittsarten.** Classic, Terminal, Midnight, Paper und Studio, jedes mit eigenen Paletten, Schriften und Layouts, hell und dunkel.
- **11 Sprachen.** Der Editor und die Texte der Seite gibt es in 11 Sprachen, auch von rechts nach links. Eine Website kann bis zu 7 eigene Sprachen dazunehmen.
- **KI, wenn du willst.** Fülle die Seite aus deinem Lebenslauf, bearbeite jeden Teil mit KI oder übersetze die ganze Website. Nutze dein eigenes Programm `claude` oder `codex`, oder einen API-Schlüssel. Die gebaute Website ruft nie eine KI auf.
- **Kein Tracking, kein Konto, keine Rechnung.** Die Website ist statisch, ohne Analytics. GitHub Pages hostet sie kostenlos.
- **Extras.** 9 spielbare Spiele im Kopfbereich, ein Blog mit eigenen Seiten, Galerien, ein Intro-Video und ein GitHub-Profil-README mit Karten in deinem Theme.

<a id="themes"></a>

## Themes

|                                   Classic                                   |                                     Terminal                                      |
| :-------------------------------------------------------------------------: | :-------------------------------------------------------------------------------: |
|        ![Theme Classic, dunkler Modus](docs/screenshots/classic.png)        | ![Theme Terminal, Palette Phosphor, dunkler Modus](docs/screenshots/terminal.png) |
|                                **Midnight**                                 |                                     **Paper**                                     |
| ![Theme Midnight, Palette Ember, dunkler Modus](docs/screenshots/forge.png) |      ![Theme Paper, Palette Ivory, heller Modus](docs/screenshots/paper.png)      |
|                                 **Studio**                                  |                                                                                   |
| ![Theme Studio, Palette Poster, heller Modus](docs/screenshots/studio.png)  |                                                                                   |

Du kannst Besuchern erlauben, zu bis zu 3 anderen Themes zu wechseln, und zwischen hell und dunkel. Jeder Screenshot zeigt die Demo-Person, Hassaan.

<a id="quick-start"></a>

## Schnellstart

Du brauchst Node 22.12 oder neuer und pnpm 12.5.1. Für pnpm führe `corepack enable` aus, wenn dein Node Corepack enthält, oder `npm install -g pnpm@12.5.1`.

1. Klone oder lade dieses Repo herunter.
2. Führe in seinem Ordner aus:

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. Öffne `http://127.0.0.1:3200` im Browser. Das erste Öffnen kann bis zu einer Minute dauern, während der Editor kompiliert; bis dahin bleibt der Tab leer.
4. Eine kurze Begrüßung fragt nach deinem Namen und deiner Überschrift (oder deinem Lebenslauf, wenn eine KI verbunden ist), dann nach einem Theme. Du kannst jeden Schritt überspringen.
5. Klicke auf "Save to site" (Auf der Website speichern), um deine Seite in die Konfiguration zu schreiben. "Load from site" liest die Datei neu ein, nachdem du sie von Hand bearbeitet hast.

Um die Website selbst zu sehen, führe `pnpm dev` aus und öffne `http://127.0.0.1:3100`. Du programmierst nicht? Lies [Start without coding](docs/start-without-coding.md).

<a id="features"></a>

## Funktionen

**Bauen**

- Beginne mit deinem Namen und deiner Überschrift, dann wähle ein Theme.
- Bearbeite jeden Abschnitt mit Live-Vorschau. Lade eigene Bilder (mit Zuschnitt) und Videos hoch.
- Hol dir Firmenlogos und Projekt-Screenshots mit einem Klick.
- Erstelle ein Favicon und ein Vorschaubild zum Teilen aus deinen Initialen und den Theme-Farben.
- Füge bis zu 4 Spiele als Tabs in den Kopfbereich ein, und wähle einen Effekt für den Wechsel zwischen hell und dunkel.

**Prüfen**

- Eine Bewertung von 0 bis 100 für Inhalt, SEO, Barrierefreiheit und Design, mit einer Korrektur für jeden Vorschlag.
- Eine Liste dessen, was deiner Seite noch fehlt.

**Mit einer KI (optional)**

- Fülle die ganze Seite aus deinem Lebenslauf (PDF, Word, `.txt` oder `.md`).
- Bearbeite jeden Teil mit KI, oder einen einzelnen Listeneintrag.
- Übersetze die ganze Website in eine andere Sprache.
- Du siehst jede Änderung zuerst und nimmst sie an oder lehnst sie ab.

**Sprachen**

- Nutze den Editor auf Englisch, Arabisch, Spanisch, Französisch, Deutsch, Portugiesisch, Russisch, Japanisch, Koreanisch, vereinfachtem Chinesisch oder traditionellem Chinesisch.
- Lege die eigene Sprache der Website fest. Arabisch, Urdu, Persisch und Hebräisch laufen von rechts nach links.

**Veröffentlichen**

- Exportiere einen fertigen Ordner oder ein Zip zum Hosten, mit `DEPLOY.md` und einem GitHub-Pages-Workflow.
- Exportiere ein GitHub-Profil-README mit Bildkarten in deinem Theme.

<a id="privacy"></a>

## Datenschutz

**Deine Website.** Keine Analytics und keine Anfragen an Dritte, mit zwei Ausnahmen, die du wählst:

- Das Kontaktformular, wenn du `form.action` setzt: ein POST an diese Adresse, wenn ein Besucher auf Senden klickt.
- Ein Video von YouTube oder Vimeo, wenn du eins hinzufügst: der Player lädt erst, wenn ein Besucher auf Abspielen klickt.

**Der Editor.** Er läuft auf deinem Computer und lauscht nur auf `127.0.0.1`. Er kontaktiert eine andere Website nur, wenn du auf einen Button klickst:

- "Get logo": die Firmen-Website, die du eingegeben hast.
- "Get screenshot": der Projektlink, den du eingegeben hast, und was diese Seite lädt.
- "Get from GitHub": github.com, mit dem Benutzernamen, den du eingegeben hast.
- Ein KI-Button: der Anbieter, den du verbunden hast. Die Zeile unter dem Button sagt, was gesendet wird.

**KI.** Sie ist optional, und die gebaute Website ruft nie eine KI auf. Du kannst eine auf zwei Arten verbinden:

- Dein eigenes Programm `claude` (Claude Code) oder `codex` (experimentell). Es läuft mit deiner eigenen Anmeldung und deinem Tarif. Ob dein Tarif die Nutzung aus einer anderen App erlaubt, regelt der Anbieter: prüfe seine Bedingungen.
- Ein API-Schlüssel für Anthropic, OpenAI, Gemini oder einen OpenAI-kompatiblen Dienst. Der Schlüssel wird in `.portfolioforge.local.json` im Stammordner des Repos gespeichert (von git ignoriert), nie im Browser oder in der Website.

[SECURITY.md](SECURITY.md) beschreibt, wie die beiden Programme abgesichert sind und was noch nicht von Hand geprüft ist.

**Telemetrie von Next.js.** Next.js betreibt den Editor und den Entwicklungsserver und kann anonyme Nutzungsdaten senden. Dieses Repo schaltet das ab, mit einem verbleibenden Fall: `pnpm dev` oder `pnpm dev:builder`, in ein Terminal getippt, kann noch Nutzungsdaten senden. [SECURITY.md](SECURITY.md) enthält den Befehl, der auch das abschaltet.

## Andere Wege zum Bearbeiten

**Mit einem KI-Agenten.** Bitte Claude Code oder Codex, dein Portfolio zu bauen. [AGENTS.md](AGENTS.md) sagt ihm, was es dich fragen soll und wie es die Konfiguration bearbeitet und prüft.

**Von Hand.** Bearbeite `apps/site/portfolio.config.json`.

- Jedes Feld und seine erlaubten Werte: `packages/schema/portfolio.config.schema.json` (generiert) und `packages/schema/src/config.ts`.
- Datei prüfen: `pnpm validate`. Es nennt den Pfad jedes Problems und die erlaubten Werte.
- Datei aufräumen: `pnpm format:config`.

<a id="build-and-deploy"></a>

## Bauen und veröffentlichen

```bash
pnpm build:site
```

Die statische Website liegt in `apps/site/out`. Um sie kostenlos online zu stellen, siehe [Deploy to GitHub Pages](docs/deploy-github-pages.md), oder klicke im Editor auf Export.

<a id="help"></a>

## Hilfe

- Ein Fehler oder eine Idee: [eröffne ein Issue](../../issues/new/choose).
- Eine Frage: [Discussions](../../discussions).
- Ein Sicherheitsproblem: eröffne kein Issue. Folge [SECURITY.md](SECURITY.md).

<a id="contributing"></a>

## Mitmachen

Lies [CONTRIBUTING.md](CONTRIBUTING.md) und den [Verhaltenskodex](CODE_OF_CONDUCT.md). Geplante Arbeit steht in der [Roadmap](docs/ROADMAP.md), Änderungen stehen im [Changelog](CHANGELOG.md).

<details>
<summary>Aufbau des Repos</summary>

- `apps/site`: die Website, aus der Konfiguration gebaut.
- `apps/builder`: der lokale Editor.
- `packages/schema`: das Schema der Konfiguration und sein JSON Schema.
- `packages/sections`: ein Ordner pro Abschnittsart.
- `packages/themes`: Themes und Paletten: Classic, Terminal, Midnight (id `forge`), Paper und Studio.
- `packages/engine`: macht aus einer Konfiguration eine Seite, und die eingebauten Bilder.
- `packages/decor`: Rahmen, Raster und andere Dekoration der Seite.
- `packages/ui`: Formular-Elemente für den Editor.
- `packages/export`: die zusätzlichen Dateien des Exports und das GitHub-Profil-README.
- `packages/demo-data`: die Demo-Person, Hassaan.

</details>

## Lizenz

[MIT](LICENSE). Schriften und Grafiken haben eigene Einträge in [docs/assets.md](docs/assets.md).
