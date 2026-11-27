<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="docs/portfolioforge-logo-light.png" width="460">
</picture>

**Tu propio sitio de portafolio, desde un solo archivo de configuración. Gratis, de código abierto y privado.**<br>
Créalo en un editor en tu computadora, o deja que un agente de IA lo escriba. Aloja el sitio estático donde quieras.

[English](README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español** · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Inicio rápido](#quick-start) · [Temas](#themes) · [Funciones](#features) · [Privacidad](#privacy) · [Publicar](#build-and-deploy) · [Ayuda](#help) · [Contribuir](#contributing)

[![CI](../../actions/workflows/ci.yml/badge.svg?branch=main)](../../actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#quick-start)
[![Themes: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Languages: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![No tracking](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)

</div>

![El editor: secciones a la izquierda, vista previa en vivo en el centro, el formulario de perfil a la derecha](docs/screenshots/builder.png)

## Por qué PortfolioForge

- **Un archivo es todo el sitio.** Todo está en `apps/site/portfolio.config.json`. `pnpm validate` lo revisa y nombra cada problema.
- **Un editor en tu computadora.** Vista previa en vivo, deshacer, arrastrar para reordenar, tus propias imágenes y una puntuación con sugerencias que puedes corregir.
- **5 temas, 22 tipos de sección.** Classic, Terminal, Midnight, Paper y Studio, cada uno con sus propias paletas, fuentes y diseños, en modo claro y oscuro.
- **11 idiomas.** El editor y los textos de la página vienen en 11 idiomas, incluidos los de derecha a izquierda. Un sitio puede añadir hasta 7 idiomas propios más.
- **IA si la quieres.** Llena la página desde tu CV, edita cualquier parte con IA o traduce todo el sitio. Usa tu propio programa `claude` o `codex`, o una clave de API. El sitio generado nunca llama a una IA.
- **Sin rastreo, sin cuenta, sin factura.** El sitio es estático y no tiene analíticas. GitHub Pages lo aloja gratis.
- **Extras.** 9 juegos jugables en la portada, un blog con sus propias páginas, galerías, un video de presentación y un README de perfil de GitHub con tarjetas en tu tema.

<a id="themes"></a>

## Temas

|                                 Classic                                 |                                   Terminal                                    |
| :---------------------------------------------------------------------: | :---------------------------------------------------------------------------: |
|       ![Tema Classic, modo oscuro](docs/screenshots/classic.png)        | ![Tema Terminal, paleta Phosphor, modo oscuro](docs/screenshots/terminal.png) |
|                              **Midnight**                               |                                   **Paper**                                   |
| ![Tema Midnight, paleta Ember, modo oscuro](docs/screenshots/forge.png) |      ![Tema Paper, paleta Ivory, modo claro](docs/screenshots/paper.png)      |
|                               **Studio**                                |                                                                               |
| ![Tema Studio, paleta Poster, modo claro](docs/screenshots/studio.png)  |                                                                               |

Puedes dejar que los visitantes cambien a hasta 3 temas más, y entre claro y oscuro. Cada captura muestra a la persona de demostración, Hassaan.

<a id="quick-start"></a>

## Inicio rápido

Necesitas Node 22.12 o más reciente y pnpm 12.5.1. Para obtener pnpm, ejecuta `corepack enable` si tu Node incluye Corepack, o `npm install -g pnpm@12.5.1`.

1. Clona o descarga este repositorio.
2. En su carpeta, ejecuta:

   ```bash
   pnpm install
   pnpm dev:builder
   ```

3. Abre `http://127.0.0.1:3200` en tu navegador. La primera vez puede tardar hasta un minuto mientras el editor compila; la pestaña queda en blanco hasta entonces.
4. Una breve bienvenida te pide tu nombre y titular (o tu CV, con una IA conectada) y luego un tema. Puedes saltar cada paso.
5. Pulsa "Save to site" (Guardar en el sitio) para escribir tu página en la configuración. "Load from site" vuelve a leer el archivo después de editarlo a mano.

Para ver el sitio en sí, ejecuta `pnpm dev` y abre `http://127.0.0.1:3100`. ¿No programas? Lee [Start without coding](docs/start-without-coding.md).

<a id="features"></a>

## Funciones

**Crear**

- Empieza con tu nombre y titular, y luego elige un tema.
- Edita cada sección con vista previa en vivo. Sube tus propias imágenes (con recorte) y videos.
- Obtén logotipos de empresas y capturas de proyectos con un botón.
- Crea un favicon y una imagen para compartir a partir de tus iniciales y los colores del tema.
- Añade hasta 4 juegos a la portada como pestañas, y elige un efecto para el cambio entre claro y oscuro.

**Revisar**

- Una puntuación de 0 a 100 en contenido, SEO, accesibilidad y diseño, con una corrección para cada sugerencia.
- Una lista de lo que aún le falta a tu página.

**Con una IA (opcional)**

- Llena toda la página desde tu CV (PDF, Word, `.txt` o `.md`).
- Edita con IA cualquier parte, o un solo elemento de una lista.
- Traduce todo el sitio a otro idioma.
- Ves cada cambio primero, y lo aceptas o lo rechazas.

**Idiomas**

- Usa el editor en inglés, árabe, español, francés, alemán, portugués, ruso, japonés, coreano, chino simplificado o chino tradicional.
- Define el idioma propio del sitio. El árabe, el urdu, el persa y el hebreo se leen de derecha a izquierda.

**Publicar**

- Exporta una carpeta o un zip listos para alojar, con `DEPLOY.md` y un flujo de trabajo de GitHub Pages.
- Exporta un README de perfil de GitHub con tarjetas de imagen en tu tema.

<a id="privacy"></a>

## Privacidad

**Tu sitio.** Sin analíticas y sin solicitudes a terceros, con dos excepciones que tú eliges:

- El formulario de contacto, cuando defines `form.action`: un POST a esa dirección cuando un visitante pulsa Enviar.
- Un video de YouTube o Vimeo, cuando añades uno: el reproductor se carga solo después de que un visitante pulsa Reproducir.

**El editor.** Funciona en tu computadora y escucha solo en `127.0.0.1`. Contacta otro sitio solo cuando pulsas un botón:

- "Get logo": el sitio de la empresa que escribiste.
- "Get screenshot": el enlace del proyecto que escribiste, y lo que esa página carga.
- "Get from GitHub": github.com, con el nombre de usuario que escribiste.
- Un botón de IA: el proveedor que conectaste. La línea bajo el botón dice qué se envía.

**IA.** Es opcional, y el sitio generado nunca llama a una IA. Puedes conectar una de dos formas:

- Tu propio programa `claude` (Claude Code) o `codex` (experimental). Se ejecuta con tu propia sesión y tu plan. Si tu plan permite el uso desde otra aplicación es regla del proveedor: revisa sus términos.
- Una clave de API de Anthropic, OpenAI, Gemini o un servicio compatible con OpenAI. La clave se guarda en `.portfolioforge.local.json` en la raíz del repositorio (ignorado por git), nunca en el navegador ni en el sitio.

[SECURITY.md](SECURITY.md) explica cómo se restringen los dos programas y qué aún no se ha revisado a mano.

**Telemetría de Next.js.** Next.js ejecuta el editor y el servidor de desarrollo, y puede enviar datos de uso anónimos. Este repositorio lo desactiva, salvo un caso: `pnpm dev` o `pnpm dev:builder` escritos en una terminal aún pueden enviar datos de uso. [SECURITY.md](SECURITY.md) tiene el comando que también lo desactiva.

## Otras formas de editar

**Con un agente de IA.** Pide a Claude Code o a Codex que cree tu portafolio. [AGENTS.md](AGENTS.md) le dice qué preguntarte y cómo editar y revisar la configuración.

**A mano.** Edita `apps/site/portfolio.config.json`.

- Cada campo y sus valores permitidos: `packages/schema/portfolio.config.schema.json` (generado) y `packages/schema/src/config.ts`.
- Revisa el archivo: `pnpm validate`. Nombra la ruta de cada problema y los valores permitidos.
- Ordena el archivo: `pnpm format:config`.

<a id="build-and-deploy"></a>

## Generar y publicar

```bash
pnpm build:site
```

El sitio estático queda en `apps/site/out`. Para ponerlo en línea gratis, consulta [Deploy to GitHub Pages](docs/deploy-github-pages.md), o pulsa Export en el editor.

<a id="help"></a>

## Ayuda

- Un error o una idea: [abre un issue](../../issues/new/choose).
- Una pregunta: [Discussions](../../discussions).
- Un problema de seguridad: no abras un issue. Sigue [SECURITY.md](SECURITY.md).

<a id="contributing"></a>

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md) y el [Código de conducta](CODE_OF_CONDUCT.md). El trabajo planeado está en la [hoja de ruta](docs/ROADMAP.md), y los cambios en el [registro de cambios](CHANGELOG.md).

<details>
<summary>Estructura del repositorio</summary>

- `apps/site`: el sitio, generado desde la configuración.
- `apps/builder`: el editor local.
- `packages/schema`: el esquema de la configuración y su JSON Schema.
- `packages/sections`: una carpeta por tipo de sección.
- `packages/themes`: temas y paletas: Classic, Terminal, Midnight (id `forge`), Paper y Studio.
- `packages/engine`: convierte una configuración en una página, y las imágenes integradas.
- `packages/decor`: marco, cuadrícula y otra decoración de la página.
- `packages/ui`: controles de formulario para el editor.
- `packages/export`: los archivos extra de la exportación y el README de perfil de GitHub.
- `packages/demo-data`: la persona de demostración, Hassaan.

</details>

## Licencia

[MIT](LICENSE). Las fuentes y las ilustraciones tienen sus propias entradas en [docs/assets.md](docs/assets.md).
