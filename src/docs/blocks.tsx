// Bloques de las páginas de especificación de las componentes (ver la skill codigo-nuevo-componente).
// Leen src/tokens/tokens.ts: la documentación nunca repite valores escritos a mano, y solo usa tokens en sus estilos.
// Son accesibles ellos también: tablas con <caption> y <th scope>, teclas en <kbd> y estados con texto, no solo con color.
import type { CSSProperties, ReactNode } from 'react';
import { contrast, cssClass, cssVar, resolve, tokens, v } from '../tokens/tokens';

const gap = (size: string) => v(`sizes/spacing/${size}`);
const line = `${v('sizes/borders/1')} solid ${v('Color/borders/default/light black')}`;

const table: CSSProperties = { inlineSize: '100%', borderCollapse: 'collapse', marginBlockEnd: gap('32') };
const caption: CSSProperties = { textAlign: 'start', captionSide: 'top', paddingBlockEnd: gap('8'), margin: 0 };
const th: CSSProperties = { textAlign: 'start', padding: gap('8'), borderBlockEnd: line };
const td: CSSProperties = { padding: gap('8'), borderBlockEnd: line, verticalAlign: 'top' };

const Code = ({ children }: { children: ReactNode }) => (
  <code className="body-xxs" style={{ margin: 0, overflowWrap: 'anywhere' }}>
    {children}
  </code>
);

type State = 'success' | 'warning' | 'error' | 'information';

/** Etiqueta de estado: el texto dice el estado; el color solo lo refuerza. */
const Tag = ({ state, children }: { state: State; children: ReactNode }) => (
  <span
    className="body-xxs"
    style={{
      margin: 0,
      display: 'inline-block',
      paddingInline: gap('8'),
      borderRadius: v('sizes/radius/200'),
      background: v(`Color/surface/states/${state}/light`),
      color: v(`Color/text/states/${state}/dark`),
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
);

const box: CSSProperties = {
  padding: gap('24'),
  border: line,
  borderRadius: v('sizes/radius/8'),
  marginBlockEnd: gap('24'),
};

/** Caja "⚠️ Aclaración", como en la ficha de Figma. */
export const Note = ({ children }: { children: ReactNode }) => (
  <aside
    className="body-xs"
    style={{ ...box, margin: 0, marginBlockEnd: gap('24'), background: v('Color/surface/background/primary light') }}
  >
    <strong className="body-xxs" style={{ display: 'block', margin: 0, marginBlockEnd: gap('8') }}>
      ⚠️ Aclaración
    </strong>
    {children}
  </aside>
);

/**
 * Contenido solo para quien mantiene el sistema de diseño. En Storybook se ve igual; en la documentación
 * que viaja dentro de la librería (scripts/docs/) no aparece.
 */
export const SoloEquipo = ({ children }: { children: ReactNode }) => <div data-solo-equipo="">{children}</div>;

const TwoColumns = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: `repeat(auto-fit, minmax(${v('Size/200')}, 1fr))`,
      gap: gap('16'),
      marginBlockEnd: gap('24'),
    }}
  >
    {children}
  </div>
);

const List = ({ title, items, mark, state }: { title: string; items: string[]; mark: string; state: State }) => (
  <section style={{ ...box, margin: 0, borderBlockStart: `${v('sizes/borders/4')} solid ${v(`Color/borders/states/${state}/default`)}` }}>
    <h4 className="title-xs" style={{ marginBlockStart: 0 }}>
      <span aria-hidden="true">{mark} </span>
      {title}
    </h4>
    <ul className="body-xs" style={{ margin: 0, paddingInlineStart: gap('24') }}>
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  </section>
);

/** Dos columnas: Cuándo usarlo / Cuándo no usarlo. */
export const WhenToUse = ({ yes, no }: { yes: string[]; no: string[] }) => (
  <TwoColumns>
    <List title="Cuándo usarlo" items={yes} mark="✓" state="success" />
    <List title="Cuándo no usarlo" items={no} mark="✗" state="error" />
  </TwoColumns>
);

/** Dos tarjetas: Do / Don't. */
export const DoDont = ({ dos, donts }: { dos: string[]; donts: string[] }) => (
  <TwoColumns>
    <List title="Do" items={dos} mark="✓" state="success" />
    <List title="Don't" items={donts} mark="✗" state="error" />
  </TwoColumns>
);

/** Enlace al patrón de la APG, o "Sin patrón APG" con el motivo. */
export const ApgLink = ({ pattern, slug, reason }: { pattern?: string; slug?: string; reason?: string }) =>
  pattern && slug ? (
    <span className="body-xs">
      Patrón APG:{' '}
      <a href={`https://www.w3.org/WAI/ARIA/apg/patterns/${slug}/`}>{pattern} (WAI-ARIA Authoring Practices Guide)</a>
    </span>
  ) : (
    <span className="body-xs">
      <strong>Sin patrón APG.</strong> {reason}
    </span>
  );

const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd
    className="body-xxs"
    style={{
      margin: 0,
      display: 'inline-block',
      paddingInline: gap('8'),
      border: line,
      borderBlockEndWidth: v('sizes/borders/2'),
      borderRadius: v('sizes/radius/4'),
      background: v('Color/surface/background/neutral'),
      fontFamily: 'inherit',
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </kbd>
);

/** Tabla Tecla / Acción. */
export const KeyboardTable = ({ rows }: { rows: { keys: string[]; action: string }[] }) => (
  <table style={table}>
    <caption className="body-xxs" style={caption}>
      Teclas que atiende la componente cuando tiene el foco.
    </caption>
    <thead className="body-xxs">
      <tr>
        <th style={th} scope="col">Tecla</th>
        <th style={th} scope="col">Acción</th>
      </tr>
    </thead>
    <tbody className="body-xs">
      {rows.map((r) => (
        <tr key={r.keys.join()}>
          <td style={{ ...td, whiteSpace: 'nowrap' }}>
            {r.keys.map((k, i) => (
              <span key={k}>
                {i > 0 && ' o '}
                <Kbd>{k}</Kbd>
              </span>
            ))}
          </td>
          <td style={td}>{r.action}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

/** Tabla Atributo / Dónde / Valor / Notas. */
export const AriaTable = ({
  rows,
}: {
  rows: { attribute: string; element: string; value: string; note?: string }[];
}) => (
  <table style={table}>
    <caption className="body-xxs" style={caption}>
      Roles, estados y propiedades que expone la componente.
    </caption>
    <thead className="body-xxs">
      <tr>
        <th style={th} scope="col">Atributo</th>
        <th style={th} scope="col">Dónde</th>
        <th style={th} scope="col">Valor</th>
        <th style={th} scope="col">Notas</th>
      </tr>
    </thead>
    <tbody className="body-xs">
      {rows.map((r) => (
        <tr key={r.attribute + r.element}>
          <td style={td}>
            <Code>{r.attribute}</Code>
          </td>
          <td style={td}>
            <Code>{r.element}</Code>
          </td>
          <td style={td}>{r.value}</td>
          <td style={td}>{r.note}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

/** Cómo se usa en CSS un nombre de Figma (variable, estilo de texto o estilo de efecto), y su valor. */
const describe = (name: string) => {
  const alias = tokens.alias.find((t) => t.name === name) ?? tokens.primitive.find((t) => t.name === name);
  if (alias) {
    return { css: `var(${cssVar(name)})`, value: String(resolve(name)), color: alias.type === 'color' };
  }
  const text = tokens.textStyles.find((t) => t.name === name);
  if (text) return { css: `.${cssClass(name)}`, value: 'estilo de texto', color: false };
  const effect = tokens.effectStyles.find((t) => t.name === name);
  if (effect) return { css: `var(--${cssClass(name)})`, value: 'estilo de efecto', color: false };
  throw new Error(`Token desconocido en la documentación: ${name}`);
};

/** Tabla Propiedad / Token / CSS / Valor de una parte de la componente. Recibe nombres de Figma. */
export const TokenTable = ({ part, rows }: { part: string; rows: { property: string; token: string }[] }) => (
  <table style={table}>
    <caption className="title-xs" style={caption}>
      {part}
    </caption>
    <thead className="body-xxs">
      <tr>
        <th style={th} scope="col">Propiedad</th>
        <th style={th} scope="col">Token en Figma</th>
        <th style={th} scope="col">En CSS</th>
        <th style={th} scope="col">Valor</th>
      </tr>
    </thead>
    <tbody className="body-xs">
      {rows.map((r) => {
        const d = describe(r.token);
        return (
          <tr key={r.property + r.token}>
            <td style={td}>{r.property}</td>
            <td style={td}>
              <Code>{r.token}</Code>
            </td>
            <td style={td}>
              <Code>{d.css}</Code>
            </td>
            <td style={{ ...td, whiteSpace: 'nowrap' }}>
              {d.color && (
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-block',
                    inlineSize: v('Size/16'),
                    blockSize: v('Size/16'),
                    marginInlineEnd: gap('8'),
                    verticalAlign: 'middle',
                    background: v(r.token),
                    border: line,
                    borderRadius: v('sizes/radius/4'),
                  }}
                />
              )}
              <span className="body-xxs">{d.value}</span>
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
);

/** Contraste calculado a partir de los tokens, con "Cumple" o "No cumple" en texto. */
export const ContrastTable = ({
  rows,
}: {
  rows: { label: string; fg: string; bg: string; min: 3 | 4.5 }[];
}) => (
  <table style={table}>
    <caption className="body-xxs" style={caption}>
      Calculado con los valores de los tokens. Mínimo WCAG 2.2 AA: 4,5:1 para texto (1.4.3) y 3:1 para bordes, iconos y foco (1.4.11).
    </caption>
    <thead className="body-xxs">
      <tr>
        <th style={th} scope="col">Combinación</th>
        <th style={th} scope="col">Tokens</th>
        <th style={th} scope="col">Contraste</th>
      </tr>
    </thead>
    <tbody className="body-xs">
      {rows.map((r) => {
        const ratio = contrast(String(resolve(r.fg)), String(resolve(r.bg)));
        const ok = ratio >= r.min;
        return (
          <tr key={r.label}>
            <td style={td}>{r.label}</td>
            <td style={td}>
              <Code>{r.fg}</Code>
              <br />
              <span className="body-xxs">sobre </span>
              <Code>{r.bg}</Code>
            </td>
            <td style={{ ...td, whiteSpace: 'nowrap' }}>
              <Tag state={ok ? 'success' : 'error'}>
                {ratio.toFixed(2).replace('.', ',')}:1 · {ok ? 'Cumple' : 'No cumple'} (mín. {String(r.min).replace('.', ',')}:1)
              </Tag>
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
);

/** Criterios WCAG que aplican y cómo se comprueba cada uno. `slug`: el de su página Understanding (en inglés). */
export const WcagTable = ({
  rows,
}: {
  rows: { id: string; name: string; how: string; check: 'auto' | 'manual'; slug: string }[];
}) => (
  <table style={table}>
    <caption className="body-xxs" style={caption}>
      Criterios WCAG 2.2 AA. «Automática»: la comprueban axe y los tests de las historias. «Manual»: la comprueba una persona.
    </caption>
    <thead className="body-xxs">
      <tr>
        <th style={th} scope="col">Criterio</th>
        <th style={th} scope="col">Cómo se cumple</th>
        <th style={th} scope="col">Comprobación</th>
      </tr>
    </thead>
    <tbody className="body-xs">
      {rows.map((r) => (
        <tr key={r.id}>
          <td style={td}>
            <a href={`https://www.w3.org/WAI/WCAG22/Understanding/${r.slug}`}>
              {r.id}
            </a>{' '}
            {r.name}
          </td>
          <td style={td}>{r.how}</td>
          <td style={td}>
            <Tag state={r.check === 'auto' ? 'success' : 'information'}>{r.check === 'auto' ? 'Automática' : 'Manual'}</Tag>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);
