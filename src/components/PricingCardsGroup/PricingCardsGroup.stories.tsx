import type { MouseEvent } from 'react';
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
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
    // La separación entre tarjetas nunca baja de sizes/spacing/12.
    await expect(caja(tarjetas[1]).left - caja(tarjetas[0]).right).toBeGreaterThanOrEqual(token('--sizes-spacing-12'));
    // Alturas: las Default son iguales y la Popular (la segunda) mide 2 × sizes/spacing/12 más, centrada.
    const [newsletter, club, anual, autilover] = tarjetas.map(caja);
    await expect(anual.height).toBeCloseTo(newsletter.height, 0);
    await expect(autilover.height).toBeCloseTo(newsletter.height, 0);
    await expect(club.height - newsletter.height).toBeCloseTo(token('--sizes-spacing-12') * 2, 0);
    await expect(newsletter.top - club.top).toBeCloseTo(token('--sizes-spacing-12'), 0);
  },
});

// ── Las Default se igualan a la más alta aunque su contenido sea distinto ──

export const AlturasDistintas = meta.story({
  name: 'Alturas distintas',
  args: {
    children: (
      <>
        <PricingCards {...PLANES[0]} description={DESCRIPCION} features={PUNTOS.slice(0, 2)} onActionClick={fn(noNavegar)} />
        <PricingCards {...PLANES[1]} description={DESCRIPCION} features={PUNTOS} onActionClick={fn(noNavegar)} />
        <PricingCards
          {...PLANES[2]}
          description={`${DESCRIPCION} Con resúmenes de artículos científicos y entrevistas a personas investigadoras.`}
          features={[...PUNTOS, 'Acceso anticipado a los artículos']}
          onActionClick={fn(noNavegar)}
        />
      </>
    ),
  },
  play: async ({ canvas }) => {
    const [corta, popular, larga] = canvas.getAllByRole('article').map(caja);
    // La Default corta se estira hasta la más alta; la Popular sigue siendo 24 más alta que ellas.
    await expect(corta.height).toBeCloseTo(larga.height, 0);
    await expect(popular.height - larga.height).toBeCloseTo(token('--sizes-spacing-12') * 2, 0);
  },
});

// ── Pantalla de 1080 (sizes/layout/max-width): caben las 4, con un hueco Auto de 12 o más ──

export const Pantalla1080 = meta.story({
  name: 'Pantalla de 1080',
  decorators: [
    (Story) => (
      <div style={{ inlineSize: 'var(--sizes-layout-max-width)' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const tarjetas = canvas.getAllByRole('article').map(caja);
    // Las 4 en la misma fila: la última no está por debajo de la primera Default.
    await expect(tarjetas[3].top).toBeCloseTo(tarjetas[0].top, 0);
    for (let i = 1; i < tarjetas.length; i++) {
      await expect(tarjetas[i].left - tarjetas[i - 1].right).toBeGreaterThanOrEqual(token('--sizes-spacing-12'));
    }
  },
});

// ── Si el hueco Auto bajara de 12, la última tarjeta pasa a la fila siguiente ──

export const GapMenorDe12 = meta.story({
  name: 'Hueco menor de 12',
  decorators: [
    (Story) => (
      // 4 tarjetas con huecos de 8: no llega al mínimo de 12.
      <div style={{ inlineSize: 'calc(var(--sizes-card-min) * 4 + var(--sizes-spacing-8) * 3)' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const tarjetas = canvas.getAllByRole('article').map(caja);
    await expect(tarjetas[2].top).toBeCloseTo(tarjetas[0].top, 0);
    await expect(tarjetas[3].top).toBeGreaterThan(tarjetas[0].bottom);
    await expect(tarjetas[1].left - tarjetas[0].right).toBeGreaterThanOrEqual(token('--sizes-spacing-12'));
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
    // Misma fila: la Popular (segunda) asoma sizes/spacing/12 por encima de la Default.
    await expect(caja(primera).top - caja(segunda).top).toBeCloseTo(token('--sizes-spacing-12'), 0);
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
    // Con una por fila no hay nada que igualar: ninguna tarjeta lleva margen y la separación es sizes/spacing/24.
    await expect(caja(tarjetas[0]).top).toBeCloseTo(caja(tarjetas[0].parentElement!).top, 0);
    await expect(caja(tarjetas[2]).top - caja(tarjetas[1]).bottom).toBeCloseTo(token('--sizes-spacing-24'), 0);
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

// ── Lector de pantalla: lo que se anuncia (pestaña «Lector de pantalla») ──

export const LectorOrden = meta.story({
  name: 'Lector: orden de las tarjetas',
  play: async () => {
    const lector = await iniciarLector();
    await lector.leerTodo();
    // Las tarjetas se leen enteras, una detrás de otra, en el orden en que se ven.
    await lector.esperarAnuncio(
      'Planes y tarifas, región',
      'Planes y tarifas, encabezado, nivel 2',
      ...PLANES.flatMap(({ type, heading, price, period, action }) => [
        `${heading}, artículo`,
        ...(type === 'Popular' ? ['El más popular'] : []),
        `${heading}, encabezado, nivel 3`,
        price,
        period,
        DESCRIPCION,
        `${action}, enlace`,
        `Características de ${heading}, lista`,
        ...PUNTOS.flatMap((punto, i) => [`elemento de lista, ${i + 1} de ${PUNTOS.length}`, punto]),
        `Características de ${heading}, fin de lista`,
        `${heading}, fin de artículo`,
      ]),
      'Planes y tarifas, fin de región',
    );
  },
});
