# @esti-martin/autiblog-ds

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
