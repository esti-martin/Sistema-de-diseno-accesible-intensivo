# @esti-martin/autiblog-ds

## 1.0.0

### Major Changes

- 58e9803: Nav: el enlace «Saltar a contenido principal» está siempre, oculto hasta que se pulsa Tab por primera vez. Ya no existe `showSkipToContent`: si lo usabas, quítalo. El `<main>` de la página tiene que llevar `id="contenido-principal"`, o el `id` que indiques en `skipToContentHref`. Si ponías un `SkipToContent` suelto antes del Nav, quítalo para que no salga dos veces. La ficha ya no da por comprobado lo que dicen los lectores de pantalla reales, y el destino del salto, el nombre de la navegación y el orden visual se comprueban solos en cada cambio.
- c5e941b: SkipToContent y Nav: el texto del enlace de salto es siempre «Saltar a contenido principal» y no se puede cambiar. SkipToContent ya no admite contenido propio, `aria-label` ni `aria-labelledby`, y el Nav ya no tiene `skipToContentText`: si los usabas, quítalos. El enlace aparece flotando por encima de la cabecera, sin moverla: ya no se pierde un clic en el menú con el enlace a la vista, ni se ensancha la página con un texto traducido más largo. El contraste del enlace se comprueba solo en cada cambio.

### Minor Changes

- 1c1d8f7: Link: los enlaces externos (`target="_blank"`) llevan siempre el icono `External-link` y el aviso «(se abre en una pestaña nueva)», también si tienen `aria-label`. La variante Icon ya no admite `target="_blank"`. El enlace En línea tiene estado Visited y toma el tamaño de texto del párrafo en el que está. El aviso oculto ya no hace que la página se desplace de lado en pantallas estrechas, las palabras muy largas de un enlace En línea se parten, y el icono de Secondary y Ghost cambia de color en Hover, como en Figma.
- af33d50: NavItem: como botón, Escape cierra el panel abierto y devuelve el foco al botón, también si el foco está dentro del panel. Para cerrarlo llama al mismo `onClick` que lo abre, así que `onClick` tiene que alternar entre abierto y cerrado y `aria-expanded` tiene que decir cómo está; si ya cerrabas el panel con Escape por tu cuenta, quita ese código. La ficha aclara que los enlaces se abren en la misma pestaña salvo que se indique `target`. No es para el pie de página. La barra de la página actual, el aspecto en Hover, el área táctil de todas las variantes y el resto de promesas de la ficha se comprueban solos en cada cambio.

### Patch Changes

- 3b1393c: Button: al pasar el puntero ya no cambian su tamaño ni la separación del anillo de foco. Un botón deshabilitado nunca recibe el foco ni responde: `aria-disabled` ahora tiene el mismo efecto que `disabled`. La ficha explica qué hacer con el foco si el botón se deshabilita al pulsarlo.
- 9154b45: Button, Link, Logo, Nav, NavItem y PricingCards: el contraste de sus colores se comprueba solo en cada cambio. Las tablas de contraste de Button, Link y NavItem incluyen también los estados Hover y los iconos que faltaban.
- 3b1393c: Link: al pasar el puntero por las variantes Secondary, Ghost e Icon ya no cambian su tamaño ni la separación del anillo de foco.
- 8aa1c2a: Logo: más reglas de su ficha se comprueban solas en cada cambio: color y separación del anillo de foco, destino por defecto, imagen oculta a los lectores de pantalla y mismo nombre en cabecera y pie. La tabla de contraste incluye también el fondo secondary light.
- c5e941b: SkipToContent: la ficha ya no desaconseja JavaScript para el salto, porque la componente lo usa para que el foco llegue siempre al contenido.

## 0.4.0

### Minor Changes

- 2a32b5a: La librería trae dentro la documentación de todas sus componentes, para los agentes de los proyectos que la instalan: `dist/docs/index.md`. Es siempre la de la versión instalada. Para que la lean antes de usar una componente, ejecuta una vez `npx @esti-martin/autiblog-ds init` en tu proyecto: añade el aviso a `AGENTS.md`.

## 0.3.1

### Patch Changes

- cbbfd0d: Button: textos de la documentación y de los ejemplos más claros.

## 0.3.0

### Minor Changes

- 150eecb: Input: el nombre accesible es siempre la etiqueta visible, así que ya no admite `aria-label` ni `aria-labelledby` (usa `nombre`). El anillo de foco se ve también si el foco llega mientras la página se está cargando.
- 7f86cda: Input: con `required`, la etiqueta muestra «(obligatorio)»; si ya lo escribías en `nombre`, quítalo. Con `readOnly`, muestra «(solo lectura)», fondo blanco y anillo de foco también con el puntero.

### Patch Changes

- e0e5e7f: Input: el error se anuncia también cuando el foco ya estaba en el campo (al enviar con Enter o al validar mientras se escribe).
- e63900b: Input: un error que llega con retraso (por ejemplo, si lo comprueba el servidor) se anuncia aunque el foco ya esté en el campo.

## 0.2.0

### Minor Changes

- 5466e4c: `NavItem` sin `href` es un botón, para las opciones de la navegación que abren algo en la misma página (como el buscador), con el mismo aspecto que un enlace. Lo que abre va en la prop nueva `panel`.

### Patch Changes

- 5466e4c: `Input`: al enviar con errores, si el foco va a un campo que ya tenía su error, no se avisa además de los errores de los otros campos.
- 5466e4c: `PricingCards`: los lectores de pantalla leen el importe y el periodo de una sola vez («4€ mensual»). No cambia nada a la vista.

## 0.1.3

### Patch Changes

- d25346b: `Input`: el error que aparece cuando el campo no tiene el foco se anuncia al lector de pantalla, sin interrumpir y con el nombre del campo delante.

## 0.1.2

### Patch Changes

- d55bc65: Input: el espacio reservado alrededor del campo pasa de 2 a 4 px, como en Figma, para que el anillo de foco quepa entero.
- 6c22a8c: Input: estados como en Figma. Un campo relleno sin foco se ve como Default; Hover y Focus tienen borde de 2; Error solo lleva sombra cuando el campo tiene el foco (ErrorActive y ErrorFocus). El marcador de texto usa el color del valor.

## 0.1.1

### Patch Changes

- 7a59e2b: Button: se quita el estado visual Active, como en Figma. En Disabled, solo Secondary lleva borde, y Ghost ya no crece 1 px de alto al pasar el puntero.

## 0.1.0

### Minor Changes

- 54d1722: Primera versión publicada en GitHub Packages: Badge, Button, Input, Link, Logo, Nav, NavItem, PricingCards, PricingCardsGroup y SkipToContent, con `tokens.css` (fuentes, variables y estilos de texto) y `styles.css`.
