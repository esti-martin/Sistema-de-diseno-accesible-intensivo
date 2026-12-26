# Las historias

Estas reglas se suman a las de `npx storybook skills write-stories`, que mandan en la sintaxis: CSF Factories con `preview.meta()` y `meta.story()`, `play` con `canvas` y `userEvent`, sin `within()`. La plantilla está en [../templates/Nombre.stories.tsx](../templates/Nombre.stories.tsx).

## Qué historias hay

| Historia | Cuándo | Para qué |
|---|---|---|
| Una por cada valor de `Type` (`Primary`, `Secondary`…) | Siempre que haya `Type` | Ver cada variante. El nombre de la historia es el valor de Figma. |
| `Default` | Si no hay `Type` | La componente con sus props por defecto. |
| Una por estado alcanzable con props (`Disabled`, `Current`, `Invalid`…) | Si la componente lo tiene | Ver el estado y comprobar su atributo ARIA. |
| `Focus` | Si recibe el foco | Llegar con `userEvent.tab()`, comprobar `toHaveFocus()` **y que el anillo se pinta** con `comprobarAnillo`. Ver "El anillo de foco". |
| `Teclado: <tecla>` | Una por fila de la tabla de teclado del contrato | Demostrar la fila con `userEvent.keyboard`. |
| `Lector: <qué>` | Cada fila automática del plan de lector del contrato | Demostrar lo que dice un lector de pantalla. Ver "El lector de pantalla". |
| `Area tactil` | Si es pulsable | Medir que la parte pulsable mide al menos `--sizes-target-min`. |
| `Texto largo` | Si tiene texto | Comprobar que el texto salta de línea y no se corta. |

**`Hover` no tiene historia.** Storybook no puede forzar `:hover` sin un addon, y en este proyecto se decidió no añadir dependencias para eso (14-12-2026). El estado `Hover` se documenta en la página MDX, en la tabla de Estados, con sus tokens.

No se añade la etiqueta `autodocs`: la documentación es el `.mdx` escrito a mano, que se engancha con `<Meta of={…Stories} />`. Las dos cosas a la vez generan dos páginas de documentación.

## Args con props que cambian según la variante

Si las props son una unión discriminada (como `Button`, donde `Icon` no lleva texto), no pongas `children` ni otras props de una sola variante en `meta.args`: ponlas en cada historia. Si no, TypeScript no deja escribir la historia de la otra variante.

## Contenido realista y en español

Los textos de las historias son los de Autiblog: "Suscríbete", "Leer el artículo", "Plan anual". Nada de "Button" ni "Lorem ipsum". Así se ven los cortes de línea reales y los nombres accesibles tienen sentido.

## Los `play` de teclado

Cada fila de la tabla de teclado del contrato es una historia con un `play` que:

1. lleva el foco con el teclado (`await userEvent.tab()`), no con `element.focus()`, porque así se prueba también que la componente está en el orden de tabulación;
2. pulsa la tecla (`await userEvent.keyboard('{Enter}')`, `'{ }'` para Espacio, `'{ArrowRight}'`, `'{Escape}'`, `'{Home}'`);
3. comprueba el **resultado**: que se llamó al callback (`expect(args.onClick).toHaveBeenCalledOnce()`), el atributo ARIA (`toHaveAttribute('aria-expanded', 'true')`), dónde quedó el foco (`toHaveFocus()`) o lo que se ve (`toBeVisible()`).

Busca siempre por rol y nombre (`canvas.getByRole('button', { name: 'Suscríbete' })`): si el rol o el nombre accesible están mal, el test falla, y eso también es comprobar el contrato.

Para el caso deshabilitado, comprueba `toBeDisabled()` (o `aria-disabled`), y que la tecla no llama al callback (`not.toHaveBeenCalled()`).

## El anillo de foco

`toHaveFocus()` solo dice que el elemento tiene el foco, no que se note: si alguien borra el anillo, ese test sigue en verde, y axe tampoco lo detecta. Por eso toda historia que enseñe un estado de foco de Figma (`Focus`, `ActiveFocus`, `ErrorFocus`…) comprueba también el anillo (WCAG 2.4.7), con `comprobarAnillo` de `src/docs/anillo.ts`:

```tsx
await userEvent.tab();
const boton = canvas.getByRole('button', { name: 'Suscríbete' });
await expect(boton).toHaveFocus();
await comprobarAnillo(boton, '::after');
```

El segundo valor dice cómo está dibujado el anillo en el CSS de la componente:

- `'outline'`: es el contorno del propio elemento (SkipToContent, Link en línea);
- `'::after'`: es una capa alrededor, con el `outline` quitado (Button, Link, NavItem).

Comprueba el trazo, el grosor, el color y la separación contra los tokens del anillo. Si una componente tiene dos formas de anillo según el `Type`, lleva una historia de foco por cada una (como `Focus` y `Focus en línea` en Link). Si en Figma su anillo tiene otras medidas (el de Logo va por dentro), compáralo en su historia con los tokens que use, sin escribir cifras.

Para fiarte del test, quita el anillo del CSS un momento, mira que la historia falla y vuelve a ponerlo.

## El lector de pantalla

Un rol y un nombre correctos no garantizan que se oiga lo que hace falta: un aviso puede aparecer en pantalla y no anunciarse, y ni axe ni las pruebas de teclado lo ven. Por eso cada fila automática del plan de lector ([lector-pantalla.md](lector-pantalla.md)) tiene su historia `Lector: …`, con `iniciarLector` de `.storybook/lector/lector.ts`:

```tsx
import { iniciarLector } from '../../../.storybook/lector/lector';

play: async ({ userEvent }) => {
  const lector = await iniciarLector();
  await lector.paso('Tab', () => userEvent.tab());
  await lector.esperarAnuncio('Abrir buscador, botón, contraído');
  await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
  await lector.esperarAnuncio('Abrir buscador, botón, expandido');
},
```

- `paso(nombre, acción)`: hace algo y apunta lo que se anuncia después. El nombre es lo que se ve en la pestaña.
- `leerSiguiente()` y `leerTodo()`: leen la página sin mover el foco. Úsalos para lo que no recibe el foco: textos, listas, tarjetas y botones deshabilitados.
- `esperarAnuncio(…)`: comprueba el último paso y es **exacto**: si se oye algo de más, de menos o repetido, falla. Sin argumentos comprueba que no se oye nada.

Lo esperado se escribe **desde el contrato**, no copiando lo que salga. Si no coinciden, para y pregunta: puede estar mal la componente o el contrato.

El lector es una **simulación** (Guidepup) y la traducción al español es nuestra (`.storybook/lector/traducir.ts`). Si una palabra sale en inglés, falta en esa lista: añádela. Límites conocidos: con Tab no dice en qué región o lista se entra ni la posición («2 de 3»), que sí salen con `leerTodo()`; y al escribir no lee cada letra. **No sustituye a NVDA ni a VoiceOver**: las comprobaciones manuales del contrato se mantienen.

## Axe

En `.storybook/preview.tsx` está `a11y: { test: 'error' }`: cualquier violación de axe en cualquier historia hace fallar `npx storybook tools test run`. **No se desactiva por historia** para que un test pase. Si axe da un falso positivo, explícalo a la persona y pregunta antes de poner una excepción con `parameters.a11y.config.rules`, con un comentario que diga por qué.

## Ejecutar

```sh
npx storybook tools test run src/components/<Nombre>
```

Lee la salida entera: cada historia, su `play` y las violaciones de axe.
