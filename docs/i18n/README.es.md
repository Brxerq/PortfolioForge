<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Tu propio sitio de portafolio, desde un solo archivo de configuración. Gratis, de código abierto y privado.**<br>
Créalo en un editor en tu computadora, o deja que un agente de IA lo escriba. Aloja el sitio estático donde quieras.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español** · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Ejemplo en vivo][live-example] · [Temas](#themes) · [Inicio rápido](#quick-start) · [Ponlo en línea](#put-it-online) · [README de GitHub](#github-profile-readme) · [Funciones](#features) · [Privacidad](#privacy) · [Ayuda](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Temas: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Idiomas: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![Sin rastreo](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge crea tu sitio de portafolio desde un solo archivo. Edítalo en un editor en tu computadora, expórtalo y ponlo en línea gratis. Sin cuenta, sin servidor, sin rastreo.

**Mira uno real:** [abre un portafolio en vivo hecho con PortfolioForge][live-example].

[live-example]: https://hassaan.space

![El editor: secciones a la izquierda, vista previa en vivo en el centro, el formulario de perfil a la derecha](../../docs/images/screenshots/builder.png)

<a id="themes"></a>

## Temas

|                                                           Classic                                                            |                                                              Terminal                                                               |
| :--------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------: |
|        ![Tema Classic, modo oscuro, con el juego de fútbol en la portada](../../docs/images/screenshots/classic.png)         | ![Tema Terminal, paleta Phosphor, modo oscuro, con el juego del corredor en la portada](../../docs/images/screenshots/terminal.png) |
|                                                         **Midnight**                                                         |                                                              **Paper**                                                              |
|     ![Tema Midnight, paleta Ember, modo oscuro, con la escena Crimson rooftops](../../docs/images/screenshots/forge.png)     |              ![Tema Paper, paleta Ivory, modo claro, con la escena Ink ronin](../../docs/images/screenshots/paper.png)              |
|                                                          **Studio**                                                          |                                                                                                                                     |
| ![Tema Studio, paleta Poster, modo claro, con el juego Poster chase en la portada](../../docs/images/screenshots/studio.png) |                                                                                                                                     |

La portada abre con un pequeño juego que puedes jugar (Classic, Terminal, Studio) o con una escena panorámica (Midnight, Paper). Cada captura muestra a la persona de demostración, Hassaan.

<a id="quick-start"></a>

## Inicio rápido

Necesitas [Node.js](https://nodejs.org) 22.12 o más reciente.

**Sin terminal:** haz clic en **Code**, luego en **Download ZIP**, y descomprímelo. Haz doble clic en `start-windows.bat`, `start-mac.command` o `start-linux.sh`. La primera ejecución tarda unos minutos, y luego el editor se abre en tu navegador. ¿Problemas? Lee [Start without coding](../../docs/start-without-coding.md).

**Con terminal:** clona este repositorio y ejecuta:

```bash
corepack enable   # o: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Abre `http://127.0.0.1:3200`. La primera carga puede tardar hasta un minuto.

Para ver el sitio terminado como lo ve un visitante, ejecuta `pnpm dev` y abre `http://127.0.0.1:3100`.

En el editor, rellena cada sección y mira cómo cambia la página a su lado. También puedes pedirle a un agente de programación como Claude Code o Codex que lo cree: [AGENTS.md](../../AGENTS.md) le dice qué hacer.

<a id="put-it-online"></a>

## Ponlo en línea

Pulsa **Export** en el editor. Obtienes una carpeta que es un sitio terminado: archivos simples, sin paso de generación. Ponla en cualquiera de estos, gratis:

- **GitHub Pages.** Sube la carpeta a un repositorio público nuevo de GitHub. En **Settings**, **Pages**, pon **Source** en **GitHub Actions**. El flujo de trabajo de la carpeta publica el sitio, y cada push lo actualiza.
- **Vercel.** Pon la carpeta en un repositorio de GitHub. En Vercel, haz clic en **Add New**, **Project**, e impórtalo. Deja el preset **Other**, sin comando de generación, y haz clic en **Deploy**.
- **Netlify o Cloudflare Pages.** Suelta la carpeta en su página de subida.

Antes de exportar, pon la dirección de tu sitio en el editor (Site, Web address): la generación se hace para esa dirección. `DEPLOY.md` en la carpeta tiene cada paso. Más en [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="github-profile-readme"></a>

## README de perfil de GitHub

La exportación también puede crear un README para tu perfil de GitHub, con tarjetas animadas en el tema de tu sitio. La tarjeta de cabecera muestra el juego o la escena de tu portada.

|                                                                                                                                        Cabecera con juego                                                                                                                                        |                                                                                                                                 Cabecera con escena                                                                                                                                  |
| :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|   <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Tarjeta de cabecera Classic: un partido de fútbol en píxeles sobre el nombre" src="../../docs/images/github-readme/classic-football-light.svg"></picture>   | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Tarjeta de cabecera Midnight: una ciudad de noche con luz roja sobre el nombre" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Tarjeta de cabecera Terminal: un juego de la serpiente sobre un prompt con el nombre" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |         <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Tarjeta de cabecera Paper: un paisaje en tinta sobre el nombre" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>         |

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="La parte superior de un perfil real de GitHub con un README de PortfolioForge: la tarjeta de cabecera del juego de fútbol sobre el nombre" src="../../docs/images/github-readme/profile-example-light.png"></picture>

Un perfil real hecho con PortfolioForge: [ábrelo en GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="features"></a>

## Funciones

- **5 temas** con sus propias paletas, fuentes y diseños, en modo claro y oscuro. O usa dos colores propios.
- **22 tipos de sección**, desde proyectos y experiencia hasta un blog, una galería y un video.
- **9 pequeños juegos** para la portada, o 16 escenas panorámicas.
- **11 idiomas** para el editor y la página, también de derecha a izquierda. Un sitio puede añadir hasta 7 más.
- **Tus propias imágenes**: recortadas, reducidas y sin datos de cámara en el editor.
- **Una puntuación** de 0 a 100 en contenido, SEO, accesibilidad y diseño, con correcciones.
- **IA opcional**: rellena la página desde tu CV, edita cualquier parte o traduce el sitio. Ves cada cambio antes de aceptarlo.
- **Archivos SEO** hechos para ti: sitemap, favicon, imagen para compartir, página 404.

Cada opción está en [AGENTS.md](../../AGENTS.md).

<a id="privacy"></a>

## Privacidad

- **El sitio** no tiene analíticas y no llama a ningún otro sitio, salvo un servicio de formulario de contacto o un video de YouTube o Vimeo que tú mismo añades.
- **El editor** funciona solo en tu computadora. Contacta otro sitio solo cuando pulsas un botón para ello, como "Get logo".
- **La IA es opcional.** Usa tu propio programa `claude` o `codex`, o una clave de API. La clave se queda en tu computadora, nunca en el sitio.

Detalles en [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## Ayuda y contribuciones

- Un error o una idea: [abre un issue](../../../../issues/new/choose). Una pregunta: [Discussions](../../../../discussions).
- Un problema de seguridad: sigue [SECURITY.md](../../SECURITY.md), no abras un issue.
- Para contribuir, lee [CONTRIBUTING.md](../../CONTRIBUTING.md). Toda la documentación está en el [índice de la documentación](../../docs/README.md).

<a id="licence"></a>

## Licencia

[MIT](../../LICENSE). Fuentes e ilustraciones: [docs/assets.md](../../docs/assets.md).
