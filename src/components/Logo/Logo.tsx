import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import logoAutiblog from '../../assets/logo-autiblog.png';
import './Logo.css';

export type LogoProps = Omit<ComponentPropsWithoutRef<'a'>, 'children' | 'type'> & {
  /** Destino del enlace: la página de inicio. */
  href?: string;
  /**
   * Obligatorio: el logo no tiene texto que se pueda leer, así que este es su nombre accesible.
   * Empieza por la marca que se ve y dice adónde lleva: «Autiblog - Ir a la página de inicio».
   * Va en el idioma de la página.
   */
  'aria-label': string;
  /**
   * La imagen del logotipo. Por defecto, la de Autiblog. Es decorativa: se oculta a los lectores
   * de pantalla, porque el nombre ya lo da `aria-label`.
   */
  children?: ReactNode;
};

/**
 * El logotipo de Autiblog: un enlace a la página de inicio cuyo único contenido es la imagen
 * de la marca. Va en la cabecera (`Nav`) y, si hace falta, en el pie.
 *
 * Patrón APG: https://www.w3.org/WAI/ARIA/apg/patterns/link/
 */
export function Logo({ href = '/', children, className, ...rest }: LogoProps) {
  return (
    <a {...rest} href={href} className={['ab-logo', className].filter(Boolean).join(' ')}>
      <span className="ab-logo__image" aria-hidden="true">
        {children ?? <img src={logoAutiblog} alt="" />}
      </span>
    </a>
  );
}
