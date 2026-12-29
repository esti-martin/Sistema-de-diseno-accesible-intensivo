const MARCA = 'data-simular-hover';

/** Todas las reglas con `:hover`, también las que están dentro de un `@media`, apuntando a la marca. */
const reglasDeHover = (reglas: CSSRuleList): string[] =>
  [...reglas].flatMap((regla) => {
    if (regla instanceof CSSStyleRule) {
      return regla.selectorText.includes(':hover') ? [regla.cssText.replaceAll(':hover', `[${MARCA}]`)] : [];
    }
    if (regla instanceof CSSMediaRule) {
      return matchMedia(regla.conditionText).matches ? reglasDeHover(regla.cssRules) : [];
    }
    return [];
  });

/**
 * Pinta un elemento como si tuviera el puntero encima. Las pruebas no pueden mover el puntero de
 * verdad, así que se repiten las reglas `:hover` reales de la componente sobre una marca.
 * Devuelve la función que lo deshace.
 */
export function simularHover(elemento: HTMLElement) {
  const estilo = document.createElement('style');
  estilo.textContent = [...document.styleSheets].flatMap((hoja) => reglasDeHover(hoja.cssRules)).join('\n');
  document.head.append(estilo);
  elemento.setAttribute(MARCA, '');
  return () => {
    elemento.removeAttribute(MARCA);
    estilo.remove();
  };
}

/** Sitio y tamaño de un elemento y de todo lo que lleva dentro, para comprobar que nada se mueve. */
export const cajas = (elemento: HTMLElement) =>
  [elemento, ...elemento.querySelectorAll('span')].map((parte) => {
    const { x, y, width, height } = parte.getBoundingClientRect();
    return { x, y, width, height };
  });
