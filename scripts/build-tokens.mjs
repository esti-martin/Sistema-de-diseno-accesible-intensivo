// Genera src/tokens/tokens.css a partir de src/tokens/tokens.json.
// tokens.json es la copia en código de las variables y estilos de texto de Figma.
// Uso: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const tokens = JSON.parse(readFileSync(new URL('src/tokens/tokens.json', root), 'utf8'));

/** Nombre de Figma → variable CSS: `/` y espacios pasan a `-`, todo en minúsculas. */
export const cssVar = (figmaName) =>
  '--' + figmaName.trim().toLowerCase().replace(/[\s/]+/g, '-');

/** Nombre de estilo de texto de Figma → clase CSS. */
export const cssClass = (styleName) =>
  styleName.trim().toLowerCase().replace(/[\s/]+/g, '-');

// Traducción de los nombres de peso de Figma a CSS (no son medidas, son la escala estándar).
const FONT_WEIGHTS = { Regular: 400, SemiBold: 600, Bold: 700 };
// Familias genéricas de reserva mientras carga la fuente.
const FONT_FALLBACKS = { Literata: 'serif', Lato: 'sans-serif' };

const ref = (value) => {
  const match = /^\{(.+)\}$/.exec(value);
  if (!match) throw new Error(`Se esperaba una referencia {…}, llegó: ${value}`);
  return `var(${cssVar(match[1])})`;
};

const primitiveValue = ({ type, value }) => {
  switch (type) {
    case 'color':
      return value;
    case 'size':
      return value === 0 ? '0' : `${value}px`;
    case 'fontFamily':
      return `'${value}', ${FONT_FALLBACKS[value] ?? 'sans-serif'}`;
    case 'fontWeight':
      if (!(value in FONT_WEIGHTS)) throw new Error(`Peso desconocido: ${value}`);
      return String(FONT_WEIGHTS[value]);
    default:
      throw new Error(`Tipo desconocido: ${type}`);
  }
};

const known = new Set(tokens.primitive.map((t) => t.name));
for (const t of tokens.alias) {
  const target = t.value.slice(1, -1);
  if (!known.has(target)) throw new Error(`${t.name} apunta a ${target}, que no existe en Primitive`);
}

// Estilos de efecto de Figma (sombras) → variable CSS `--shadow-…` lista para `box-shadow`.
// Cada parte apunta a una variable Alias, igual que en Figma.
const SHADOW_TYPES = { dropShadow: '', innerShadow: 'inset ' };
const knownAlias = new Set(tokens.alias.map((t) => t.name));
const effectStyles = tokens.effectStyles ?? [];
for (const s of effectStyles) {
  if (!(s.type in SHADOW_TYPES)) throw new Error(`${s.name}: tipo de efecto desconocido ${s.type}`);
  for (const key of ['color', 'offsetX', 'offsetY', 'blur']) {
    const target = s[key].slice(1, -1);
    if (!knownAlias.has(target)) throw new Error(`${s.name}.${key} apunta a ${target}, que no existe en Alias`);
  }
}
const shadowValue = (s) =>
  `${SHADOW_TYPES[s.type]}${ref(s.offsetX)} ${ref(s.offsetY)} ${ref(s.blur)} ${ref(s.color)}`;

const lines = [
  '/* ARCHIVO GENERADO por scripts/build-tokens.mjs a partir de src/tokens/tokens.json.',
  ' * No lo edites a mano: cambia Figma, actualiza tokens.json y ejecuta `npm run tokens`. */',
  '',
  ':root {',
  '  /* ── Primitive (paleta y escala) ── */',
  ...tokens.primitive.map((t) => `  ${cssVar(t.name)}: ${primitiveValue(t)};`),
  '',
  '  /* ── Alias (roles) ── */',
  ...tokens.alias.map((t) => `  ${cssVar(t.name)}: ${ref(t.value)};`),
  '',
  '  /* ── Estilos de efecto (sombras) ── */',
  ...effectStyles.map((s) => `  ${cssVar(s.name)}: ${shadowValue(s)};`),
  '}',
  '',
  '/* ── Estilos de texto ── */',
];

for (const s of tokens.textStyles) {
  lines.push(
    `.${cssClass(s.name)} {`,
    `  font-family: ${ref(s.fontFamily)};`,
    `  font-weight: ${ref(s.fontWeight)};`,
    `  font-size: ${ref(s.fontSize)};`,
    `  line-height: ${ref(s.lineHeight)};`,
    `  margin-block: 0 ${ref(s.paragraphSpacing)};`,
    ...(s.textDecoration ? [`  text-decoration: ${s.textDecoration};`] : []),
    '}',
    '',
  );
}

const outFile = new URL('src/tokens/tokens.css', root);
writeFileSync(outFile, lines.join('\n'));
console.log(
  `tokens.css: ${tokens.primitive.length} Primitive, ${tokens.alias.length} Alias, ${tokens.textStyles.length} estilos de texto, ${effectStyles.length} sombras → ${fileURLToPath(outFile)}`,
);
