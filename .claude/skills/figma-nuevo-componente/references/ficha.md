# La ficha de componente

Cada componente tiene una página `> Nombre` con **3 láminas**: frames de 880 px de ancho, en fila y separados 80 px, con autolayout vertical, radio 16 y borde de 1. Se construye duplicando la página `_Plantilla ficha`; nunca se dibuja desde cero.

## Estructura común

- **Header**: autolayout vertical, padding 48/56, gap 14 y fondo `Color/surface/background/secondary dark`.
  - Fila superior: nombre de la lámina en mayúsculas (`USO`, `ESPECIFICACIONES`, `ACCESIBILIDAD`), en `Body XS` y `Color/text/body/white`. A la derecha, la píldora `Spec Layer publish status` con el texto "Not published" (radio 999 y trazo punteado de 3/2).
  - Título visible de la componente en `Title M`.
- **Cuerpo**: autolayout vertical, con las secciones a 56 px del borde y separadas 40 px.
- **Sección**: autolayout vertical con gap 16, que contiene:
  - el encabezado: barra de 28×3 con radio 2 y el título en `Title S`, ambos en `secondary dark`;
  - el contenido.
- **Caja de contenido**: borde punteado de 4/3 en `Color/borders/default/light black`, radio 8, padding 20 y gap 14.
  - Lleva una etiqueta pequeña arriba: "Placeholder" o un rótulo como "Estructura semántica HTML" o "Dimensiones táctiles".
  - El texto va en `Body XS` y `Color/text/body/light black`.
  - Las listas usan viñetas y las aclaraciones empiezan por "⚠️ Aclaración:".
- **Tablas**: cabecera en mayúsculas pequeñas, filas separadas por una línea fina y la primera columna en el color del título.

## Lámina 1 · Uso

| Sección (capa) | Contenido | Se omite si… |
|---|---|---|
| `Nota` | "El componente maestro está en la página Componentes" | nunca |
| `Overview` | Qué es y para qué sirve, en 1 o 2 frases ("El componente “X” permite a las personas usuarias…"), más una "⚠️ Aclaración" que lo diferencia de la componente más parecida | nunca |
| `When to use` | Dos columnas, **Cuándo usarlo** y **Cuándo no usarlo**, con 3 o 4 viñetas cada una y debajo instancias de ejemplo | nunca |
| `Variants` | Una fila por grupo con una etiqueta a la izquierda y una celda por `Type`, con el nombre del tipo encima y una instancia en `Status=Default` dentro | no hay `Type` |
| `Do and don’t` | Dos tarjetas, **DO** y **DON'T**, con 3 a 5 viñetas cada una, centradas en semántica y accesibilidad | nunca |

## Lámina 2 · Especificaciones

| Sección | Contenido | Se omite si… |
|---|---|---|
| `Anatomy` | Instancia por defecto con marcadores numerados (1, 2, 3…) unidos a cada parte, y una leyenda "**Parte:** descripción" | nunca |
| `Properties` | Tabla **PROPERTY / TYPE / VALUES / DEFAULT** con todas las propiedades del set (`Text`, `Type`, `Status`…). Los valores se separan con " · " | es un COMPONENT sin propiedades |
| `States` | Rejilla con filas por `Type` y columnas por `Status` (`Default`, `Hover`, `Focus`…), con una instancia en cada celda | no hay `Status` |
| `Measurements` | Instancia con cotas (padding, gap y altura, con su comportamiento en escritorio y responsive) y tabla **PART / PROPERTY / TOKEN** | nunca |
| `Tokens` | Instancia por defecto a la izquierda. A la derecha, la tabla **PROPERTY / TOKEN** agrupada por parte (CONTAINER, DEFAULT, NAME…), con el valor resuelto junto al token (`sizes/spacing/8 · 8`) | nunca |

Los nombres de token de `Measurements` y `Tokens` **se leen de las variables enlazadas en la componente** (`boundVariables` y `textStyleId`) para que coincidan exactamente.

## Lámina 3 · Accesibilidad

Secciones `Keyboard`, `Pointer and touch`, `Semantics and focus` y `Content`. Aparecen siempre y se redactan según [contenido-a11y.md](contenido-a11y.md).

<a id="plantilla"></a>
## La página `_Plantilla ficha` (`54:176`)

Se creó el 14-12-2026 a partir de las láminas del Botón. Está vacía de contenido: cada texto lleva una guía `[entre corchetes]` y cada sitio para una instancia es un hueco con el texto `[Instancia]` (capa `Slot/Texto`). **No se edita para hacer una ficha**: se duplica con `scripts/duplicar-plantilla.js`.

### Capas que hay que rellenar

| Lámina | Capas |
|---|---|
| Las 3 | `Header/Titulo` (una por lámina) |
| 1 Uso | `Overview/Texto` · `When to use/Si`, `When to use/No` (cada línea es una viñeta) · `When to use/Ejemplos si`, `When to use/Ejemplos no` (contenedores de instancias de ejemplo) · `Variants/Grupo` > `Variants/Cabecera` (`Variants/Type`) + `Variants/Fila` (`Variants/Etiqueta`, `Variants/Slot`) · `Do/Lista`, `Dont/Lista` |
| 2 Especificaciones | `Anatomy/Diagrama` (`Anatomy/Slot`, `Anatomy/Marcador 1…3`, `Anatomy/Linea 1…3`, `Anatomy/Contorno 1…3`) · `Anatomy/Leyenda 1…3` · `Properties/Cabecera`, `Properties/Fila` (`Properties/Property`, `/Type`, `/Values`, `/Default`) · `States/Cabecera` (`States/Status` ×3), `States/Fila` (`States/Type`, `States/Slot` ×3) · `Measurements/Diagrama` (`Measurements/Slot`, `Cota/Banda`, `Cota/Linea`, `Cota/Alto total`, `Cota/Alto contenido`, `Cota/Padding izquierda`, `Cota/Padding derecha`, `Cota/Padding arriba`, `Cota/Padding abajo`, `Cota/Ancho`), `Measurements/Padding`, `Measurements/Gap`, `Measurements/Fila` (`/Part`, `/Property`, `/Token`) · `Tokens/Slot`, `Tokens/Grupo` (`Tokens/Parte`), `Tokens/Fila medida`, `Tokens/Fila color`, `Tokens/Fila texto` (`Tokens/Property`, `/Token`, `/Valor`) |
| 3 Accesibilidad | `Keyboard/Fila` ×3 (`Keyboard/Key`, `Keyboard/Action`), `Keyboard/Aclaracion` · `Pointer and touch/Estados`, `/Dimensiones`, `/Contraste` · `Semantics and focus/HTML`, `/Nombres`, `/Anuncio` · `Content/Tono`, `/Truncado`, `/Localizacion` |

### Cómo se rellena

- **Tablas y rejillas**: hay una fila o celda modelo. Se duplica una vez por dato con `filas()` de `rellenar-ficha.js`, y el modelo se borra. En States se duplican las columnas `States/Status` y los huecos `States/Slot` hasta tener tantos como `Status`. En Variants y States, cada grupo de `Type` es una fila.
- **Variants con muchos tipos**: caben unas **3 celdas por fila**. Si hay más tipos, se clona `Variants/Grupo` y se reparten (por ejemplo, 3 + 2). Dentro de cada grupo se duplican `Variants/Type` (en `Variants/Cabecera`) y `Variants/Slot` (en `Variants/Fila`), uno por tipo.
- **Ejemplos de uso**: textos cortos. Una instancia con un texto largo se sale de su columna.
- **Huecos**: `instancia()` pone la variante en el hueco.
- **Anatomy**: la instancia sustituye a `Anatomy/Slot`. Las piezas van numeradas: `Anatomy/Marcador n`, `Anatomy/Linea n` y `Anatomy/Contorno n`, y en la plantilla 1 es el texto, 2 el icono y 3 el contenedor.
  - Se dejan solo las partes que tiene la componente.
  - Cada `Contorno` se ajusta a los límites reales de su parte, que se leen de la instancia.
  - Cada marcador se coloca encima de su parte, con su línea bajando hasta ella.
  - Se renumeran los marcadores y las leyendas para que vayan seguidos.
  - Por último, se ajusta el tamaño de `Anatomy/Diagrama`.
- **Measurements**: con `cotas(variante, valores)`. Coloca la instancia en el hueco y reajusta automáticamente las piezas `Cota/Banda` y `Cota/Linea` y las etiquetas `Cota/Alto total`, `Cota/Alto contenido`, `Cota/Padding izquierda`, `Cota/Padding derecha`, `Cota/Padding arriba`, `Cota/Padding abajo` y `Cota/Ancho`. Los valores se leen de las variables del componente. Después, se revisa con una captura ampliada (scale 3).
- **Tokens**: cada parte de la componente es un `Tokens/Grupo` seguido de sus filas. Se usa `Fila medida` para espaciados y radios, `Fila color` para rellenos y bordes y `Fila texto` para el estilo de texto y el de efecto (sombra), y se escribe solo lo que devuelve `tokensDe()`.
- **Leyendas de anatomía**: con `leyenda()`, que deja la parte en `Outstanding XS` y la descripción en `Body XS`.

### Estilos y colores de la plantilla

- **Textos**: todos llevan un estilo local. Cuando se añade un texto nuevo, se usa esta regla, la misma que se aplicó el 14-12-2026 a las 5 fichas existentes:
  - etiquetas, cabeceras de tabla, celdas, rótulos, cotas y valores → `Body XXS`;
  - subtítulos como "Cuándo usarlo" → `Title XS`;
  - textos de contenido → `Body XS`;
  - leyendas → `Outstanding XS` + `Body XS`.
- **Nota**: padding `sizes/spacing/8` y `sizes/spacing/16`, radio `sizes/radius/8`, texto `Body XXS`.
- **Colores de anotación (excepción documentada)**: los grises de las tablas, las etiquetas y los bordes (`#eef1f5`, `#e2e8f0`, `#f8fafc`, `#eef2f6`, `#334155`, `#475569`), el azul de los marcadores y cotas (`#2563eb`, `#2979ff`) y el rojo de las cotas (`#f24822`) están escritos a mano a propósito. Son parte de la maqueta de la ficha, no del producto, y el sistema no tiene grises claros. No se pasan a variables ni se usan en componentes.
