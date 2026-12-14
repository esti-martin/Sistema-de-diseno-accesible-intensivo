# Cómo redactar la lámina de Accesibilidad

El tono es el de las fichas existentes: frases directas, en español, que hablan de "las personas usuarias". Cada sección lleva una o varias cajas punteadas, cada una con su rótulo. **Adapta el texto al rol** de la componente; no copies el del Botón.

## Primero: decide el rol

| Si la componente… | Rol / elemento HTML | Componente de referencia |
|---|---|---|
| ejecuta una acción en la página | `<button>` | Botón |
| lleva a otra URL o a un ancla | `<a href>` | Enlaces |
| es un elemento de un menú de navegación | `<a>` dentro de `<nav>` y `<ul>`, con `aria-current="page"` si está activo | NavItem |
| agrupa la navegación | `<nav aria-label="…">` | Nav |
| agrupa contenido sin ser interactiva | `<article>` o `<section>` con su encabezado | PricingCards |
| recoge datos | `<input>` con `<label>`, `aria-describedby` para la ayuda y `aria-invalid` para el error | Input |

Si el rol no está claro, pregunta.

## Keyboard

- Tabla **KEY / ACTION**:
  - `Tab` y `Shift + Tab`: el foco entra y sale siguiendo el orden del DOM.
  - La tecla de activación propia del rol: `Enter` y `Espacio` en un botón, `Enter` en un enlace, flechas en grupos compuestos.
- Una "⚠️ Aclaración" sobre el estado deshabilitado o los casos especiales.
- Si no es interactiva, dilo: "No recibe el foco; el foco pasa a sus elementos interactivos (…)".

## Pointer and touch

Tres cajas:

1. **Estados visuales por variante**: lista numerada de los `Status` del set y cuándo se activa cada uno.
2. **Dimensiones táctiles**: el mínimo obligatorio es 24×24 px CSS (`sizes/target/min-aa`, WCAG 2.5.8) y los componentes usan 44×44 (`sizes/target/min`), enlazado como `min-height` y `min-width` de la parte pulsable.
3. **Contraste y percepción**: los bordes y los indicadores de estado deben tener un contraste de 3:1 o más con lo que tienen al lado, y el estado no puede depender solo del color.

## Semantics and focus

1. **Estructura semántica HTML**: el elemento nativo y un fragmento de código por variante. Las variantes de solo icono llevan `aria-label`, y su `<svg>` lleva `aria-hidden="true" focusable="false"`.
2. **Nombres accesibles**: de dónde sale el nombre en cada variante, y cómo distinguirlo si se repite (por ejemplo, "Suscríbete: Newsletter").
3. **Anuncio en lectores de pantalla**: qué dicen NVDA, VoiceOver y TalkBack al llegar el foco, en el formato "Nombre, rol, estado".
4. **Foco**: el foco siempre es visible y nunca se quita el anillo.

## Content

1. **Longitud y tono de la etiqueta**: etiquetas cortas, con un verbo o un destino claro, y el mismo tono en todo el producto.
2. **Prohibición del truncado de texto**: nada de puntos suspensivos. Si se amplía el texto al 200 %, el texto pasa a otra línea y la caja crece.
3. **Localización y control por voz**: el nombre visible debe estar dentro del nombre accesible (Label in Name, WCAG 2.5.3). El `aria-label` se traduce y respeta el `lang` de la página.

## Comprobación antes de dar por buena la lámina

- [ ] Ninguna caja repite el texto de otra componente sin adaptarlo.
- [ ] Los ejemplos de código usan el nombre y las variantes reales del set.
- [ ] Hay estado Focus en el set y se describe aquí.
- [ ] Están los criterios de 24×24, 3:1 y Label in Name.
