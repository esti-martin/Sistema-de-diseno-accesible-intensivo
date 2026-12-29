type Pseudoclase = ':hover' | ':visited';

const marca = (pseudo: Pseudoclase) => `data-simular-${pseudo.slice(1)}`;

/** Todas las reglas con esa pseudoclase, también las que están dentro de un `@media`, apuntando a la marca. */
const reglasDe = (pseudo: Pseudoclase, reglas: CSSRuleList): string[] =>
  [...reglas].flatMap((regla) => {
    if (regla instanceof CSSStyleRule) {
      return regla.selectorText.includes(pseudo) ? [regla.cssText.replaceAll(pseudo, `[${marca(pseudo)}]`)] : [];
    }
    if (regla instanceof CSSMediaRule) {
      return matchMedia(regla.conditionText).matches ? reglasDe(pseudo, regla.cssRules) : [];
    }
    return [];
  });

/** Repite las reglas reales de la componente para esa pseudoclase sobre una marca. Devuelve la función que lo deshace. */
function simular(elemento: HTMLElement, pseudo: Pseudoclase) {
  const estilo = document.createElement('style');
  estilo.textContent = [...document.styleSheets].flatMap((hoja) => reglasDe(pseudo, hoja.cssRules)).join('\n');
  // Visited va delante de los estilos de la componente: así, con el puntero encima, gana el Hover, como de verdad.
  if (pseudo === ':visited') document.head.prepend(estilo);
  else document.head.append(estilo);
  elemento.setAttribute(marca(pseudo), '');
  return () => {
    elemento.removeAttribute(marca(pseudo));
    estilo.remove();
  };
}

/** Pinta un elemento como si tuviera el puntero encima: las pruebas no pueden mover el puntero de verdad. */
export const simularHover = (elemento: HTMLElement) => simular(elemento, ':hover');

/** Pinta un enlace como ya visitado: por privacidad, el navegador no deja que las pruebas lo lean. */
export const simularVisited = (elemento: HTMLElement) => simular(elemento, ':visited');

/** Sitio y tamaño de un elemento y de todo lo que lleva dentro, para comprobar que nada se mueve. */
export const cajas = (elemento: HTMLElement) =>
  [elemento, ...elemento.querySelectorAll('span')].map((parte) => {
    const { x, y, width, height } = parte.getBoundingClientRect();
    return { x, y, width, height };
  });
