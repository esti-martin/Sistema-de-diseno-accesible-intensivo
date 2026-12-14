# Cómo se escribe el código de una componente

## Archivos

```
src/components/<Nombre>/
  <Nombre>.tsx          la componente (y su tipo de props)
  <Nombre>.css          sus estilos, solo con tokens
  <Nombre>.stories.tsx  historias (ver historias.md)
  <Nombre>.mdx          página de especificación (ver docs.md)
  index.ts              export { <Nombre> } y su tipo
src/docs/blocks.tsx     bloques de documentación compartidos (ver docs.md)
```

`.storybook/main.ts` agrupa todo lo de `src/components` bajo **Componentes** en el menú (`titlePrefix`), así que no hace falta `title` en las historias. La referencia más completa es `src/components/Button/`: léela antes de empezar una componente nueva.

`<Nombre>` es el nombre del set en Figma, tal cual (`Button`, `NavItem`, `PricingCards`). Si el set se llama distinto de lo que se espera, o con `Property 1`, pregunta antes de inventar nombres: la deuda está en `figma-nuevo-componente/references/nombres.md`.

<a id="nombres"></a>
## Nombres: de Figma a props

| En Figma | En React | Ejemplo |
|---|---|---|
| Nombre del set | Nombre de la componente | `NavItem` → `<NavItem>` |
| Propiedad de variante | Prop en lowerCamelCase | `Type` → `type`, `Size` → `size` |
| Valores de una variante | Los mismos textos, como unión de literales | `'Primary' \| 'Secondary' \| 'En línea'` |
| Propiedad `Text` | `children` | `<Button>Suscríbete</Button>` |
| Booleana (`Icon`, `Show label`) | Prop booleana en lowerCamelCase | `Show label` → `showLabel` |
| Intercambio de instancia (icono) | Prop con el nombre de Figma que recibe un `ReactNode` | `Icon` → `icon` |
| `Status=Default/Hover/Focus` | **No es prop**: pseudoclases `:hover` y `:focus-visible` | |
| `Status=Active` (pulsado) | **No es prop**: `:active` | |
| `Status=Disabled` | `disabled: boolean` | |
| `Status=Active` / `ActiveFocus` en seleccionables | Prop con el nombre del estado ARIA del contrato | NavItem: `current` → `aria-current="page"` |

**Choques con atributos nativos.** Si una prop de Figma se llama como un atributo nativo del elemento (`type` en `<button>` o `<input>`, `size` en `<input>`), para y pregunta, explicando el choque y proponiendo opciones. Por ejemplo, `type` para la variante de Figma y `htmlType` para el atributo, o al revés. Lo que se decida se apunta en el contrato y aquí:

| Componente | Choque | Decisión |
|---|---|---|
| `Button` | `type` (variante de Figma) frente al `type` nativo de `<button>` | `type` es la variante y `htmlType` el atributo nativo, por defecto `'button'` (14-12-2026) |
| `Link` | `type` (variante de Figma) frente al `type` nativo de `<a>` (tipo MIME) | `type` es la variante; el atributo nativo no se expone (14-12-2026) |
| `NavItem` | `type` (variante de Figma) frente al `type` nativo de `<a>` (tipo MIME) | `type` es la variante; el `type` nativo de `<a>` no se expone (14-12-2026) |

## La componente (`.tsx`)

- Extiende las props del elemento nativo (`ComponentPropsWithoutRef<'button'>`) y las reparte con `...rest`, para que `aria-*`, `id`, `onClick` y demás lleguen al DOM sin tener que declararlos uno a uno.
- React 19: `ref` es una prop normal, así que no hace falta `forwardRef`.
- Si una variante cambia las props obligatorias (la de solo icono exige `aria-label` y no lleva texto), usa una **unión discriminada** por la prop de la variante, como `ButtonProps`.
- Las variantes se reflejan como atributo de datos (`data-type="Primary"`), y el CSS las selecciona con `[data-type="Primary"]`. Así el nombre de Figma se ve igual en el DOM, en el CSS y en las props.
- Los atributos ARIA que dependen de un estado se calculan desde las props, nunca se fijan a mano. Por ejemplo, `aria-current={current ? 'page' : undefined}`, sin `aria-current="false"`.
- Los iconos decorativos llevan `aria-hidden="true"` y `focusable="false"`. Una variante de solo icono exige `aria-label` en el tipo de sus props (tipo condicional), para que TypeScript avise si falta.
- Un comentario JSDoc en la componente y en cada prop: Storybook los muestra en `<ArgTypes>`. Escríbelos en español.
- `import './<Nombre>.css'` en la componente.

## Los estilos (`.css`)

- Clase raíz con el prefijo `ab-` y el nombre en kebab-case (`.ab-nav-item`), y las partes con `__` (`.ab-nav-item__icon`). El prefijo hace falta porque `tokens.css` ya define clases para los estilos de texto con nombres como `.button` o `.link`, y sin él se mezclarían.
- **Solo `var(--…)`** de `src/tokens/tokens.css` y las clases de texto (`title-xl`, `body-xs`…). La regla de conversión está en AGENTS.md. Las únicas cifras permitidas son `0`, `100%`, `1fr`, `auto` y los valores de `z-index`.
- Las propiedades lógicas (`padding-inline`, `min-block-size`) en vez de las físicas.
- **Foco**, igual que el anillo del Button en Figma:
  ```css
  .ab-button:focus-visible {
    outline: var(--sizes-borders-2) solid var(--color-borders-button-on-button-focus);
    outline-offset: var(--sizes-spacing-2);
  }
  ```
  Nunca `outline: none` sin otro indicador equivalente. Si el anillo de Figma tiene otra forma que el control (el Button tiene un anillo de radio `sizes/radius/8` alrededor de una píldora), píntalo con `::after` (`display: none` salvo en `:focus-visible`, para que no aparezca con colores forzados) y quita el `outline` **en la misma línea** con un comentario: `outline: none; /* sustituido por el anillo de ::after */`. `comprobar-tokens.sh` solo acepta el `outline: none` así. Referencia: `src/components/Button/Button.css`.
- **Área táctil**: `min-block-size: var(--sizes-target-min); min-inline-size: var(--sizes-target-min);` en la parte pulsable. Solo los enlaces dentro de un párrafo están exentos.
- **Deshabilitado**: `:disabled` o `[aria-disabled="true"]`, con los tokens de Figma y `cursor: not-allowed`. Los `:hover` y `:active` llevan `:not(:disabled, [aria-disabled='true'])`, para que un botón deshabilitado no reaccione.
- **Estilos de texto**: la clase del estilo (`.button`, `.body-xs`) trae un `margin-block` de párrafo; ponle `margin: 0` dentro de un control.
- **Colores forzados**: si el estado o el borde dependen del color, añade `@media (forced-colors: active)` con colores del sistema (`ButtonText`, `Highlight`, `CanvasText`) o con un borde transparente que se vuelva visible.
- **Movimiento**: si hay `transition` o `animation`, añade `@media (prefers-reduced-motion: reduce) { transition: none; }`.
- Nada de `overflow: hidden` ni `text-overflow: ellipsis` en el texto: la ficha de Figma prohíbe truncar.

## Comprobación de tokens

`scripts/comprobar-tokens.sh <carpeta>` llama a `scripts/check-tokens.mjs` (`npm run lint:tokens`), la misma regla que aplican los hooks de Claude Code, el pre-commit y la CI; en los `.css` pasa también Stylelint (`stylelint.config.mjs`). Revisa `.css`, `.tsx`, `.ts` y `.mdx` y rechaza: colores en hex, con funciones (`rgb()`, `oklch()`…) o con nombre (`white`); medidas con unidad (`px`, `rem`, `em`, `vw`…) y números sueltos en estilos de React (`padding: 16`); tokens que no existen en `tokens.json` (`var(--sizes-spacing-13)`, `v('Color/…')`); nombres de fuente; sombras a mano; `outline: none` sin sustituto y texto truncado. Se permiten `0`, porcentajes, `transparent`, `currentColor` y los colores de sistema dentro de `@media (forced-colors)`. No hay excepciones: tiene que salir limpio.
