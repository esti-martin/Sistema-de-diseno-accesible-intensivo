// Plantilla. Cambia `Nombre` por el nombre del set de Figma y adapta el elemento y el ARIA
// a lo que diga el contrato de accesibilidad aprobado. Este ejemplo es un botón
// (patrón APG Button) con una variante `Type` y un estado `Disabled`.
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './Nombre.css';

/** Valores de la propiedad `Type` del set en Figma, tal cual. */
export type NombreType = 'Primary' | 'Secondary';

export type NombreProps = Omit<ComponentPropsWithoutRef<'button'>, 'type'> & {
  /** Variante visual (propiedad `Type` de Figma). */
  type?: NombreType;
  /** Atributo `type` nativo del botón. Ver el choque de nombres en el contrato. */
  htmlType?: 'button' | 'submit' | 'reset';
  /** Icono decorativo (propiedad `Icon` de Figma). Se oculta a los lectores de pantalla. */
  icon?: ReactNode;
  /** Texto visible (propiedad `Text` de Figma). Es el nombre accesible. */
  children: ReactNode;
};

/**
 * Ejecuta una acción en la página. Para ir a otra URL, usa `Link`.
 * Patrón APG: https://www.w3.org/WAI/ARIA/apg/patterns/button/
 */
export function Nombre({
  type = 'Primary',
  htmlType = 'button',
  icon,
  children,
  className,
  ...rest
}: NombreProps) {
  return (
    <button
      {...rest}
      type={htmlType}
      data-type={type}
      className={['ab-nombre', className].filter(Boolean).join(' ')}
    >
      {icon && (
        <span className="ab-nombre__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="ab-nombre__text button">{children}</span>
    </button>
  );
}
