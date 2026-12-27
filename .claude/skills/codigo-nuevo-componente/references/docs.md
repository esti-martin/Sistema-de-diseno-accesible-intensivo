# La página de especificación (MDX)

Cada componente tiene una página `<Nombre>.mdx` junto a sus historias. Es la versión en código de la ficha de Figma: quien la lea tiene que poder usar la componente bien sin abrir Figma. Se escribe en español, con el tono de la ficha ("las personas usuarias") y de los Fundamentos.

La plantilla está en [../templates/Nombre.mdx](../templates/Nombre.mdx).

## Estructura

Las secciones siguen las láminas de la ficha, en el mismo orden:

| Sección | Contenido | Sale de |
|---|---|---|
| Título + entradilla | `# <Título visible de la ficha>`, 1 o 2 frases de qué es, enlace a Figma y al patrón APG | Lámina Uso: `Overview` |
| `<Canvas>` principal | La historia por defecto, con su código | Historias |
| Cuándo usarlo | `<WhenToUse>` y una `<Note>` que la diferencia de la componente más parecida | Lámina Uso: `When to use` y la aclaración |
| Variantes | Un `<Canvas>` por `Type`, con una frase de cuándo usar cada una | Lámina Uso: `Variants` |
| Do and don't | `<DoDont>` | Lámina Uso: `Do and don’t` |
| Anatomía | Lista numerada de las partes ("**1. Contenedor:** …") | Lámina Especificaciones: `Anatomy` |
| Propiedades | `<ArgTypes of={…} />` | JSDoc de las props |
| Estados | Tabla Estado / Cuándo / Cómo se ve / Tokens, con `Hover` incluido; `<Canvas>` de `Disabled`, `Focus`… | Lámina Especificaciones: `States` |
| Tokens | `<TokenTable>` por parte | Variables enlazadas en Figma (paso 2) |
| Accesibilidad | Ver abajo | El contrato aprobado |

### La sección de Accesibilidad

Es la más importante, y es el contrato aprobado pasado a limpio:

1. `<ApgLink>`: el patrón APG, o "Sin patrón APG" y por qué.
2. **Teclado**: `<KeyboardTable>`.
3. **Roles, estados y propiedades**: `<AriaTable>`.
4. **Foco**: cómo se ve y adónde va.
5. **Nombre accesible y lectores de pantalla**: de dónde sale el nombre y qué se anuncia ("Suscríbete, botón").
6. **Contraste**: `<ContrastTable>`, calculado con `contrast()` a partir de los tokens. Si algo no llega, se dice tal cual.
7. **Área táctil**: el token y el criterio 2.5.8.
8. **Criterios WCAG**: `<WcagTable>` con cada criterio y cómo se comprueba (automático o manual).
9. **Comprobaciones manuales**: la lista del contrato, para que una persona las haga. Va dentro de `<SoloEquipo>`.

## La página también la leen agentes

Al construir la librería, cada página se convierte en texto y viaja dentro del paquete (`dist/docs/<Nombre>.md`), para los agentes de los proyectos que la instalan. No hay que escribir nada aparte, pero la página tiene que funcionar sin verla:

- **Los ejemplos importan desde `@esti-martin/autiblog-ds`**, nunca con una ruta de este repositorio.
- **Cada `<Canvas>` se sustituye por el código de su historia.** Tiene que poder copiarse: si la historia usa `render`, evita que dependa de `args` para lo esencial.
- **Lo que solo se ve hay que decirlo también con palabras.** Un bloque que solo pinta algo deja su apartado vacío, y la construcción falla.
- **Lo que solo interesa al equipo va en `<SoloEquipo>`**, con una línea en blanco antes y después de su contenido.

Compruébalo con `npm run build:lib && npm run test:docs` y lee `dist/docs/<Nombre>.md`.

## Cuidado visual

- Usa los bloques de `src/docs/blocks.tsx` en lugar de HTML suelto, para que todas las páginas se vean igual.
- Un `<Canvas>` por idea. Nada de diez variantes en una sola historia.
- Frases cortas. Las tablas, para lo que se compara; las listas, para lo que se enumera.
- No repitas a mano lo que ya sale de otro sitio: los valores de los tokens los pone `<TokenTable>` y las props, `<ArgTypes>`.

## Los bloques compartidos (`src/docs/blocks.tsx`)

Ya existen desde el Button (14-12-2026). Si faltaran, créalos que se use la skill. Siguen las reglas de `src/foundations/blocks/blocks.tsx`: leen `src/tokens/tokens.ts`, solo usan tokens en sus estilos (`v()`, clases de texto) y son accesibles ellos también: tablas con `<th scope="col">` y un `<caption>` visible y corto, en `body-xxs`, teclas en `<kbd>`, y el estado nunca indicado solo con color.

| Bloque | Props | Qué pinta |
|---|---|---|
| `Note` | `children` | Caja "⚠️ Aclaración", con el estilo de las cajas de la ficha |
| `SoloEquipo` | `children` | Lo mismo que lleva dentro. No viaja en la documentación de la librería |
| `WhenToUse` | `yes: string[]`, `no: string[]` | Dos columnas: Cuándo usarlo / Cuándo no usarlo |
| `DoDont` | `dos: string[]`, `donts: string[]` | Dos tarjetas: Do / Don't, con icono y texto, no solo con color |
| `ApgLink` | `pattern?: string`, `slug?: string`, `reason?: string` | Enlace al patrón, o "Sin patrón APG" con el motivo |
| `KeyboardTable` | `rows: { keys: string[]; action: string }[]` | Tabla Tecla / Acción, con cada tecla en `<kbd>` |
| `AriaTable` | `rows: { attribute: string; element: string; value: string; note?: string }[]` | Tabla Atributo / Dónde / Valor / Notas |
| `TokenTable` | `part: string`, `rows: { property: string; token: string }[]` | Tabla Propiedad / Token (nombre de Figma) / Variable CSS / Valor resuelto, con muestra de color si es un color |
| `ContrastTable` | `rows: { label: string; fg: string; bg: string; min: 3 \| 4.5 }[]` (tokens de Figma) | Tabla con la relación calculada y "Cumple" / "No cumple" en texto |
| `WcagTable` | `rows: { id: string; name: string; slug: string; how: string; check: 'auto' \| 'manual' }[]` | Tabla Criterio / Cómo se cumple / Comprobación. `slug` es el de la página *Understanding* en inglés (`keyboard`, `focus-visible`, `target-size-minimum`…) |

`TokenTable` y `ContrastTable` reciben **nombres de Figma** (`Color/text/body/white`) y los resuelven con `cssVar()`, `resolve()` y `contrast()`. Así la documentación nunca lleva un valor escrito a mano y se actualiza sola al regenerar los tokens.

Si un bloque necesita algo que no está en esta tabla, amplíalo aquí también, para que la siguiente componente lo encuentre.
