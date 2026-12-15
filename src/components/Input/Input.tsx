import { useId, useState, type ChangeEvent, type ComponentPropsWithoutRef } from 'react';
import './Input.css';

// `autoComplete` se redeclara como `string`: la unión de React 19 con todos los tokens de
// autocompletado es tan grande que Storybook no puede inferir los args de las historias (TS2590).
export type InputProps = Omit<ComponentPropsWithoutRef<'input'>, 'children' | 'autoComplete'> & {
  /**
   * Atributo `autocomplete` nativo: el propósito del dato (`email`, `given-name`, `tel`…), para que el
   * navegador pueda rellenarlo (WCAG 1.3.5).
   */
  autoComplete?: string;
  /**
   * Etiqueta visible del campo (propiedad `Nombre` de Figma). Es el `<label for>` y el nombre
   * accesible: corta, nombra el dato y no lleva dos puntos.
   */
  nombre: string;
  /**
   * Indicaciones de formato o un ejemplo (propiedad `Texto de ayuda` de Figma). Opcional: si se pasa,
   * se muestra encima del campo y se anuncia como su descripción (`aria-describedby`).
   */
  textoDeAyuda?: string;
  /**
   * Qué pasa y cómo corregirlo (propiedad `Texto de error` de Figma). Si se pasa, el campo pasa al
   * estado `Error`: `aria-invalid="true"`, borde rojo de 2 y el mensaje con icono debajo, que se
   * anuncia como descripción. No hay error sin mensaje.
   */
  textoDeError?: string;
  /** Clase para el contenedor de la componente. El resto de atributos va al `<input>`. */
  className?: string;
};

/** Icono `lucide/triangle-exclamation-point` de Figma. Decorativo: el mensaje ya lo dice en texto. */
const IconoError = () => (
  <svg className="ab-input__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path
      d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Campo de texto con etiqueta visible, texto de ayuda opcional y mensaje de error, para recoger
 * un dato corto en un formulario (nombre, correo, teléfono). No ejecuta acciones: para enviar el
 * formulario se usa un `Button`.
 *
 * Sin patrón APG: `<input>` nativo con `<label for>`.
 */
export function Input({
  nombre,
  textoDeAyuda,
  textoDeError,
  id,
  className,
  value,
  defaultValue,
  onChange,
  disabled,
  'aria-describedby': describedBy,
  ...rest
}: InputProps) {
  const auto = useId();
  const campoId = id ?? `${auto}campo`;
  const ayudaId = `${campoId}-ayuda`;
  const errorId = `${campoId}-error`;

  // `Status=Active` de Figma es "tiene un valor", no "se está pulsando".
  const controlado = value !== undefined;
  const [valorPropio, setValorPropio] = useState(() => String(defaultValue ?? ''));
  const conValor = String(controlado ? (value ?? '') : valorPropio).length > 0;

  const conAyuda = Boolean(textoDeAyuda);
  const conError = Boolean(textoDeError);
  const descripcion =
    [describedBy, conAyuda && ayudaId, conError && errorId].filter(Boolean).join(' ') || undefined;

  const alCambiar = (event: ChangeEvent<HTMLInputElement>) => {
    if (!controlado) setValorPropio(event.target.value);
    onChange?.(event);
  };

  return (
    <div
      className={['ab-input', className].filter(Boolean).join(' ')}
      data-con-valor={conValor || undefined}
      data-disabled={disabled || undefined}
    >
      <div className="ab-input__etiquetas">
        <label htmlFor={campoId} className="ab-input__nombre outstanding-xs">
          {nombre}
        </label>
        {conAyuda && (
          <p id={ayudaId} className="ab-input__ayuda body-xs">
            {textoDeAyuda}
          </p>
        )}
      </div>
      <div className="ab-input__foco">
        <input
          {...rest}
          id={campoId}
          value={value}
          defaultValue={defaultValue}
          onChange={alCambiar}
          disabled={disabled}
          aria-invalid={conError || undefined}
          aria-describedby={descripcion}
          className="ab-input__campo body-xs"
        />
      </div>
      {conError && (
        <p id={errorId} className="ab-input__error outstanding-xs">
          <IconoError />
          <span>{textoDeError}</span>
        </p>
      )}
    </div>
  );
}
