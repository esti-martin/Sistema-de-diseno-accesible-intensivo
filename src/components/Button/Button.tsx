import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './Button.css';

/** Valores de la propiedad `Type` del set `Button` en Figma. */
export type ButtonType = 'Primary' | 'Secondary' | 'Ghost' | 'Icon';

type Common = Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'children'> & {
  /**
   * Atributo `type` nativo del `<button>`. Por defecto es `button`, para que no envíe
   * un formulario sin querer. Usa `submit` en el botón que envía un formulario.
   */
  htmlType?: 'button' | 'submit' | 'reset';
};

type WithText = Common & {
  /** Variante visual (propiedad `Type` de Figma). */
  type?: Exclude<ButtonType, 'Icon'>;
  /** Texto visible (propiedad `Text` de Figma). Es el nombre accesible: un verbo claro y corto. */
  children: ReactNode;
  /** Icono decorativo delante del texto (propiedad `Show icon` de Figma). Se oculta a los lectores de pantalla. */
  icon?: ReactNode;
};

type IconOnly = Common & {
  /** Variante visual (propiedad `Type` de Figma). */
  type: 'Icon';
  /** El icono que se ve. */
  icon: ReactNode;
  /** Obligatorio: el botón no tiene texto visible, así que este es su nombre accesible. */
  'aria-label': string;
  children?: never;
};

export type ButtonProps = WithText | IconOnly;

/**
 * Ejecuta una acción en la página: enviar, guardar, abrir un diálogo, confirmar.
 * Para ir a otra URL usa un enlace (`Link`), aunque se vea como un botón.
 *
 * Patrón APG: https://www.w3.org/WAI/ARIA/apg/patterns/button/
 */
export function Button({
  type = 'Primary',
  htmlType = 'button',
  icon,
  children,
  className,
  disabled,
  'aria-disabled': ariaDisabled,
  ...rest
}: ButtonProps) {
  // Un botón deshabilitado nunca recibe el foco ni responde: `aria-disabled` cuenta como `disabled`.
  const deshabilitado = disabled || ariaDisabled === true || ariaDisabled === 'true';

  return (
    <button
      {...rest}
      type={htmlType}
      disabled={deshabilitado}
      data-type={type}
      className={['ab-button', className].filter(Boolean).join(' ')}
    >
      {icon && (
        <span className="ab-button__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {type !== 'Icon' && <span className="ab-button__text button">{children}</span>}
    </button>
  );
}
