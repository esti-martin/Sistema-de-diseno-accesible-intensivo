import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './PricingCardsGroup.css';

export type PricingCardsGroupProps = ComponentPropsWithoutRef<'div'> & {
  /** Las tarjetas: un `PricingCards` por plan. */
  children: ReactNode;
};

/**
 * Reparte varias `PricingCards` en filas. Cada tarjeta mide `sizes/card/min` y la separación es automática
 * (space-between), con un mínimo de `sizes/spacing/12` entre tarjetas y `sizes/spacing/24` entre filas.
 * Cuando solo cabe una por fila, ocupa todo el ancho.
 * El grupo no tiene márgenes propios: ocupa el ancho de su contenedor y respeta los de la página.
 *
 * No es interactivo ni tiene rol: el orden del DOM es el orden de lectura y de tabulación.
 */
export function PricingCardsGroup({ children, className, ...rest }: PricingCardsGroupProps) {
  return (
    <div {...rest} className={['ab-pricing-cards-group', className].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}
