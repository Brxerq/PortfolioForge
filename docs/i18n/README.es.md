<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Tu propio sitio de portafolio, desde un solo archivo de configuración. Gratis, de código abierto y privado.**<br>
Créalo en un editor en tu computadora, o deja que un agente de IA lo escriba. Aloja el sitio estático donde quieras.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español** · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Inicio rápido](#quick-start) · [Temas](#themes) · [README de GitHub](#github-profile-readme) · [Crea tu sitio](#make-your-site) · [Funciones](#features) · [Publicar](#put-it-online) · [Privacidad](#privacy) · [Ayuda](#help) · [Contribuir](#contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Temas: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Idiomas: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![Sin rastreo](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge convierte un archivo JSON, `apps/site/portfolio.config.json`, en un sitio de portafolio estático. Llenas ese archivo en un editor que funciona en tu computadora, a mano, o con un agente de programación como Claude Code o Codex. Luego generas el sitio y alojas los archivos.

Te sirve si quieres un portafolio que sea tuyo: archivos simples, sin cuenta, sin servidor y sin base de datos. No hay versión alojada. Lo ejecutas desde una copia de este repositorio, así que necesitas Node.js en tu computadora.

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

Cada captura muestra a la persona de demostración, Hassaan. En la configuración, Midnight tiene el id `forge`. La portada puede abrir con un pequeño juego (aquí Classic, Terminal y Studio) o con una escena panorámica (aquí Midnight y Paper).

<a id="github-profile-readme"></a>

## README de perfil de GitHub

El editor también puede escribir un README para tu perfil de GitHub. Es Markdown para tu biografía y tus enlaces, más tarjetas SVG en el tema de tu sitio: una cabecera, habilidades, cifras, empleos, proyectos, y estudios y certificados. La tarjeta de cabecera muestra la escena de tu portada. Sin escena, muestra un bucle corto del juego de tu portada.

|                                                                                                                                        Cabecera con juego                                                                                                                                        |                                                                                                                                 Cabecera con escena                                                                                                                                  |
| :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|   <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/classic-football-dark.svg"><img alt="Tarjeta de cabecera Classic: un partido de fútbol en píxeles sobre el nombre" src="../../docs/images/github-readme/classic-football-light.svg"></picture>   | <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/forge-scene-dark.svg"><img alt="Tarjeta de cabecera Midnight: una ciudad de noche con luz roja sobre el nombre" src="../../docs/images/github-readme/forge-scene-light.svg"></picture> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/terminal-snake-dark.svg"><img alt="Tarjeta de cabecera Terminal: un juego de la serpiente sobre un prompt con el nombre" src="../../docs/images/github-readme/terminal-snake-light.svg"></picture> |         <picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/paper-scene-dark.svg"><img alt="Tarjeta de cabecera Paper: un paisaje en tinta sobre el nombre" src="../../docs/images/github-readme/paper-scene-light.svg"></picture>         |

- Cada tarjeta tiene un archivo claro y uno oscuro. GitHub muestra el que coincide con el tema del visitante.
- Las tarjetas se mueven solo con CSS: sin scripts y sin enlaces externos. Cada archivo pesa menos de 300 KB. El movimiento se detiene para los visitantes que piden movimiento reducido.
- Activa o desactiva cada tarjeta y ponlas en el orden que quieras. Añade tus propios bloques de texto, o edita el Markdown a mano.
- Una tarjeta puede decir otras cosas que tu sitio, y el README puede tener su propio diseño. El sitio nunca lee los ajustes del README.

Para crearlo, pulsa **Export** en el editor y luego **GitHub README**. Escribe `README.md` y las tarjetas en `github-profile/` dentro de la carpeta de exportación. Pon esos archivos en un repositorio con el mismo nombre que tu nombre de usuario de GitHub.

<picture><source media="(prefers-color-scheme: dark)" srcset="../../docs/images/github-readme/profile-example-dark.png"><img alt="La parte superior de un perfil real de GitHub, con la tarjeta de cabecera del juego de fútbol" src="../../docs/images/github-readme/profile-example-light.png"></picture>

Un perfil real con un README de PortfolioForge: [ábrelo en GitHub][profile-example].

[profile-example]: https://github.com/Brxerq

<a id="quick-start"></a>

## Inicio rápido

Necesitas Node.js 22.12 o más reciente. PortfolioForge usa pnpm 12.5.1.

**Sin terminal**

1. En esta página, haz clic en **Code**, luego en **Download ZIP**, y descomprímelo.
2. Haz doble clic en el archivo de inicio de la carpeta: `start-windows.bat`, `start-mac.command` o `start-linux.sh`.

El archivo de inicio revisa Node.js. Si falta pnpm, instala pnpm para toda la computadora y lo avisa antes. La primera ejecución instala las dependencias y tarda unos minutos. Luego tu navegador abre el editor. Si algo falla, lee [Start without coding](../../docs/start-without-coding.md).

**Con terminal**

Para obtener pnpm, ejecuta `corepack enable` si tu Node.js incluye Corepack, o `npm install -g pnpm@12.5.1`. Luego clona este repositorio y ejecuta esto en su carpeta:

```bash
pnpm install
pnpm dev:builder
```

Abre `http://127.0.0.1:3200`. La primera vez puede tardar hasta un minuto mientras el editor compila. La pestaña queda en blanco hasta entonces.

<a id="make-your-site"></a>

## Crea tu sitio

Hay tres formas de editar la configuración. Puedes combinarlas.

**En el editor.** Una breve bienvenida te pide tu nombre y titular, y luego un tema. Puedes saltar cada paso. Después editas cada sección en un formulario y ves cómo cambia la página a su lado.

- El editor guarda tu borrador en el navegador. Pulsa "Save to site" para escribirlo en la configuración.
- Pulsa "Load from site" para volver a leer la configuración después de que tú o un agente cambiaran el archivo.

**Con un agente de programación.** Abre el repositorio en Claude Code o Codex y pídele que cree tu portafolio. [AGENTS.md](../../AGENTS.md) le dice al agente qué preguntarte, qué archivo editar y cómo revisarlo.

**A mano.** Edita `apps/site/portfolio.config.json`.

- Cada campo y sus valores permitidos están en `packages/schema/portfolio.config.schema.json`. Ese archivo se genera desde `packages/schema/src/config.ts`.
- `pnpm validate` revisa el archivo. Lista cada problema con su ruta y los valores permitidos.
- `pnpm format:config` escribe el archivo en su formato estándar.

Para ver el sitio en sí, como lo recibe un visitante, ejecuta `pnpm dev` y abre `http://127.0.0.1:3100`.

<a id="features"></a>

## Funciones

[AGENTS.md](../../AGENTS.md) describe cada opción en detalle. En resumen:

- **Aspecto.** Cada uno de los 5 temas tiene sus propias paletas, fuentes y diseños de sección, en modo claro y oscuro. Puedes usar dos colores propios en lugar de una paleta: el tema mantiene el texto legible (WCAG AA). Puedes dejar que los visitantes cambien a hasta 3 temas más.
- **Secciones.** 22 tipos: hero, about, socials, experience, projects, skills, education, activity, testimonials, clients, open source, showcase, writing, services, stats, certificates, contact, custom, gallery, highlights, blog y video. Añádelas, ocúltalas y reordénalas como quieras.
- **Blog.** Las entradas viven en el propio sitio. Cada entrada tiene su propia página, y `/blog/` las lista, la más reciente primero.
- **Portada.** Una escena panorámica, o hasta 4 de los 9 pequeños juegos como pestañas. Un juego se carga solo cuando un visitante pulsa Play.
- **Idiomas.** El editor y los textos propios de la página (navegación, nombres de sección, barra del juego) vienen en 11 idiomas: inglés, árabe, español, francés, alemán, portugués, ruso, japonés, coreano, chino simplificado y chino tradicional. Un idioma de derecha a izquierda define la dirección de la página. Un sitio puede añadir hasta 7 idiomas más, cada uno como su propia página en `/<language>/`, con un menú de idiomas para los visitantes.
- **Imágenes y video.** El editor convierte una foto subida a WebP, quita sus datos de cámara y ofrece un recorte. "Get logo" obtiene el icono de una empresa, y "Get screenshot" toma una captura de la página en vivo de un proyecto. Una galería, un proyecto y la sección de video también aceptan un MP4.
- **Contacto.** Un formulario que envía a un servicio de formularios que tú eliges, o abre el programa de correo del visitante. Puedes añadir una descarga del CV.
- **Puntuación.** Un número de 0 a 100 en contenido, SEO, accesibilidad y diseño, a partir de revisiones que se ejecutan en tu computadora. Cada sugerencia abre su campo.
- **Búsqueda y compartir.** La generación escribe `robots.txt`, un manifiesto web, un favicon, una página 404 y `sitemap.xml` cuando `site.url` está definido. La página tiene un estilo de impresión. El editor crea un favicon y una imagen para compartir a partir de tus iniciales y los colores del tema.
- **Ayudante de IA.** Opcional, y solo en el editor. "Fill from my CV" crea la página desde un archivo PDF, Word, `.txt` o `.md`. "Edit with AI" cambia una parte, o un elemento de una lista. "Translate" traduce todo el texto de la página. Ves cada cambio antes de aceptarlo.
- **Exportar.** El botón Export escribe una carpeta o un zip listos para alojar. También puede escribir un [README de perfil de GitHub](#github-profile-readme).

El movimiento se detiene para los visitantes que piden movimiento reducido.

<a id="put-it-online"></a>

## Ponlo en línea

La generación crea archivos estáticos simples, así que sirve cualquier alojamiento estático. GitHub Pages es gratis y este repositorio tiene un flujo de trabajo para él, `.github/workflows/pages.yml`. Genera y publica el sitio con cada push a `main`.

1. Pulsa "Save to site" en el editor.
2. Pon el repositorio en tu propia cuenta de GitHub: haz un fork, o sube tu copia a un repositorio nuevo.
3. En el repositorio, abre **Settings**, luego **Pages**, y pon **Source** en **GitHub Actions**. En un fork, activa también los flujos de trabajo en la pestaña **Actions**.
4. Haz push a `main` y espera a que la ejecución se ponga en verde. La página de la ejecución muestra la dirección de tu sitio.
5. Pon esa dirección en `site.url` en la configuración y haz push otra vez. El sitemap y las vistas previas al compartir la necesitan.

[Deploy to GitHub Pages](../../docs/deploy-github-pages.md) tiene los detalles, un dominio propio y qué hacer cuando falla una ejecución.

**Sin paso de generación.** Define primero `site.url` y luego pulsa Export en el editor. La exportación genera el sitio para la ruta de esa dirección. La carpeta que escribe es un repositorio listo con el sitio generado, un flujo de trabajo de Pages y `DEPLOY.md`, que lista los pasos.

**En otro alojamiento.** Ejecuta `pnpm build:site` y sube `apps/site/out`. El sitio se genera para la raíz de un dominio. Para una subruta, pon `PAGES_BASE_PATH` en ella, por ejemplo `PAGES_BASE_PATH=my-repo`.

<a id="privacy"></a>

## Privacidad

**Tu sitio.** Sin analíticas y sin solicitudes a terceros, con dos excepciones que tú eliges:

- El formulario de contacto, cuando defines `form.action`: un POST a esa dirección cuando un visitante pulsa Send.
- Un video de YouTube o Vimeo, cuando añades uno: el reproductor se carga solo después de que un visitante pulsa Play.

**El editor.** Funciona en tu computadora y escucha solo en `127.0.0.1`, así que otras computadoras de la red no pueden llegar a él. Contacta otro sitio solo cuando pulsas un botón:

- "Get logo": el sitio de la empresa que escribiste.
- "Get screenshot": el enlace del proyecto que escribiste, y lo que esa página carga.
- "Get from GitHub": github.com, con el nombre de usuario que escribiste.
- Un botón de IA: el proveedor que conectaste. La línea bajo el botón dice qué se envía.

**IA.** El sitio generado nunca llama a una IA. En el editor puedes conectar una de dos formas:

- Tu propio programa `claude` (Claude Code) o `codex` (experimental). Se ejecuta con tu propia sesión y tu plan. Si tu plan permite el uso desde otra aplicación es regla del proveedor: revisa sus términos.
- Una clave de API de Anthropic, OpenAI, Gemini o un servicio compatible con OpenAI. La clave se guarda en `.portfolioforge.local.json` en la raíz del repositorio (ignorado por git), nunca en el navegador ni en el sitio.

[SECURITY.md](../../SECURITY.md) explica cómo se restringen los dos programas y qué aún no se ha revisado a mano.

**Telemetría de Next.js.** Next.js ejecuta el editor y el servidor de desarrollo, y puede enviar datos de uso anónimos a Vercel. Este repositorio lo desactiva en los archivos de inicio y en ambas generaciones. Queda un caso: `pnpm dev` o `pnpm dev:builder` escritos en una terminal aún pueden enviar datos de uso. [SECURITY.md](../../SECURITY.md) tiene el comando que también lo desactiva. El sitio generado no contiene telemetría.

<a id="help"></a>

## Ayuda

- Un error o una idea: [abre un issue](../../../../issues/new/choose).
- Una pregunta: [Discussions](../../../../discussions).
- Un problema de seguridad: no abras un issue. Sigue [SECURITY.md](../../SECURITY.md).
- Más guías y referencia: el [índice de la documentación](../../docs/README.md).

<a id="contributing"></a>

## Contribuir

Lee primero [CONTRIBUTING.md](../../CONTRIBUTING.md) y el [Código de conducta](../../CODE_OF_CONDUCT.md). CONTRIBUTING.md lista las revisiones que todo cambio debe pasar. [AGENTS.md](../../AGENTS.md) tiene recetas paso a paso para un nuevo tipo de sección, variante, tema, imagen integrada o juego. El trabajo planeado está en la [hoja de ruta](../../docs/ROADMAP.md), y los cambios en el [registro de cambios](../../CHANGELOG.md).

<details>
<summary>Estructura del repositorio</summary>

- `apps/site`: el sitio, generado desde la configuración.
- `apps/builder`: el editor local.
- `packages/schema`: el esquema de la configuración y su JSON Schema.
- `packages/sections`: una carpeta por tipo de sección.
- `packages/themes`: los temas y sus paletas.
- `packages/engine`: convierte una configuración en una página, y las imágenes integradas.
- `packages/decor`: marco, cuadrícula y otra decoración de la página.
- `packages/ui`: controles de formulario para el editor.
- `packages/export`: los archivos extra de la exportación y el README de perfil de GitHub.
- `packages/demo-data`: la persona de demostración, Hassaan.

</details>

<a id="licence"></a>

## Licencia

[MIT](../../LICENSE). Las fuentes y las ilustraciones tienen sus propias entradas en [docs/assets.md](../../docs/assets.md).
