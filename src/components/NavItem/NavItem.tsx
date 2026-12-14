import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './NavItem.css';

/** Valores de la propiedad `Type` del set `NavItem` en Figma. */
export type NavItemType = 'Text' | 'Icon' | 'CTA';

type Common = Omit<ComponentPropsWithoutRef<'a'>, 'type' | 'children' | 'href'> & {
  /** Destino del enlace. Obligatorio: un `<a>` sin `href` no es un enlace. */
  href: string;
  /**
   * Es la página actual (`Status=Active` y `ActiveFocus` de Figma). Pone `aria-current="page"`
   * en el enlace y lo marca con una barra además del color. Nunca se deshabilita.
   */
  current?: boolean;
};

type WithText = Common & {
  /** Variante visual (propiedad `Type` de Figma). */
  type?: Exclude<NavItemType, 'Icon'>;
  /** Texto visible (propiedad `Text` de Figma): 1 o 2 palabras. Es el nombre accesible. */
  children: ReactNode;
  icon?: never;
};

type IconOnly = Common & {
  /** Variante visual (propiedad `Type` de Figma). */
  type: 'Icon';
  /** El icono que se ve (instancia de `Icons` en Figma). Se oculta a los lectores de pantalla. */
  icon: ReactNode;
  /** Obligatorio: el enlace no tiene texto visible, así que este es su nombre accesible. */
  'aria-label': string;
  children?: never;
};

export type NavItemProps = WithText | IconOnly;

/**
 * Cada opción de una navegación principal (cabecera, barra lateral o pie). Es un `<li>` con un
 * enlace dentro, así que va siempre en un `<ul>` dentro de un `<nav>`. Para un enlace dentro de un
 * texto usa `Link`; para una acción, `Button`.
 *
 * Patrón APG: https://www.w3.org/WAI/ARIA/apg/patterns/link/ (dentro de un landmark de navegación)
 */
export function NavItem({ type = 'Text', current = false, icon, children, className, ...rest }: NavItemProps) {
  return (
    <li className="ab-nav-item">
      <a
        {...rest}
        aria-current={current ? 'page' : undefined}
        data-type={type}
        className={['ab-nav-item__link', className].filter(Boolean).join(' ')}
      >
        {type === 'Icon' ? (
          <span className="ab-nav-item__icon" aria-hidden="true">
            {icon}
          </span>
        ) : (
          <span className="ab-nav-item__text button">{children}</span>
        )}
      </a>
    </li>
  );
}
