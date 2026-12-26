# El contrato de accesibilidad

El contrato es la especificación de comportamiento de la componente. Se escribe **antes del código**, la persona lo aprueba y después se usa cuatro veces:

1. para escribir el código (qué elemento, qué atributos y qué teclas);
2. para escribir los tests (cada fila de teclado es un `play`);
3. para las pruebas de lector (cada fila del plan es una historia `Lector: …` o una comprobación manual);
4. para la sección de Accesibilidad de la página MDX.

Por eso tiene que ser concreto: nada de "debe ser accesible", sino "`Espacio` pone `aria-pressed="true"`".

## Plantilla

Enséñalo a la persona con este formato, en español:

```markdown
## Contrato de accesibilidad: <Nombre>

**Patrón APG:** [<Patrón>](https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/), leído el <fecha> (en directo / desde el resumen local)
o bien: **Sin patrón APG**: elemento nativo `<…>` porque <motivo>.

### Elemento y API
- Elemento: `<button type="button">`
- Props (nombre de Figma → prop → qué controla):
  | Figma | Prop | Valores | Efecto en HTML/ARIA |
  |---|---|---|---|
  | `Type` | `type`* | `'Primary' \| 'Secondary'` | solo visual (`data-type`) |
  | `Status=Disabled` | `disabled` | `boolean` | `disabled` nativo |
  | `Text` | `children` | texto | nombre accesible |
  *Si el nombre choca con un atributo HTML nativo, se indica aquí y se pregunta.

### Teclado
| Tecla | Acción | Test |
|---|---|---|
| `Tab` / `Shift+Tab` | Entra y sale siguiendo el orden del DOM | `Focus` |
| `Enter` | Ejecuta la acción (`onClick`) | `ActivaConEnter` |
| `Espacio` | Ejecuta la acción (`onClick`) | `ActivaConEspacio` |

### Roles, estados y propiedades
| Atributo | Dónde | Valor | Lo controla |
|---|---|---|---|
| rol `button` | `<button>` | nativo | — |
| `aria-pressed` | `<button>` | `true` / `false` | prop `pressed` |

### Foco
- Dónde está el foco al cargar, al abrir, al cerrar y al borrar (si aplica).
- Indicador: anillo `:focus-visible` con `--color-borders-button-on-button-focus`, `--sizes-borders-2` y separación `--sizes-spacing-2`.
- Gestión en widgets compuestos: *roving tabindex* o `aria-activedescendant`.

### Nombre accesible
- De dónde sale en cada variante (texto visible, `aria-label`, `aria-labelledby`).

### Plan de pruebas de lector de pantalla
(Cómo se rellena: `lector-pantalla.md`.)

**Fuente:** ARIA-AT `command-button`, leído el <fecha>
**Soporte real del ejemplo de la APG** (imprescindible / recomendable): JAWS + Chrome … · NVDA + Chrome … · VoiceOver + Safari …

| Situación | Tecla | Se tiene que oír | Prioridad | Cómo se comprueba |
|---|---|---|---|---|
| Llegar hacia delante | `Tab` | «Suscríbete, botón» | Imprescindible | `Lector: nombre y rol` |
| Llegar hacia atrás | `Shift+Tab` | «Suscríbete, botón» | Imprescindible | `Lector: hacia atrás` |
| Deshabilitado | Lectura | «Suscríbete, botón, atenuado» | Imprescindible | `Lector: atenuado` |
| Al cambiar algo (abrir, borrar, error, resultado) | … | … | … | … |

**Descartadas:** <situación y motivo, o «Ninguna»>

### Criterios WCAG 2.2 AA
(Solo los que aplican, de la tabla de abajo, con cómo se comprueba cada uno.)

### Diferencias con la ficha de Figma
| Tema | Figma dice | APG/WCAG dice | Propuesta |
|---|---|---|---|
| … | … | … | … |
(Si no hay ninguna, escribe "Ninguna".)

### Comprobaciones manuales
- [ ] NVDA + Firefox: <filas «Manual» del plan y las que no lleguen al 100 % de soporte>
- [ ] VoiceOver + Safari: <lo mismo>
- [ ] Zoom al 200 % y reflujo a 320 px de ancho
- [ ] Espaciado de texto (WCAG 1.4.12)
- [ ] Modo de alto contraste de Windows (`forced-colors`)
```

## Criterios WCAG 2.2 AA que se revisan siempre

Para cada componente, marca cuáles aplican y cómo se comprueba cada uno. "Auto" es que lo comprueban axe, los `play` o un script. "Manual" es que lo comprueba una persona, y va a la lista de comprobaciones manuales.

| Criterio | Qué pide | Cómo se cumple aquí | Comprobación |
|---|---|---|---|
| 1.3.1 Info y relaciones | La estructura está en el HTML, no solo en lo visual | Elemento nativo, `<label>`, encabezados, listas | Auto (axe) + revisión del código |
| 1.4.1 Uso del color | El estado no depende solo del color | Icono, texto, subrayado o borde además del color | Manual |
| 1.4.3 Contraste mínimo | Texto ≥ 4,5:1 (grande ≥ 3:1) | Tokens de Figma; se calcula con `contrast()` de `src/tokens/tokens.ts` | Auto (axe) + cálculo en la doc |
| 1.4.4 / 1.4.10 Cambio de tamaño y reflujo | Funciona al 200 % y a 320 px de ancho, sin perder contenido | Unidades de los tokens, sin alturas fijas en el texto ni `overflow: hidden` | Manual |
| 1.4.11 Contraste no textual | Bordes, iconos y foco ≥ 3:1 con lo que tienen al lado | Tokens; calcular contra el fondo de la página | Cálculo en la doc |
| 1.4.12 Espaciado de texto | Aguanta más interlineado y espaciado sin cortarse | Nada de alturas fijas ni truncado | Manual |
| 1.4.13 Contenido en hover o foco | Se puede descartar, se puede pasar el puntero por encima y persiste | Solo en tooltips y popovers | `play` con `Escape` |
| 2.1.1 Teclado | Todo funciona con teclado | Tabla de teclado del contrato | Auto (`play`) |
| 2.1.2 Sin trampas de teclado | Se puede salir con el teclado | Solo los diálogos modales atrapan el foco, y `Escape` los cierra | Auto (`play`) |
| 2.4.3 Orden del foco | El orden tiene sentido | Orden del DOM, sin `tabindex` positivo | Auto (`play` con `tab`) |
| 2.4.7 Foco visible | Siempre se ve dónde está el foco | `:focus-visible` con el anillo de tokens; nunca `outline: none` sin sustituto | Auto (historia `Focus`) + captura |
| 2.4.11 Foco no tapado | El elemento con foco no queda oculto por otros | Nada fijo encima (cabeceras pegajosas, banners) | Manual |
| 2.5.3 Etiqueta en el nombre | El nombre accesible contiene el texto visible | `aria-label` solo si no hay texto visible | Revisión del código |
| 2.5.7 Movimientos de arrastre | Lo que se arrastra tiene alternativa de un solo clic | Solo si hay arrastre | `play` |
| 2.5.8 Tamaño del objetivo | ≥ 24×24 (el sistema usa 44×44) | `min-block-size` y `min-inline-size` con `--sizes-target-min` | Auto (`play` que mide) |
| 3.2.1 / 3.2.2 Al recibir el foco o al cambiar un valor | No hay cambios de contexto inesperados | No navegar ni enviar al enfocar o al cambiar un valor | Revisión del código |
| 3.3.1 / 3.3.2 Errores y etiquetas | Los campos tienen etiqueta y el error se describe en texto | `<label>`, `aria-describedby`, `aria-invalid` | Auto (axe + `play`) |
| 4.1.2 Nombre, rol y valor | Todo control expone su nombre, rol y estado | Tabla de roles y estados del contrato | Auto (`play` con `getByRole`) |
| 4.1.3 Mensajes de estado | Los avisos que no mueven el foco se anuncian | `role="status"`, `role="alert"` o `aria-live` en un contenedor que ya está en la página | Auto (`Lector: …`) + manual |
| Preferencias del sistema (no es criterio AA, pero se aplica siempre) | Movimiento reducido y colores forzados | `prefers-reduced-motion` y `forced-colors` en el CSS | Revisión del CSS |
