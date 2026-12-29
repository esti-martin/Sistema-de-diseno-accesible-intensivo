import { expect } from 'storybook/test';

/** Lo que mide un token, sin escribir la cifra a mano. */
export const medida = (token: string) =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue(token));

/** El color de un token, tal como lo calcula el navegador para poder compararlo. */
export const color = (token: string) => {
  const muestra = document.createElement('span');
  muestra.style.color = `var(${token})`;
  document.body.append(muestra);
  const resultado = getComputedStyle(muestra).color;
  muestra.remove();
  return resultado;
};

/**
 * Comprueba que el anillo de foco se pinta como en Figma: trazo continuo de sizes/borders/2,
 * con el color de foco y separado sizes/spacing/2 del borde. En `'::after'`, también el radio, sizes/radius/8. Se llama después de llegar con el teclado.
 *
 * - `'outline'`: el anillo es el contorno del propio elemento (SkipToContent, Link en línea).
 * - `'::after'`: es una capa dibujada alrededor (Button, Link, NavItem).
 */
export async function comprobarAnillo(elemento: HTMLElement, forma: 'outline' | '::after') {
  const propio = getComputedStyle(elemento);
  const capa = getComputedStyle(elemento, '::after');
  const anillo =
    forma === 'outline'
      ? {
          trazo: propio.outlineStyle,
          grosor: parseFloat(propio.outlineWidth),
          color: propio.outlineColor,
          separacion: parseFloat(propio.outlineOffset),
        }
      : {
          trazo: capa.borderTopStyle,
          grosor: parseFloat(capa.borderTopWidth),
          color: capa.borderTopColor,
          // La capa se coloca desde dentro del borde del elemento: se descuentan ese borde y el trazo.
          separacion:
            -parseFloat(capa.top) - parseFloat(propio.borderTopWidth) - parseFloat(capa.borderTopWidth),
        };

  if (forma === '::after') {
    // Sin `content` o con `display: none`, la capa no se dibuja aunque tenga borde.
    await expect(capa.content).not.toBe('none');
    await expect(capa.display).not.toBe('none');
    await expect(capa.visibility).toBe('visible');
    await expect(capa.opacity).toBe('1');
    await expect(parseFloat(capa.borderTopLeftRadius)).toBe(medida('--sizes-radius-8'));
  }
  await expect(anillo).toEqual({
    trazo: 'solid',
    grosor: medida('--sizes-borders-2'),
    color: color('--color-borders-button-on-button-focus'),
    separacion: medida('--sizes-spacing-2'),
  });
}
