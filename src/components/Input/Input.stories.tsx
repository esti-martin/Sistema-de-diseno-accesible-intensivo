import { useState, type ChangeEvent, type ComponentProps } from 'react';
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { v } from '../../tokens/tokens';
import { Input } from './Input';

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
    defaultValue: 'ana@correo',
    textoDeError: 'Falta la @ en el correo',
  },
  play: async ({ canvas }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toBeInvalid();
    await expect(campo).toHaveAccessibleDescription('Ejemplo: nombre@dominio.es Falta la @ en el correo');
    // El error no borra lo que la persona ha escrito.
    await expect(campo).toHaveValue('ana@correo');
    await expect(canvas.getByText('Falta la @ en el correo')).toBeVisible();
    // Sin foco: borde de 2, sin sombra.
    await expect(bordeDeDos(campo)).toBe(true);
    await expect(tieneSombra(campo)).toBe(false);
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

// ── Foco: el anillo solo aparece con el teclado; con el puntero el campo pasa a Active ──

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
  },
});

export const ErrorFocus = meta.story({
  args: { defaultValue: 'ana@correo', textoDeError: 'Falta la @ en el correo' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toHaveFocus();
    await expect(campo).toBeInvalid();
    await expect(tieneAnillo(campo)).toBe(true);
    await expect(separacionDeFigma(campo)).toBe(true);
    await expect(bordeDeDos(campo)).toBe(true);
    await expect(tieneSombra(campo)).toBe(true);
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
  args: { defaultValue: 'ana@correo', textoDeError: 'Falta la @ en el correo' },
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await userEvent.click(campo);
    await expect(campo).toHaveFocus();
    await expect(tieneAnillo(campo)).toBe(false);
    await expect(bordeDeDos(campo)).toBe(true);
    await expect(tieneSombra(campo)).toBe(true);
    await expect(campo).toBeInvalid();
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
    defaultValue: 'ana@correo',
  },
  play: async ({ canvasElement }) => {
    for (const texto of canvasElement.querySelectorAll('.ab-input__nombre, .ab-input__ayuda, .ab-input__error')) {
      await expect(texto.scrollWidth).toBeLessThanOrEqual(texto.clientWidth);
    }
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

/** Un formulario que valida al enviar. El foco se queda en el campo. */
function FormularioConError(args: ComponentProps<typeof Input>) {
  const [error, setError] = useState<string>();
  return (
    <form
      aria-label="Suscripción"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError('Falta la @ en el correo');
      }}
    >
      <Input {...args} textoDeError={error} />
    </form>
  );
}

export const LectorErrorAlEnviar = meta.story({
  name: 'Lector: error al enviar',
  render: (args) => <FormularioConError {...args} />,
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Correo electrónico, campo de texto');
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Correo electrónico, campo de texto, no válido, Falta la @ en el correo');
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
