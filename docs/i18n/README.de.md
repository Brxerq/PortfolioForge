<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Deine eigene Portfolio-Website, aus einer einzigen Konfigurationsdatei. Kostenlos, Open Source und privat.**<br>
Bau sie in einem Editor auf deinem Computer, oder lass einen KI-Agenten sie schreiben. Stell sie mit einem Klick kostenlos online.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · **Deutsch** · [Русский](README.ru.md) · [العربية](README.ar.md)

[Live-Beispiel][live-example] · [Schnellstart](#quick-start) · [Veröffentlichen](#put-it-online) · [KI-Agenten](#build-it-with-claude-code-or-codex) · [Funktionen](#features) · [FAQ](#faq) · [Hilfe](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge macht deine Portfolio-Website aus einer einzigen Datei. Du füllst einen Editor aus, der auf deinem eigenen Computer läuft, und siehst, wie sich die Seite beim Tippen ändert. Dann stellt ein Knopf die Website kostenlos online.

- **Für:** Entwickler, Designer, Studierende und alle, die eine persönliche Website wollen, ohne für einen Website-Baukasten zu bezahlen.
- **Du bekommst:** eine schnelle statische Website (einfaches HTML, CSS und Bilder), mit SEO-Dateien, einer 404-Seite und einem GitHub-Profil-README.
- **Du brauchst nicht:** ein Konto bei uns, einen Server, eine Domain oder Programmierkenntnisse. KI ist optional.

**Sieh dir eine echte an:** [ein Live-Portfolio öffnen, das mit PortfolioForge gemacht ist][live-example].

[live-example]: https://hassaan.space

![Der Editor: links die Abschnitte, in der Mitte die Live-Vorschau, rechts das Profil-Formular](../../docs/images/screenshots/builder.png)

<a id="how-it-works"></a>

## So funktioniert es

1. **Starte den Editor** auf deinem Computer. Er öffnet sich in deinem Browser.
2. **Trag deine Daten ein.** Wähle ein Theme, füge deine Arbeit, Projekte und Bilder hinzu. Alles kommt in eine Datei, `apps/site/portfolio.config.json`.
3. **Drück auf Exportieren, dann auf Auf GitHub Pages veröffentlichen oder Bei Vercel veröffentlichen.** Ein bis zwei Minuten später ist deine Website online.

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

<a id="requirements"></a>

### Voraussetzungen

| Du brauchst                                        | Wofür                            | So bekommst du es                                   |
| -------------------------------------------------- | -------------------------------- | --------------------------------------------------- |
| [Node.js](https://nodejs.org) 22.12 oder neuer     | Alles                            | Installiere die **LTS**-Version                     |
| [Git](https://git-scm.com)                         | Auf GitHub Pages veröffentlichen | Einmal installieren                                 |
| [GitHub CLI](https://cli.github.com) (`gh`)        | Auf GitHub Pages veröffentlichen | Installieren, dann einmal `gh auth login` ausführen |
| Ein kostenloses [GitHub](https://github.com)-Konto | Auf GitHub Pages veröffentlichen | Registrieren                                        |
| Ein kostenloses [Vercel](https://vercel.com)-Konto | Bei Vercel veröffentlichen       | Registrieren, dann einen Schlüssel erstellen        |

Für die Website selbst brauchst du nur Node.js. Der Rest ist für das Veröffentlichen mit einem Klick: Git, die GitHub CLI und GitHub für GitHub Pages, oder nur ein Vercel-Konto für Vercel.

### Weg 1: ohne Terminal

1. Klick auf dieser Seite auf den grünen Knopf **Code**, dann auf **Download ZIP**.
2. Entpacke die Datei.
3. Doppelklick auf die Startdatei für deinen Computer: `start-windows.bat`, `start-mac.command` oder `start-linux.sh`.
4. Warte. Der erste Start installiert, was der Editor braucht, und dauert ein paar Minuten.
5. Der Editor öffnet sich in deinem Browser unter `http://127.0.0.1:3200`. Lass das schwarze Fenster offen, während du arbeitest.

Probleme? Lies [Start without coding](../../docs/start-without-coding.md).

### Weg 2: mit Terminal

Klone dieses Repo (kopier seine Adresse über den grünen Knopf **Code**) und führe dann aus:

```bash
cd PortfolioForge
corepack enable   # oder: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Öffne `http://127.0.0.1:3200`. Das erste Laden kann bis zu einer Minute dauern.

### Deine Seite machen

1. Gib auf dem Willkommensbildschirm deinen Namen und deine Überschrift ein und wähle dann ein Theme. Du kannst beides später ändern.
2. Klick links auf einen Teil, etwa **Profil** oder einen Abschnitt, und füll rechts das Formular aus.
3. Ersetze die Daten der Demo-Person durch deine eigenen. **Bewertung** zeigt, was noch fehlt.
4. Drück auf **In die Website speichern**. Das schreibt deine Änderungen in `apps/site/portfolio.config.json`.

Um die fertige Website so zu sehen wie ein Besucher, führe `pnpm dev` aus und öffne `http://127.0.0.1:3100`.

<a id="put-it-online"></a>

## Veröffentlichen

### Ein Klick: Auf GitHub Pages veröffentlichen (empfohlen)

1. Installiere Git und die GitHub CLI (siehe [Voraussetzungen](#requirements)).
2. Führe in einem Terminal einmal `gh auth login` aus und folge den Schritten.
3. Drück im Editor auf **Exportieren**, dann auf **Auf GitHub Pages veröffentlichen**.
4. Gib einen Namen für das Repo ein, zum Beispiel `portfolio`. Der Dialog zeigt die Adresse deiner Website.
5. Drück auf **Veröffentlichen**.

Der Editor setzt die Adresse deiner Website, baut die Website, erstellt ein öffentliches Repo in deinem Konto, schaltet GitHub Pages ein und pusht die Dateien. Etwa eine Minute später ist die Website online. Nach einer Änderung drückst du wieder auf **Veröffentlichen**.

> [!NOTE]
> Der Editor nutzt die eigene Anmeldung der GitHub CLI. Er liest nur deinen GitHub-Benutzernamen und deine ID. Er liest oder speichert nie einen Token, und er macht nie einen Force-Push.

### Ein Klick: Bei Vercel veröffentlichen (ohne GitHub)

1. Registriere dich auf [vercel.com](https://vercel.com). Der kostenlose Hobby-Tarif ist für persönliche, nicht kommerzielle Websites.
2. Erstelle einen Schlüssel unter [vercel.com/account/tokens](https://vercel.com/account/tokens).
3. Drück im Editor auf **Exportieren**, dann auf **Bei Vercel veröffentlichen**. Füge den Schlüssel ein und drück auf **Schlüssel speichern**.
4. Gib einen Projektnamen ein, zum Beispiel `portfolio`, und drück auf **Veröffentlichen**.

Der Editor erstellt das Projekt in deinem Vercel-Konto, setzt die Adresse deiner Website darauf, baut die Website und lädt nur die Website-Dateien hoch. Ein bis zwei Minuten später ist die Website unter einer Adresse wie `https://portfolio.vercel.app` online. Nach einer Änderung drückst du wieder auf **Veröffentlichen**.

> [!NOTE]
> Der Schlüssel bleibt in `.portfolioforge.local.json` auf deinem Computer und geht nur an Vercel. Vercel bekommt nur die fertige Website, nicht deine Konfigurationsdatei oder den Editor. Behalte also deine eigene Kopie von `apps/site/portfolio.config.json` und `apps/site/public/uploads`.

### Von Hand

Drück im Editor auf **Exportieren**. Du bekommst einen Ordner, der eine fertige Website ist: einfache Dateien, kein Build-Schritt. `DEPLOY.md` im Ordner enthält jeden Schritt.

- **GitHub Pages.** Lade den Ordner in ein neues öffentliches Repo hoch. Stell unter **Settings**, **Pages** die **Source** auf **GitHub Actions**.
- **Vercel.** Leg den Ordner in ein GitHub-Repo. Importiere es in Vercel mit dem Preset **Other** und ohne Build-Befehl.
- **Netlify oder Cloudflare Pages.** Zieh den Ordner auf ihre Upload-Seite.

Bevor du von Hand exportierst, trag im Editor die Adresse deiner Website ein (**Website**, **Webadresse**). Der Build wird für diese Adresse gemacht. Mehr in [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="build-it-with-claude-code-or-codex"></a>

## Mit Claude Code oder Codex bauen

Ein KI-Coding-Agent kann die Seite für dich bauen. [AGENTS.md](../../AGENTS.md) sagt dem Agenten, was zu tun ist. Er fragt nach deinen Daten, bearbeitet nur die Konfigurationsdatei und prüft sie mit `pnpm validate`.

1. Öffne diesen Ordner in [Claude Code](https://claude.com/claude-code) oder [Codex](https://openai.com/codex).
2. Bitte ihn zum Beispiel:

```text
Bau mein Portfolio. Frag mich zuerst nach meinen Daten. Nimm das Theme Terminal.
```

```text
Hier ist mein Lebenslauf als Text. Füll mein Portfolio damit aus und führe dann pnpm validate aus.
```

```text
Starte die Website und zeig sie mir.
```

Der Agent erfindet keine Fakten über dich: Er fragt. Um die Website online zu stellen, nimm im Editor **Auf GitHub Pages veröffentlichen** oder **Bei Vercel veröffentlichen**.

Die eigenen KI-Knöpfe des Editors ("Aus meinem Lebenslauf füllen", "Mit KI bearbeiten", "Übersetzen") können auch dein installiertes `claude`- oder `codex`-Programm nutzen, oder einen API-Schlüssel. Du siehst jede Änderung, bevor du sie annimmst.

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

Um es zu nutzen, drück auf **Exportieren**, dann auf **GitHub-README**. Die Dateien kommen nach `github-profile/` im Export-Ordner. Leg sie in ein öffentliches Repo, das genauso heißt wie dein GitHub-Benutzername.

<a id="features"></a>

## Funktionen

- **5 Themes** mit eigenen Paletten, Schriften und Layouts, hell und dunkel. Oder nimm zwei eigene Farben.
- **22 Abschnittsarten**, von Projekten und Berufserfahrung bis zu einem Blog, einer Galerie und einem Video.
- **9 kleine Spiele** für den Hero, oder 20 Panoramaszenen.
- **11 Sprachen** für den Editor und die Seite, auch von rechts nach links. Eine Website kann bis zu 7 weitere hinzufügen.
- **Deine eigenen Bilder**: im Editor zugeschnitten, verkleinert und von Kameradaten befreit.
- **Eine Bewertung** von 0 bis 100 für Inhalt, SEO, Barrierefreiheit und Design, mit Korrekturen.
- **Optionale KI**: Füll die Seite aus deinem Lebenslauf, bearbeite jeden Teil oder übersetze die Website.
- **SEO-Dateien**, für dich erstellt: Sitemap, Favicon, Teilen-Bild, 404-Seite.
- **Veröffentlichen mit einem Klick** auf GitHub Pages, kostenlos.

Jede Option steht in [AGENTS.md](../../AGENTS.md).

<a id="faq"></a>

## FAQ

<details>
<summary><b>Ist es kostenlos?</b></summary>

Ja. PortfolioForge ist kostenlos und Open Source ([MIT](../../LICENSE)). GitHub Pages hostet die Website eines öffentlichen Repos kostenlos.

</details>

<details>
<summary><b>Muss ich programmieren können?</b></summary>

Nein. Lade die ZIP-Datei herunter, doppelklicke auf die Startdatei und füll die Formulare aus. Siehe [Start without coding](../../docs/start-without-coding.md).

</details>

<details>
<summary><b>Brauche ich KI oder einen API-Schlüssel?</b></summary>

Nein. Jeder Teil funktioniert ohne KI. KI hilft dir nur, Text schneller zu schreiben und zu bearbeiten.

</details>

<details>
<summary><b>Kann ich meine eigene Domain nutzen?</b></summary>

Ja, von Hand. Setz im Editor (**Website**) die Webadresse auf deine Domain, drück auf **Exportieren** und pushe den Ordner. Folge dann "Your own domain" in [Deploy to GitHub Pages](../../docs/deploy-github-pages.md). **Veröffentlichen** mit einem Klick baut nur für die `github.io`-Adresse.

</details>

<details>
<summary><b>Wie ändere ich meine Website später?</b></summary>

Starte den Editor wieder, mach die Änderung und drück wieder auf **Veröffentlichen**. Deine Daten bleiben in `apps/site/portfolio.config.json`.

</details>

<details>
<summary><b>Kann ich mein eigenes Foto hinzufügen?</b></summary>

Ja. Nimm "Bild hochladen" an einem Bildfeld im Editor und drück dann auf **In die Website speichern**. Der Editor schneidet es zu, verkleinert es und entfernt die Kameradaten.

</details>

<details>
<summary><b>Verlassen meine Daten meinen Computer?</b></summary>

Nur wenn du einen Knopf dafür drückst, etwa **Veröffentlichen**, "Logo holen" oder einen KI-Knopf. Die Zeile unter jedem KI-Knopf sagt, was er sendet. Siehe [Datenschutz](#privacy).

</details>

<a id="troubleshooting"></a>

## Fehlerbehebung

| Problem                                                                       | Lösung                                                                                                                        |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| "Node.js is missing or too old"                                               | Installiere die LTS-Version von [nodejs.org](https://nodejs.org) und starte dann neu.                                         |
| "Port 3200 is already in use"                                                 | Der Editor läuft vielleicht schon: Öffne `http://127.0.0.1:3200`. Oder schließ das andere Programm.                           |
| Der Browser-Tab bleibt leer                                                   | Warte. Das erste Laden kann bis zu einer Minute dauern, während der Editor kompiliert.                                        |
| Veröffentlichen meldet, gh sei nicht installiert oder nicht angemeldet        | Installiere die [GitHub CLI](https://cli.github.com), führe `gh auth login` aus und versuche es dann erneut.                  |
| Veröffentlichen meldet, deine Anmeldung dürfe keine Workflow-Dateien ändern   | Führe `gh auth refresh -s workflow` aus und versuche es dann erneut.                                                          |
| Bei Vercel veröffentlichen meldet, Vercel habe den Schlüssel nicht angenommen | Erstelle einen neuen Schlüssel unter [vercel.com/account/tokens](https://vercel.com/account/tokens) und speichere ihn erneut. |
| `pnpm validate` listet Probleme auf                                           | Jede Zeile nennt den Pfad und die erlaubten Werte. Behebe jedes Problem.                                                      |

Warnungen von Windows und Mac beim Öffnen einer Startdatei: siehe [Start without coding](../../docs/start-without-coding.md).

<a id="privacy"></a>

## Datenschutz

- **Die Website** hat keine Analyse und ruft keine andere Website auf, außer einem Kontaktformular-Dienst oder einem YouTube- oder Vimeo-Video, das du selbst hinzufügst.
- **Der Editor** läuft nur auf deinem Computer. Er kontaktiert eine andere Website nur, wenn du einen Knopf dafür drückst, etwa "Logo holen" oder **Veröffentlichen**.
- **KI ist optional.** Nutze dein eigenes `claude`- oder `codex`-Programm oder einen API-Schlüssel. Der Schlüssel bleibt auf deinem Computer, nie in der Website.

Details in [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## Hilfe und Mitmachen

- Ein Fehler oder eine Idee: [Issue öffnen](../../../../issues/new/choose). Eine Frage: [Discussions](../../../../discussions).
- Ein Sicherheitsproblem: Folge [SECURITY.md](../../SECURITY.md), kein Issue.
- Wenn du mitmachen willst, lies [CONTRIBUTING.md](../../CONTRIBUTING.md) und den [Verhaltenskodex](../../CODE_OF_CONDUCT.md).
- Alle Dokumente stehen im [Dokumentationsindex](../../docs/README.md).

<a id="licence"></a>

## Lizenz

[MIT](../../LICENSE). Schriften und Grafiken: [docs/assets.md](../../docs/assets.md).
