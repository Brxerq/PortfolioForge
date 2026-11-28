<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/portfolioforge-logo-dark.png">
  <img alt="PortfolioForge" src="../../docs/images/portfolioforge-logo-light.png" width="460">
</picture>

**Tu propio sitio de portafolio, desde un solo archivo de configuración. Gratis, de código abierto y privado.**<br>
Créalo en un editor en tu computadora, o deja que un agente de IA lo escriba. Ponlo en línea gratis con un clic.

[English](../../README.md) · [简体中文](README.zh-Hans.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español** · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [العربية](README.ar.md)

[Ejemplo en vivo][live-example] · [Inicio rápido](#quick-start) · [Ponlo en línea](#put-it-online) · [Agentes de IA](#build-it-with-claude-code-or-codex) · [Funciones](#features) · [Preguntas frecuentes](#faq) · [Ayuda](#help-and-contributing)

[![CI](../../../../actions/workflows/ci.yml/badge.svg?branch=main)](../../../../actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/licence-MIT-blue)](../../LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](#requirements)
[![Temas: 5](https://img.shields.io/badge/themes-5-e34c2c)](#themes)
[![Idiomas: 11](https://img.shields.io/badge/languages-11-8a2be2)](#features)
[![Sin rastreo](https://img.shields.io/badge/tracking-none-brightgreen)](#privacy)
</div>

PortfolioForge crea tu sitio de portafolio desde un solo archivo. Rellenas un editor que funciona en tu propia computadora, y ves cómo cambia la página mientras escribes. Luego un botón pone el sitio en línea gratis.

- **Para:** desarrolladores, diseñadores, estudiantes y cualquiera que quiera un sitio personal sin pagar un creador de sitios.
- **Obtienes:** un sitio estático rápido (HTML, CSS e imágenes simples), con archivos SEO, una página 404 y un README de perfil de GitHub.
- **No necesitas:** una cuenta con nosotros, un servidor, un dominio ni saber programar. La IA es opcional.

**Mira uno real:** [abre un portafolio en vivo hecho con PortfolioForge][live-example].

[live-example]: https://hassaan.space

![El editor: secciones a la izquierda, vista previa en vivo en el centro, el formulario de perfil a la derecha](../../docs/images/screenshots/builder.png)

<a id="how-it-works"></a>

## Cómo funciona

1. **Inicia el editor** en tu computadora. Se abre en tu navegador.
2. **Rellena tus datos.** Elige un tema, añade tu trabajo, tus proyectos y tus imágenes. Todo va a un solo archivo, `apps/site/portfolio.config.json`.
3. **Pulsa Exportar, y luego Publicar en GitHub Pages o Publicar en Vercel.** Tu sitio está en línea uno o dos minutos después.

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

<a id="requirements"></a>

### Requisitos

| Necesitas                                           | Para                     | Cómo obtenerlo                                    |
| --------------------------------------------------- | ------------------------ | ------------------------------------------------- |
| [Node.js](https://nodejs.org) 22.12 o más reciente  | Todo                     | Instala la versión **LTS**                        |
| [Git](https://git-scm.com)                          | Publicar en GitHub Pages | Instálalo una vez                                 |
| [GitHub CLI](https://cli.github.com) (`gh`)         | Publicar en GitHub Pages | Instálalo y luego ejecuta `gh auth login` una vez |
| Una cuenta gratuita de [GitHub](https://github.com) | Publicar en GitHub Pages | Regístrate                                        |
| Una cuenta gratuita de [Vercel](https://vercel.com) | Publicar en Vercel       | Regístrate y luego crea una clave                 |

Solo necesitas Node.js para crear el sitio. El resto es para publicar con un clic: Git, GitHub CLI y GitHub para GitHub Pages, o solo una cuenta de Vercel para Vercel.

### Opción 1: sin terminal

1. Haz clic en el botón verde **Code** de esta página, y luego en **Download ZIP**.
2. Descomprímelo.
3. Haz doble clic en el archivo de inicio de tu computadora: `start-windows.bat`, `start-mac.command` o `start-linux.sh`.
4. Espera. La primera ejecución instala lo que el editor necesita y tarda unos minutos.
5. El editor se abre en tu navegador en `http://127.0.0.1:3200`. Deja la ventana negra abierta mientras trabajas.

¿Problemas? Lee [Start without coding](../../docs/start-without-coding.md).

### Opción 2: con terminal

Clona este repositorio (copia su dirección desde el botón verde **Code**), y luego ejecuta:

```bash
cd PortfolioForge
corepack enable   # o: npm install -g pnpm@12.5.1
pnpm install
pnpm dev:builder
```

Abre `http://127.0.0.1:3200`. La primera carga puede tardar hasta un minuto.

### Crea tu página

1. En la pantalla de bienvenida, escribe tu nombre y tu titular, y luego elige un tema. Puedes cambiar ambos después.
2. Haz clic en una parte a la izquierda, como **Perfil** o una sección, y rellena el formulario de la derecha.
3. Cambia los datos de la persona de demostración por los tuyos. **Puntuación** muestra lo que todavía falta.
4. Pulsa **Guardar en el sitio**. Escribe tus cambios en `apps/site/portfolio.config.json`.

Para ver el sitio terminado como lo ve un visitante, ejecuta `pnpm dev` y abre `http://127.0.0.1:3100`.

<a id="put-it-online"></a>

## Ponlo en línea

### Un clic: Publicar en GitHub Pages (recomendado)

1. Instala Git y GitHub CLI (mira los [Requisitos](#requirements)).
2. En una terminal, ejecuta `gh auth login` una vez y sigue los pasos.
3. En el editor, pulsa **Exportar**, y luego **Publicar en GitHub Pages**.
4. Escribe un nombre para el repositorio, por ejemplo `portfolio`. El cuadro muestra la dirección de tu sitio.
5. Pulsa **Publicar**.

El editor pone la dirección de tu sitio, genera el sitio, crea un repositorio público en tu cuenta, activa GitHub Pages y envía los archivos. El sitio está en línea más o menos un minuto después. Después de un cambio, pulsa **Publicar** otra vez.

> [!NOTE]
> El editor usa el inicio de sesión propio de GitHub CLI. Solo lee tu nombre de usuario y tu id de GitHub. Nunca lee ni guarda un token, y nunca hace un force push.

### Un clic: Publicar en Vercel (sin GitHub)

1. Regístrate en [vercel.com](https://vercel.com). El plan gratuito Hobby es para sitios personales, no comerciales.
2. Crea una clave en [vercel.com/account/tokens](https://vercel.com/account/tokens).
3. En el editor, pulsa **Exportar**, y luego **Publicar en Vercel**. Pega la clave y pulsa **Guardar clave**.
4. Escribe un nombre de proyecto, por ejemplo `portfolio`, y pulsa **Publicar**.

El editor crea el proyecto en tu cuenta de Vercel, pone en él la dirección de tu sitio, genera el sitio y sube solo los archivos del sitio. El sitio está en línea en una dirección como `https://portfolio.vercel.app` uno o dos minutos después. Después de un cambio, pulsa **Publicar** otra vez.

> [!NOTE]
> La clave se queda en `.portfolioforge.local.json` en tu computadora y solo va a Vercel. Vercel recibe solo el sitio generado, no tu archivo de configuración ni el editor, así que guarda tu propia copia de `apps/site/portfolio.config.json` y `apps/site/public/uploads`.

### A mano

Pulsa **Exportar** en el editor. Obtienes una carpeta que es un sitio terminado: archivos simples, sin paso de generación. `DEPLOY.md` en la carpeta tiene cada paso.

- **GitHub Pages.** Sube la carpeta a un repositorio público nuevo. En **Settings**, **Pages**, pon **Source** en **GitHub Actions**.
- **Vercel.** Pon la carpeta en un repositorio de GitHub. En Vercel, impórtalo con el preset **Other** y sin comando de generación.
- **Netlify o Cloudflare Pages.** Suelta la carpeta en su página de subida.

Antes de exportar a mano, pon la dirección de tu sitio en el editor (**Sitio**, **Dirección web**). La generación se hace para esa dirección. Más en [Deploy to GitHub Pages](../../docs/deploy-github-pages.md).

<a id="build-it-with-claude-code-or-codex"></a>

## Créalo con Claude Code o Codex

Un agente de programación con IA puede crear la página por ti. [AGENTS.md](../../AGENTS.md) le dice al agente qué hacer. Te pide tus datos, edita solo el archivo de configuración y lo comprueba con `pnpm validate`.

1. Abre esta carpeta en [Claude Code](https://claude.com/claude-code) o [Codex](https://openai.com/codex).
2. Pídele, por ejemplo:

```text
Crea mi portafolio. Pídeme primero mis datos. Usa el tema Terminal.
```

```text
Aquí está mi CV como texto. Rellena mi portafolio con él, y luego ejecuta pnpm validate.
```

```text
Inicia el sitio y muéstramelo.
```

El agente no inventa datos sobre ti: te pregunta. Para poner el sitio en línea, usa **Publicar en GitHub Pages** o **Publicar en Vercel** en el editor.

Los botones de IA del propio editor ("Rellenar con mi CV", "Editar con IA", "Traducir") también pueden usar tu programa `claude` o `codex` instalado, o una clave de API. Ves cada cambio antes de aceptarlo.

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

Para usarlo, pulsa **Exportar**, y luego **README de GitHub**. Los archivos van a `github-profile/` en la carpeta de exportación. Ponlos en un repositorio público que tenga el mismo nombre que tu usuario de GitHub.

<a id="features"></a>

## Funciones

- **5 temas** con sus propias paletas, fuentes y diseños, en modo claro y oscuro. O usa dos colores propios.
- **22 tipos de sección**, desde proyectos y experiencia hasta un blog, una galería y un video.
- **9 pequeños juegos** para la portada, o 20 escenas panorámicas.
- **11 idiomas** para el editor y la página, también de derecha a izquierda. Un sitio puede añadir hasta 7 más.
- **Tus propias imágenes**: recortadas, reducidas y sin datos de cámara en el editor.
- **Una puntuación** de 0 a 100 en contenido, SEO, accesibilidad y diseño, con correcciones.
- **IA opcional**: rellena la página desde tu CV, edita cualquier parte o traduce el sitio.
- **Archivos SEO** hechos para ti: sitemap, favicon, imagen para compartir, página 404.
- **Publicación con un clic** en GitHub Pages, gratis.

Cada opción está en [AGENTS.md](../../AGENTS.md).

<a id="faq"></a>

## Preguntas frecuentes

<details>
<summary><b>¿Es gratis?</b></summary>

Sí. PortfolioForge es gratis y de código abierto ([MIT](../../LICENSE)). GitHub Pages aloja gratis el sitio de un repositorio público.

</details>

<details>
<summary><b>¿Necesito saber programar?</b></summary>

No. Descarga el ZIP, haz doble clic en el archivo de inicio y rellena los formularios. Mira [Start without coding](../../docs/start-without-coding.md).

</details>

<details>
<summary><b>¿Necesito IA o una clave de API?</b></summary>

No. Cada parte funciona sin IA. La IA solo te ayuda a escribir y editar texto más rápido.

</details>

<details>
<summary><b>¿Puedo usar mi propio dominio?</b></summary>

Sí, a mano. Pon tu dominio como dirección web en el editor (**Sitio**), pulsa **Exportar** y envía la carpeta. Luego sigue "Your own domain" en [Deploy to GitHub Pages](../../docs/deploy-github-pages.md). **Publicar** con un clic genera solo para la dirección `github.io`.

</details>

<details>
<summary><b>¿Cómo cambio mi sitio más adelante?</b></summary>

Inicia el editor otra vez, haz el cambio y pulsa **Publicar** otra vez. Tus datos se quedan en `apps/site/portfolio.config.json`.

</details>

<details>
<summary><b>¿Puedo añadir mi propia foto?</b></summary>

Sí. Usa "Subir una imagen" en un campo de imagen del editor, y luego pulsa **Guardar en el sitio**. El editor la recorta, la reduce y quita los datos de cámara.

</details>

<details>
<summary><b>¿Mis datos salen de mi computadora?</b></summary>

Solo cuando pulsas un botón para ello, como **Publicar**, "Obtener logo" o un botón de IA. La línea bajo cada botón de IA dice qué envía. Mira [Privacidad](#privacy).

</details>

<a id="troubleshooting"></a>

## Solución de problemas

| Problema                                                                  | Solución                                                                                                    |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| "Node.js is missing or too old"                                           | Instala la versión LTS desde [nodejs.org](https://nodejs.org), y luego empieza otra vez.                    |
| "Port 3200 is already in use"                                             | Puede que el editor ya esté en marcha: abre `http://127.0.0.1:3200`. O cierra el otro programa.             |
| La pestaña del navegador se queda en blanco                               | Espera. La primera carga puede tardar hasta un minuto mientras el editor compila.                           |
| Publicar dice que gh "no está instalado" o "no tiene la sesión iniciada"  | Instala [GitHub CLI](https://cli.github.com), ejecuta `gh auth login`, y luego inténtalo otra vez.          |
| Publicar dice que tu sesión de gh "no puede cambiar archivos de workflow" | Ejecuta `gh auth refresh -s workflow`, y luego inténtalo otra vez.                                          |
| Publicar en Vercel dice que Vercel "no aceptó esta clave"                 | Crea una clave nueva en [vercel.com/account/tokens](https://vercel.com/account/tokens) y guárdala otra vez. |
| `pnpm validate` muestra problemas                                         | Cada línea da la ruta y los valores permitidos. Corrige cada uno.                                           |

Avisos de Windows y Mac al abrir un archivo de inicio: mira [Start without coding](../../docs/start-without-coding.md).

<a id="privacy"></a>

## Privacidad

- **El sitio** no tiene analíticas y no llama a ningún otro sitio, salvo un servicio de formulario de contacto o un video de YouTube o Vimeo que tú mismo añades.
- **El editor** funciona solo en tu computadora. Contacta otro sitio solo cuando pulsas un botón para ello, como "Obtener logo" o **Publicar**.
- **La IA es opcional.** Usa tu propio programa `claude` o `codex`, o una clave de API. La clave se queda en tu computadora, nunca en el sitio.

Detalles en [SECURITY.md](../../SECURITY.md).

<a id="help-and-contributing"></a>

## Ayuda y contribuciones

- Un error o una idea: [abre un issue](../../../../issues/new/choose). Una pregunta: [Discussions](../../../../discussions).
- Un problema de seguridad: sigue [SECURITY.md](../../SECURITY.md), no abras un issue.
- Para contribuir, lee [CONTRIBUTING.md](../../CONTRIBUTING.md) y el [Código de conducta](../../CODE_OF_CONDUCT.md).
- Toda la documentación está en el [índice de la documentación](../../docs/README.md).

<a id="licence"></a>

## Licencia

[MIT](../../LICENSE). Fuentes e ilustraciones: [docs/assets.md](../../docs/assets.md).
