# Convenciones de nombres

## Componentes (página `05 Componentes`)

- **Nombre del set** en inglés y en PascalCase, o como ya esté en Figma: `Button`, `Link`, `NavItem`, `PricingCards`. Es el mismo nombre que tendrá el componente React.
- **Variantes** con `Type=<valor>, Status=<valor>`, en ese orden. Valores en PascalCase.
  - `Type`: `Primary`, `Secondary`, `Ghost`, `Icon`, `Text`, `CTA`… Un valor en español es válido si ya existe así (`En línea` en `Link`).
  - `Status`: `Default`, `Hover`, `Focus`, y para elementos seleccionables `Active` y `ActiveFocus`.
- **Propiedades de componente**: `Text` para la etiqueta. Si hay más, usa nombres cortos en inglés y PascalCase, igual que las variantes.
- **No uses `Property 1=`.** Es el nombre por defecto de Figma y es deuda (ver más abajo).

## Ficha

- **Página**: `> ` + nombre del set, por ejemplo `> Badge`. Va después de la última página `> …`.
- **Láminas**: `1 Uso`, `2 Especificaciones`, `3 Accesibilidad`.
- **Capas de sección** en inglés y **títulos visibles** en español:

| Capa | Título visible |
|---|---|
| `Overview` | Overview |
| `When to use` | Uso |
| `Variants` | Variantes |
| `Do and don’t` | Do and don’t |
| `Anatomy` | Anatomía |
| `Properties` | Propiedades |
| `States` | Estados |
| `Measurements` | Medidas |
| `Tokens` | Tokens |
| `Keyboard` | Teclado |
| `Pointer and touch` | Pointer and touch |
| `Semantics and focus` | Semantics and focus |
| `Content` | Content |

- **Título visible de la cabecera** en español y en plural o descriptivo: "Botones", "Enlaces", "Elementos de menú". Si no hay un nombre claro, pregunta.

## Conversión a código (para el informe final)

Las rutas de Figma pasan a variable CSS cambiando `/` y espacios por `-`, en minúsculas: `Color/surface/button/on-button` → `--color-surface-button-on-button`.

## Deuda conocida (no corregir sin permiso)

Se corrige primero en Figma, y solo si la persona lo pide:

- `Logo` e `Icons` usan `Property 1=…` en vez de `Type`/`Status`. (`Input` se pasó a `Status` el 14-12-2026 y `PricingCards` a `Type` el 15-12-2026.)
- `Icons` tiene una variante `Property 1=Buscar,icon=external-link`.
- La página del Botón se llama `>  Botón`, con dos espacios.
- En la tabla Properties de algunas fichas aparece `Property 1` o `Property 2` (NavItem), porque reflejan esos nombres por defecto.
- Ya corregido (15-12-2026, paso a código de `PricingCards`): `Property 1` → `Type`; la acción es una instancia de `Link` Primary (antes `Button`); el borde está enlazado a `sizes/borders/2` (Default) y `sizes/borders/4` (Popular); el icono circle-check usa la variable nueva `sizes/icon/s` (= `Size/16`). Pendiente: la tabla Tokens de la ficha aún dice «BOTÓN padding/gap».
- En `Badge`, los bordes de `Success` (2,59:1) y `Warning` (2,48:1) no llegan a 3:1 frente al blanco. El texto sí cumple en todas las variantes.
- Ya corregido (14-12-2026): erratas de variables (`secondary light`, `success`, `Color/text/title/brown`); estilos `Link` y `Link button` (antes `link` y `link/button`) con variables propias; `Body XXS` en Lato con `sizes/type/line-height/body/xxs` y `paragraph-space/body/xxs`; `PricingCards` sin estilos ni variables externas (etiqueta con `sizes/radius/24`, precio en `Title XL`, padding-top de Default con el nuevo `sizes/spacing/64`); Fundamentos sin variables ni estilos de otra librería y sin el marco "Color" antiguo.
- Ya corregido (14-12-2026): la tarjeta "Espacio y forma" de Fundamentos usa los nombres reales (`sizes/spacing`, `sizes/radius`, `sizes/target/min`); Button, Link, NavItem, Input y Skip to content tienen `minHeight`/`minWidth` = `sizes/target/min`, y Button/Link Primary y Secondary pasaron de 40–42 a 44 px.
- Ya corregido (14-12-2026): las sombras de todas las componentes usan estilos de efecto (`Shadow …`); el padding de 2 px de los anillos de foco está enlazado a `sizes/spacing/2`; el `Input` usa `Color/borders/input/*` y tiene estado `Disabled`.
- Ya corregido (14-12-2026, piloto de `/codigo-nuevo-componente`): `Color/surface/button/on-button` y `Color/text/button/on-button-default-colored` pasan a `Brown Rust/600` (el texto de Button Primary y Secondary daba 4,28:1). `Button` tiene `Status=Active` y `Status=Disabled` en sus 4 tipos (Disabled usa el mismo fondo gris en todos). Secondary Hover usa `Color/borders/button/on-button-secondary-hover` (antes un token de `icons`). El anillo de foco está separado `sizes/spacing/2` en todas las variantes. `Link` se movió a la derecha para dejar sitio al set.
- Ya corregido (23-12-2026): `Button` ya no tiene `Status=Active` (se añadió el 14-12-2026); sus estados son `Default`, `Hover`, `Focus` y `Disabled`. El anillo de foco vuelve a estar separado `sizes/spacing/2` y todas las variantes miden 52 de alto con el marco. Los tokens `on-button-active` se quedan: los usan `NavItem` y `Skip to content`.
- Ya corregido (24-12-2026): `Input` ya no tiene `Status=ActiveFocus`; sus estados son `Default`, `Hover`, `Focus`, `Active`, `Error`, `ErrorActive`, `ErrorFocus` y `Disabled`. Los que tienen el foco llevan el marcador de texto, dibujado con «|» (en código es el cursor nativo). Un campo relleno sin foco es `Default` con `Show Value`.
- Ya corregido (14-12-2026): todos los textos de las fichas tienen estilo local y la Nota usa tokens de `Alias`. Los colores de anotación de las fichas son una excepción documentada (ver `ficha.md`).
- Ya corregido (15-12-2026, ficha `> Logo`): `Logo` usa `Status=Default · Focus`; su trazo está enlazado a `Color/borders/button/on-button-focus` y `sizes/borders/2` (en Default, oculto con `visible: false` y padding `sizes/spacing/4`: los 2 de separación más los 2 que ocupa el borde en Focus, para que la imagen mida 129 × 44 en los dos estados), la imagen tiene `minHeight`/`minWidth` = `sizes/target/min` y el set tiene descripción. Ojo: un trazo enlazado a variable con `opacity: 0` sale opaco en las instancias; para ocultar un anillo usa `visible: false`.
- `Logo`: el anillo de foco no llega a 3:1 sobre `primary dark` (1,18:1) ni `secondary dark` (1,2:1); la ficha dice que no se use sobre fondos oscuros.
