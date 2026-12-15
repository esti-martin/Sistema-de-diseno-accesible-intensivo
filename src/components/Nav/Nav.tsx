import type { ComponentPropsWithoutRef, MouseEvent, ReactNode } from 'react';
import './Nav.css';

/**
 * Lleva el foco al destino del enlace de salto. El navegador ya lo hace con un `#id`, pero no
 * siempre mueve el foco (depende del navegador y de si el destino es enfocable) y un router de
 * una aplicación puede interceptar el `#`. Así el foco llega siempre al contenido.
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

export type NavProps = Omit<ComponentPropsWithoutRef<'header'>, 'children'> & {
  /**
   * Muestra el enlace «Saltar al contenido principal» (propiedad `Show Skip to content` de Figma).
   * Es el primer elemento con foco de la página: está oculto y aparece al llegar con <kbd>Tab</kbd>.
   */
  showSkipToContent?: boolean;
  /** Destino del enlace de salto: `#` y el `id` del `<main>`. Al activarlo, el foco pasa al `<main>`. */
  skipToContentHref?: string;
  /** Texto del enlace de salto (componente `Skip to content` de Figma), en el idioma de la página. */
  skipToContentText?: string;
  /** La imagen del logo (componente `Logo` de Figma). Es decorativa: el nombre lo da `logoLabel`. */
  logo: ReactNode;
  /** Destino del logo: la portada. */
  logoHref?: string;
  /** Nombre accesible del enlace del logo. Empieza por la marca que se ve: «Autiblog - Ir a la página de inicio». */
  logoLabel: string;
  /** Nombre del landmark `<nav>`. Sin la palabra «navegación»: el lector ya la anuncia. */
  label?: string;
  /** Navegación principal (2.1 en la anatomía de Figma): `NavItem` de tipo `Text`. */
  principal: ReactNode;
  /**
   * Navegación secundaria (2.2): `NavItem` de tipo `Icon` y, para lo que no navega (Buscar),
   * un `Button` de tipo `Icon` dentro de un `<li>`.
   */
  secundaria?: ReactNode;
  /** La llamada a la acción (2.3): un `NavItem` de tipo `CTA`. */
  cta?: ReactNode;
};

/**
 * La cabecera del sitio: el logo y la navegación principal, con un enlace opcional para
 * saltar al contenido. Es un `<header>` con un `<nav>` dentro; úsala una sola vez por página.
 *
 * Patrón APG: https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/ (banner y navigation)
 */
export function Nav({
  showSkipToContent = false,
  skipToContentHref = '#contenido-principal',
  skipToContentText = 'Saltar a contenido principal',
  logo,
  logoHref = '/',
  logoLabel,
  label = 'Principal',
  principal,
  secundaria,
  cta,
  className,
  ...rest
}: NavProps) {
  return (
    <header {...rest} className={['ab-nav', className].filter(Boolean).join(' ')}>
      {showSkipToContent && (
        <a className="ab-nav__skip" href={skipToContentHref} onClick={saltar}>
          <span className="ab-nav__skip-text button">{skipToContentText}</span>
        </a>
      )}
      <div className="ab-nav__bar">
        <a className="ab-nav__logo" href={logoHref} aria-label={logoLabel}>
          <span className="ab-nav__logo-image" aria-hidden="true">
            {logo}
          </span>
        </a>
        <nav className="ab-nav__navigation" aria-label={label}>
          <ul className="ab-nav__list" data-part="principal">
            {principal}
          </ul>
          {(secundaria || cta) && (
            <ul className="ab-nav__list" data-part="secundaria">
              {secundaria}
              {cta}
            </ul>
          )}
        </nav>
      </div>
    </header>
  );
}
