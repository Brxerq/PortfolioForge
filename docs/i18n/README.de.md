<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Deine eigene Portfolio-Website, aus einer einzigen Konfigurationsdatei. Kostenlos, Open Source und privat.**<br>
Bau sie in einem Editor auf deinem Computer, oder lass einen KI-Agenten sie schreiben. Hoste die statische Website, wo du willst.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · **Deutsch** · [Русский](README.ru.md) · [العربية](README.ar.md)

[Schnellstart](#quick-start) · [Themes](#themes) · [GitHub-README](#github-profile-readme) · [Deine Website](#make-your-site) · [Funktionen](#features) · [Veröffentlichen](#put-it-online) · [Datenschutz](#privacy) · [Hilfe](#help) · [Mitmachen](#contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge macht aus einer JSON-Datei, `apps/site/portfolio.config.json`, eine statische Portfolio-Website. Du füllst diese Datei in einem Editor, der auf deinem Computer läuft, von Hand oder mit einem Coding-Agenten wie Claude Code oder Codex. Dann baust du die Website und hostest die Dateien.

Es passt zu dir, wenn du ein Portfolio willst, das dir gehört: einfache Dateien, kein Konto, kein Server und keine Datenbank. Es gibt keine gehostete Version. Du startest es aus einer Kopie dieses Repos, also brauchst du Node.js auf deinem Computer.

![Der Editor: Abschnitte links, Live-Vorschau in der Mitte, das Profil-Formular rechts](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## Themes

|                                                              Classic                                                               |                                                             Terminal                                                             |
| :--------------------------------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------------------------------: |
|          ![Theme Classic, dunkler Modus, mit dem Fußballspiel im Kopfbereich](../../docs/images/screenshots/classic.png)           | ![Theme Terminal, Palette Phosphor, dunkler Modus, mit dem Laufspiel im Kopfbereich](../../docs/images/screenshots/terminal.png) |
|                                                            **Midnight**                                                            |                                                            **Paper**                                                             |
|      ![Theme Midnight, Palette Ember, dunkler Modus, mit der Szene Crimson rooftops](../../docs/images/screenshots/forge.png)      |          ![Theme Paper, Palette Ivory, heller Modus, mit der Szene Ink ronin](../../docs/images/screenshots/paper.png)           |
|                                                             **Studio**                                                             |                                                                                                                                  |
| ![Theme Studio, Palette Poster, heller Modus, mit dem Spiel Poster chase im Kopfbereich](../../docs/images/screenshots/studio.png) |                                                                                                                                  |

Jeder Screenshot zeigt die Demo-Person, Hassaan. In der Konfiguration hat Midnight die ID `forge`. Der Kopfbereich kann mit einem kleinen Spiel beginnen (hier Classic, Terminal und Studio) oder mit einer Panorama-Szene (hier Midnight und Paper).

<a id="github-profile-readme"></a>

## GitHub-Profil-README

Der Editor kann auch ein README für dein GitHub-Profil schreiben. Es ist Markdown für deine Bio und deine Links, dazu SVG-Karten im Theme deiner Website: ein Kopf, Fähigkeiten, Zahlen, Jobs, Projekte sowie Schulen und Zertifikate. Die Kopfkarte zeigt die Szene deines Kopfbereichs. Ohne Szene zeigt sie eine kurze Schleife des Spiels in deinem Kopfbereich.

|                                                                                                                                   Kopf mit Spiel                                                                                                                                   |                                                                                                                                Kopf mit Szene                                                                                                                                 |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|      <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Kopfkarte Classic: ein Pixel-Fußballspiel über dem Namen" src="../../docs/images/github-readme/classic-football-light.svg"></picture>      | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Kopfkarte Midnight: eine rot beleuchtete Stadt bei Nacht über dem Namen" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Kopfkarte Terminal: ein Schlangenspiel über einem Prompt mit dem Namen" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |          <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Kopfkarte Paper: eine Tuschelandschaft über dem Namen" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>          |

- Jede Karte hat eine helle und eine dunkle Datei. GitHub zeigt die, die zum Theme des Besuchers passt.
- Die Karten bewegen sich nur mit CSS: keine Skripte und keine externen Links. Jede Datei ist kleiner als 300 KB. Die Bewegung stoppt für Besucher, die weniger Bewegung wünschen.
- Schalte jede Karte an oder aus und bring sie in jede Reihenfolge. Füge eigene Textblöcke hinzu oder bearbeite das Markdown von Hand.
- Eine Karte kann etwas anderes sagen als deine Website, und das README kann ein eigenes Design haben. Die Website liest die README-Einstellungen nie.

Um es zu erstellen, klicke im Editor auf **Export**, dann auf **GitHub README**. Es schreibt `README.md` und die Karten nach `github-profile/` im Export-Ordner. Leg diese Dateien in ein Repo mit demselben Namen wie dein GitHub-Benutzername.

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="Der obere Teil eines echten GitHub-Profils mit der Kopfkarte des Fußballspiels" src="../../docs/images/github-readme/profile-example-light.png"></picture>

Ein echtes Profil mit einem PortfolioForge-README: [auf GitHub öffnen][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="quick-start"></a>

## Schnellstart

Du brauchst Node.js 22.12 oder neuer. PortfolioForge nutzt pnpm 12.5.1.

**Ohne Terminal**

1. Klicke auf dieser Seite auf **Code**, dann auf **Download ZIP**, und entpacke die Datei.
2. Doppelklicke die Startdatei im Ordner: `start-windows.bat`, `start-mac.command` oder `start-linux.sh`.

Die Startdatei prüft Node.js. Fehlt pnpm, installiert sie pnpm für den ganzen Computer und sagt das vorher. Der erste Start installiert die Abhängigkeiten und dauert ein paar Minuten. Dann öffnet dein Browser den Editor. Wenn etwas fehlschlägt, lies [Start without coding](../../docs/start-without-coding.md).

**Mit Terminal**

Um pnpm zu bekommen, führe `corepack enable` aus, wenn dein Node.js Corepack enthält, oder `npm install -g pnpm@12.5.1`. Dann klone dieses Repo und führe in seinem Ordner aus:

```bash
pnpm install
pnpm dev:builder
```

Öffne `http://127.0.0.1:3200`. Das erste Öffnen kann bis zu einer Minute dauern, während der Editor kompiliert. Bis dahin bleibt der Tab leer.

<a id="make-your-site"></a>

## Deine Website erstellen

Es gibt drei Wege, die Konfiguration zu bearbeiten. Du kannst sie mischen.

**Im Editor.** Eine kurze Begrüßung fragt nach deinem Namen und deinem Titel, dann nach einem Theme. Du kannst jeden Schritt überspringen. Danach bearbeitest du jeden Abschnitt in einem Formular und siehst die Seite daneben sich ändern.

- Der Editor behält deinen Entwurf im Browser. Klicke auf "Save to site", um ihn in die Konfiguration zu schreiben.
- Klicke auf "Load from site", um die Konfiguration neu zu lesen, nachdem du oder ein Agent die Datei geändert hat.

**Mit einem Coding-Agenten.** Öffne das Repo in Claude Code oder Codex und bitte ihn, dein Portfolio zu bauen. [AGENTS.md](../../AGENTS.md) sagt dem Agenten, was er dich fragen soll, welche Datei er bearbeiten soll und wie er sie prüft.

**Von Hand.** Bearbeite `apps/site/portfolio.config.json`.

- Jedes Feld und seine erlaubten Werte stehen in `packages/schema/portfolio.config.schema.json`. Diese Datei wird aus `packages/schema/src/config.ts` erzeugt.
- `pnpm validate` prüft die Datei. Es listet jedes Problem mit seinem Pfad und den erlaubten Werten.
- `pnpm format:config` schreibt die Datei in ihrem Standardlayout.

Um die Website selbst zu sehen, so wie ein Besucher sie bekommt, führe `pnpm dev` aus und öffne `http://127.0.0.1:3100`.

<a id="features"></a>

## Funktionen

[AGENTS.md](../../AGENTS.md) beschreibt jede Option vollständig. Kurz gesagt:

- **Aussehen.** Jedes der 5 Themes hat eigene Paletten, Schriften und Abschnittslayouts, im hellen und dunklen Modus. Statt einer Palette kannst du zwei eigene Farben nutzen: das Theme hält den Text lesbar (WCAG AA). Du kannst Besucher zu bis zu 3 anderen Themes wechseln lassen.
- **Abschnitte.** 22 Arten: hero, about, socials, experience, projects, skills, education, activity, testimonials, clients, open source, showcase, writing, services, stats, certificates, contact, custom, gallery, highlights, blog und video. Füge sie hinzu, blende sie aus und sortiere sie, wie du willst.
- **Blog.** Die Beiträge liegen auf der Website selbst. Jeder Beitrag hat eine eigene Seite, und `/blog/` listet sie, die neuesten zuerst.
- **Kopfbereich.** Eine Panorama-Szene oder bis zu 4 der 9 kleinen Spiele als Tabs. Ein Spiel lädt erst, wenn ein Besucher auf Play klickt.
- **Sprachen.** Der Editor und die eigenen Wörter der Seite (Navigation, Abschnittsnamen, Spielleiste) gibt es in 11 Sprachen: Englisch, Arabisch, Spanisch, Französisch, Deutsch, Portugiesisch, Russisch, Japanisch, Koreanisch, vereinfachtes Chinesisch und traditionelles Chinesisch. Eine Sprache, die von rechts nach links läuft, setzt die Richtung der Seite. Eine Website kann bis zu 7 weitere Sprachen dazunehmen, jede als eigene Seite unter `/<language>/`, mit einem Sprachmenü für Besucher.
- **Bilder und Video.** Der Editor kodiert ein hochgeladenes Foto neu als WebP, entfernt seine Kameradaten und bietet einen Zuschnitt an. "Get logo" holt das Icon einer Firma, und "Get screenshot" macht ein Bild der Live-Seite eines Projekts. Eine Galerie, ein Projekt und der Video-Abschnitt nehmen auch ein MP4.
- **Kontakt.** Ein Formular, das an einen Formulardienst deiner Wahl sendet oder das E-Mail-Programm des Besuchers öffnet. Du kannst einen CV-Download hinzufügen.
- **Bewertung.** Eine Zahl von 0 bis 100 für Inhalt, SEO, Barrierefreiheit und Design, aus Prüfungen, die auf deinem Computer laufen. Jeder Vorschlag öffnet sein Feld.
- **Suche und Teilen.** Der Build schreibt `robots.txt`, ein Web-Manifest, ein Favicon, eine 404-Seite und `sitemap.xml`, wenn `site.url` gesetzt ist. Die Seite hat einen Druckstil. Der Editor macht ein Favicon und ein Vorschaubild zum Teilen aus deinen Initialen und den Farben des Themes.
- **KI-Helfer.** Optional und nur im Editor. "Fill from my CV" baut die Seite aus einer PDF-, Word-, `.txt`- oder `.md`-Datei. "Edit with AI" ändert einen Teil oder einen einzelnen Listeneintrag. "Translate" übersetzt jeden Text der Seite. Du siehst jede Änderung, bevor du sie annimmst.
- **Export.** Der Export-Button schreibt einen Ordner oder ein Zip, fertig zum Hosten. Er kann auch ein [GitHub-Profil-README](#github-profile-readme) schreiben.

Die Bewegung stoppt für Besucher, die weniger Bewegung wünschen.

<a id="put-it-online"></a>

## Online stellen

Der Build erzeugt einfache statische Dateien, also funktioniert jeder statische Host. GitHub Pages ist kostenlos, und dieses Repo hat einen Workflow dafür, `.github/workflows/pages.yml`. Er baut und veröffentlicht die Website bei jedem Push auf `main`.

1. Klicke im Editor auf "Save to site".
2. Bring das Repo auf dein eigenes GitHub-Konto: forke es oder pushe deine Kopie in ein neues Repo.
3. Öffne im Repo **Settings**, dann **Pages**, und setze **Source** auf **GitHub Actions**. In einem Fork schalte außerdem die Workflows im Tab **Actions** ein.
4. Pushe auf `main` und warte, bis der Lauf grün wird. Die Seite des Laufs zeigt die Adresse deiner Website.
5. Trag diese Adresse in `site.url` in der Konfiguration ein und pushe noch einmal. Die Sitemap und die Vorschauen beim Teilen brauchen sie.

[Deploy to GitHub Pages](../../docs/deploy-github-pages.md) enthält die Details, eine eigene Domain und was zu tun ist, wenn ein Lauf fehlschlägt.

**Ohne Build-Schritt.** Setze zuerst `site.url`, dann klicke im Editor auf Export. Der Export baut die Website für den Pfad dieser Adresse. Der Ordner, den er schreibt, ist ein fertiges Repo mit der gebauten Website, einem Pages-Workflow und `DEPLOY.md`, das die Schritte auflistet.

**Auf einem anderen Host.** Führe `pnpm build:site` aus und lade `apps/site/out` hoch. Die Website wird für die Wurzel einer Domain gebaut. Für einen Unterpfad setze `PAGES_BASE_PATH` darauf, zum Beispiel `PAGES_BASE_PATH=my-repo`.

<a id="privacy"></a>

## Datenschutz

**Deine Website.** Keine Analytics und keine Anfragen an Dritte, mit zwei Ausnahmen, die du wählst:

- Das Kontaktformular, wenn du `form.action` setzt: ein POST an diese Adresse, wenn ein Besucher auf Send klickt.
- Ein Video von YouTube oder Vimeo, wenn du eins hinzufügst: der Player lädt erst, wenn ein Besucher auf Play klickt.

**Der Editor.** Er läuft auf deinem Computer und lauscht nur auf `127.0.0.1`, also können andere Computer im Netzwerk ihn nicht erreichen. Er kontaktiert eine andere Website nur, wenn du auf einen Button klickst:

- "Get logo": die Firmen-Website, die du eingegeben hast.
- "Get screenshot": der Projektlink, den du eingegeben hast, und was diese Seite lädt.
- "Get from GitHub": github.com, mit dem Benutzernamen, den du eingegeben hast.
- Ein KI-Button: der Anbieter, den du verbunden hast. Die Zeile unter dem Button sagt, was gesendet wird.

**KI.** Die gebaute Website ruft nie eine KI auf. Im Editor kannst du eine auf zwei Arten verbinden:

- Dein eigenes Programm `claude` (Claude Code) oder `codex` (experimentell). Es läuft mit deiner eigenen Anmeldung und deinem Tarif. Ob dein Tarif die Nutzung aus einer anderen App erlaubt, regelt der Anbieter: prüfe seine Bedingungen.
- Ein API-Schlüssel für Anthropic, OpenAI, Gemini oder einen OpenAI-kompatiblen Dienst. Der Schlüssel wird in `.portfolioforge.local.json` im Stammordner des Repos gespeichert (von git ignoriert), nie im Browser oder in der Website.

[SECURITY.md](../../SECURITY.md) beschreibt, wie die beiden Programme abgesichert sind und was noch nicht von Hand geprüft ist.

**Telemetrie von Next.js.** Next.js betreibt den Editor und den Entwicklungsserver und kann anonyme Nutzungsdaten an Vercel senden. Dieses Repo schaltet das in den Startdateien und in beiden Builds ab. Ein Fall bleibt: `pnpm dev` oder `pnpm dev:builder`, in ein Terminal getippt, kann noch Nutzungsdaten senden. [SECURITY.md](../../SECURITY.md) enthält den Befehl, der auch das abschaltet. Die gebaute Website enthält keine Telemetrie.

<a id="help"></a>

## Hilfe

- Ein Fehler oder eine Idee: [öffne ein Issue](../../../../issues/new/choose).
- Eine Frage: [Discussions](../../../../discussions).
- Ein Sicherheitsproblem: öffne kein Issue. Folge [SECURITY.md](../../SECURITY.md).
- Weitere Anleitungen und Referenz: der [Index der Dokumentation](../../docs/README.md).

<a id="contributing"></a>

## Mitmachen

Lies zuerst [CONTRIBUTING.md](../../CONTRIBUTING.md) und den [Verhaltenskodex](../../CODE_OF_CONDUCT.md). CONTRIBUTING.md listet die Prüfungen, die jede Änderung bestehen muss. [AGENTS.md](../../AGENTS.md) hat Schritt-für-Schritt-Anleitungen für eine neue Abschnittsart, eine Variante, ein Theme, ein eingebautes Bild oder ein Spiel. Geplante Arbeit steht in der [Roadmap](../../docs/ROADMAP.md), Änderungen im [Changelog](../../CHANGELOG.md).

<details>
<summary>Aufbau des Repos</summary>

- `apps/site`: die Website, aus der Konfiguration gebaut.
- `apps/builder`: der lokale Editor.
- `packages/schema`: das Schema der Konfiguration und sein JSON Schema.
- `packages/sections`: ein Ordner pro Abschnittsart.
- `packages/themes`: die Themes und ihre Paletten.
- `packages/engine`: macht aus einer Konfiguration eine Seite, und die eingebauten Bilder.
- `packages/decor`: Rahmen, Raster und andere Dekoration der Seite.
- `packages/ui`: Formularelemente für den Editor.
- `packages/export`: die zusätzlichen Dateien des Exports und das GitHub-Profil-README.
- `packages/demo-data`: die Demo-Person, Hassaan.

</details>

<a id="licence"></a>

## Lizenz

[MIT](../../LICENSE). Schriften und Grafiken haben eigene Einträge in [docs/assets.md](../../docs/assets.md).
