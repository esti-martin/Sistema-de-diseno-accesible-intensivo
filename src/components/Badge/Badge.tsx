import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './Badge.css';

/** Valores de la propiedad `Type` del set `Badge` en Figma. */
export type BadgeType = 'Default' | 'Success' | 'Warning' | 'Error' | 'Information';

export type BadgeProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  /** Variante visual (propiedad `Type` de Figma). El color nunca va solo: el texto nombra el estado. */
  type?: BadgeType;
  /** Texto visible (propiedad `Text` de Figma): de 1 a 3 palabras, como «Nuevo» o «Agotado». Es lo que lee el lector de pantalla. */
  children: ReactNode;
};

/**
 * Etiqueta corta y no interactiva para destacar un elemento o indicar su estado
 * (como «El más popular» en PricingCards). No recibe el foco ni se puede pulsar:
 * para navegar usa un `Link` y para una acción, un `Button`.
 *
 * Sin patrón APG: es un `<span>` con texto, sin rol, sin `tabindex` y sin eventos.
 * Si el estado cambia sin recargar la página, el contenedor que ya está en la página lleva `aria-live="polite"`.
 */
export function Badge({ type = 'Default', children, className, ...rest }: BadgeProps) {
  return (
    <span {...rest} data-type={type} className={['ab-badge', 'outstanding-xs', className].filter(Boolean).join(' ')}>
      {children}
    </span>
  );
}
