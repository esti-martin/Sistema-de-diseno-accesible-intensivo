import type { MouseEvent } from 'react';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { PricingCardsGroup } from '../PricingCardsGroup';
import { PricingCards } from './PricingCards';

const PUNTOS = ['Contenido semanal', 'Autismo y neurodiversidad', 'Divulgación científica', 'Lo recibes en tu email'];

const meta = preview.meta({
  component: PricingCards,
  args: {
    heading: 'Newsletter',
    price: '0€',
    period: 'mensual',
    description: 'Contenido semanal sobre autismo, ciencia y neurodiversidad.',
    href: '#newsletter',
    action: 'Apuntarme a la newsletter',
    features: PUNTOS,
    // Las historias no navegan: así el lienzo no cambia de página al pulsar.
    onActionClick: fn((evento: MouseEvent<HTMLAnchorElement>) => evento.preventDefault()),
  },
  decorators: [
    // Las tarjetas siempre van en un PricingCardsGroup, que les da su ancho (sizes/card/min o toda la fila).
    // Las historias de varias tarjetas traen el suyo.
    (Story, { parameters }) =>
      parameters.conGrupoPropio ? (
        <Story />
      ) : (
        <PricingCardsGroup>
          <Story />
        </PricingCardsGroup>
      ),
  ],
});

// ── Variantes (propiedad `Type` de Figma) ──

export const Default = meta.story({
  args: { type: 'Default' },
  play: async ({ canvas }) => {
    // La tarjeta es un artículo con el nombre de su título.
    await expect(canvas.getByRole('article', { name: 'Newsletter' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 3, name: 'Newsletter' })).toBeVisible();
    await expect(canvas.queryByText('El más popular')).toBeNull();
  },
});

export const Popular = meta.story({
  args: {
    type: 'Popular',
    heading: 'Club Autiblog',
    price: '4€',
    href: '#club',
    action: 'Unirme al club',
  },
  play: async ({ canvas }) => {
    // Popular no depende solo del borde (WCAG 1.4.1): lleva una etiqueta de texto.
    await expect(canvas.getByText('El más popular')).toBeVisible();
    const lista = canvas.getByRole('list', { name: 'Características de Club Autiblog' });
    await expect(lista.querySelectorAll('li')).toHaveLength(PUNTOS.length);
  },
});

// ── En contexto: una sección con <h2> y una tarjeta por plan, cada una con su propio texto de enlace ──

const PLANES = [
  { type: 'Default', heading: 'Newsletter', price: '0€', period: 'mensual', href: '#newsletter', action: 'Apuntarme a la newsletter' },
  { type: 'Popular', heading: 'Club Autiblog', price: '4€', period: 'mensual', href: '#club', action: 'Unirme al club' },
  { type: 'Default', heading: 'Anual', price: '40€', period: 'anual', href: '#anual', action: 'Suscribirme a Autiblog' },
  { type: 'Default', heading: 'Autilover', price: '8€', period: 'mensual', href: '#autilover', action: 'Convertirme en Autilover' },
] as const;

export const Rejilla = meta.story({
  name: 'Varias tarjetas',
  parameters: { conGrupoPropio: true },
  render: (args) => (
    <section aria-labelledby="titulo-planes">
      <h2 id="titulo-planes" className="title-m">
        Planes y tarifas
      </h2>
      <PricingCardsGroup>
        {PLANES.map((plan) => (
          <PricingCards key={plan.href} {...args} {...plan} />
        ))}
      </PricingCardsGroup>
    </section>
  ),
  play: async ({ canvas }) => {
    // Cada enlace se distingue de los demás por su texto (WCAG 2.4.4).
    const nombres = canvas.getAllByRole('link').map((enlace) => enlace.textContent);
    await expect(nombres).toEqual(PLANES.map((plan) => plan.action));
    await expect(canvas.getAllByRole('heading', { level: 3 })).toHaveLength(PLANES.length);
  },
});

// ── Foco: solo el enlace lo recibe; la tarjeta no ──

export const Focus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Apuntarme a la newsletter' })).toHaveFocus();
    await expect(canvas.getByRole('article')).not.toHaveAttribute('tabindex');
  },
});

// ── Teclado: una historia por fila de la tabla del contrato ──

export const TecladoTab = meta.story({
  name: 'Teclado: Tab y Shift+Tab',
  parameters: { conGrupoPropio: true },
  render: Rejilla.input.render,
  play: async ({ canvas, userEvent }) => {
    for (const plan of PLANES) {
      await userEvent.tab();
      await expect(canvas.getByRole('link', { name: plan.action })).toHaveFocus();
    }
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('link', { name: PLANES[2].action })).toHaveFocus();
  },
});

export const TecladoEnter = meta.story({
  name: 'Teclado: Enter',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Apuntarme a la newsletter' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onActionClick).toHaveBeenCalledOnce();
  },
});

// ── Área táctil (WCAG 2.5.8): mide el enlace contra el token, no contra una cifra escrita a mano ──

export const AreaTactil = meta.story({
  name: 'Area tactil',
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'Apuntarme a la newsletter' });
    const minimo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sizes-target-min'));
    const caja = enlace.getBoundingClientRect();
    await expect(caja.height).toBeGreaterThanOrEqual(minimo);
    await expect(caja.width).toBeGreaterThanOrEqual(minimo);
  },
});

// ── Texto largo: todo salta de línea y nada se corta (la ficha prohíbe truncar) ──

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: {
    heading: 'Newsletter de divulgación científica',
    price: '29,00 €',
    description:
      'Contenido semanal sobre autismo, ciencia y neurodiversidad, con resúmenes de artículos y entrevistas a personas investigadoras.',
    features: [...PUNTOS, 'Acceso anticipado a los artículos de investigación antes de publicarlos en el blog'],
  },
  play: async ({ canvas }) => {
    const tarjeta = canvas.getByRole('article', { name: 'Newsletter de divulgación científica' });
    for (const elemento of tarjeta.querySelectorAll('h3, p, li, a')) {
      await expect(elemento.scrollWidth).toBeLessThanOrEqual(elemento.clientWidth);
    }
  },
});
