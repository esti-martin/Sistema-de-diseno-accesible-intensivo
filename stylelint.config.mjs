// Stylelint: la regla «solo tokens» de AGENTS.md aplicada al CSS.
// Se ejecuta con `npm run lint:css` y, a través de scripts/check-tokens.mjs, en los hooks de
// Claude Code, el pre-commit, la GitHub Action y el build de Vercel.

import { fileURLToPath } from 'node:url';

/**
 * tokens.css con ruta absoluta, junto a este archivo. Con una ruta relativa, el plugin la resuelve
 * desde la carpeta del proceso: en un worktree, el hook de Claude Code corre desde el repo principal
 * y leía su tokens.css, que todavía no tiene los tokens nuevos de la rama.
 */
const TOKENS_CSS = fileURLToPath(new URL('src/tokens/tokens.css', import.meta.url));

/** Unidades de medida: ninguna se escribe a mano, todas salen de los tokens `sizes/…`. */
const LENGTH_UNITS = [
  'px', 'rem', 'em', 'ex', 'ch', 'ic', 'cap', 'lh', 'rlh',
  'vh', 'vw', 'vi', 'vb', 'vmin', 'vmax', 'svh', 'svw', 'lvh', 'lvw', 'dvh', 'dvw',
  'cqw', 'cqh', 'cqi', 'cqb', 'cqmin', 'cqmax', 'pt', 'pc', 'cm', 'mm', 'in', 'Q',
];

/** Valores permitidos sin token: no son colores ni medidas del sistema. */
const KEYWORDS = [
  '0', '/^-?\\d*\\.?\\d+%$/', 'none', 'auto', 'inherit', 'initial', 'unset', 'revert', 'revert-layer',
  'transparent', 'currentColor', 'currentcolor', 'fit-content', 'min-content', 'max-content',
];

/** Colores de sistema: solo se usan dentro de @media (forced-colors), y eso lo vigila check-tokens.mjs. */
const SYSTEM_COLORS =
  '/^(AccentColor|AccentColorText|ActiveText|ButtonBorder|ButtonFace|ButtonText|Canvas|CanvasText|Field|FieldText|GrayText|Highlight|HighlightText|LinkText|Mark|MarkText|SelectedItem|SelectedItemText|VisitedText)$/';

export default {
  plugins: ['stylelint-declaration-strict-value', 'stylelint-value-no-unknown-custom-properties'],
  // La capa de tokens es el único sitio donde viven los valores.
  ignoreFiles: [
    'src/tokens/tokens.css',
    'src/tokens/fonts.css',
    'node_modules/**',
    'dist/**',
    'storybook-static/**',
    'coverage/**',
  ],
  rules: {
    // ── Colores ──
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': [
      'rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color', 'color-mix', 'light-dark',
    ],

    // ── Medidas ── (los breakpoints de @media no admiten var(), así que se permiten ahí)
    'unit-disallowed-list': [
      LENGTH_UNITS,
      { ignoreMediaFeatureNames: Object.fromEntries(LENGTH_UNITS.map((u) => [u, ['/width$/', '/height$/']])) },
    ],

    // ── Propiedades que solo aceptan tokens (var(--…)) ──
    'scale-unlimited/declaration-strict-value': [
      [
        '/color$/', 'fill', 'stroke', 'background-color',
        '/^padding/', '/^margin/', 'gap', 'row-gap', 'column-gap',
        '/^border(-\\w+)*-(width|radius)$/', 'border-radius', '/^outline-(width|offset)$/',
        'font-family', 'font-size', 'line-height', 'box-shadow', 'text-shadow',
      ],
      {
        ignoreValues: { '': [...KEYWORDS, SYSTEM_COLORS] },
        message: 'Solo tokens (AGENTS.md): «${property}: ${value}» tiene que usar var(--…) de src/tokens/tokens.css.',
      },
    ],

    // ── Tokens que existen ── (impide inventarse var(--sizes-spacing-13))
    'csstools/value-no-unknown-custom-properties': [true, { importFrom: [TOKENS_CSS] }],
  },
};
