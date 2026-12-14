# Las historias

Estas reglas se suman a las de `npx storybook skills write-stories`, que mandan en la sintaxis: CSF Factories con `preview.meta()` y `meta.story()`, `play` con `canvas` y `userEvent`, sin `within()`. La plantilla está en [../templates/Nombre.stories.tsx](../templates/Nombre.stories.tsx).

## Qué historias hay

| Historia | Cuándo | Para qué |
|---|---|---|
| Una por cada valor de `Type` (`Primary`, `Secondary`…) | Siempre que haya `Type` | Ver cada variante. El nombre de la historia es el valor de Figma. |
| `Default` | Si no hay `Type` | La componente con sus props por defecto. |
| Una por estado alcanzable con props (`Disabled`, `Current`, `Invalid`…) | Si la componente lo tiene | Ver el estado y comprobar su atributo ARIA. |
| `Focus` | Si recibe el foco | Llegar con `userEvent.tab()` y comprobar `toHaveFocus()`. El anillo se ve en el lienzo porque el foco viene del teclado. |
| `Teclado: <tecla>` | Una por fila de la tabla de teclado del contrato | Demostrar la fila con `userEvent.keyboard`. |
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

## Axe

En `.storybook/preview.tsx` está `a11y: { test: 'error' }`: cualquier violación de axe en cualquier historia hace fallar `npx storybook tools test run`. **No se desactiva por historia** para que un test pase. Si axe da un falso positivo, explícalo a la persona y pregunta antes de poner una excepción con `parameters.a11y.config.rules`, con un comentario que diga por qué.

## Ejecutar

```sh
npx storybook tools test run src/components/<Nombre>
```

Lee la salida entera: cada historia, su `play` y las violaciones de axe.
