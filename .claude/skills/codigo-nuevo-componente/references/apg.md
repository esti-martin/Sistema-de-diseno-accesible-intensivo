# La APG: elegir el patrón y leerlo

La [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/) describe, para cada tipo de control, qué teclas debe atender, qué roles y estados ARIA lleva y cómo se mueve el foco. Cada página de patrón tiene las mismas secciones: *About This Pattern*, *Examples*, *Keyboard Interaction* y *WAI-ARIA Roles, States, and Properties*.

**La página se lee en directo cada vez** (paso 3 de SKILL.md). Los resúmenes de este archivo son la red de seguridad si la web no responde, y sirven para orientarse. No sustituyen a la página.

La APG dice qué ARIA lleva cada patrón; lo que se tiene que oír, y si los lectores reales lo dicen, está en los planes de ARIA-AT: ver [lector-pantalla.md](lector-pantalla.md).

## Índice

1. [Cómo decidir el patrón](#decidir)
2. [Componentes de Autiblog ya clasificadas](#autiblog)
3. [Los 30 patrones](#patrones)
4. [Resúmenes de los patrones más usados](#resumenes)
5. [Trampas frecuentes](#trampas)

<a id="decidir"></a>
## 1. Cómo decidir el patrón

Hazte estas preguntas en orden:

1. **¿Qué hace la persona con ella?** ¿Ejecuta una acción, va a otra página, elige un valor, muestra u oculta algo, escribe? La respuesta da el rol, y el rol da el patrón.
2. **¿Hay un elemento HTML nativo que ya lo hace?** `<button>`, `<a href>`, `<input type="checkbox">`, `<input type="radio">` dentro de `<fieldset>`, `<select>`, `<dialog>` o `<details>`/`<summary>`. Si lo hay, el patrón APG sigue sirviendo como especificación de teclado y estados, pero el ARIA lo pone el navegador.
3. **¿Es un widget compuesto?** Es decir, un solo punto de Tab con varios elementos dentro por los que se mueve con flechas (pestañas, radio group, menú, listbox, toolbar, tree, grid). Entonces la gestión del foco (*roving tabindex* o `aria-activedescendant`) es parte del contrato.
4. **¿No es interactiva?** Entonces no hay patrón de widget: se aplica HTML semántico (encabezados, listas, `<article>`, landmarks) y los criterios WCAG.

Si dudas entre dos patrones, pregunta a la persona y explícale la diferencia de comportamiento con un ejemplo de teclado.

<a id="autiblog"></a>
## 2. Componentes de Autiblog ya clasificadas

| Set en Figma | Patrón APG | Elemento | Notas |
|---|---|---|---|
| `Button` | [Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | `<button type="button">` | `Type`: `Primary`, `Secondary`, `Ghost`, `Icon`. `Icon` (solo icono) exige `aria-label`. Si es un conmutador, `aria-pressed`. Si abre un menú, el patrón es Menu Button. En código: `src/components/Button` (14-12-2026). |
| `Link` | [Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) | `<a href>` | Nunca un `<span>` ni un `<button>` con aspecto de enlace. `Type`: `Primary`, `Secondary`, `Ghost`, `Icon`, `En línea` (hereda el tamaño del párrafo; negrita + línea inferior de `sizes/borders/2`, exenta de 2.5.8). Con `target="_blank"` añade `rel`, el icono `External-link` y el aviso oculto; `Icon` no lo admite. `Visited` solo en `En línea`. No marca la página actual. En código: `src/components/Link` (14-12-2026). |
| `NavItem` | [Landmarks](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/) + Link | `<li><a href>` | `aria-current="page"` en el activo (prop `current`). **No es un Menu**: ver trampas. En código: `src/components/NavItem` (14-12-2026). |
| `Nav` | [Landmarks](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/) | `<header>` + `<nav aria-label="Principal"><ul>` | Banner con el logo (enlace con `aria-label`), un solo `<nav>` con dos listas (principal; secundaria + CTA) y enlace de salto opcional (`showSkipToContent`) que lleva el foco al `<main>`. Buscar es un `Button` Icon en un `<li>`. Si tiene submenús desplegables, [Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) (ejemplo "Disclosure Navigation Menu"). En código: `src/components/Nav` (15-12-2026). |
| `Skip to content` | Sin patrón APG | `<a href="#contenido-principal">` | WCAG 2.4.1. Primero en el orden de tabulación; recortado con `clip-path` y `position: absolute` hasta recibir el foco; entonces vuelve al flujo, encima de la cabecera, y la desplaza (en `Nav`, `sizes/spacing/24` de separación), como en Figma. Margen de `sizes/borders/2` + `sizes/spacing/2` para que la caja incluya el anillo. Al activarlo pone `tabindex="-1"` en el destino y le lleva el foco. `Nav` lo usa por dentro (`showSkipToContent`). En código: `src/components/SkipToContent` (15-12-2026). |
| `Input` | Sin patrón APG | `<input>` + `<label>` | `aria-describedby` para la ayuda y el error, `aria-invalid` en error, `required` nativo. WCAG 1.3.1, 3.3.1, 3.3.2, 4.1.2, 1.3.5 (`autocomplete`). |
| `Badge` | Sin patrón APG | `<span>` con texto | No es interactivo: sin rol, sin `tabindex`. Si su valor cambia en vivo, `aria-live="polite"` en el **contenedor** que ya está en la página, no en el Badge (ficha de Figma, 15-12-2026). El estado no puede depender solo del color. Todas las variantes llevan borde para medir lo mismo. En código: `src/components/Badge` (15-12-2026). |
| `PricingCards` | Sin patrón APG (el enlace, [Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/)) | `<article aria-labelledby>` con encabezado | `Type`: `Popular`, `Default`. La acción es un `Link` Primary con un texto propio en cada tarjeta ("Unirme al club"), sin texto oculto. Puntos clave en `<ul aria-label>`. En código: `src/components/PricingCards` (15-12-2026). |
| `PricingCardsGroup` | Sin patrón APG | `<div>` (dentro de una `<section>` con `<h2>`) | Maquetación: tarjetas de `sizes/card/min` con separación Auto (mínimo `sizes/spacing/12` entre tarjetas, para que quepan 4 en 1080; `sizes/spacing/24` entre filas); con una por fila, a todo el ancho. Alturas: las Default de una fila se igualan y la Popular es 24 más alta (margen de `sizes/spacing/12` en las Default, como el marco «Tarjeta» de Figma). Sin media queries: `min()`/`max()` sobre tokens, para que el zoom funcione igual. El orden visual es el del DOM. En código: `src/components/PricingCardsGroup` (15-12-2026). |
| `Icons` | Sin patrón APG | `<svg>` | Decorativo: `aria-hidden="true" focusable="false"`. Con significado propio: `role="img"` y `aria-label`. |
| `Logo` | [Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) | `<a href aria-label>` con la imagen oculta (`aria-hidden`, `alt=""`) | `aria-label` obligatorio, empieza por la marca («Autiblog - Ir a la página de inicio»). `Status=Focus` es `:focus-visible`: anillo dentro del componente (`outline-offset` negativo), 137 × 52 como en Figma. `Nav` lo usa por dentro. En código: `src/components/Logo` (15-12-2026). |

Cuando clasifiques una componente nueva, añádela a esta tabla.

<a id="patrones"></a>
## 3. Los 30 patrones

URL: `https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/`

| Patrón | Slug | Patrón | Slug |
|---|---|---|---|
| Accordion | `accordion` | Link | `link` |
| Alert | `alert` | Listbox | `listbox` |
| Alert and Message Dialogs | `alertdialog` | Menu and Menubar | `menubar` |
| Breadcrumb | `breadcrumb` | Menu Button | `menu-button` |
| Button | `button` | Meter | `meter` |
| Carousel | `carousel` | Radio Group | `radio` |
| Checkbox | `checkbox` | Slider | `slider` |
| Combobox | `combobox` | Slider (Multi-Thumb) | `slider-multithumb` |
| Dialog (Modal) | `dialog-modal` | Spinbutton | `spinbutton` |
| Disclosure (Show/Hide) | `disclosure` | Switch | `switch` |
| Feed | `feed` | Table | `table` |
| Grid | `grid` | Tabs | `tabs` |
| Landmarks | `landmarks` | Toolbar | `toolbar` |
| Tooltip | `tooltip` | Tree View | `treeview` |
| Treegrid | `treegrid` | Window Splitter | `windowsplitter` |

Lista comprobada el 14-12-2026. Si un slug no responde, busca el patrón desde el índice.

<a id="resumenes"></a>
## 4. Resúmenes de los patrones más usados

Solo de respaldo. Antes de cerrar el contrato, contrasta con la página.

**Button**: `Enter` y `Espacio` lo activan. Rol `button` (nativo en `<button>`). Conmutador: `aria-pressed="true|false"`. Deshabilitado: `disabled` nativo, o `aria-disabled="true"` si tiene que seguir siendo enfocable (por ejemplo, para leer un tooltip que explica por qué). Si la acción abre un diálogo, el foco pasa al diálogo.

**Link**: `Enter` lo activa. Rol `link` (nativo en `<a href>`). Un `<a>` sin `href` no es un enlace.

**Disclosure**: `Enter` y `Espacio` conmutan. El botón lleva `aria-expanded="true|false"` y, opcionalmente, `aria-controls` con el id del contenido.

**Accordion**: cada cabecera es un `<button>` dentro de un encabezado (`<h3>`…) con `aria-expanded` y `aria-controls`. `Enter` y `Espacio` conmutan, `Tab` recorre las cabeceras y, opcionalmente, `↓` `↑` `Inicio` `Fin` se mueven entre ellas. El panel puede ser `role="region"` con `aria-labelledby` (no si hay muchos paneles abiertos a la vez).

**Tabs**: `Tab` entra en la pestaña activa y sale al panel. `←` `→` se mueven entre pestañas (y dan la vuelta). `Inicio` y `Fin` son opcionales. La activación es automática al mover, o manual con `Enter`/`Espacio`: decide cuál y ponlo en el contrato. Roles `tablist` (con nombre), `tab` (`aria-selected`, `aria-controls`) y `tabpanel` (`aria-labelledby`). Foco con *roving tabindex*: `tabindex="0"` solo en la pestaña activa.

**Dialog (Modal)**: al abrir, el foco entra en el diálogo (al primer elemento útil). `Tab` y `Shift+Tab` quedan atrapados dentro. `Escape` cierra. Al cerrar, el foco vuelve al elemento que lo abrió. `role="dialog"`, `aria-modal="true"` y `aria-labelledby` con el título (el `<dialog>` nativo con `showModal()` hace casi todo esto).

**Menu Button**: `Enter`, `Espacio` o `↓` abren el menú y llevan el foco al primer elemento. El botón lleva `aria-haspopup="menu"` y `aria-expanded`. Dentro del menú: `↓` `↑`, `Inicio` `Fin`, `Escape` cierra y devuelve el foco al botón, y `Enter` activa. Roles `menu` y `menuitem` (o `menuitemcheckbox` / `menuitemradio`).

**Checkbox**: `Espacio` conmuta. Nativo `<input type="checkbox">`. Estado mixto: `aria-checked="mixed"` (o `indeterminate` nativo).

**Radio Group**: `Tab` entra en el elemento marcado (o en el primero). Las flechas mueven y marcan. `Espacio` marca el enfocado. Nativo: `<fieldset>` + `<legend>` + `<input type="radio" name>`.

**Switch**: `Espacio` conmuta (`Enter`, opcional). `role="switch"` + `aria-checked` en un `<button>`, o `<input type="checkbox" role="switch">`. El texto visible no cambia con el estado.

**Tooltip**: aparece con el foco y con el puntero, y `Escape` lo cierra. `role="tooltip"` y el disparador con `aria-describedby`. WCAG 1.4.13: se puede descartar, se puede pasar el puntero por encima y no desaparece solo. Nunca contiene elementos interactivos.

**Alert**: sin teclado. `role="alert"` y no mueve el foco. Úsalo con moderación: interrumpe al lector de pantalla.

**Breadcrumb**: `<nav aria-label="Migas de pan">` con un `<ol>`. El último enlace lleva `aria-current="page"`.

**Landmarks**: `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`, `<section aria-labelledby>`. Si hay dos del mismo tipo, cada uno con un nombre distinto.

Para Combobox, Listbox, Grid, Tree View, Treegrid, Carousel, Feed, Slider, Spinbutton, Toolbar, Menubar y Window Splitter no hay resumen: son demasiado complejos para resumirlos sin perder detalles. Sin la página no hay contrato.

<a id="trampas"></a>
## 5. Trampas frecuentes

- **Los menús de navegación no son `role="menu"`.** El patrón Menu es para menús de aplicación (como los de un editor). Un menú de un sitio web es `<nav>` con enlaces, y si tiene desplegables, Disclosure.
- **`aria-disabled` no bloquea nada**: hay que impedir la acción en el manejador. `disabled` sí la bloquea, pero quita el elemento del orden de tabulación.
- **`role="button"` en un `<div>`** obliga a programar `tabindex`, `Enter` y `Espacio`. Usa `<button>`.
- **`aria-label` sobrescribe el texto visible.** Tiene que contenerlo (Label in Name, WCAG 2.5.3).
- **`aria-hidden="true"` en algo enfocable** deja un foco "fantasma": no lo hagas.
- **`tabindex` positivo** rompe el orden del DOM: solo `0` o `-1`.
- **Un `onClick` en un elemento no interactivo** no responde al teclado.
