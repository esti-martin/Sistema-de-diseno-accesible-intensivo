import type { ComponentPropsWithoutRef, MouseEventHandler, ReactNode } from 'react';
import './NavItem.css';

/** Valores de la propiedad `Type` del set `NavItem` en Figma. */
export type NavItemType = 'Text' | 'Icon' | 'CTA';

/** Lleva a otra página: es un `<a href>`. */
type Enlace = Omit<ComponentPropsWithoutRef<'a'>, 'type' | 'children' | 'href'> & {
  /**
   * Destino del enlace. Sin `href`, el NavItem es un botón: para lo que no cambia de página, como abrir
   * el buscador. Entonces `onClick` es obligatorio.
   */
  href: string;
  /**
   * Es la página actual (`Status=Active` y `ActiveFocus` de Figma). Pone `aria-current="page"`
   * en el enlace y lo marca con una barra además del color. Nunca se deshabilita.
   */
  current?: boolean;
  panel?: never;
};

/** Hace algo en la misma página: es un `<button>`. */
type Boton = Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'children' | 'disabled' | 'onClick'> & {
  href?: never;
  current?: never;
  onClick: MouseEventHandler<HTMLButtonElement>;
  /**
   * Solo en el botón: lo que abre. Va justo detrás del botón, dentro del mismo `<li>`, para que un lector
   * de pantalla lo lea a continuación. El botón lleva `aria-expanded` y `aria-controls`.
   */
  panel?: ReactNode;
};

type WithText<Type extends NavItemType> = {
  /** Variante visual (propiedad `Type` de Figma). */
  type?: Type;
  /** Texto visible (propiedad `Text` de Figma): 1 o 2 palabras. Es el nombre accesible. */
  children: ReactNode;
  icon?: never;
};

type IconOnly = {
  /** Variante visual (propiedad `Type` de Figma). */
  type: 'Icon';
  /** El icono que se ve (instancia de `Icons` en Figma). Se oculta a los lectores de pantalla. */
  icon: ReactNode;
  /** Obligatorio: no hay texto visible, así que este es su nombre accesible. */
  'aria-label': string;
  children?: never;
};

/** `CTA` siempre es un enlace: para una acción destacada está `Button`. */
export type NavItemProps = (Enlace & (WithText<'Text' | 'CTA'> | IconOnly)) | (Boton & (WithText<'Text'> | IconOnly));

/**
 * Cada opción de una navegación principal (cabecera, barra lateral o pie). Es un `<li>`, así que va
 * siempre en un `<ul>` dentro de un `<nav>`. Con `href` lleva dentro un enlace; sin `href`, un botón,
 * para lo que se abre en la misma página (como el buscador). Para un enlace dentro de un texto usa
 * `Link`; para una acción fuera de la navegación, `Button`.
 *
 * Patrones APG: https://www.w3.org/WAI/ARIA/apg/patterns/link/ y, como botón,
 * https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ (dentro de un landmark de navegación)
 */
export function NavItem({
  type = 'Text',
  current = false,
  icon,
  children,
  className,
  href,
  panel,
  ...rest
}: NavItemProps) {
  const comunes = {
    'data-type': type,
    className: ['ab-nav-item__link', className].filter(Boolean).join(' '),
  };
  const contenido =
    type === 'Icon' ? (
      <span className="ab-nav-item__icon" aria-hidden="true">
        {icon}
      </span>
    ) : (
      <span className="ab-nav-item__text button">{children}</span>
    );

  return (
    <li className="ab-nav-item">
      {href === undefined ? (
        <button {...(rest as ComponentPropsWithoutRef<'button'>)} {...comunes} type="button">
          {contenido}
        </button>
      ) : (
        <a
          {...(rest as ComponentPropsWithoutRef<'a'>)}
          {...comunes}
          href={href}
          aria-current={current ? 'page' : undefined}
        >
          {contenido}
        </a>
      )}
      {panel}
    </li>
  );
}
