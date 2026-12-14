---
name: figma-nuevo-componente
description: Crea una componente nueva en el Figma del sistema de diseño Autiblog con su patrón fijo, el componente maestro en "05 Componentes" y una página "> Nombre" con la ficha de componente de 3 láminas (Uso, Especificaciones, Accesibilidad). Úsala cuando pidan "crea una componente/componente nuevo en Figma", "añade X al sistema de diseño", "haz la ficha de componente de X" o rellenar o completar una ficha. No sirve para el código React ni las stories, que siguen los pasos de AGENTS.md (/component-docs, /write-stories).
---

# Nueva componente en Figma (Autiblog)

Receta para crear una componente con el mismo patrón que Botón, Enlaces, NavItem, Nav y PricingCards. Los datos del archivo (fileKey, IDs, variables) están en [references/ids.md](references/ids.md).

## Reglas que no se negocian

- **Figma es la fuente de verdad** y se usan sus nombres tal cual, erratas incluidas (`secundary`, `succes`). Ver [references/nombres.md](references/nombres.md).
- **Solo tokens.** Todo relleno, trazo, padding, gap, radio y texto de la componente queda enlazado a una variable de la colección `Alias` o a un estilo de texto local. Nunca un hex, unos px escritos a mano ni una fuente suelta. Si falta un token, **para y pregunta**; no lo crees por tu cuenta. En la ficha, los textos siguen la misma regla. La única excepción son los colores de anotación de la plantilla (ver `ficha.md`).
- **Si lo que se pide choca con lo que ya hay en Figma, pregunta antes de cambiar nada.** No toques componentes ni fichas que ya existan.

## Con qué conectarse a Figma

Usa el primero que responda:

1. **figma-console (Desktop Bridge)**: herramientas `mcp__figma-console__*`. `figma_list_open_files` debe mostrar el archivo de `ids.md`; después, `figma_navigate` con `lock: true`. Ejecuta los scripts con `figma_execute` (con un `timeout` alto para los scripts largos) y haz las capturas con `figma_capture_screenshot`. No tiene cupo de llamadas.
   - No existen `figma.createAutoLayout` ni `node.query`. Usa `figma.createFrame()` + `layoutMode`, y `findAll`.
   - Las páginas se cargan con `await page.loadAsync()`, sin cambiar de página.
   - Si no conecta, usa la skill `figma-console:troubleshoot-connection`.
2. **MCP oficial de Figma**: `use_figma`, `get_screenshot`.
   - Antes, carga `figma-use` (skill `/figma-use` o `skill://figma/figma-use/SKILL.md`) y `figma-generate-library`, y ponlos en `skillNames`.
   - Llama a `create_session` con el fileKey y reutiliza el `sessionId`.
   - **Tiene cupo limitado (plan Starter).** El objetivo son 12 llamadas o menos por componente: agrupa el trabajo, cambia de página como mucho una vez por llamada y devuelve los IDs creados. Si se agota, detente y di en qué paso te has quedado, con los IDs ya creados.

> **Estado (14-12-2026):** la plantilla `_Plantilla ficha` (`54:176`) existe, y la receta se probó de principio a fin con `Badge` (página `> Badge`) usando figma-console. `cotas()`, `claveProp()` y `contraste()` salieron de esa prueba y se comprobaron sobre una copia de la plantilla. Si algo falla, corrígelo aquí.

## Pasos

### 1. Preparar

Conéctate como se explica arriba y comprueba que el archivo activo es el de `ids.md`.

### 2. Recoger el brief (sin tocar Figma)

Pide lo que falte con `AskUserQuestion`:

1. El nombre de la componente en Figma (en inglés, como `Button`, `Link`, `NavItem`) y el título visible de la ficha en español (como "Botones" o "Elementos de menú").
2. Su propósito y en qué se diferencia de las componentes cercanas (por ejemplo, Botón frente a Enlace).
3. Sus variantes:
   - los valores de `Type` (si tiene tipos);
   - los de `Status`, usando por defecto los ya existentes: `Default`, `Hover`, `Focus`, `Active` y `ActiveFocus` si es seleccionable, y `Disabled` si se puede deshabilitar.
4. Otras propiedades: texto (`Text`), booleanas, de intercambio de instancia (icono).
5. Los tokens de color, de medida y el estilo de texto, o una referencia visual (enlace de Figma, imagen, Storybook).

Enseña la tabla de propiedades propuesta (Property / Type / Values / Default) y **espera su aprobación** antes de seguir.

### 3. Inspeccionar (1 llamada)

Ejecuta [scripts/inspeccionar.js](scripts/inspeccionar.js), cambiando antes `NOMBRE`. Confirma tres cosas:

- que la componente no existe ya;
- que la plantilla `_Plantilla ficha` existe (si no existe, detente y explica el trabajo previo de [references/ficha.md](references/ficha.md#plantilla));
- que todos los tokens del brief existen en `Alias`.

### 4. Crear el componente maestro (1 o 2 llamadas)

En la página `05 Componentes`, dentro de la sección `Componentes` (ver `ids.md`), colocado en un hueco libre:

- Crea un `COMPONENT_SET` llamado igual que la componente, con variantes `Type=…, Status=…` (solo `Status=…` si no tiene tipos). Si es una sola pieza sin variantes, como `Nav`, haz un `COMPONENT` suelto.
- Usa autolayout en cada variante, con todas las propiedades enlazadas a variables `Alias` (`setBoundVariable` y `setBoundVariableForPaint`) y los textos con su estilo local (`textStyleId`).
- El foco visible se pinta con los mismos tokens que el `Button` (lee sus variantes `Status=Focus` como referencia): anillo `Color/borders/button/on-button-focus` de `sizes/borders/2`, separado del control con padding `sizes/spacing/2`.
- Las sombras se aplican con un **estilo de efecto local** (`Shadow S`, `Shadow S hover`, `Shadow inner`, `Shadow L`) y `setEffectStyleIdAsync`, nunca con un efecto suelto. Si hace falta una sombra nueva, para y pregunta.
- Si la componente tiene un estado deshabilitado, se llama `Disabled`.
- Si se puede pulsar, enlaza `minHeight` y `minWidth` de la parte pulsable (no del marco del anillo de foco) a `sizes/target/min` (44 px). Solo los enlaces dentro de un texto están exentos.
- Añade las propiedades aprobadas con `addComponentProperty` (`Text` de tipo TEXT y el resto) y enlázalas a las capas.
- Ordena las variantes en rejilla: filas por `Type` y columnas por `Status`, como el `Button`.
- Pon una `description` en el set con una frase de propósito y "Ficha: página > Nombre".
- Ponle autolayout al set y enlaza también su `itemSpacing` y su padding (`sizes/spacing/24` y `sizes/spacing/16`).
- Colócalo 80 px por debajo de lo último de la sección. Si se sale, amplía la sección con `resizeWithoutConstraints`.
- Para los bordes, enlaza `strokeTopWeight`, `strokeBottomWeight`, `strokeLeftWeight` y `strokeRightWeight` a `sizes/borders/*`.
- Figma añade un sufijo a la propiedad (`Text` → `Text#54:0`). Léelo de `componentPropertyDefinitions` antes de usar `setProperties` (función `claveProp()` del script).
- Comprueba que no queda nada sin enlazar dentro de las variantes (rellenos y trazos sin `boundVariables`, textos sin `textStyleId`, efectos sin `effectStyleId`). Devuelve los IDs y una captura del set.

### 5. Crear la página de la ficha (1 llamada)

Ejecuta [scripts/duplicar-plantilla.js](scripts/duplicar-plantilla.js): clona `_Plantilla ficha`, la renombra `> Nombre` y la coloca después de la última página `> …`.

### 6. Rellenar la ficha (2 o 3 llamadas, una por lámina si hace falta)

Sigue [references/ficha.md](references/ficha.md) sección a sección y [references/contenido-a11y.md](references/contenido-a11y.md) para la lámina de Accesibilidad. Usa [scripts/rellenar-ficha.js](scripts/rellenar-ficha.js), que trae funciones para cambiar textos por nombre de capa, borrar secciones y colocar instancias.

- Cambia el título visible en las 3 cabeceras y deja la píldora "Not published".
- Usa **instancias reales** del set recién creado para Variants, States, Anatomy y Tokens.
- Saca los nombres de token de las tablas Measurements y Tokens **leyendo las variables enlazadas del componente**, nunca escribiéndolos a mano.
- Borra las secciones que no aplican, siguiendo la tabla de `ficha.md`.
- Haz las cifras de contraste de la lámina de Accesibilidad **calculándolas** con `contraste()`, para cada variante: texto frente a fondo, y borde frente al fondo de la página. Si algo no llega (4,5:1 en texto, 3:1 en bordes), escríbelo tal cual en la ficha y avisa a la persona. No lo arregles por tu cuenta.
- No dejes ningún texto guía `[entre corchetes]`, ni "Lorem", ni contenido de otra componente.

### 7. Verificar (3 capturas)

Haz una captura de cada lámina y revisa que no haya textos cortados, solapes, secciones vacías ni textos guía. Corrige solo lo que esté mal, con un script dirigido. Comprueba también con una lectura que dentro de la componente no queden valores sin enlazar (rellenos o trazos sin `boundVariables`, textos sin `textStyleId`).

### 8. Informar

- Enlaces al set y a la página de la ficha (`https://www.figma.com/design/<fileKey>/?node-id=<id con guion>`).
- Tokens usados, secciones omitidas y por qué, y decisiones que quedan pendientes.
- Llamadas a Figma gastadas.
- Siguiente paso, si quieren el código: seguir `AGENTS.md` (`/component-docs` y luego `/write-stories`).
