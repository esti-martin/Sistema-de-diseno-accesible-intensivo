# Sistema de diseño Autiblog

Librería de componentes en React + TypeScript, documentada con Storybook.

> **Si eres un agente y usas esta librería en otro proyecto:** su documentación viene dentro del paquete, en `node_modules/@esti-martin/autiblog-ds/dist/docs/index.md`. Lee la página de cada componente antes de usarla.

La fuente de verdad del diseño es [Figma](https://www.figma.com/design/rrM1A4zC8cOtKlgREpKHyw/Autiblog---Curso-Dise%C3%B1o-Accesible--Esti-?node-id=10-1169). Las reglas de trabajo están en [AGENTS.md](AGENTS.md).

## Arrancar Storybook

```bash
npm install
npm run storybook
```

Se abre en http://localhost:6006. La sección **Fundamentos** documenta la paleta, los roles de color, la tipografía y las medidas.

En cada historia, la pestaña **Lector de pantalla** (junto a *Interactions* y *Accessibility*) enseña lo que anunciaría un lector de pantalla. En las historias `Lector: …` comprueba además que coincide con lo esperado. Es un lector simulado: no sustituye a probar con NVDA y VoiceOver.

## Tokens

- `src/tokens/tokens.json`: valores copiados de las variables, los estilos de texto y los estilos de efecto (sombras) de Figma. Es el único sitio con valores.
- `src/tokens/tokens.css`: **generado**, no se edita a mano. Contiene las variables CSS, las sombras (`--shadow-…`) y las clases de estilos de texto.
- `src/tokens/fonts.css`: carga Literata y Lato.

Para actualizar los tokens tras un cambio en Figma, actualiza `tokens.json` y ejecuta:

```bash
npm run tokens
```

## Storybook publicado

Storybook se publica en Vercel: https://sistema-de-diseno-accesible-intensi-two.vercel.app

- Cada cambio que entra en `main` se publica automáticamente.
- Cada pull request recibe su propia vista previa en Vercel.
- La configuración del despliegue está en `vercel.json`.

## Instalar la librería en otro proyecto

La librería se publica en GitHub Packages como **`@esti-martin/autiblog-ds`**. GitHub Packages pide un token para instalar paquetes, aunque el repositorio sea público.

1. Crea un token *classic* en GitHub (Settings → Developer settings → Personal access tokens) con el permiso `read:packages`, y guárdalo en la variable de entorno `NODE_AUTH_TOKEN` (no lo escribas en el repo).
2. En la raíz del proyecto que va a usar la librería, crea un `.npmrc`:

   ```ini
   @esti-martin:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
   ```

3. Instala el paquete (necesita React 19):

   ```bash
   npm install @esti-martin/autiblog-ds
   ```

4. Importa los estilos una vez (en el punto de entrada de la app) y usa las componentes:

   ```tsx
   import '@esti-martin/autiblog-ds/tokens.css'; // fuentes, variables CSS y estilos de texto
   import '@esti-martin/autiblog-ds/styles.css'; // estilos de las componentes
   import { Button, Nav } from '@esti-martin/autiblog-ds';
   ```

5. Avisa a los agentes del proyecto (Claude Code, Codex, Cursor…) de que la librería trae su documentación:

   ```bash
   npx @esti-martin/autiblog-ds init
   ```

   Añade un bloque a `AGENTS.md`, que `CLAUDE.md` carga, para que lean la página de cada componente antes de usarla. No toca nada más de esos archivos. Repítelo si una versión nueva trae componentes nuevas.

6. Pon el idioma en la página: `<html lang="es">`. Las componentes traen sus textos en español y no fijan ningún idioma: usan el de la página, que decide con qué voz lee un lector de pantalla. Si la web está en otro idioma, cambia el `lang` y traduce los textos (también los que vienen por defecto, como «Principal» o «El más popular»).

También se publica `@esti-martin/autiblog-ds/tokens.json` con los tokens en crudo.

## Documentación para agentes

La librería lleva dentro la documentación de sus componentes en texto (`dist/docs`), para los agentes de los proyectos que la instalan. **No se escribe aparte**: `npm run build:lib` la genera a partir de las páginas de Storybook, este README y el `CHANGELOG.md`, así que siempre es la de la versión instalada.

- Cada ejemplo visual se convierte en su código, y las tablas y listas, en texto.
- Lo que va dentro de `<SoloEquipo>` en una página se ve en Storybook, pero no viaja en la librería.
- Si algo no se puede convertir (una componente sin página, un ejemplo incompleto, un enlace roto), la construcción falla y no se publica.

Para verla, ejecuta `npm run build:lib` y abre `dist/docs/index.md`.

## Publicar una versión

Las versiones se gestionan con [Changesets](https://github.com/changesets/changesets) y se publican solas desde GitHub Actions (`.github/workflows/release.yml`).

1. En el PR que cambia la librería (`src/components` o `src/tokens`), ejecuta:

   ```bash
   npx changeset
   ```

   Elige el tipo de cambio y escribe una frase que lo explique. Se crea un archivo en `.changeset/` que va en el PR.
   - **patch**: arreglo visual o de accesibilidad que no cambia las props.
   - **minor**: componente nueva, prop nueva o variante nueva.
   - **major**: se renombra o elimina una componente, una prop o un valor (por ejemplo, tras renombrarlo en Figma).
2. Al fusionar en `main`, la Action abre (o actualiza) el PR **"Version packages"**, que sube la versión en `package.json` y escribe el `CHANGELOG.md`.
3. Al fusionar "Version packages", la Action comprueba los tokens, ejecuta las pruebas de todas las historias y axe (`npx storybook tools test run`), construye la librería (`npm run build:lib`) y la publica. Si algo falla, no se publica. Aparece en la pestaña *Packages* del repositorio.

Para probar el paquete en local sin publicarlo:

```bash
npm run build:lib
```

```bash
npm pack
```
