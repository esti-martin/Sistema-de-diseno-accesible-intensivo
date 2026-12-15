import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Logo } from '../Logo';
import { SkipToContent } from '../SkipToContent';
import './Nav.css';

export type NavProps = Omit<ComponentPropsWithoutRef<'header'>, 'children'> & {
  /**
   * Añade el enlace «Saltar a contenido principal» (propiedad `Show Skip to content` de Figma), que es el
   * componente `SkipToContent`. Es el primer elemento con foco de la página: está oculto y aparece al
   * pulsar <kbd>Tab</kbd>.
   */
  showSkipToContent?: boolean;
  /** Destino del enlace de salto: `#` y el `id` del `<main>`. Por defecto, el de `SkipToContent`: `#contenido-principal`. */
  skipToContentHref?: string;
  /** Texto del enlace de salto, en el idioma de la página. Por defecto, el de `SkipToContent`: «Saltar a contenido principal». */
  skipToContentText?: string;
  /** La imagen del logo, que se pinta con la componente `Logo`. Es decorativa: el nombre lo da `logoLabel`. Si no se pasa, la de Autiblog. */
  logo?: ReactNode;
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
  skipToContentHref,
  skipToContentText,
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
        // El enlace de salto es el componente SkipToContent: sin href ni texto, usa los suyos por defecto.
        <SkipToContent href={skipToContentHref}>{skipToContentText}</SkipToContent>
      )}
      <div className="ab-nav__bar">
        <Logo href={logoHref} aria-label={logoLabel}>
          {logo}
        </Logo>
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
