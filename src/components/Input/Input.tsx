import {
  useId,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type PointerEvent,
} from 'react';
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
   * anuncia como descripción. No hay error sin mensaje. Al aparecer se
   * anuncia una vez sin interrumpir, con el nombre del campo delante, salvo si el foco acaba de llegar al
   * campo: entonces ya se lee con él.
   *
   * El Input no mueve el foco: al enviar con errores, el formulario lo lleva siempre al primer campo con error.
   */
  textoDeError?: string;
  /**
   * El dato es obligatorio (propiedad `Show Obligatorio` de Figma): añade «(obligatorio)» a la etiqueta.
   * Con `readOnly` no se aplica.
   */
  required?: boolean;
  /**
   * El valor se puede leer, seleccionar y copiar, pero no cambiar (`Status=ReadOnly` de Figma): fondo blanco y
   * «(solo lectura)» en la etiqueta. Recibe el foco y se envía con el formulario. Para un dato suelto, usa texto normal.
   */
  readOnly?: boolean;
  /** No se usa: el nombre es siempre la etiqueta visible (`nombre`, WCAG 2.5.3). */
  'aria-label'?: never;
  /** No se usa: el nombre es siempre la etiqueta visible (`nombre`, WCAG 2.5.3). */
  'aria-labelledby'?: never;
  /** Clase para el contenedor de la componente. El resto de atributos va al `<input>`. */
  className?: string;
};

/**
 * Última forma de interactuar con la página: la comparten todos los Input. Empieza en
 * teclado, así un foco que no viene de un clic (Tab, o un script) siempre lleva anillo.
 */
let ultimaInteraccion: 'teclado' | 'puntero' = 'teclado';
let escuchando = false;
/** Se ha enviado un formulario y desde entonces no se ha pulsado ninguna tecla ni el puntero. */
let recienEnviado = false;
/**
 * Momento en que el foco cambió de sitio, si ha sido después de lo último que hizo la persona (tecla, clic, escribir
 * o enviar). Si llegó a un campo, el lector lo leyó con el error que tuviera entonces.
 */
let llegadaDelFoco: number | undefined;

function escucharInteraccion() {
  if (escuchando) return;
  escuchando = true;
  // En fase de captura: llega antes del foco que provoca el propio clic o la tecla.
  const alInteractuar = (tipo: typeof ultimaInteraccion) => () => {
    ultimaInteraccion = tipo;
    recienEnviado = false;
    llegadaDelFoco = undefined;
  };
  document.addEventListener('pointerdown', alInteractuar('puntero'), true);
  document.addEventListener('keydown', alInteractuar('teclado'), true);
  document.addEventListener('input', () => (llegadaDelFoco = undefined), true);
  document.addEventListener('focusin', () => (llegadaDelFoco = performance.now()), true);
  document.addEventListener(
    'submit',
    () => {
      recienEnviado = true;
      llegadaDelFoco = undefined;
    },
    true,
  );
}

/** Lo que se espera antes de avisar: da tiempo a que el formulario lleve el foco al campo con error. */
const ESPERA_AVISO = 100;
/** Un error que aparece hasta este tiempo después de llegar el foco cuenta como «a la vez»: el lector lo lee con el campo. */
const A_LA_VEZ = 50;
/** Lo que dura el aviso en la página. Después se vacía para que no se lea dos veces al recorrerla. */
const DURACION_AVISO = 5000;

type Aviso = { tieneFoco: () => boolean; avisar: () => void };

/** Avisos por dar, de todos los Input de la página, con el momento en que apareció cada error. */
const avisosPendientes = new Map<Aviso, number>();
let esperaAvisos: ReturnType<typeof setTimeout> | undefined;

/**
 * Junta los errores que aparecen a la vez (al enviar un formulario) y avisa solo de lo que el lector no va a
 * leer por su cuenta. Un lector lee el campo con su error cuando el foco llega a él, pero no lo vuelve a leer
 * si el foco ya estaba ahí.
 *
 * - Si el foco llega a un campo con error (al enviar, cualquiera; si no, uno de los que avisan), los errores que
 *   ya estaban o aparecen a la vez se callan. Los que llegan después (validación en el servidor) se avisan todos.
 * - Al enviar, si el foco ya estaba en un campo con error, se avisa de ese campo y no de los demás.
 * - En los demás casos se avisa de todos.
 */
function avisarSinInterrumpir(aviso: Aviso) {
  avisosPendientes.set(aviso, performance.now());
  clearTimeout(esperaAvisos);
  esperaAvisos = setTimeout(() => {
    const pendientes = [...avisosPendientes];
    avisosPendientes.clear();
    const llegada = llegadaDelFoco;
    const conElFoco = (momento: number) => llegada !== undefined && momento <= llegada + A_LA_VEZ;
    const focoEnError = document.activeElement?.matches('.ab-input__campo[aria-invalid="true"]');
    const delFoco = pendientes.find(([{ tieneFoco }]) => tieneFoco());

    let porAvisar = pendientes;
    if (focoEnError && (recienEnviado ? llegada !== undefined : delFoco && conElFoco(delFoco[1])))
      porAvisar = pendientes.filter(([, momento]) => !conElFoco(momento));
    else if (focoEnError && recienEnviado && delFoco) porAvisar = [delFoco];
    porAvisar.forEach(([{ avisar }]) => avisar());
  }, ESPERA_AVISO);
}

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
  onFocus,
  onBlur,
  onPointerDown,
  disabled,
  required,
  readOnly,
  'aria-describedby': describedBy,
  ...rest
}: InputProps) {
  const auto = useId();
  const campoId = id ?? `${auto}campo`;
  const ayudaId = `${campoId}-ayuda`;
  const errorId = `${campoId}-error`;

  const conAyuda = Boolean(textoDeAyuda);
  const conError = Boolean(textoDeError);
  // Un dato que no se puede cambiar no se puede exigir.
  const obligatorio = Boolean(required && !readOnly);
  const soloLectura = Boolean(readOnly && !disabled);
  const marca = soloLectura ? '(solo lectura)' : obligatorio ? '(obligatorio)' : undefined;
  const descripcion =
    [describedBy, conAyuda && ayudaId, conError && errorId].filter(Boolean).join(' ') || undefined;

  // De dónde viene el foco. Los navegadores activan :focus-visible en los campos de texto
  // también con el clic, pero en Figma el anillo solo aparece con el teclado: con el puntero
  // (en el campo o en su etiqueta) el campo pasa a Active, o a ErrorActive si hay un error. Sin
  // foco vuelve a Default (o a Error), tenga o no un valor.
  const [foco, setFoco] = useState<'teclado' | 'puntero' | null>(null);
  useEffect(escucharInteraccion, []);

  // Aviso del error que aparece y que el lector no lee por su cuenta (WCAG 4.1.3). Un error que ya
  // estaba al cargar la página no se avisa: se lee al llegar al campo.
  const contenedor = useRef<HTMLDivElement>(null);
  const errorActual = useRef(textoDeError);
  const [aviso, setAviso] = useState('');
  // Cuántos avisos se han dado: distingue uno repetido del anterior.
  const [vez, setVez] = useState(0);
  const [avisoDelCampo] = useState<Aviso>(() => ({
    tieneFoco: () => Boolean(contenedor.current?.contains(document.activeElement)),
    avisar: () => {
      if (!errorActual.current) return;
      setAviso(errorActual.current);
      setVez((antes) => antes + 1);
    },
  }));
  useEffect(() => {
    if (errorActual.current === textoDeError) return;
    errorActual.current = textoDeError;
    setAviso('');
    if (textoDeError) avisarSinInterrumpir(avisoDelCampo);
    else avisosPendientes.delete(avisoDelCampo);
  }, [textoDeError, avisoDelCampo]);
  // Al enviar su formulario se vuelve a avisar, aunque el error sea el mismo de antes.
  useEffect(() => {
    const alEnviar = (event: SubmitEvent) => {
      if (!(event.target as Element).contains(contenedor.current)) return;
      setAviso('');
      avisarSinInterrumpir(avisoDelCampo);
    };
    document.addEventListener('submit', alEnviar, true);
    return () => {
      document.removeEventListener('submit', alEnviar, true);
      avisosPendientes.delete(avisoDelCampo);
    };
  }, [avisoDelCampo]);
  useEffect(() => {
    if (!aviso) return;
    const vaciar = setTimeout(() => setAviso(''), DURACION_AVISO);
    return () => clearTimeout(vaciar);
  }, [aviso]);

  const alPulsar = (event: PointerEvent<HTMLInputElement>) => {
    // Si ya tenía el foco del teclado y se pulsa, pasa a Active o ErrorActive.
    if (document.activeElement === event.currentTarget) setFoco('puntero');
    onPointerDown?.(event);
  };

  const alEnfocar = (event: FocusEvent<HTMLInputElement>) => {
    setFoco(ultimaInteraccion);
    setAviso('');
    onFocus?.(event);
  };

  const alSalir = (event: FocusEvent<HTMLInputElement>) => {
    setFoco(null);
    onBlur?.(event);
  };

  return (
    <div
      ref={contenedor}
      className={['ab-input', className].filter(Boolean).join(' ')}
      data-foco={foco ?? undefined}
      data-disabled={disabled || undefined}
      data-solo-lectura={soloLectura || undefined}
    >
      <div className="ab-input__etiquetas">
        <label htmlFor={campoId} className="ab-input__nombre outstanding-xs">
          {nombre}
          {/* Oculta al lector: ya lo dice por `required` y `readonly`, y se oiría dos veces. */}
          {marca && (
            <span className="ab-input__marca body-xs" aria-hidden="true">
              {marca}
            </span>
          )}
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
          onPointerDown={alPulsar}
          onFocus={alEnfocar}
          onBlur={alSalir}
          disabled={disabled}
          required={obligatorio}
          readOnly={readOnly}
          aria-label={undefined}
          aria-labelledby={undefined}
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
      {/* Siempre en la página, vacío: un lector solo anuncia los cambios de una zona que ya existía. */}
      <span className="ab-input__aviso" aria-live="polite" aria-atomic="true">
        {/* VoiceOver con Chrome calla un aviso idéntico al anterior, aunque la zona se haya vaciado entre medias.
            Cada aviso es un elemento nuevo y uno de cada dos acaba en un espacio que no se ve ni se lee. */}
        {aviso && <span key={vez}>{`${nombre}: ${aviso}${vez % 2 ? '' : '\u00a0'}`}</span>}
      </span>
    </div>
  );
}
