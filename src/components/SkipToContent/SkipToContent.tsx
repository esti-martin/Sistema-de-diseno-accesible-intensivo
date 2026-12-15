import type { ComponentPropsWithoutRef, MouseEvent, ReactNode } from 'react';
import './SkipToContent.css';

/**
 * Lleva el foco al destino del enlace. El navegador ya lo hace con un `#id`, pero no siempre
 * mueve el foco (depende del navegador y de si el destino es enfocable) y un router de una
 * aplicación puede interceptar el `#`. Así el foco llega siempre al contenido.
 */
function saltar(event: MouseEvent<HTMLAnchorElement>) {
  const id = decodeURIComponent(event.currentTarget.hash.slice(1));
  const destino = id ? document.getElementById(id) : null;
  if (!destino) return;
  event.preventDefault();
  if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1');
  destino.focus();
  destino.scrollIntoView();
}

export type SkipToContentProps = Omit<ComponentPropsWithoutRef<'a'>, 'children'> & {
  /** Destino: `#` y el `id` del `<main>`. Al activarlo, el foco pasa al `<main>`. */
  href?: string;
  /** Texto visible (la capa de texto de `Skip to content` en Figma). Es el nombre accesible. */
  children?: ReactNode;
  /**
   * Lo muestra siempre, con su anillo, tal como se dibuja en Figma. Solo para documentación y
   * revisiones visuales: en una página real se deja en `false` y aparece al recibir el foco.
   */
  visible?: boolean;
};

/**
 * Enlace para saltar la cabecera y la navegación y llegar al contenido principal (WCAG 2.4.1).
 * Está oculto hasta que recibe el foco: entonces aparece en su sitio, encima de la cabecera, y la
 * desplaza hacia abajo. Va el primero en el orden del DOM.
 *
 * Sin patrón APG: es un enlace nativo `<a href>` a un ancla de la misma página.
 */
export function SkipToContent({
  href = '#contenido-principal',
  children = 'Saltar a contenido principal',
  visible = false,
  className,
  onClick,
  ...rest
}: SkipToContentProps) {
  return (
    <a
      {...rest}
      href={href}
      data-visible={visible || undefined}
      className={['ab-skip-to-content', className].filter(Boolean).join(' ')}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) saltar(event);
      }}
    >
      <span className="ab-skip-to-content__text button">{children}</span>
    </a>
  );
}
