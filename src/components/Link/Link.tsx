import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './Link.css';

/** Valores de la propiedad `Type` del set `Link` en Figma. */
export type LinkType = 'Primary' | 'Secondary' | 'Ghost' | 'Icon' | 'En línea';

type Common = Omit<ComponentPropsWithoutRef<'a'>, 'type' | 'children' | 'href'> & {
  /** Destino del enlace. Obligatorio: un `<a>` sin `href` no es un enlace ni recibe el foco. */
  href: string;
};

type WithText = Common & {
  /** Variante visual (propiedad `Type` de Figma). `En línea` es el enlace dentro de un párrafo. */
  type?: Exclude<LinkType, 'Icon'>;
  /** Texto visible (propiedad `Text` de Figma). Es el nombre accesible: dice adónde lleva. */
  children: ReactNode;
  /** Icono decorativo detrás del texto (propiedad `Show icon` de Figma). Se oculta a los lectores de pantalla. */
  icon?: ReactNode;
};

type IconOnly = Common & {
  /** Variante visual (propiedad `Type` de Figma). */
  type: 'Icon';
  /** El icono que se ve. */
  icon: ReactNode;
  /** Obligatorio: el enlace no tiene texto visible, así que este es su nombre accesible. */
  'aria-label': string;
  children?: never;
};

export type LinkProps = WithText | IconOnly;

/** Texto oculto que se añade cuando el enlace abre otra pestaña (`target="_blank"`). */
export const AVISO_PESTANA_NUEVA = '(se abre en una pestaña nueva)';

/**
 * Lleva a otra página, a una sección de la misma página o a un recurso (un archivo, `mailto:`, `tel:`).
 * Para ejecutar una acción en la página usa un `Button`, aunque se vea como un enlace.
 *
 * Patrón APG: https://www.w3.org/WAI/ARIA/apg/patterns/link/
 */
export function Link({ type = 'Primary', icon, children, className, target, rel, ...rest }: LinkProps) {
  const nuevaPestana = target === '_blank';
  return (
    <a
      {...rest}
      target={target}
      rel={nuevaPestana ? [...new Set([...(rel?.split(' ') ?? []), 'noopener', 'noreferrer'])].filter(Boolean).join(' ') : rel}
      data-type={type}
      className={['ab-link', type === 'En línea' ? 'link-button' : undefined, className].filter(Boolean).join(' ')}
    >
      {type !== 'Icon' && (
        <span className={type === 'En línea' ? undefined : 'ab-link__text link-button'}>{children}</span>
      )}
      {icon && (
        <span className="ab-link__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {nuevaPestana && <span className="ab-link__oculto"> {AVISO_PESTANA_NUEVA}</span>}
    </a>
  );
}
