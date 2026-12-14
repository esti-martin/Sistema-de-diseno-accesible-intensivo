// Acceso tipado a tokens.json para la documentación y los componentes.
// Las mismas reglas de nombres que scripts/build-tokens.mjs.
import tokensJson from './tokens.json';

export type Primitive = {
  name: string;
  type: 'color' | 'size' | 'fontFamily' | 'fontWeight';
  value: string | number;
};
export type Alias = { name: string; type: 'color' | 'size'; value: string };
export type TextStyle = {
  name: string;
  fontFamily: string;
  fontWeight: string;
  fontSize: string;
  lineHeight: string;
  paragraphSpacing: string;
  textDecoration?: string;
};

/** Estilo de efecto de Figma (sombra). Cada parte es una referencia `{…}` a un Alias. */
export type EffectStyle = {
  name: string;
  type: 'dropShadow' | 'innerShadow';
  color: string;
  offsetX: string;
  offsetY: string;
  blur: string;
};

export const tokens = tokensJson as {
  figma: string;
  primitive: Primitive[];
  alias: Alias[];
  textStyles: TextStyle[];
  effectStyles: EffectStyle[];
};

export const figmaUrl = tokens.figma;

/** Nombre de Figma → variable CSS (`--…`). */
export const cssVar = (figmaName: string) =>
  '--' + figmaName.trim().toLowerCase().replace(/[\s/]+/g, '-');

/** Nombre de Figma → `var(--…)`, para usarlo en estilos. */
export const v = (figmaName: string) => `var(${cssVar(figmaName)})`;

/** Nombre de estilo de texto de Figma → clase CSS. */
export const cssClass = (styleName: string) =>
  styleName.trim().toLowerCase().replace(/[\s/]+/g, '-');

const byName = new Map<string, Primitive | Alias>(
  [...tokens.primitive, ...tokens.alias].map((t) => [t.name, t]),
);

/** `{Color/Black/0}` → `Color/Black/0` */
export const refName = (value: string) => value.replace(/^\{|\}$/g, '');

/** Sigue las referencias hasta el Primitive. */
export const toPrimitive = (name: string): Primitive => {
  const token = byName.get(name);
  if (!token) throw new Error(`Token desconocido: ${name}`);
  if (token.type === 'color' || token.type === 'size') {
    const value = String(token.value);
    if (value.startsWith('{')) return toPrimitive(refName(value));
  }
  return token as Primitive;
};

export const resolve = (name: string) => toPrimitive(name).value;

export const primitives = (prefix: string) =>
  tokens.primitive.filter((t) => t.name.startsWith(prefix));

export const aliases = (prefix: string) =>
  tokens.alias.filter((t) => t.name.startsWith(prefix));

/** Último tramo del nombre de Figma (`Color/Brown Rust/500` → `500`). */
export const leaf = (name: string) => name.split('/').at(-1) ?? name;

/** Familias de la paleta, en el orden de Figma (`Brown Rust`, `Black`…). */
export const colorFamilies = [
  ...new Set(primitives('Color/').map((t) => t.name.split('/')[1])),
];

// ── Contraste WCAG 2.x ──
const channel = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return (
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255)
  );
};
export const contrast = (a: string, b: string) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
