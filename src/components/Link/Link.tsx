import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './Link.css';

/** Valores de la propiedad `Type` del set `Link` en Figma. */
export type LinkType = 'Primary' | 'Secondary' | 'Ghost' | 'Icon' | 'En línea';

type Common = Omit<ComponentPropsWithoutRef<'a'>, 'type' | 'children' | 'href'> & {
  /** Destino del enlace. Obligatorio: un `<a>` sin `href` no es un enlace ni recibe el foco. */
  href: string;
};

type WithText = Common & {
  /** Variante visual (propiedad `Type` de Figma). `En línea` es el enlace dentro de un párrafo: toma su tamaño de texto. */
  type?: Exclude<LinkType, 'Icon'>;
  /** Texto visible (propiedad `Text` de Figma). Es el nombre accesible: dice adónde lleva. */
  children: ReactNode;
  /**
   * Icono decorativo detrás del texto (propiedad `Show icon` de Figma). Se oculta a los lectores de pantalla.
   * En un enlace externo (`target="_blank"`) no hace falta: la componente pone siempre el icono `External-link`.
   */
  icon?: ReactNode;
};

type IconOnly = Common & {
  /** Variante visual (propiedad `Type` de Figma). */
  type: 'Icon';
  /** El icono que se ve. */
  icon: ReactNode;
  /** Obligatorio: el enlace no tiene texto visible, así que este es su nombre accesible. */
  'aria-label': string;
  /** Un enlace de solo icono no abre una pestaña nueva: los enlaces externos llevan siempre texto e icono. */
  target?: '_self' | '_parent' | '_top';
  children?: never;
};

export type LinkProps = WithText | IconOnly;

/** Texto oculto que se añade cuando el enlace abre otra pestaña (`target="_blank"`). */
export const AVISO_PESTANA_NUEVA = '(se abre en una pestaña nueva)';

/** Icono `External-link` de Figma. Decorativo: el aviso oculto ya dice que se abre otra pestaña. */
const ExternalLink = () => (
  <svg className="ab-link__externo" viewBox="0 0 24 24" fill="none" focusable="false">
    <path
      d="M21 9V3H15M21 3L10 14M18 13V19C18 19.5304 17.7893 20.0391 17.4142 20.4142C17.0391 20.7893 16.5304 21 16 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V8C3 7.46957 3.21071 6.96086 3.58579 6.58579C3.96086 6.21071 4.46957 6 5 6H11"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Lleva a otra página, a una sección de la misma página o a un recurso (un archivo, `mailto:`, `tel:`).
 * Para ejecutar una acción en la página usa un `Button`, aunque se vea como un enlace.
 *
 * Patrón APG: https://www.w3.org/WAI/ARIA/apg/patterns/link/
 */
export function Link({ type = 'Primary', icon, children, className, target, rel, ...rest }: LinkProps) {
  const nuevaPestana = target === '_blank';
  const iconoVisible = nuevaPestana && type !== 'Icon' ? <ExternalLink /> : icon;
  // Un `aria-label` sustituye a todo el texto del enlace, también al aviso oculto: se añade aquí para que se oiga.
  const etiqueta = rest['aria-label'];
  return (
    <a
      {...rest}
      aria-label={nuevaPestana && etiqueta ? `${etiqueta} ${AVISO_PESTANA_NUEVA}` : etiqueta}
      target={target}
      rel={nuevaPestana ? [...new Set([...(rel?.split(' ') ?? []), 'noopener', 'noreferrer'])].filter(Boolean).join(' ') : rel}
      data-type={type}
      className={['ab-link', className].filter(Boolean).join(' ')}
    >
      {type !== 'Icon' && (
        <span className={type === 'En línea' ? undefined : 'ab-link__text link-button'}>{children}</span>
      )}
      {iconoVisible && (
        <span className="ab-link__icon" aria-hidden="true">
          {iconoVisible}
        </span>
      )}
      {nuevaPestana && <span className="ab-link__oculto"> {AVISO_PESTANA_NUEVA}</span>}
    </a>
  );
}
