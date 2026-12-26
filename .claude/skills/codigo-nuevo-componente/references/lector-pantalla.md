# El plan de pruebas de lector de pantalla

El plan dice **qué tiene que oírse, cuándo y cómo se comprueba**. Se escribe con el contrato (paso 4), antes del código, y lo aprueba la persona. Después, cada fila automática es una historia `Lector: …` (cómo se escribe: [historias.md](historias.md#el-lector-de-pantalla)) y cada fila manual va a las comprobaciones con NVDA y VoiceOver.

## 1. De dónde sale

La APG pide probar con lectores reales antes de publicar ([Read Me First](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/)): sus ejemplos enseñan el uso correcto de ARIA, no garantizan que cada lector lo diga. La W3C publica los planes con los que prueba esos ejemplos ([ARIA-AT](https://github.com/w3c/aria-at)). Se parte de ellos:

```sh
node .claude/skills/codigo-nuevo-componente/scripts/leer-plan-lector.mjs          # planes que hay
node .claude/skills/codigo-nuevo-componente/scripts/leer-plan-lector.mjs <plan>   # situaciones, prioridades y soporte
```

Elige el plan del ejemplo que más se parezca a la componente (`command-button`, `link-span-text`, `disclosure-faq`, `modal-dialog`, `tabs-manual-activation`…). Si la componente mezcla patrones, lee uno por patrón.

- **Situaciones**: cada una es una fila del plan, salvo que no pueda darse en la componente. Si se descarta alguna, se dice y por qué.
- **Prioridad**: *imprescindible* (sin ello alguien puede quedarse bloqueado), *recomendable* (sin ello cuesta más) y *opcional*. Lo imprescindible entra siempre. Si lo recomendable se deja fuera, se pregunta.
- **Soporte real**: porcentaje de lo imprescindible y lo recomendable que transmite cada lector, probado con el ejemplo de la APG y no con nuestra componente. Lo que no llegue al 100 % pasa también a comprobación manual. **No se programan trucos para tapar el fallo de un lector**: se busca un diseño que no dependa de ello, y eso se pregunta.

Si no hay plan, o la web no responde, se usa la tabla del apartado 2 y se dice en el contrato. En las componentes sin patrón APG, lo esperado sale del elemento nativo, de la ficha de Figma y de WCAG.

## 2. Qué situaciones se cubren

Repásalas todas; quita solo las que no puedan darse.

| Situación | Qué tiene que oírse | Paso de la prueba |
|---|---|---|
| Llegar hacia delante | Nombre, rol y estado | `paso('Tab', …)` |
| Llegar hacia atrás | Lo mismo que hacia delante | `paso('Shift+Tab', …)` |
| Leer sin mover el foco | Todo el contenido, en orden, sin lo decorativo ni repeticiones | `leerTodo()` |
| Cada estado (`Disabled`, `Current`, error, seleccionado…) | El estado, además del nombre y el rol | `paso` o `leerTodo()` |
| Usarla | El cambio: «contraído» pasa a «expandido». En los dos sentidos | `paso('Enter', …)` |
| Moverse por dentro (flechas) | El elemento al que se llega, su estado y su posición | `paso('Flecha derecha', …)` |
| Entrar, abrir o cerrar algo que mueve el foco | A dónde se llega; al cerrar, el elemento que lo abrió | `paso('Escape', …)` |
| Aviso sin mover el foco (WCAG 4.1.3) | El mensaje, una sola vez | `paso` + `esperarAnuncio('mensaje')` |
| Silencio | Nada, cuando no ha cambiado nada útil | `esperarAnuncio()` |

**Los avisos** (WCAG 4.1.3, [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)): resultado de una acción, espera, progreso o error que aparece sin llevarse el foco.

- `role="status"` para resultados y esperas; `role="alert"` solo para errores o algo urgente, porque interrumpe.
- El contenedor ya está en la página, vacío, antes del mensaje.
- Si el cambio mueve el foco o es el estado del propio control (`aria-expanded`), no hace falta otro aviso: se oiría dos veces.

**Los nombres** ([Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/)):

- sale del texto visible siempre que se pueda; `aria-label` solo si no hay texto;
- corto, con lo que distingue al principio, mayúscula inicial y sin punto final;
- sin el rol dentro: «Cerrar», no «Botón cerrar» (se oiría «Botón cerrar, botón»);
- distinto en cada elemento del mismo tipo en la misma vista;
- lo que ayuda pero no identifica (formato, error) va en la descripción, que se lee al final.

Si un texto de Figma no lo cumple, se pregunta.

## 3. Automático o manual

El lector de Storybook es una simulación. Pasa a **manual**, o a las dos cosas:

- la región o la lista en la que se entra y la posición («2 de 3») al llegar con Tab: el simulador solo las dice en la lectura completa;
- lo que se oye al escribir en un campo;
- el paso entre modo lectura y modo formulario, y que un diálogo modal no deje leer lo de detrás;
- si las frases se cortan, se pisan o tardan, y cómo se pronuncian los precios, siglas y otros idiomas;
- lo que el informe de soporte no dé al 100 %;
- los gestos en móvil (VoiceOver en iOS y TalkBack), si la componente se usa ahí de otra forma.

Lo manual **no se da por hecho**: queda como pendiente, con el nombre de quien lo compruebe, el lector y la versión.

## 4. Plantilla

Va dentro del contrato, en «Plan de pruebas de lector de pantalla»:

```markdown
**Fuente:** ARIA-AT `<plan>`, leído el <fecha> · o bien: sin plan, a partir de <elemento nativo y ficha>
**Soporte real del ejemplo de la APG** (imprescindible / recomendable): JAWS + Chrome … · NVDA + Chrome … · VoiceOver + Safari …

| Situación | Tecla | Se tiene que oír | Prioridad | Cómo se comprueba |
|---|---|---|---|---|
| Llegar, contraído | `Tab` | «Más información, botón, contraído» | Imprescindible | `Lector: nombre, rol y estado` |
| Llegar hacia atrás | `Shift+Tab` | «Más información, botón, contraído» | Imprescindible | `Lector: hacia atrás` |
| Abrir | `Enter` | «Más información, botón, expandido» | Imprescindible | `Lector: abrir y cerrar` |
| Cerrar | `Enter` | «Más información, botón, contraído» | Imprescindible | `Lector: abrir y cerrar` |
| Leer el contenido abierto | Lectura | El texto, justo después del botón | Imprescindible | `Lector: orden de lectura` |
| Límite de la lista | `Tab` | Que se entra en una lista | Opcional | Manual |

**Descartadas:** <situación y motivo, o «Ninguna»>
```

Las frases van en español y en el orden de la ficha: nombre, rol, valor, estado y descripción. Una historia puede cubrir varias filas seguidas del mismo recorrido, pero **ninguna fila se queda sin historia ni sin «Manual»**.

## 5. Comprobar que las pruebas sirven

Una prueba que nunca falla no protege nada. Antes de dar la componente por terminada, estropea un momento lo que sostiene cada tipo de anuncio (quita el nombre, el estado o la región viva), mira que su historia falla y restáuralo. Si no falla, la prueba está mal.

## 6. Guion de la escucha manual

Con la historia aislada, sin mirar la pantalla y siguiendo el orden del plan:

1. **NVDA + Firefox** (Windows): llega con `Tab` y vuelve con `Shift+Tab`; lee con `↓` en modo lectura; usa la componente con sus teclas. Los datos de soporte de la W3C son de NVDA con Chrome: si algo falla en Firefox, míralo también ahí.
2. **VoiceOver + Safari** (Mac, `Cmd+F5`): lo mismo, y lee con `Ctrl+Opción+→` y `Ctrl+Opción+←`.
3. Apunta la frase tal como se oye. Cada lector usa sus palabras y su orden: **se compara la información** (nombre, rol, estado, cambio), no la frase exacta.
4. Si falta algo imprescindible, para y pregunta. No lo arregles por tu cuenta cambiando el diseño o la ficha.
