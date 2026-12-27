// Bloques de documentación de los Fundamentos. Leen src/tokens/tokens.json,
// así que la documentación nunca repite valores escritos a mano, y solo usan tokens en sus estilos.
import type { CSSProperties, ReactNode } from 'react';
import {
  aliases,
  colorFamilies,
  contrast,
  cssClass,
  cssVar,
  leaf,
  primitives,
  refName,
  resolve,
  tokens,
  v,
} from '../../tokens/tokens';

const gap = (size: string) => v(`sizes/spacing/${size}`);
const border = `${v('sizes/borders/1')} solid ${v('Color/borders/default/light black')}`;

const Code = ({ children, wrap = false }: { children: ReactNode; wrap?: boolean }) => (
  <code className="body-xxs" style={{ margin: 0, ...(wrap ? { overflowWrap: "anywhere" } : { whiteSpace: "nowrap" }) }}>
    {children}
  </code>
);

const Swatch = ({ color, size = '52' }: { color: string; size?: string }) => (
  <span
    aria-hidden
    style={{
      display: 'block',
      inlineSize: v(`Size/${size}`),
      blockSize: v(`Size/${size}`),
      flexShrink: 0,
      background: color,
      border,
      borderRadius: v('sizes/radius/8'),
    }}
  />
);

/** Una rampa de la paleta Primitive (`Brown Rust`, `Chambray`…). */
export const ColorRamp = ({ family }: { family: string }) => {
  const steps = primitives(`Color/${family}/`);
  return (
    <section style={{ marginBlockEnd: gap('32') }}>
      <h3 className="title-s">{family}</h3>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(auto-fill, minmax(${v('Size/90')}, 1fr))`,
          gap: gap('8'),
        }}
      >
        {steps.map((t) => (
          <figure key={t.name} style={{ margin: 0 }}>
            <span
              aria-hidden
              style={{
                display: 'block',
                blockSize: v('Size/64'),
                background: v(t.name),
                border,
                borderRadius: v('sizes/radius/8'),
              }}
            />
            <figcaption className="body-xxs" style={{ margin: 0, paddingBlockStart: gap('4') }}>
              <strong>{leaf(t.name)}</strong>
              <br />
              {String(t.value)}
              <br />
              <Code wrap>{cssVar(t.name)}</Code>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

export const AllColorRamps = () => (
  <>
    {colorFamilies.map((f) => (
      <ColorRamp key={f} family={f} />
    ))}
  </>
);

const th: CSSProperties = {
  textAlign: 'start',
  padding: gap('8'),
  borderBlockEnd: border,
};
const td: CSSProperties = { padding: gap('8'), borderBlockEnd: border, verticalAlign: 'middle' };

const Level = ({ ratio, large }: { ratio: number; large: boolean }) => {
  const level = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? (large ? 'AA' : 'AA grande') : 'No cumple';
  const state = ratio >= 4.5 || (large && ratio >= 3) ? 'success' : ratio >= 3 ? 'warning' : 'error';
  return (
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
      {ratio.toFixed(2)}:1 · {level}
    </span>
  );
};

/**
 * Tabla de roles (Alias) cuyo nombre empieza por `prefix`.
 * `against`: token con el que se calcula el contraste.
 * `large`: el rol es para iconos, bordes o texto grande (basta 3:1).
 */
export const AliasTable = ({
  prefix,
  against = 'Color/surface/background/neutral',
  large = false,
}: {
  prefix: string;
  against?: string;
  large?: boolean;
}) => {
  const rows = aliases(prefix);
  const bg = String(resolve(against));
  return (
    <table style={{ inlineSize: '100%', borderCollapse: 'collapse', marginBlockEnd: gap('32') }}>
      <caption className="body-xxs" style={{ textAlign: 'start', captionSide: 'bottom', paddingBlockStart: gap('8') }}>
        Contraste calculado contra <Code>{against}</Code> ({bg}).
      </caption>
      <thead className="body-xxs">
        <tr>
          <th style={th} scope="col">Muestra</th>
          <th style={th} scope="col">Nombre en Figma · variable CSS</th>
          <th style={th} scope="col">Apunta a</th>
          <th style={th} scope="col">Contraste</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((t) => {
          const hex = String(resolve(t.name));
          return (
            <tr key={t.name}>
              <td style={td}>
                <Swatch color={v(t.name)} size="40" />
              </td>
              <td style={td}>
                <strong className="body-xxs" style={{ margin: 0 }}>{t.name.slice(prefix.length) || leaf(t.name)}</strong>
                <br />
                <Code>{cssVar(t.name)}</Code>
              </td>
              <td style={td} className="body-xxs">
                {refName(t.value)}
                <br />
                {hex}
              </td>
              <td style={td}>
                <Level ratio={contrast(hex, bg)} large={large} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

const sizeOf = (ref: string) => `${resolve(refName(ref))}px`;

/** Todos los estilos de texto, cada uno renderizado con su clase. */
export const TypeSpecimens = ({ sample = 'La neurodiversidad explicada por una científica autista' }: { sample?: string }) => (
  <div>
    {tokens.textStyles.map((s) => (
      <section
        key={s.name}
        style={{
          display: 'grid',
          gridTemplateColumns: `minmax(${v('Size/200')}, 1fr) 3fr`,
          gap: gap('24'),
          paddingBlock: gap('24'),
          borderBlockEnd: border,
        }}
      >
        <div className="body-xxs" style={{ margin: 0 }}>
          <strong className="body-xs">{s.name}</strong>
          <br />
          <Code>.{cssClass(s.name)}</Code>
          <dl style={{ margin: 0, paddingBlockStart: gap('8') }}>
            {(
              [
                ['Familia', s.fontFamily, String(resolve(refName(s.fontFamily)))],
                ['Peso', s.fontWeight, String(resolve(refName(s.fontWeight)))],
                ['Tamaño', s.fontSize, sizeOf(s.fontSize)],
                ['Interlineado', s.lineHeight, sizeOf(s.lineHeight)],
                ['Espacio de párrafo', s.paragraphSpacing, sizeOf(s.paragraphSpacing)],
              ] as const
            ).map(([label, ref, value]) => (
              <div key={label}>
                <dt style={{ display: 'inline' }}>{label}: </dt>
                <dd style={{ display: 'inline', margin: 0 }}>
                  {value} · <Code>{refName(ref)}</Code>
                </dd>
              </div>
            ))}
            {s.textDecoration && (
              <div>
                <dt style={{ display: 'inline' }}>Decoración: </dt>
                <dd style={{ display: 'inline', margin: 0 }}>{s.textDecoration === 'underline' ? 'subrayado' : s.textDecoration}</dd>
              </div>
            )}
          </dl>
        </div>
        <p data-solo-visual="" className={cssClass(s.name)} style={{ marginBlockEnd: 0, color: v('Color/text/body/black') }}>
          {sample}
        </p>
      </section>
    ))}
  </div>
);

type ScaleKind = 'size' | 'spacing' | 'radius' | 'border';

/** Escala de medidas: `Size/` (Primitive) o `sizes/spacing|radius|borders/` (Alias). */
export const SizeScale = ({ prefix, kind }: { prefix: string; kind: ScaleKind }) => {
  const rows = prefix.startsWith('Size/') ? primitives(prefix) : aliases(prefix);
  return (
    <div style={{ display: 'grid', gap: gap('12'), marginBlockEnd: gap('32') }}>
      {rows.map((t) => {
        const px = Number(resolve(t.name));
        const ref = typeof t.value === 'string' && t.value.startsWith('{') ? refName(t.value) : null;
        return (
          <div
            key={t.name}
            style={{
              display: 'grid',
              gridTemplateColumns: `${v('Size/200')} 1fr`,
              alignItems: 'center',
              gap: gap('16'),
            }}
          >
            <div className="body-xxs" style={{ margin: 0 }}>
              <strong>{t.name}</strong> · {px}px
              <br />
              <Code>{cssVar(t.name)}</Code>
              {ref && <> → {ref}</>}
            </div>
            <ScalePreview kind={kind} token={t.name} />
          </div>
        );
      })}
    </div>
  );
};

const ScalePreview = ({ kind, token }: { kind: ScaleKind; token: string }) => {
  const box: CSSProperties = {
    blockSize: v('Size/52'),
    inlineSize: v('Size/90'),
    background: v('Color/surface/background/primary light'),
  };
  if (kind === 'radius')
    return <span aria-hidden style={{ ...box, borderRadius: v(token), border: `${v('sizes/borders/2')} solid ${v('Color/borders/default/primary')}` }} />;
  if (kind === 'border')
    return <span aria-hidden style={{ ...box, border: `${v(token)} solid ${v('Color/borders/default/black')}` }} />;
  return (
    <span
      aria-hidden
      style={{
        display: 'block',
        blockSize: v('Size/16'),
        inlineSize: v(token),
        background: v('Color/surface/background/primary dark'),
        borderRadius: v('sizes/radius/4'),
      }}
    />
  );
};

/** Ejemplo del anillo de foco con los tokens actuales. */
export const FocusExample = () => (
  <button
    data-solo-visual=""
    type="button"
    className="button"
    style={{
      marginBlockEnd: gap('32'),
      paddingBlock: gap('12'),
      paddingInline: gap('24'),
      border: 'none',
      borderRadius: v('sizes/radius/200'),
      background: v('Color/surface/button/on-button'),
      color: v('Color/text/button/on-button-default-light'),
      outline: `${v('sizes/borders/2')} solid ${v('Color/borders/button/on-button-focus')}`,
      outlineOffset: v('sizes/spacing/2'),
    }}
  >
    Suscríbete
  </button>
);

/** Estilos de efecto (sombras): cada uno aplicado a una caja, con las variables Alias de las que sale. */
export const ShadowList = () => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: `repeat(auto-fill, minmax(${v('Size/200')}, 1fr))`,
      gap: gap('32'),
      marginBlockEnd: gap('32'),
    }}
  >
    {tokens.effectStyles.map((s) => (
      <figure key={s.name} style={{ margin: 0 }}>
        <span
          aria-hidden
          style={{
            display: 'block',
            blockSize: v('Size/90'),
            background: v('Color/surface/background/neutral'),
            border,
            borderRadius: v('sizes/radius/8'),
            boxShadow: v(s.name),
          }}
        />
        <figcaption className="body-xxs" style={{ margin: 0, paddingBlockStart: gap('12') }}>
          <strong>{s.name}</strong> · {s.type === 'innerShadow' ? 'interior' : 'exterior'}
          <br />
          <Code>{cssVar(s.name)}</Code>
          <dl style={{ margin: 0, paddingBlockStart: gap('4') }}>
            {(
              [
                ['x', s.offsetX],
                ['y', s.offsetY],
                ['Desenfoque', s.blur],
                ['Color', s.color],
              ] as const
            ).map(([label, ref]) => (
              <div key={label}>
                <dt style={{ display: 'inline' }}>{label}: </dt>
                <dd style={{ display: 'inline', margin: 0 }}>
                  <Code wrap>{refName(ref)}</Code> · {String(resolve(refName(ref)))}
                </dd>
              </div>
            ))}
          </dl>
        </figcaption>
      </figure>
    ))}
  </div>
);
