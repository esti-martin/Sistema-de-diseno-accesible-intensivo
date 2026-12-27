import { useRef, useState, type ChangeEvent, type ComponentProps } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { contrast, resolve, v } from '../../tokens/tokens';
import { Button } from '../Button';
import { Input } from './Input';
import { contraste } from './Input.contraste';

/** Espía del envío del formulario de la historia `Teclado: Enter envía`. No recarga la página. */
const enviar = fn((event: { preventDefault: () => void }) => event.preventDefault());

const columna = { display: 'flex', flexDirection: 'column', gap: v('sizes/spacing/24') } as const;

const meta = preview.meta({
  component: Input,
  args: {
    nombre: 'Correo electrónico',
    type: 'email',
    autoComplete: 'email',
    onChange: fn<(event: ChangeEvent<HTMLInputElement>) => void>(),
  },
});

// ── Status=Default: vacío, sin ayuda ──

export const Default = meta.story({
  play: async ({ canvas }) => {
    // El nombre accesible sale de la etiqueta visible.
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).not.toHaveAttribute('aria-invalid');
    await expect(campo).not.toHaveAttribute('aria-describedby');
    // El navegador sabe qué dato es y puede rellenarlo (WCAG 1.3.5).
    await expect(campo).toHaveAttribute('autocomplete', 'email');
  },
});

// ── Show Texto de ayuda: se anuncia como descripción ──

export const ConAyuda = meta.story({
  name: 'Con texto de ayuda',
  args: { textoDeAyuda: 'Ejemplo: nombre@dominio.es' },
  play: async ({ canvas }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toHaveAccessibleDescription('Ejemplo: nombre@dominio.es');
  },
});

// ── Con valor y sin foco: sigue en Default (borde de 1, sin sombra) ──

export const ConValor = meta.story({
  name: 'Default (con valor)',
  args: { textoDeAyuda: 'Ejemplo: nombre@dominio.es', defaultValue: 'ana@correo.es' },
  play: async ({ canvas }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toHaveValue('ana@correo.es');
    await expect(bordeDeDos(campo)).toBe(false);
    await expect(tieneSombra(campo)).toBe(false);
  },
});

// ── Status=Error: aria-invalid y el mensaje como descripción ──

export const ErrorState = meta.story({
  name: 'Error',
  args: {
    textoDeAyuda: 'Ejemplo: nombre@dominio.es',
    defaultValue: 'ana.correo.es',
    textoDeError: 'Falta la @ en el correo',
  },
  play: async ({ canvas, canvasElement }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toBeInvalid();
    await expect(campo).toHaveAccessibleDescription('Ejemplo: nombre@dominio.es Falta la @ en el correo');
    // El error no borra lo que la persona ha escrito.
    await expect(campo).toHaveValue('ana.correo.es');
    await expect(canvas.getByText('Falta la @ en el correo')).toBeVisible();
    // El icono es decorativo: el lector no lo ve.
    await expect(canvasElement.querySelector('.ab-input__icono')).toHaveAttribute('aria-hidden', 'true');
    // Sin foco: borde de 2, sin sombra.
    await expect(bordeDeDos(campo)).toBe(true);
    await expect(tieneSombra(campo)).toBe(false);
    await compruebaColores(campo, ROJO_DE_ERROR);
  },
});

// ── Status=Disabled ──

export const Disabled = meta.story({
  args: { textoDeAyuda: 'Ejemplo: nombre@dominio.es', defaultValue: 'ana@correo.es', disabled: true },
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toBeDisabled();
    // Un campo deshabilitado sale del orden de tabulación.
    await userEvent.tab();
    await expect(campo).not.toHaveFocus();
  },
});

// ── Show Obligatorio: «(obligatorio)» sale solo con `required` ──

export const Obligatorio = meta.story({
  args: { required: true },
  play: async ({ canvas }) => {
    // La marca se ve, pero no entra en el nombre: el lector ya dice «obligatorio» por el atributo nativo.
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toBeRequired();
    await expect(canvas.getByText('(obligatorio)')).toBeVisible();
  },
});

export const ObligatorioDeshabilitado = meta.story({
  name: 'Obligatorio (Disabled)',
  args: { required: true, disabled: true, defaultValue: 'ana@correo.es' },
  play: async ({ canvas }) => {
    // La marca se atenúa igual que la etiqueta.
    const marca = canvas.getByText('(obligatorio)');
    await expect(getComputedStyle(marca).color).toBe(getComputedStyle(canvas.getByText('Correo electrónico')).color);
  },
});

// ── Foco: el anillo solo aparece con el teclado; con el puntero el campo pasa a Active ──

/** El color de un token, como lo da el navegador, para compararlo con lo que se pinta. */
const colorDeToken = (token: string) => {
  const muestra = document.createElement('div');
  muestra.style.color = `var(${token})`;
  document.body.append(muestra);
  const { color } = getComputedStyle(muestra);
  muestra.remove();
  return color;
};

const ROJO_DE_ERROR = '--color-borders-states-error-default';
const COLOR_DEL_ANILLO = '--color-borders-button-on-button-focus';

/** El borde es del color del token y el marcador de texto (el cursor) se ve. */
const compruebaColores = async (campo: HTMLElement, borde: string) => {
  await expect(getComputedStyle(campo).borderTopColor).toBe(colorDeToken(borde));
  await expect(getComputedStyle(campo).caretColor).toBe(colorDeToken('--color-text-body-black'));
};

const compruebaColorDelAnillo = (campo: HTMLElement) =>
  expect(getComputedStyle(campo).outlineColor).toBe(colorDeToken(COLOR_DEL_ANILLO));

/** ¿Se pinta el anillo de foco? */
const tieneAnillo = (campo: HTMLElement) => getComputedStyle(campo).outlineStyle !== 'none';

/** ¿El anillo está separado sizes/spacing/2 del borde del campo, como en Figma? */
const separacionDeFigma = (campo: HTMLElement) =>
  parseFloat(getComputedStyle(campo).outlineOffset) ===
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sizes-spacing-2'));

/** ¿Lleva sombra? Solo con el foco: Focus, Active, ErrorActive y ErrorFocus. */
const tieneSombra = (campo: HTMLElement) => getComputedStyle(campo).boxShadow !== 'none';

/** ¿Tiene el borde de 2 (todos los estados menos Default y Disabled)? Se compara con el token, no con una cifra. */
const bordeDeDos = (campo: HTMLElement) =>
  parseFloat(getComputedStyle(campo).borderTopWidth) ===
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sizes-borders-2'));

/** ¿Cabe el anillo entero en el espacio reservado alrededor del campo (sizes/spacing/4)? */
const anilloCabe = (campo: HTMLElement) => {
  const { outlineOffset, outlineWidth } = getComputedStyle(campo);
  const reservado = parseFloat(getComputedStyle(campo.parentElement!).paddingTop);
  return parseFloat(outlineOffset) + parseFloat(outlineWidth) <= reservado;
};

export const Focus = meta.story({
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    const antes = campo.getBoundingClientRect();
    await userEvent.tab();
    // Al aparecer el anillo, el campo no cambia de tamaño ni de sitio.
    await expect(campo.getBoundingClientRect()).toEqual(antes);
    await expect(anilloCabe(campo)).toBe(true);
    await expect(campo).toHaveFocus();
    await expect(tieneAnillo(campo)).toBe(true);
    await expect(separacionDeFigma(campo)).toBe(true);
    await expect(bordeDeDos(campo)).toBe(true);
    await expect(tieneSombra(campo)).toBe(true);
    await compruebaColores(campo, '--color-borders-button-on-button-primary-active');
    await compruebaColorDelAnillo(campo);
  },
});

export const ErrorFocus = meta.story({
  args: { defaultValue: 'ana.correo.es', textoDeError: 'Falta la @ en el correo' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toHaveFocus();
    await expect(campo).toBeInvalid();
    await expect(tieneAnillo(campo)).toBe(true);
    await expect(separacionDeFigma(campo)).toBe(true);
    await expect(bordeDeDos(campo)).toBe(true);
    await expect(tieneSombra(campo)).toBe(true);
    await compruebaColores(campo, ROJO_DE_ERROR);
    await compruebaColorDelAnillo(campo);
  },
});

// ── Status=Active y ErrorActive: al pulsar con el puntero, borde de 2 y sombra, sin anillo ──

export const Active = meta.story({
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await userEvent.click(campo);
    await expect(campo).toHaveFocus();
    await expect(tieneAnillo(campo)).toBe(false);
    await expect(bordeDeDos(campo)).toBe(true);
    await expect(tieneSombra(campo)).toBe(true);
    await compruebaColores(campo, '--color-borders-input-active');
    // Al salir vuelve a Default, aunque tenga un valor.
    await userEvent.keyboard('ana@correo.es');
    await userEvent.tab();
    await expect(campo).not.toHaveFocus();
    await expect(campo).toHaveValue('ana@correo.es');
    await expect(bordeDeDos(campo)).toBe(false);
    await expect(tieneSombra(campo)).toBe(false);
    // La historia termina en Active.
    await userEvent.click(campo);
    await expect(tieneAnillo(campo)).toBe(false);
    await expect(tieneSombra(campo)).toBe(true);
  },
});

export const ActivePulsandoEtiqueta = meta.story({
  name: 'Active (pulsando la etiqueta)',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Correo electrónico'));
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toHaveFocus();
    await expect(tieneAnillo(campo)).toBe(false);
    await expect(bordeDeDos(campo)).toBe(true);
  },
});

export const ErrorActive = meta.story({
  args: { defaultValue: 'ana.correo.es', textoDeError: 'Falta la @ en el correo' },
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await userEvent.click(campo);
    await expect(campo).toHaveFocus();
    await expect(tieneAnillo(campo)).toBe(false);
    await expect(bordeDeDos(campo)).toBe(true);
    await expect(tieneSombra(campo)).toBe(true);
    await compruebaColores(campo, ROJO_DE_ERROR);
    await expect(campo).toBeInvalid();
  },
});

// ── Status=ReadOnly y ReadOnlyFocus: fondo blanco, borde de 1, sin sombra, y anillo también con el puntero ──

export const ReadOnly = meta.story({
  args: { readOnly: true, defaultValue: 'ana@correo.es' },
  play: async ({ canvas }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toHaveAttribute('readonly');
    await expect(canvas.getByText('(solo lectura)')).toBeVisible();
    await expect(getComputedStyle(campo).backgroundColor).toBe(colorDeToken('--color-surface-background-neutral'));
    await expect(bordeDeDos(campo)).toBe(false);
    await expect(tieneSombra(campo)).toBe(false);
    await expect(tieneAnillo(campo)).toBe(false);
  },
});

export const ReadOnlyFocus = meta.story({
  args: { readOnly: true, defaultValue: 'ana@correo.es' },
  play: async ({ canvas, userEvent, args }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    const antes = campo.getBoundingClientRect();
    await userEvent.tab();
    await expect(campo).toHaveFocus();
    await expect(campo.getBoundingClientRect()).toEqual(antes);
    await expect(tieneAnillo(campo)).toBe(true);
    await expect(separacionDeFigma(campo)).toBe(true);
    await compruebaColorDelAnillo(campo);
    await expect(bordeDeDos(campo)).toBe(false);
    await expect(tieneSombra(campo)).toBe(false);
    // Escribir no cambia el valor.
    await userEvent.keyboard('otro');
    await expect(campo).toHaveValue('ana@correo.es');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
});

export const ReadOnlyFocusPuntero = meta.story({
  name: 'ReadOnlyFocus (con el puntero)',
  args: { readOnly: true, defaultValue: 'ana@correo.es' },
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await userEvent.click(campo);
    await expect(campo).toHaveFocus();
    // Aquí no hay borde grueso ni sombra: sin el anillo no se vería dónde está el foco.
    await expect(tieneAnillo(campo)).toBe(true);
    await expect(bordeDeDos(campo)).toBe(false);
    await expect(tieneSombra(campo)).toBe(false);
  },
});

/** Un dato que no se puede cambiar no se puede exigir: gana solo lectura. */
export const ReadOnlyYObligatorio = meta.story({
  name: 'ReadOnly (con required)',
  args: { readOnly: true, required: true, defaultValue: 'ana@correo.es' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('(solo lectura)')).toBeVisible();
    await expect(canvas.queryByText('(obligatorio)')).not.toBeInTheDocument();
    await expect(canvas.getByRole('textbox', { name: 'Correo electrónico' })).not.toBeRequired();
  },
});

// ── El foco se ve aunque la componente aún no sepa de dónde viene (la página se está cargando) ──

export const FocusAntesDeCargar = meta.story({
  name: 'Focus (mientras carga la página)',
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.tab();
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    canvasElement.querySelector('.ab-input')!.removeAttribute('data-foco');
    await expect(campo).toHaveFocus();
    await expect(tieneAnillo(campo)).toBe(true);
    await expect(separacionDeFigma(campo)).toBe(true);
  },
});

// ── El nombre es siempre la etiqueta visible (WCAG 2.5.3) ──

export const NombreVisible = meta.story({
  name: 'Nombre: siempre la etiqueta visible',
  render: (args) => (
    <>
      <p id="otro-nombre">Otro nombre</p>
      {/* Los tipos no dejan pasarlos; aquí se fuerza para comprobar que tampoco llegan al campo. */}
      <Input {...args} {...({ 'aria-label': 'Otro nombre', 'aria-labelledby': 'otro-nombre' } as object)} />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveAccessibleName('Correo electrónico');
  },
});

// ── Teclado: una historia por fila de la tabla del contrato ──

export const TecladoEscribir = meta.story({
  name: 'Teclado: escribir',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toHaveFocus();
    await userEvent.keyboard('ana@correo.es');
    await expect(campo).toHaveValue('ana@correo.es');
    await expect(args.onChange).toHaveBeenCalled();
    // Al escribir se mantiene en Focus, con el anillo.
    await expect(tieneAnillo(campo)).toBe(true);
  },
});

export const TecladoShiftTab = meta.story({
  name: 'Teclado: Shift+Tab',
  render: (args) => (
    <div style={columna}>
      <Input nombre="Nombre" autoComplete="given-name" />
      <Input {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const nombre = canvas.getByRole('textbox', { name: 'Nombre' });
    const correo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await userEvent.tab();
    await expect(nombre).toHaveFocus();
    await userEvent.tab();
    await expect(correo).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(nombre).toHaveFocus();
  },
});

/** Un error no atrapa el foco: se sale del campo en los dos sentidos. */
export const TecladoSalirConError = meta.story({
  name: 'Teclado: salir de un campo con error',
  render: (args) => (
    <div style={columna}>
      <Input nombre="Nombre" autoComplete="given-name" />
      <Input {...args} textoDeError="Falta la @ en el correo" defaultValue="ana.correo.es" />
      <Input nombre="Teléfono" type="tel" autoComplete="tel" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const correo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await userEvent.tab();
    await userEvent.tab();
    await expect(correo).toHaveFocus();
    await expect(correo).toBeInvalid();
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: 'Teléfono' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(correo).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('textbox', { name: 'Nombre' })).toHaveFocus();
  },
});

export const TecladoInicioFin = meta.story({
  name: 'Teclado: Inicio y Fin',
  // type="text": los campos de correo no exponen la posición del cursor.
  args: { nombre: 'Ciudad', type: 'text', autoComplete: 'address-level2', defaultValue: 'Donostia' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const campo = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Ciudad' });
    await expect(campo).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(campo.selectionStart).toBe(0);
    await userEvent.keyboard('{End}');
    await expect(campo.selectionStart).toBe(campo.value.length);
  },
});

/** Se puede seleccionar todo el valor, y nada impide copiarlo. */
export const TecladoSeleccionarSoloLectura = meta.story({
  name: 'Teclado: seleccionar en solo lectura',
  args: { nombre: 'Ciudad', type: 'text', autoComplete: 'address-level2', defaultValue: 'Donostia', readOnly: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const campo = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Ciudad' });
    await userEvent.keyboard('{Control>}a{/Control}');
    await expect(campo.value.slice(campo.selectionStart!, campo.selectionEnd!)).toBe('Donostia');
    // Copiar lo hace el navegador con lo seleccionado. En las pruebas no hay portapapeles: se comprueba que nada lo impide.
    await expect(getComputedStyle(campo).userSelect).not.toBe('none');
    await expect(campo.dispatchEvent(new ClipboardEvent('copy', { bubbles: true, cancelable: true }))).toBe(true);
    await expect(campo).toHaveValue('Donostia');
  },
});

export const TecladoFlechas = meta.story({
  name: 'Teclado: flechas',
  args: { nombre: 'Ciudad', type: 'text', autoComplete: 'address-level2', defaultValue: 'Donostia' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const campo = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Ciudad' });
    await userEvent.keyboard('{End}{ArrowLeft}{ArrowLeft}');
    await expect(campo.selectionStart).toBe(campo.value.length - 2);
    await userEvent.keyboard('{ArrowRight}');
    await expect(campo.selectionStart).toBe(campo.value.length - 1);
    await expect(campo).toHaveValue('Donostia');
  },
});

export const TecladoEnter = meta.story({
  name: 'Teclado: Enter envía',
  beforeEach: () => {
    enviar.mockClear();
  },
  render: (args) => (
    <form aria-label="Suscripción" onSubmit={enviar}>
      <Input {...args} />
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: 'Correo electrónico' })).toHaveFocus();
    await userEvent.keyboard('ana@correo.es{Enter}');
    await expect(enviar).toHaveBeenCalledOnce();
  },
});

/**
 * Sin `noValidate`, el navegador frena el envío si falta un obligatorio y enseña su propio mensaje, no el nuestro.
 * Se envía con el botón: el Enter simulado de las pruebas se salta la validación del navegador.
 */
export const EnviarSinNoValidate = meta.story({
  name: 'Enviar sin noValidate: lo frena el navegador',
  beforeEach: () => {
    enviar.mockClear();
  },
  args: { required: true },
  render: (args) => (
    <form aria-label="Suscripción" style={columna} onSubmit={enviar}>
      <Input {...args} />
      <Button htmlType="submit">Enviar</Button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    const boton = canvas.getByRole('button', { name: 'Enviar' });
    await userEvent.click(boton);
    await expect(enviar).not.toHaveBeenCalled();
    await expect(campo).not.toHaveAccessibleDescription();
    // Relleno, se envía.
    await userEvent.type(campo, 'ana@correo.es');
    await userEvent.click(boton);
    await expect(enviar).toHaveBeenCalledOnce();
  },
});

// ── Contraste (WCAG 1.4.3 y 1.4.11): falla si un token baja del mínimo ──

export const Contraste = meta.story({
  play: async () => {
    const noCumplen = contraste
      .map((par) => ({ ...par, proporcion: contrast(String(resolve(par.fg)), String(resolve(par.bg))) }))
      .filter(({ proporcion, min }) => !(proporcion >= min))
      .map(({ label, proporcion, min }) => `${label}: ${proporcion.toFixed(2)}:1 (mínimo ${min}:1)`);
    await expect(noCumplen).toEqual([]);
  },
});

// ── Área táctil (WCAG 2.5.8): mide contra el token, no contra una cifra escrita a mano ──

export const AreaTactil = meta.story({
  name: 'Area tactil',
  play: async ({ canvas }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    const minimo = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--sizes-target-min'),
    );
    const caja = campo.getBoundingClientRect();
    await expect(caja.height).toBeGreaterThanOrEqual(minimo);
    await expect(caja.width).toBeGreaterThanOrEqual(minimo);
  },
});

// ── Texto largo: la etiqueta, la ayuda y el error saltan de línea, no se cortan ──

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: {
    nombre: 'Correo electrónico donde quieres recibir el boletín mensual de Autiblog sobre diseño accesible',
    textoDeAyuda: 'Usa una dirección que revises a menudo; te enviaremos un correo para confirmar la suscripción',
    textoDeError: 'Falta la @ en el correo: escríbelo completo, por ejemplo nombre@dominio.es',
    defaultValue: 'ana.correo.es',
    required: true,
  },
  play: async ({ canvasElement }) => {
    for (const texto of canvasElement.querySelectorAll('.ab-input__nombre, .ab-input__marca, .ab-input__ayuda, .ab-input__error')) {
      await expect(texto.scrollWidth).toBeLessThanOrEqual(texto.clientWidth);
    }
  },
});

// ── Enviar con errores: el formulario lleva el foco al primer campo con error ──

const validarCorreo = (valor: string) => (valor.includes('@') ? undefined : 'Falta la @ en el correo');
const validarTelefono = (valor: string) =>
  valor.replace(/\D/g, '').length === 9 ? undefined : 'Escribe un teléfono de 9 cifras';

/**
 * Valida al salir del correo y al enviar. Al enviar con errores, el formulario (no el Input) lleva el foco
 * al primer campo con error. `sinMoverFoco` es solo para probar qué se oye en un formulario que no lo hace.
 */
function FormularioDeContacto({ sinMoverFoco = false }: { sinMoverFoco?: boolean }) {
  const [errores, setErrores] = useState<{ correo?: string; telefono?: string }>({});
  return (
    <form
      aria-label="Contacto"
      noValidate
      style={columna}
      onSubmit={(event) => {
        event.preventDefault();
        const { correo, telefono } = event.currentTarget.elements as unknown as Record<string, HTMLInputElement>;
        const nuevos = { correo: validarCorreo(correo.value), telefono: validarTelefono(telefono.value) };
        setErrores(nuevos);
        const primero = nuevos.correo ? correo : nuevos.telefono ? telefono : undefined;
        if (!sinMoverFoco) primero?.focus();
      }}
    >
      <Input
        nombre="Correo electrónico"
        name="correo"
        type="email"
        autoComplete="email"
        textoDeError={errores.correo}
        onBlur={(event) => {
          const correo = validarCorreo(event.target.value);
          setErrores((antes) => ({ ...antes, correo }));
        }}
      />
      <Input nombre="Teléfono" name="telefono" type="tel" autoComplete="tel" textoDeError={errores.telefono} />
      <Button htmlType="submit">Enviar</Button>
    </form>
  );
}

function CorreoQueValidaAlSalir() {
  const [error, setError] = useState<string>();
  return (
    <Input
      nombre="Correo electrónico"
      type="email"
      textoDeError={error}
      onBlur={(event) => setError(validarCorreo(event.target.value))}
    />
  );
}

export const EnviarConErrores = meta.story({
  name: 'Enviar con errores: foco al primer error',
  render: () => <FormularioDeContacto />,
  play: async ({ canvas, userEvent }) => {
    const correo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    const telefono = canvas.getByRole('textbox', { name: 'Teléfono' });
    const boton = canvas.getByRole('button', { name: 'Enviar' });
    // Con el correo bien, el primer error es el del teléfono.
    await userEvent.type(correo, 'ana@correo.es');
    await userEvent.click(boton);
    await expect(correo).toBeValid();
    await expect(telefono).toBeInvalid();
    await expect(telefono).toHaveFocus();
    // Con los dos mal, el foco va al primero en el orden de la página.
    await userEvent.clear(correo);
    await userEvent.click(boton);
    await expect(correo).toBeInvalid();
    await expect(telefono).toBeInvalid();
    await expect(correo).toHaveFocus();
  },
});

/** Si el foco lo mueve el formulario, el anillo depende de cómo se ha enviado. */
export const EnviarConTeclado = meta.story({
  name: 'Enviar con errores: con teclado, con anillo',
  render: () => <FormularioDeContacto />,
  play: async ({ canvas, userEvent }) => {
    const correo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    canvas.getByRole('button', { name: 'Enviar' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(correo).toHaveFocus();
    await expect(correo).toBeInvalid();
    await expect(tieneAnillo(correo)).toBe(true);
    await expect(tieneSombra(correo)).toBe(true);
  },
});

export const EnviarConPuntero = meta.story({
  name: 'Enviar con errores: con el puntero, sin anillo',
  render: () => <FormularioDeContacto />,
  play: async ({ canvas, userEvent }) => {
    const correo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await userEvent.click(canvas.getByRole('button', { name: 'Enviar' }));
    await expect(correo).toHaveFocus();
    await expect(correo).toBeInvalid();
    await expect(tieneAnillo(correo)).toBe(false);
    await expect(tieneSombra(correo)).toBe(true);
  },
});

export const QueSeEnvia = meta.story({
  name: 'Qué se envía: solo lectura sí, deshabilitado no',
  render: () => (
    <form aria-label="Cuenta" style={columna}>
      <Input nombre="Correo electrónico" name="correo" readOnly defaultValue="ana@correo.es" />
      <Input nombre="Teléfono" name="telefono" disabled defaultValue="600123456" />
    </form>
  ),
  play: async ({ canvas }) => {
    const datos = new FormData(canvas.getByRole<HTMLFormElement>('form', { name: 'Cuenta' }));
    await expect(datos.get('correo')).toBe('ana@correo.es');
    await expect(datos.has('telefono')).toBe(false);
  },
});

// ── Lector de pantalla: lo que se anuncia (pestaña «Lector de pantalla») ──

export const LectorAyuda = meta.story({
  name: 'Lector: texto de ayuda',
  args: { textoDeAyuda: 'Ejemplo: nombre@dominio.es' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Correo electrónico, campo de texto, Ejemplo: nombre@dominio.es');
  },
});

export const LectorError = meta.story({
  name: 'Lector: error',
  args: { textoDeError: 'Falta la @ en el correo', defaultValue: 'ana.correo.es' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Correo electrónico, campo de texto, ana.correo.es, no válido, Falta la @ en el correo');
  },
});

export const LectorSinAyuda = meta.story({
  name: 'Lector: nombre y rol',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Correo electrónico, campo de texto');
  },
});

export const LectorObligatorio = meta.story({
  name: 'Lector: obligatorio',
  args: { required: true },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Correo electrónico, campo de texto, obligatorio');
  },
});

export const LectorSoloLectura = meta.story({
  name: 'Lector: solo lectura',
  args: { readOnly: true, defaultValue: 'ana@correo.es' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Correo electrónico, campo de texto, ana@correo.es, solo lectura');
  },
});

export const LectorDeshabilitado = meta.story({
  name: 'Lector: deshabilitado',
  args: { disabled: true, defaultValue: 'ana@correo.es' },
  play: async () => {
    const lector = await iniciarLector();
    // No recibe el foco, pero se encuentra al leer la página: primero la etiqueta y después el campo.
    await lector.leerTodo();
    await lector.esperarAnuncio('Correo electrónico', 'Correo electrónico, campo de texto, ana@correo.es, atenuado');
  },
});

export const LectorAyudaYError = meta.story({
  name: 'Lector: ayuda y error',
  args: { textoDeAyuda: 'Ejemplo: nombre@dominio.es', textoDeError: 'Falta la @ en el correo' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio(
      'Correo electrónico, campo de texto, no válido, Ejemplo: nombre@dominio.es Falta la @ en el correo',
    );
  },
});

/** Un formulario de un solo campo que valida al enviar. El foco ya está en el campo y no se mueve. */
function FormularioDeSuscripcion(args: ComponentProps<typeof Input>) {
  const [error, setError] = useState<string>();
  return (
    <form
      aria-label="Suscripción"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const correo = event.currentTarget.elements.namedItem('correo') as HTMLInputElement;
        const nuevo = validarCorreo(correo.value);
        setError(nuevo);
        if (nuevo) correo.focus();
      }}
    >
      <Input {...args} name="correo" textoDeError={error} />
    </form>
  );
}

/** El foco ya estaba en el campo: el lector no lo vuelve a leer, así que el error se avisa, también al repetir. */
export const LectorErrorAlEnviar = meta.story({
  name: 'Lector: error al enviar',
  render: (args) => <FormularioDeSuscripcion {...args} />,
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    const textoDelAviso = () => canvas.getByText('Correo electrónico: Falta la @ en el correo').textContent;
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Correo electrónico, campo de texto');
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico: Falta la @ en el correo');
    const primerAviso = textoDelAviso();
    // Enviar otra vez con el mismo error: se vuelve a avisar.
    await lector.paso('Enter otra vez', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico: Falta la @ en el correo');
    // El lector simulado repite un aviso idéntico, pero VoiceOver con Chrome lo calla: tiene que ser distinto.
    await expect(textoDelAviso()).not.toBe(primerAviso);
    await expect(campo).toHaveFocus();
    // Corregido: no queda ningún aviso.
    await userEvent.type(campo, 'ana@correo.es');
    await lector.paso('Enter con el correo bien', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio();
    await expect(campo).toBeValid();
  },
});

/** Con varios errores y el foco ya en el primero, se avisa de ese y no de los demás. */
export const LectorErrorAlEnviarVarios = meta.story({
  name: 'Lector: enviar con errores desde el primer campo',
  render: () => <FormularioDeContacto />,
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico: Falta la @ en el correo');
    await expect(canvas.getByRole('textbox', { name: 'Teléfono' })).toBeInvalid();
    await expect(canvas.getByRole('textbox', { name: 'Correo electrónico' })).toHaveFocus();
  },
});

function CorreoQueValidaAlEscribir() {
  const [error, setError] = useState<string>();
  return (
    <Input
      nombre="Correo electrónico"
      type="email"
      textoDeError={error}
      onChange={(event) => setError(validarCorreo(event.target.value))}
    />
  );
}

/** El error aparece mientras se escribe: se avisa una vez, no con cada letra. */
export const LectorErrorAlEscribir = meta.story({
  name: 'Lector: error al escribir',
  render: () => <CorreoQueValidaAlEscribir />,
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Escribir «a»', () => userEvent.keyboard('a'));
    await lector.esperarAnuncio('Correo electrónico: Falta la @ en el correo');
    await lector.paso('Escribir «na»', () => userEvent.keyboard('na'));
    await lector.esperarAnuncio();
  },
});

/** La zona del aviso empieza vacía y se vacía sola a los 5 segundos. */
export const AvisoSeVacia = meta.story({
  name: 'Aviso: se vacía a los 5 segundos',
  render: () => <CorreoQueValidaAlEscribir />,
  play: async ({ canvasElement, userEvent }) => {
    const zona = canvasElement.querySelector('[aria-live="polite"]')!;
    await expect(zona).toBeEmptyDOMElement();
    await userEvent.tab();
    await userEvent.keyboard('a');
    await waitFor(() => expect(zona).toHaveTextContent('Correo electrónico: Falta la @ en el correo'));
    const inicio = performance.now();
    await waitFor(() => expect(zona).toBeEmptyDOMElement(), { timeout: 7000 });
    await expect(performance.now() - inicio).toBeGreaterThan(4500);
  },
});

export const AvisoAlCorregir = meta.story({
  name: 'Aviso: se vacía al corregir el error',
  render: () => <CorreoQueValidaAlEscribir />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const zona = canvasElement.querySelector('[aria-live="polite"]')!;
    await userEvent.tab();
    await userEvent.keyboard('a');
    await waitFor(() => expect(zona).toHaveTextContent('Correo electrónico: Falta la @ en el correo'));
    await userEvent.keyboard('@');
    await expect(canvas.getByRole('textbox', { name: 'Correo electrónico' })).not.toHaveAttribute('aria-invalid');
    await expect(zona).toBeEmptyDOMElement();
  },
});

/** Un error que ya está al cargar la página no se avisa: se lee al llegar al campo. */
export const LectorErrorAlCargar = meta.story({
  name: 'Lector: error que ya estaba al cargar',
  args: { textoDeError: 'Falta la @ en el correo', defaultValue: 'ana.correo.es' },
  play: async ({ canvasElement, userEvent }) => {
    const lector = await iniciarLector();
    // Más de lo que la componente espera antes de avisar.
    await lector.paso('Esperar', () => new Promise((seguir) => setTimeout(seguir, 500)));
    await lector.esperarAnuncio();
    await expect(canvasElement.querySelector('[aria-live="polite"]')).toBeEmptyDOMElement();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Correo electrónico, campo de texto, ana.correo.es, no válido, Falta la @ en el correo');
  },
});

/** El error aparece al salir con Tab: primero se oye el campo al que se llega y después el aviso, una vez. */
export const LectorErrorAlSalir = meta.story({
  name: 'Lector: error al salir del campo',
  render: () => <FormularioDeContacto />,
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Correo electrónico, campo de texto');
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Teléfono, campo de texto', 'Correo electrónico: Falta la @ en el correo');
    // El aviso no mueve el foco.
    await expect(canvas.getByRole('textbox', { name: 'Teléfono' })).toHaveFocus();
    // Al volver al campo, el error se lee como descripción y el aviso ya no está.
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio('Correo electrónico, campo de texto, no válido, Falta la @ en el correo');
    await expect(canvas.queryByText('Correo electrónico: Falta la @ en el correo')).not.toBeInTheDocument();
  },
});

/** El correo ya tenía su error de antes: al enviar se lee el correo y no se avisa del error nuevo del teléfono. */
export const LectorEnviarConErrorPrevio = meta.story({
  name: 'Lector: enviar con un error que ya estaba',
  render: () => <FormularioDeContacto />,
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Teléfono, campo de texto', 'Correo electrónico: Falta la @ en el correo');
    // Enter dentro del teléfono: el foco sale de él y va al correo.
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico, campo de texto, no válido, Falta la @ en el correo');
  },
});

/** Salir de un campo hacia otro que ya tiene error no es enviar: el error nuevo sí se avisa. */
export const LectorSalirHaciaOtroError = meta.story({
  name: 'Lector: salir hacia otro campo con error',
  render: () => (
    <div style={columna}>
      <CorreoQueValidaAlSalir />
      <Input nombre="Teléfono" type="tel" textoDeError="Escribe un teléfono de 9 cifras" />
    </div>
  ),
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio(
      'Teléfono, campo de texto, no válido, Escribe un teléfono de 9 cifras',
      'Correo electrónico: Falta la @ en el correo',
    );
  },
});

/**
 * Red de seguridad, no un ejemplo que seguir: si un formulario no lleva el foco al primer error, al menos
 * se avisa de cada uno con el nombre de su campo.
 */
export const LectorErrorDesdeElBoton = meta.story({
  name: 'Lector: red de seguridad si el foco no se mueve',
  render: () => <FormularioDeContacto sinMoverFoco />,
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Foco en Enviar', () => canvas.getByRole('button', { name: 'Enviar' }).focus());
    await lector.esperarAnuncio('Enviar, botón');
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico: Falta la @ en el correo', 'Teléfono: Escribe un teléfono de 9 cifras');
    // Volver a enviar sin corregir nada: se avisa otra vez de los dos, aunque los errores ya estuvieran.
    await lector.paso('Enter otra vez', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico: Falta la @ en el correo', 'Teléfono: Escribe un teléfono de 9 cifras');
  },
});

/** El formulario lleva el foco al primer error: se lee ese campo y no se repite como aviso. */
export const LectorErrorConFoco = meta.story({
  name: 'Lector: enviar con errores',
  render: () => <FormularioDeContacto />,
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Foco en Enviar', () => canvas.getByRole('button', { name: 'Enviar' }).focus());
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico, campo de texto, no válido, Falta la @ en el correo');
  },
});

/** Un paso de un formulario: «Siguiente» valida y lleva el foco al primer error, pero no envía. */
function PasoConSiguiente() {
  const [errores, setErrores] = useState<{ correo?: string; telefono?: string }>({});
  const paso = useRef<HTMLDivElement>(null);
  return (
    <div ref={paso} style={columna}>
      <Input nombre="Correo electrónico" name="correo" type="email" textoDeError={errores.correo} />
      <Input nombre="Teléfono" name="telefono" type="tel" textoDeError={errores.telefono} />
      <Button
        onClick={() => {
          setErrores({ correo: validarCorreo(''), telefono: validarTelefono('') });
          paso.current?.querySelector('input')?.focus();
        }}
      >
        Siguiente
      </Button>
    </div>
  );
}

/** Sin envío también: si el foco acaba de llegar al campo, ya se lee con su error y no se avisa. */
export const LectorErrorSinEnviar = meta.story({
  name: 'Lector: validar sin enviar',
  render: () => <PasoConSiguiente />,
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Foco en Siguiente', () => canvas.getByRole('button', { name: 'Siguiente' }).focus());
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico, campo de texto, no válido, Falta la @ en el correo');
  },
});

const esperar = (ms: number) => () => new Promise<void>((seguir) => setTimeout(seguir, ms));

/** Lo que tarda en contestar el servidor simulado. */
const RETRASO = 800;

/** Al salir de cualquiera de los dos campos, el servidor tarda en contestar con los errores de `respuesta`. */
function FormularioLento({ respuesta }: { respuesta: { correo?: string; telefono?: string } }) {
  const [errores, setErrores] = useState<{ correo?: string; telefono?: string }>({});
  const pedido = useRef(false);
  const comprobar = () => {
    if (pedido.current) return;
    pedido.current = true;
    setTimeout(() => setErrores(respuesta), RETRASO);
  };
  return (
    <div style={columna}>
      <Input nombre="Correo electrónico" type="email" textoDeError={errores.correo} onBlur={comprobar} />
      <Input nombre="Teléfono" type="tel" textoDeError={errores.telefono} onBlur={comprobar} />
    </div>
  );
}

/** El lector leyó el campo cuando aún no tenía error: si llega después, se avisa aunque el foco esté en él. */
export const LectorErrorConRetraso = meta.story({
  name: 'Lector: error que llega con retraso',
  render: () => <FormularioLento respuesta={{ correo: 'Ese correo ya está suscrito' }} />,
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio('Correo electrónico, campo de texto');
    await lector.paso('Esperar la respuesta', esperar(RETRASO + 400));
    await lector.esperarAnuncio('Correo electrónico: Ese correo ya está suscrito');
    await expect(canvas.getByRole('textbox', { name: 'Correo electrónico' })).toHaveFocus();
  },
});

/** Llegan varios errores a la vez y el foco está en uno de los campos: se avisa de todos. */
export const LectorVariosErroresConRetraso = meta.story({
  name: 'Lector: varios errores que llegan con retraso',
  render: () => (
    <FormularioLento
      respuesta={{ correo: 'Ese correo ya está suscrito', telefono: 'Escribe un teléfono de 9 cifras' }}
    />
  ),
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Teléfono, campo de texto');
    await lector.paso('Esperar la respuesta', esperar(RETRASO + 400));
    await lector.esperarAnuncio(
      'Correo electrónico: Ese correo ya está suscrito',
      'Teléfono: Escribe un teléfono de 9 cifras',
    );
  },
});

/**
 * Al enviar, el correo falla al momento y recibe el foco; el servidor contesta después con el error del teléfono.
 */
function FormularioQueTardaAlEnviar() {
  const [errores, setErrores] = useState<{ correo?: string; telefono?: string }>({});
  return (
    <form
      aria-label="Contacto"
      noValidate
      style={columna}
      onSubmit={(event) => {
        event.preventDefault();
        setErrores({ correo: validarCorreo('') });
        (event.currentTarget.elements.namedItem('correo') as HTMLInputElement).focus();
        setTimeout(() => setErrores((antes) => ({ ...antes, telefono: 'Ese teléfono ya está en uso' })), RETRASO);
      }}
    >
      <Input nombre="Correo electrónico" name="correo" type="email" textoDeError={errores.correo} />
      <Input nombre="Teléfono" name="telefono" type="tel" textoDeError={errores.telefono} />
      <Button htmlType="submit">Enviar</Button>
    </form>
  );
}

export const LectorErrorConRetrasoAlEnviar = meta.story({
  name: 'Lector: otro error que llega después de enviar',
  render: () => <FormularioQueTardaAlEnviar />,
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Foco en Enviar', () => canvas.getByRole('button', { name: 'Enviar' }).focus());
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico, campo de texto, no válido, Falta la @ en el correo');
    await lector.paso('Esperar la respuesta', esperar(RETRASO + 400));
    await lector.esperarAnuncio('Teléfono: Ese teléfono ya está en uso');
  },
});

export const LectorHaciaAtras = meta.story({
  name: 'Lector: hacia atrás',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio('Correo electrónico, campo de texto');
  },
});
