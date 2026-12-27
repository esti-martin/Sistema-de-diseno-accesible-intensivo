# @esti-martin/autiblog-ds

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
