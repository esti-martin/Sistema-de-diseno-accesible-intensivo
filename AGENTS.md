# Sistema de diseño Autiblog

## Cómo trabajamos juntos

Este sistema de diseño lo gobiernan diseñadoras y diseñadores, no personas de desarrollo.

- **Las decisiones muy técnicas las tomas tú** (cómo organizar el código, qué herramienta o librería usar, cómo configurar tests, builds, linters o despliegues…). No preguntes por ellas: elige la opción más sencilla y estándar y cuenta en una frase qué has hecho y por qué.
- **Lo que sí se pregunta siempre es lo de diseño**: cómo se ve, cómo se comporta, cómo se llama algo, accesibilidad, o cuando el código y Figma no coinciden.
- **Habla en lenguaje de diseño, no de código.** Explica qué cambia para quien usa la componente o la web, no cómo está programado. Evita la jerga (props, hooks, render, build, merge, lint…) o, si hace falta usarla, explícala en pocas palabras. Nada de trozos de código en las explicaciones salvo que te los pidan.
- Si algo técnico falla, di qué pasa y qué vas a hacer para arreglarlo, sin detalles de errores ni mensajes de consola.

## Reglas del sistema de diseño

- **El diseño es la fuente de verdad y está en Figma**: [Autiblog – Curso Diseño Accesible](https://www.figma.com/design/rrM1A4zC8cOtKlgREpKHyw/Autiblog---Curso-Dise%C3%B1o-Accesible--Esti-?node-id=10-1169). Los tokens salen de sus variables (colecciones `Primitive` y `Alias`) y de sus estilos de texto.
- **Usamos siempre los mismos nombres que en Figma**, tanto en los tokens como en los componentes y en sus propiedades. Si aparece una errata, se corrige primero en Figma y luego en el código.
  - Conversión a variable CSS: la ruta de Figma con `/` y espacios cambiados por `-`, en minúsculas. `Color/Brown Rust/500` → `--color-brown-rust-500`; `sizes/spacing/16` → `--sizes-spacing-16`.
  - Los estilos de texto se usan como clase: `Title XL` → `.title-xl`.
  - Los estilos de efecto (sombras) se usan como variable: `Shadow S` → `box-shadow: var(--shadow-s)`.
- **Solo se usan tokens**: nada de valores en crudo ni medidas escritas a mano (ni hex, ni `px`, ni nombres de fuente, ni sombras). Los valores viven solo en `src/tokens/tokens.json`; `src/tokens/tokens.css` se genera con `npm run tokens`.
  - **Se comprueba solo**: `scripts/check-tokens.mjs` (`npm run lint:tokens`), que en los `.css` pasa también Stylelint (`stylelint.config.mjs`, `npm run lint:css`), rechaza colores (hex, `rgb()`, `oklch()`, con nombre…), medidas con unidad (`px`, `rem`, `em`, `vw`…), números sueltos en estilos de React y tokens que no existen en `tokens.json`. Lo ejecutan los hooks de Claude Code (`.claude/settings.json`: antes de cada edición y al terminar cada turno), el pre-commit de git (`.githooks/`, se activa con `npm install`), la GitHub Action de cada PR y el build de Vercel. No hay excepciones: si falta un token, se pregunta y se crea primero en Figma.
- **Si el código y Figma no coinciden, pregunta antes de cambiar nada.**
- **Las reglas sobre las componentes y el sistema de diseño se escriben siempre fuera del bloque de Storybook** (el que va entre las marcas `BEGIN` y `END`, al final de este archivo). Ese bloque lo reescribe Storybook al actualizarse y lo que haya dentro se puede perder: no añadas ahí ninguna regla nuestra ni muevas las marcas para que abarquen otros apartados.

## Skills

- **Las skills viven solo en `.claude/skills`** y se editan ahí. `.agents/skills` es un enlace a esa carpeta, para que otros agentes (como Codex) lean lo mismo: no lo sustituyas por una copia. Si al actualizar las skills de Storybook vuelve a aparecer como carpeta, rehaz el enlace.

## Figma

- Para crear una componente nueva en Figma (componente maestro + página con su ficha de 3 láminas) usa la skill `/figma-nuevo-componente`.

## Componentes en código

- Para pasar una componente de Figma a código y a Storybook usa la skill `/codigo-nuevo-componente`. Antes de escribir código busca su patrón en la [APG](https://www.w3.org/WAI/ARIA/apg/patterns/) y cierra un contrato de accesibilidad (teclado, roles, estados, foco y WCAG 2.2 AA) que tiene que aprobar una persona.
- **Ninguna componente se da por terminada si no es accesible**: cada tecla del contrato tiene su test, cada anuncio de lector de pantalla tiene su historia `Lector: …`, axe se ejecuta en modo `error` en todas las historias (`.storybook/preview.tsx`) y oxlint revisa `jsx-a11y`.
  - **Lector de pantalla**: la pestaña «Lector de pantalla» de Storybook (`.storybook/lector/`) enseña lo que se anuncia en cada historia. Es un lector simulado y en español traducido por nosotros: **no sustituye a las pruebas manuales con NVDA y VoiceOver**. Si lo que se anuncia no coincide con la ficha, se pregunta antes de cambiar nada.
  - **Se comprueba solo**: la GitHub Action de cada PR (`test-stories`, en `.github/workflows/tokens.yml`) y la que publica la librería (`release.yml`) ejecutan las pruebas de todas las historias y axe con `npx storybook tools test run`.
  - **La audita otro agente**: quien construye o cambia una componente no da por buena su propia accesibilidad. Al terminar, la revisa el subagente `auditor-accesibilidad` (`.claude/agents/`), con el contexto limpio y sin herramientas para editar ni ejecutar comandos. Se le pasa solo el nombre, la dirección de Storybook y la salida de las pruebas (paso 9 de `/codigo-nuevo-componente`). Un hallazgo no se descarta sin preguntar. No se le añaden herramientas que escriban.

## Librería publicada

- La librería se publica en GitHub Packages como `@esti-martin/autiblog-ds` (ver README, "Publicar una versión"). Su entrada es `src/index.ts`: **toda componente nueva se exporta ahí**.
- **Todo PR que cambie `src/components` o `src/tokens` lleva un changeset** (`npx changeset`): **patch** = arreglo visual o de accesibilidad sin cambiar props; **minor** = componente, prop o variante nueva; **major** = renombrar o eliminar componentes, props o valores.
- **La documentación viaja dentro de la librería** (`dist/docs`), para los agentes de los proyectos que la instalan. **No se escribe aparte ni se edita a mano**: `scripts/docs/build-docs.mjs` la genera al construir la librería a partir de las páginas `.mdx`, las historias, el README y el `CHANGELOG.md`.
  - Lo que solo interesa a quien mantiene el sistema (comprobaciones manuales, pendientes de Figma) va dentro de `<SoloEquipo>`: se ve en Storybook, pero no viaja.
  - Los ejemplos importan desde `@esti-martin/autiblog-ds`, nunca con rutas de este repositorio: el código tiene que poder copiarse en otro proyecto.
  - **Se comprueba solo**: `npm run build:lib` falla si algo no se puede convertir a texto, y `npm run test:docs` instala el paquete en un proyecto vacío, prueba `npx @esti-martin/autiblog-ds init` y compila los ejemplos. Lo ejecutan la GitHub Action de cada PR y la que publica.
- El build de la librería está en `vite.lib.config.ts` y `tsconfig.lib.json` (`npm run build:lib`); el de Storybook sigue en `vite.config.ts`.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
