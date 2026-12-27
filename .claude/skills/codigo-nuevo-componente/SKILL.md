---
name: codigo-nuevo-componente
description: Pasa una componente del Figma de Autiblog a código React + TypeScript accesible y la documenta en Storybook. Antes de escribir código, busca su patrón en la APG (WAI-ARIA Authoring Practices Guide) y cierra un contrato de accesibilidad (teclado, roles, estados, foco, WCAG 2.2 AA y plan de pruebas de lector de pantalla). Después escribe una historia por variante, tests de teclado y de lector de pantalla, y una página MDX con la especificación. Úsala siempre que pidan "crea una componente en Storybook / en código", "pasa X de Figma a código", "implementa el Botón", "haz la componente React de X" o "documenta X en Storybook", aunque no mencionen la accesibilidad ni la APG. No sirve para crear la componente en Figma: para eso está /figma-nuevo-componente.
---

# De Figma a código accesible (Autiblog)

Esta skill es la pareja de `/figma-nuevo-componente`. Aquella deja en Figma el set y su ficha de 3 láminas. Esta lo lleva a React, con historias y una página de especificación en Storybook.

En este proyecto la accesibilidad no es un extra. Una componente que no se maneja bien con teclado, o que un lector de pantalla anuncia mal, no se da por buena aunque se vea perfecta. Por eso el flujo tiene **tres puntos de control**: no se escribe código sin un contrato de accesibilidad aprobado, no se da nada por terminado sin pruebas que demuestren que se cumple, y esas pruebas las revisa un auditor independiente que no ha construido la componente.

## Reglas que no se negocian

- **Figma manda en lo visual y la APG en el comportamiento.** Los colores, medidas, tipografía y variantes salen de Figma. Las teclas, roles, estados ARIA y el manejo del foco salen de la APG. Si la ficha de Figma y la APG no coinciden, **pregunta**: lo que se decida se corrige primero en Figma (AGENTS.md).
- **Primero HTML nativo.** Si un elemento nativo (`<button>`, `<a href>`, `<input>`, `<dialog>`, `<details>`) ya hace lo que pide el patrón, se usa ese, sin ARIA de más. El ARIA mal puesto es peor que no ponerlo.
- **Mismos nombres que en Figma**: la componente, sus propiedades y los valores de sus variantes. Ver [references/codigo.md](references/codigo.md#nombres).
- **Solo tokens**: nada de hex, `px`, nombres de fuente ni sombras escritas a mano. Si falta un token, para y pregunta.
- **Nada de "ya lo arreglaremos"**: si algo no cumple (contraste, área táctil, una tecla), se dice en el informe y en la documentación, y se pregunta. No se esconde ni se arregla por tu cuenta cambiando el diseño.

## Pasos

### 1. Preparar

1. Invoca `/component-docs` y `/write-stories` (AGENTS.md lo pide antes de tocar cualquier archivo) y ejecuta `npx storybook skills write-stories`. Sus reglas de historias (CSF Factories, `play`, imports) se aplican además de las de esta skill.
2. Conéctate a Figma igual que en `/figma-nuevo-componente` (sección "Con qué conectarse a Figma"): primero figma-console y, si no responde, el MCP oficial. Los IDs del archivo están en `.claude/skills/figma-nuevo-componente/references/ids.md`.
3. Comprueba si ya existe `src/components/<Nombre>/`. Si existe, no lo sobrescribas: pregunta si se trata de cambiarla.

### 2. Leer Figma (solo lectura)

Ejecuta [scripts/leer-componente.js](scripts/leer-componente.js) con `figma_execute` (o `use_figma`), cambiando antes `NOMBRE`. Devuelve:

- el set con sus propiedades, sus variantes y los tokens enlazados a cada capa (variables, estilos de texto y de efecto);
- los textos de la ficha `> Nombre`, lámina por lámina, sobre todo la de **Accesibilidad**.

Haz también una captura del set (`figma_capture_screenshot` o `get_screenshot`) para tener la referencia visual.

Si la componente **no tiene ficha**, para: propón crearla antes con `/figma-nuevo-componente`, porque la ficha es la especificación. Si hay tokens enlazados que no están en `src/tokens/tokens.json`, para y avisa (hay que sincronizar los tokens primero).

### 3. Buscar el patrón en la APG

Lee [references/apg.md](references/apg.md). Ahí está la tabla para pasar del rol de la componente a su patrón, y la tabla de las componentes de Autiblog que ya están clasificadas.

1. **Decide el patrón**, o decide que no hay ninguno (una tarjeta, un badge o un campo de texto no tienen patrón APG).
2. **Lee la página del patrón en ese momento** (`https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/`) con WebFetch o el agente `web-fetch`. Lee completas las secciones *Keyboard Interaction* y *WAI-ARIA Roles, States, and Properties*, y abre su ejemplo más parecido para ver cómo gestiona el foco. Así la regla está siempre al día. Si la web no responde, usa el resumen de `apg.md` y dilo en el informe.
3. **Lee el plan de pruebas de lector de la W3C** para ese patrón (ARIA-AT) con [scripts/leer-plan-lector.mjs](scripts/leer-plan-lector.mjs): qué situaciones se prueban, qué es imprescindible que se oiga y cuánto lo cumplen JAWS, NVDA y VoiceOver. Ver [references/lector-pantalla.md](references/lector-pantalla.md).
4. **Si no hay patrón**, dilo así en el contrato: "Sin patrón APG: elemento nativo `<…>`". Apóyate en la semántica HTML y en los criterios WCAG.

### 4. 🔒 Punto de control 1: contrato de accesibilidad

Redacta el contrato con la plantilla de [references/contrato-a11y.md](references/contrato-a11y.md):

- patrón APG y enlace;
- elemento HTML y API de la componente (props con su nombre de Figma);
- tabla de teclado: tecla → acción, una fila por cada tecla de la APG;
- roles, estados y propiedades ARIA, y qué prop los controla;
- gestión del foco;
- nombre accesible en cada variante;
- **plan de pruebas de lector de pantalla** ([references/lector-pantalla.md](references/lector-pantalla.md)): situación → qué se tiene que oír → prioridad → historia o comprobación manual. Sin este plan no se pide la aprobación;
- criterios WCAG 2.2 AA que aplican y cómo se va a comprobar cada uno;
- **diferencias con la lámina de Accesibilidad de Figma**, una por una.

Enséñaselo a la persona y **espera su aprobación**. Si hay diferencias con Figma, pregunta con `AskUserQuestion` cuál se aplica. Esperar aquí cuesta poco; corregir una componente mal planteada, con sus historias y su documentación, cuesta mucho.

Guarda el contrato aprobado: será la sección de Accesibilidad de la página MDX y la lista de tests de teclado y de lector.

### 5. Escribir el código

Sigue [references/codigo.md](references/codigo.md) y las plantillas de [templates/](templates/). Se crean `src/components/<Nombre>/<Nombre>.tsx` y `<Nombre>.css`. En resumen:

- el elemento nativo del contrato, con todos sus atributos ARIA conectados a props;
- las propiedades se llaman como en Figma, y los valores de las variantes también;
- los estados visuales de Figma (`Hover`, `Focus`, `Active`) son pseudoclases CSS y no props; `Disabled` y los estados seleccionables sí son props;
- el foco con `:focus-visible` y los tokens del anillo del Button;
- `min-block-size` y `min-inline-size` con `--sizes-target-min` en la parte pulsable;
- `@media (forced-colors: active)` y `@media (prefers-reduced-motion: reduce)` cuando haya bordes de color o transiciones.

### 6. Escribir las historias

Sigue [references/historias.md](references/historias.md). En resumen:

- una historia por cada valor de `Type`, y una por cada estado alcanzable con props (`Disabled`, `Active`…);
- una historia `Focus` que llega a la componente con el teclado (`userEvent.tab()`) y comprueba que el anillo se pinta (`comprobarAnillo`), no solo que recibe el foco;
- **cada fila de la tabla de teclado del contrato es un `play`** con `userEvent.keyboard` y un `expect` sobre el resultado visible o el atributo ARIA;
- **cada fila automática del plan de lector tiene su historia `Lector: …`**, que comprueba lo que se oye al llegar (hacia delante y hacia atrás), al leer, al usarla y cuando algo cambia sin mover el foco;
- axe funciona en modo `error` en todo el proyecto, así que cualquier violación hace fallar el test.

### 7. Escribir la página de especificación

Sigue [references/docs.md](references/docs.md) y [templates/Nombre.mdx](templates/Nombre.mdx). La página `<Nombre>.mdx` sigue la ficha de Figma: Overview, Uso, Variantes, Anatomía, Propiedades, Estados, Tokens y Accesibilidad. Usa los bloques compartidos de `src/docs/blocks.tsx`. Si todavía no existen, créalos la primera vez como se explica en `docs.md`, con tokens y accesibles ellos también.

### 8. 🔒 Punto de control 2: verificar

No des la componente por terminada hasta que pase todo esto:

```sh
npx storybook tools test run src/components/<Nombre>   # historias, teclado, lector de pantalla y axe
npx oxlint --deny-warnings src/components src/docs     # incluye jsx-a11y; un aviso también falla
npx tsc -b
npm run build:lib && npm run test:docs                 # la documentación que viaja en la librería, y sus ejemplos
bash .claude/skills/codigo-nuevo-componente/scripts/comprobar-tokens.sh src/components/<Nombre>
```

Repasa el plan de lector fila por fila: cada una tiene su historia o está marcada como «Manual». Y **demuestra que las pruebas de lector detectan fallos**: estropea un momento lo que sostiene cada tipo de anuncio, mira que falla y restáuralo ([references/lector-pantalla.md](references/lector-pantalla.md), apartado 5).

Después, comprueba a mano en el navegador integrado (`preview_start` con `storybook`):

1. abre la historia aislada (`http://localhost:6006/iframe.html?id=componentes-<nombre>--<historia>&viewMode=story`), haz clic en el fondo y recórrela solo con el teclado (Tab, Shift+Tab y las teclas del contrato). Dentro de la interfaz de Storybook el lienzo no tiene el foco y `:focus-visible` no se activa;
2. haz una captura ampliada del estado de foco;
3. abre la pestaña **Lector de pantalla** en las historias `Lector: …` y lee los anuncios como si no vieras la pantalla: ¿se entiende qué es y qué ha pasado?;
4. compara la historia por defecto con la captura de Figma.

Si algo falla, arréglalo en el código. Si para arreglarlo hay que cambiar el diseño o el contrato, para y pregunta.

Opcional: `figma-console:accessibility-review` para comparar la accesibilidad del diseño con la del código.

### 9. 🔒 Punto de control 3: auditoría independiente

Quien construye no se audita a sí mismo. Con el paso 8 superado, encarga la revisión al subagente `auditor-accesibilidad` (`.claude/agents/auditor-accesibilidad.md`), que empieza con el contexto limpio y solo puede leer.

1. Guarda la salida íntegra de las pruebas, sin recortarla:
   ```sh
   mkdir -p node_modules/.cache/auditoria
   npx storybook tools test run src/components/<Nombre> > node_modules/.cache/auditoria/<Nombre>.txt 2>&1
   ```
2. Ten abierto un Storybook **de esta misma copia del proyecto**. Si el puerto 6006 lo ocupa otra copia, arranca el tuyo en otro puerto y no cierres el ajeno: si no, se auditaría otra versión.
3. Lánzalo con la herramienta Agent, `subagent_type: auditor-accesibilidad`, y **solo este encargo**:
   > Audita la componente `<Nombre>`. Storybook: `<dirección>`. Salida de las pruebas: `<ruta absoluta del archivo>`.

   No añadas qué has hecho, qué dudas tienes ni qué esperas que salga: eso lo condiciona. No uses un `fork`, que hereda esta conversación. Si `auditor-accesibilidad` no aparece entre los agentes, no lo sustituyas por otro: la app lo carga desde la copia principal del proyecto, así que mira que esté actualizada con `main`.
4. Cierra la pestaña que haya dejado abierta el auditor (no tiene forma de cerrarla) y el Storybook, si lo arrancaste tú. Con el informe:
   - **Bloqueante o Importante:** arréglalo en el código. Si para arreglarlo hay que cambiar el diseño o el contrato, o si no estás de acuerdo con el hallazgo, enséñaselo a la persona y que decida. No lo descartes por tu cuenta.
   - **Mejora:** se le cuenta a la persona.
5. Si has cambiado algo, repite el paso 8 y lanza un **auditor nuevo** (no sigas la conversación con el anterior, que ya no tiene el contexto limpio). Si tras dos auditorías quedan hallazgos bloqueantes, para y pregunta.

La auditoría no sustituye a la escucha con NVDA y VoiceOver.

### 10. Informar

- Archivos creados y enlace a la página en Storybook.
- Patrón APG aplicado (con enlace) y si la página se leyó en directo o desde el resumen local.
- Resultado de cada comprobación del paso 8.
- Informe del auditor: su resultado y sus hallazgos tal como los escribió, y qué se ha hecho con cada uno.
- Diferencias con Figma y lo que se decidió.
- Plan de lector: qué filas pasan, cuáles quedan para escuchar a mano y qué soporte real tiene el patrón.
- **Lo que no se puede automatizar**: la lista de comprobaciones manuales del contrato, con el guion de escucha de `lector-pantalla.md` (NVDA, VoiceOver, zoom al 200 %, espaciado de texto).
- Recuerda: "Usa la skill /ui-review para ver las componentes cambiadas en Storybook".
