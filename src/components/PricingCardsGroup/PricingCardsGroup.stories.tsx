import type { MouseEvent } from 'react';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { PricingCards } from '../PricingCards';
import { PricingCardsGroup } from './PricingCardsGroup';

const PUNTOS = ['Contenido semanal', 'Autismo y neurodiversidad', 'Divulgación científica', 'Lo recibes en tu email'];
const DESCRIPCION = 'Contenido semanal sobre autismo, ciencia y neurodiversidad.';
const noNavegar = (evento: MouseEvent<HTMLAnchorElement>) => evento.preventDefault();

const PLANES = [
  { type: 'Default', heading: 'Newsletter', price: '0€', period: 'mensual', href: '#newsletter', action: 'Apuntarme a la newsletter' },
  { type: 'Popular', heading: 'Club Autiblog', price: '4€', period: 'mensual', href: '#club', action: 'Unirme al club' },
  { type: 'Default', heading: 'Anual', price: '40€', period: 'anual', href: '#anual', action: 'Suscribirme a Autiblog' },
  { type: 'Default', heading: 'Autilover', price: '8€', period: 'mensual', href: '#autilover', action: 'Convertirme en Autilover' },
] as const;

const Tarjetas = () =>
  PLANES.map((plan) => (
    <PricingCards
      key={plan.href}
      {...plan}
      description={DESCRIPCION}
      features={PUNTOS}
      onActionClick={fn(noNavegar)}
    />
  ));

/** Lee un token de medida en píxeles, para comparar con lo que mide el navegador. */
const token = (nombre: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(nombre));
const caja = (elemento: Element) => elemento.getBoundingClientRect();

const meta = preview.meta({
  component: PricingCardsGroup,
  args: { children: <Tarjetas /> },
  argTypes: { children: { control: false } },
  render: (args) => (
    <section aria-labelledby="titulo-planes">
      <h2 id="titulo-planes" className="title-m">
        Planes y tarifas
      </h2>
      <PricingCardsGroup {...args} />
    </section>
  ),
});

// ── Ancho completo: tarjetas de sizes/card/min y la separación se reparte ──

export const Default = meta.story({
  play: async ({ canvas }) => {
    const tarjetas = canvas.getAllByRole('article');
    const grupo = tarjetas[0].parentElement!;
    for (const tarjeta of tarjetas) await expect(caja(tarjeta).width).toBeCloseTo(token('--sizes-card-min'), 0);
    // Las tarjetas de los extremos tocan los bordes del grupo (space-between).
    await expect(caja(tarjetas[0]).left).toBeCloseTo(caja(grupo).left, 0);
    // La separación nunca baja de sizes/spacing/24.
    await expect(caja(tarjetas[1]).left - caja(tarjetas[0]).right).toBeGreaterThanOrEqual(token('--sizes-spacing-24'));
  },
});

// ── Pantalla mediana o zoom: caben dos por fila y la separación sigue siendo automática ──

export const DosPorFila = meta.story({
  name: 'Dos por fila',
  decorators: [
    (Story) => (
      <div style={{ inlineSize: 'calc(var(--sizes-card-min) * 2 + var(--sizes-spacing-64))' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const [primera, segunda, tercera] = canvas.getAllByRole('article');
    const grupo = primera.parentElement!;
    await expect(caja(primera).width).toBeCloseTo(token('--sizes-card-min'), 0);
    await expect(caja(segunda).top).toBeCloseTo(caja(primera).top, 0);
    await expect(caja(segunda).right).toBeCloseTo(caja(grupo).right, 0);
    // La tercera baja a la fila siguiente, separada sizes/spacing/24.
    await expect(caja(tercera).top - caja(primera).bottom).toBeGreaterThanOrEqual(token('--sizes-spacing-24'));
  },
});

// ── Móvil o zoom alto: solo cabe una, que ocupa todo el ancho ──

export const UnaColumna = meta.story({
  name: 'Una columna',
  decorators: [
    (Story) => (
      <div style={{ inlineSize: 'calc(var(--sizes-card-min) + var(--sizes-spacing-64))' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const tarjetas = canvas.getAllByRole('article');
    const ancho = caja(tarjetas[0].parentElement!).width;
    await expect(ancho).toBeGreaterThan(token('--sizes-card-min'));
    for (const tarjeta of tarjetas) await expect(caja(tarjeta).width).toBeCloseTo(ancho, 0);
  },
});

// ── Teclado: el orden de tabulación es el del DOM, también cuando las tarjetas saltan de fila ──

export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
  decorators: DosPorFila.input.decorators,
  play: async ({ canvas, userEvent }) => {
    for (const plan of PLANES) {
      await userEvent.tab();
      await expect(canvas.getByRole('link', { name: plan.action })).toHaveFocus();
    }
  },
});
