#!/usr/bin/env node
// Comprueba que el código solo usa tokens: ni colores ni medidas escritos a mano.
// Es la única fuente de la regla; la usan los hooks de Claude Code, el pre-commit de git,
// la GitHub Action, el build de Vercel y la skill codigo-nuevo-componente.
// En los .css pasa además Stylelint (stylelint.config.mjs) y junta sus errores con los suyos.
//
// Uso:
//   node scripts/check-tokens.mjs                  todos los ficheros del repo
//   node scripts/check-tokens.mjs <ruta>...        esos ficheros o carpetas
//   node scripts/check-tokens.mjs --staged         lo que está preparado para el commit (pre-commit)
//   node scripts/check-tokens.mjs --changed        lo cambiado respecto a HEAD, más lo nuevo
//   node scripts/check-tokens.mjs --hook pre       hook PreToolUse de Claude Code (lee JSON por stdin)
//   node scripts/check-tokens.mjs --hook stop      hook Stop de Claude Code (lee JSON por stdin)
//
// Sale con 1 si encuentra algo (2 en modo hook, que es lo que Claude Code entiende como «bloquear»).
// No hay excepciones: si hace falta un valor nuevo, se crea primero en Figma y se añade a tokens.json.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

// En modo hook, Claude Code manda por stdin un JSON con la carpeta de la sesión (`cwd`) y, al editar,
// el fichero (`tool_input.file_path`). $CLAUDE_PROJECT_DIR apunta a la carpeta principal del repo
// aunque la sesión trabaje en un worktree (.claude/worktrees/…), así que la carpeta que se revisa
// sale de ese JSON y no de dónde está este script.
const HOOK_INPUT = process.argv[2] === '--hook' ? readHookInput() : null;
const ROOT = projectRoot(HOOK_INPUT);

function readHookInput() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

/** Raíz del repo (o worktree) donde está el fichero editado o la sesión; si no, la de este script. */
function projectRoot(input) {
  const file = input?.tool_input?.file_path;
  const candidates = [file && dirname(resolve(input.cwd ?? '.', file)), input?.cwd];
  for (const dir of candidates) {
    if (!dir) continue;
    let start = dir;
    while (!existsSync(start) && dirname(start) !== start) start = dirname(start);
    try {
      const top = execFileSync('git', ['-C', start, 'rev-parse', '--show-toplevel'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
      if (top && existsSync(join(top, 'src/tokens/tokens.json'))) return resolve(top);
    } catch {
      // No es un repo git: se prueba el siguiente candidato.
    }
  }
  return SCRIPT_ROOT;
}
const tokens = JSON.parse(readFileSync(join(ROOT, 'src/tokens/tokens.json'), 'utf8'));

// ── Qué ficheros se revisan ──

const EXTENSIONS = new Set(['.css', '.scss', '.tsx', '.ts', '.jsx', '.js', '.mdx', '.html']);
// La capa de tokens es el único sitio donde viven los valores.
const EXEMPT_FILES = new Set([
  'src/tokens/tokens.json',
  'src/tokens/tokens.css',
  'src/tokens/tokens.ts',
  'src/tokens/fonts.css',
]);
const EXEMPT_DIRS = ['node_modules/', 'dist/', 'dist-ssr/', 'storybook-static/', 'coverage/', 'scripts/', '.git/'];

const rel = (file) => relative(ROOT, resolve(ROOT, file)).split(sep).join('/');

const isChecked = (file) => {
  const r = rel(file);
  if (!EXTENSIONS.has(extname(r))) return false;
  if (r.endsWith('.d.ts') || /(^|\/)[^/]*\.config\.[cm]?[jt]s$/.test(r)) return false;
  if (EXEMPT_FILES.has(r)) return false;
  return !EXEMPT_DIRS.some((d) => r.startsWith(d) || r.includes('/' + d));
};

// ── Tokens conocidos (mismas reglas de nombres que scripts/build-tokens.mjs) ──

const cssVar = (figmaName) => '--' + figmaName.trim().toLowerCase().replace(/[\s/]+/g, '-');

const allTokens = [...tokens.primitive, ...tokens.alias, ...(tokens.effectStyles ?? [])];
const KNOWN_VARS = new Set(allTokens.map((t) => cssVar(t.name)));
const FIGMA_NAMES = new Set(allTokens.map((t) => t.name));

// Para sugerir el token: valor del Primitive → Alias que apuntan a él.
const aliasesOf = new Map();
for (const a of tokens.alias) {
  const target = a.value.slice(1, -1);
  if (!aliasesOf.has(target)) aliasesOf.set(target, []);
  aliasesOf.get(target).push(a.name);
}
const suggestFor = (predicate) => {
  const names = tokens.primitive.filter(predicate).flatMap((p) => aliasesOf.get(p.name) ?? []);
  if (!names.length) return '';
  const shown = names.slice(0, 4).map((n) => `var(${cssVar(n)})`).join(', ');
  return ` Tokens con ese valor: ${shown}${names.length > 4 ? '…' : ''}.`;
};
const suggestColor = (hex) => {
  const h = normalizeHex(hex);
  return h ? suggestFor((p) => p.type === 'color' && normalizeHex(p.value) === h) : '';
};
const suggestSize = (num, unit) => {
  const px = unit === 'px' ? Number(num) : unit === 'rem' ? Number(num) * 16 : NaN;
  return Number.isFinite(px) ? suggestFor((p) => p.type === 'size' && Number(p.value) === px) : '';
};
function normalizeHex(hex) {
  let h = String(hex).replace('#', '').toLowerCase();
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
  if (h.length === 8 && h.endsWith('ff')) h = h.slice(0, 6);
  return /^[0-9a-f]{6}([0-9a-f]{2})?$/.test(h) ? h : null;
}

// ── Patrones ──

const UNITS =
  'px|rem|em|ex|ch|ic|cap|lh|rlh|vh|vw|vi|vb|vmin|vmax|svh|svw|lvh|lvw|dvh|dvw|cqw|cqh|cqi|cqb|cqmin|cqmax|pt|pc|cm|mm|in|Q';
const RE_LENGTH = new RegExp(`(?<![\\w#.-])(-?\\d*\\.?\\d+)(${UNITS})(?![\\w-])`, 'g');
const RE_HEX = /(?<![\w&-])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;
const RE_COLOR_FN = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/gi;
const RE_FONT = /\b(Lato|Literata|Arial|Helvetica|Inter|Roboto|Georgia|Times New Roman|system-ui|sans-serif|serif|monospace)\b/g;
const RE_VAR = /var\(\s*(--[\w-]+)/g;
const RE_V_CALL = /\bv\(\s*(['"])([^'"`$]+)\1\s*\)/g;

// Colores con nombre de CSS (sin transparent ni currentColor, que se permiten).
const NAMED_COLORS = new Set(
  `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown
  burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan
  darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid
  darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet
  deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro
  ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki
  lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow
  lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray
  lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine
  mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise
  mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab
  orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru
  pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown
  seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan
  teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen`.split(/\s+/),
);
// Colores de sistema: solo tienen sentido (y solo se permiten) dentro de @media (forced-colors).
const SYSTEM_COLORS = new Set(
  `accentcolor accentcolortext activetext buttonborder buttonface buttontext canvas canvastext field
  fieldtext graytext highlight highlighttext linktext mark marktext selecteditem selecteditemtext visitedtext`.split(/\s+/),
);
const RE_WORD = /(?<![\w-])([a-zA-Z]+)(?![\w-])/g;

// Propiedades de medida en objetos de estilo de React: un número suelto ahí son píxeles.
const RE_JSX_LENGTH_PROP =
  /\b(padding\w*|margin\w*|gap|rowGap|columnGap|inset\w*|top|right|bottom|left|width|height|minWidth|maxWidth|minHeight|maxHeight|inlineSize|blockSize|minInlineSize|maxInlineSize|minBlockSize|maxBlockSize|borderRadius|border\w*Radius|border\w*Width|outlineWidth|outlineOffset|fontSize|letterSpacing|flexBasis|textIndent|scrollMargin\w*|scrollPadding\w*)\s*:\s*(-?\d*\.?\d+)(?![\w.%'"`])/g;

// ── Utilidades ──

/** Sustituye comentarios por espacios (conserva saltos de línea y posiciones). */
const blank = (s) => s.replace(/[^\n]/g, ' ');
const stripComments = (text, kind) => {
  let out = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (kind !== 'css') {
    out = out.replace(/(^|[^:'"`\\])(\/\/[^\n]*)/g, (_, pre, c) => pre + blank(c));
    out = out.replace(/<!--[\s\S]*?-->/g, blank);
  }
  return out;
};
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

/** Rangos de los bloques @media (forced-colors …) { … }. */
const forcedColorRanges = (text) => {
  const ranges = [];
  const re = /@media[^{]*forced-colors[^{]*\{/g;
  let m;
  while ((m = re.exec(text))) {
    let depth = 1;
    let i = re.lastIndex;
    for (; i < text.length && depth > 0; i++) {
      if (text[i] === '{') depth++;
      else if (text[i] === '}') depth--;
    }
    ranges.push([m.index, i]);
  }
  return ranges;
};
const inRanges = (ranges, i) => ranges.some(([a, b]) => i >= a && i < b);

/** Variables propias declaradas en el fichero (`--algo: …` o `'--algo': …`). */
const localVars = (text) => new Set([...text.matchAll(/(?:^|[\s{;'"])(--[\w-]+)['"]?\s*:/g)].map((m) => m[1]));

// ── Comprobación de un fichero ──

export function check(file, text, forceKind) {
  const ext = extname(file);
  const kind =
    forceKind ?? (ext === '.css' || ext === '.scss' ? 'css' : ext === '.mdx' ? 'mdx' : ext === '.html' ? 'html' : 'js');
  const problems = [];
  const add = (index, rule, detail = '') => {
    const line = lineAt(text, index);
    const source = text.split('\n')[line - 1].trim();
    problems.push({ file: rel(file), line, rule, detail, source });
  };

  let code = stripComments(text, kind);

  // En MDX el texto en prosa, las tablas y los bloques de código sin lenguaje de estilos son
  // documentación (pueden explicar que Color/Brown Rust/600 vale #8a5030). Se revisa el JSX y
  // los bloques ```css / ```tsx…, que son código que la gente copia.
  const extra = [];
  if (kind === 'mdx') {
    const FENCE = /^(```|~~~)([^\n]*)\n([\s\S]*?)^\1[^\n]*$/gm;
    // Los bloques ```css se revisan como CSS, conservando los números de línea.
    const cssOnly = blank(text).split('');
    for (const m of text.matchAll(FENCE)) {
      if (!/^(css|scss)\b/.test(m[2].trim())) continue;
      const start = m.index + m[1].length + m[2].length + 1;
      for (let i = start; i < start + m[3].length; i++) cssOnly[i] = text[i];
    }
    extra.push(...check(file, cssOnly.join(''), 'css').map((p) => ({ ...p, source: text.split('\n')[p.line - 1].trim() })));
    code = code.replace(FENCE, (block, _f, lang) => (/^(tsx|jsx|ts|js|html)\b/.test(lang.trim()) ? block : blank(block)));
    code = code
      .split('\n')
      .map((l) => (/[<{}]|^\s*(import|export)\b/.test(l) ? l : blank(l)))
      .join('\n');
  }

  const forced = forcedColorRanges(code);
  const own = localVars(code);
  // v('Color/borders/default/black') es un token, no un color con nombre: se valida aparte.
  const styleCode = code.replace(RE_V_CALL, blank);

  // Partes del código que son valores de estilo.
  const segments = [];
  if (kind === 'css') {
    // Declaraciones `propiedad: valor` (no selectores ni consultas @media).
    const re = /([-\w]+)\s*:\s*([^;{}]+?)\s*(?=;|\}|$)/g;
    let m;
    while ((m = re.exec(styleCode))) {
      const after = styleCode.slice(re.lastIndex).match(/^\s*(.)/);
      if (after && after[1] === '{') continue;
      segments.push({ prop: m[1].toLowerCase(), value: m[2], index: m.index + m[0].indexOf(m[2]) });
    }
  } else {
    // Cadenas de texto ('…', "…", `…`): ahí van los valores de estilo en JS/JSX.
    const re = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g;
    let m;
    while ((m = re.exec(styleCode))) {
      const before = styleCode.slice(Math.max(0, m.index - 60), m.index);
      const prop = (before.match(/([\w-]+)['"]?\s*[:=]\s*\{?\s*$/) || [])[1] || '';
      segments.push({ prop: prop.toLowerCase(), value: m[0].slice(1, -1), index: m.index + 1, string: true });
    }
    // Bloques <style> y atributos style="…" en HTML/MDX se cubren con las cadenas.
  }

  for (const { prop, value, index, string } of segments) {
    // Los nombres de variables (`--color-black-0`) no son valores escritos a mano.
    const v = value.replace(/--[\w-]+/g, (s) => ' '.repeat(s.length));
    const at = (i) => index + i;

    for (const m of v.matchAll(RE_HEX)) add(at(m.index), 'Color en hexadecimal', `«${m[0]}».${suggestColor(m[0])}`);
    for (const m of v.matchAll(RE_COLOR_FN)) add(at(m.index), 'Color escrito con una función', `«${m[1]}()».`);
    for (const m of v.matchAll(RE_LENGTH))
      add(at(m.index), 'Medida escrita a mano', `«${m[0]}».${suggestSize(m[1], m[2])}`);

    const looksLikeStyle =
      !string ||
      /color|background|border|outline|fill|stroke|shadow|caret|accent|decoration|column-rule|^$/.test(prop) ||
      /\b(solid|dashed|dotted|double)\b/.test(v);
    if (looksLikeStyle) {
      for (const m of v.matchAll(RE_WORD)) {
        const w = m[1].toLowerCase();
        if (string && prop === '' && v.trim().toLowerCase() !== w) continue; // texto suelto, no un valor
        if (NAMED_COLORS.has(w)) add(at(m.index), 'Color con nombre', `«${m[1]}». Usa un token Color/….`);
        else if (SYSTEM_COLORS.has(w) && !inRanges(forced, at(m.index)) && (!string || prop))
          add(at(m.index), 'Color de sistema fuera de @media (forced-colors)', `«${m[1]}».`);
      }
    }

    if (!string || /font/.test(prop)) {
      for (const m of v.matchAll(RE_FONT))
        add(at(m.index), 'Nombre de fuente', `«${m[0]}». Usa un estilo de texto (.body-xs…) o var(--type-font-family-…).`);
    }

    if (/^(box-shadow|text-shadow|boxshadow|textshadow)$/.test(prop) && !/^\s*(none|var\([^)]*\)(\s*,\s*var\([^)]*\))*)\s*$/.test(value))
      add(index, 'Sombra escrita a mano', 'Usa var(--shadow-…).');

    if (/^outline$/.test(prop) && /^\s*(none|0)\s*$/.test(value)) {
      const rawLine = text.split('\n')[lineAt(text, index) - 1];
      if (!/\/\*.+\*\//.test(rawLine))
        add(index, 'Foco quitado sin sustituto', 'Pon en la misma línea qué lo sustituye: outline: none; /* sustituido por … */');
    }
    if (/^text-overflow|^textoverflow$/.test(prop) && /ellipsis/.test(value))
      add(index, 'Texto truncado', 'El texto salta de línea; nunca se trunca.');
  }

  // Números sueltos en propiedades de medida de un objeto de estilo de React (React les pone px).
  if (kind !== 'css') {
    for (const m of styleCode.matchAll(RE_JSX_LENGTH_PROP)) {
      if (Number(m[2]) === 0) continue;
      add(m.index, 'Medida escrita a mano', `«${m[1]}: ${m[2]}» (React lo convierte en ${m[2]}px).${suggestSize(m[2], 'px')}`);
    }
  }

  // Tokens que no existen: impide inventarse --sizes-spacing-13 para saltarse la regla.
  for (const m of code.matchAll(RE_VAR)) {
    if (!KNOWN_VARS.has(m[1]) && !own.has(m[1]))
      add(m.index, 'Token que no existe', `«${m[1]}» no está en src/tokens/tokens.json.`);
  }
  for (const m of code.matchAll(RE_V_CALL)) {
    if (!FIGMA_NAMES.has(m[2])) add(m.index, 'Token que no existe', `v('${m[2]}'): no hay ninguna variable de Figma con ese nombre.`);
  }

  // Quita duplicados (una misma posición puede caer en dos patrones).
  const seen = new Set();
  return [...problems, ...extra].sort((a, b) => a.line - b.line).filter((p) => {
    const k = `${p.line}|${p.rule}|${p.detail}`;
    return seen.has(k) ? false : seen.add(k);
  });
}

// ── Stylelint (stylelint.config.mjs) para los .css ──

let stylelint;
const STYLELINT_EXT = new Set(['.css', '.scss']);

/** Pasa Stylelint por el CSS y devuelve sus errores con el mismo formato que check(). */
async function lintCss(file, text) {
  if (!STYLELINT_EXT.has(extname(file))) return [];
  const src = text.split('\n');
  try {
    stylelint ??= (await import('stylelint')).default;
  } catch {
    return [{ file: rel(file), line: 1, rule: 'Stylelint', detail: 'no está instalado: ejecuta npm install.', source: src[0].trim() }];
  }
  let results;
  try {
    ({ results } = await stylelint.lint({ code: text, codeFilename: resolve(ROOT, file), cwd: ROOT }));
  } catch (error) {
    return [{ file: rel(file), line: 1, rule: 'Stylelint', detail: `no se ha podido ejecutar: ${error.message}`, source: src[0].trim() }];
  }
  const result = results[0];
  if (!result || result.ignored) return [];
  return result.warnings
    .filter((w) => w.severity === 'error')
    .map((w) => ({
      file: rel(file),
      line: w.line,
      rule: 'Stylelint',
      detail: `${w.text.replace(/\s*\([\w/@-]+\)\s*$/, '')} (${w.rule})`,
      source: (src[w.line - 1] ?? '').trim(),
      stylelintRule: w.rule,
    }));
}

/** check() + Stylelint. Si los dos marcan la misma línea, se deja el mensaje con sugerencia de token
 *  y se anota qué reglas de Stylelint lo confirman. */
async function checkFull(file, text) {
  const own = check(file, text);
  const fromStylelint = await lintCss(file, text);
  const byLine = new Map();
  for (const p of fromStylelint) {
    if (!byLine.has(p.line)) byLine.set(p.line, new Set());
    byLine.get(p.line).add(p.stylelintRule);
  }
  const ownLines = new Set(own.map((p) => p.line));
  const tagged = own.map((p) =>
    byLine.has(p.line) ? { ...p, detail: `${p.detail} [Stylelint: ${[...byLine.get(p.line)].join(', ')}]` } : p,
  );
  const extra = fromStylelint.filter((p) => !ownLines.has(p.line)).map(({ stylelintRule: _r, ...p }) => p);
  return [...tagged, ...extra].sort((a, b) => a.line - b.line);
}

// ── Listas de ficheros ──

const git = (...args) => {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
};
const lines = (s) => s.split('\n').filter(Boolean);

const walk = (path) => {
  const abs = resolve(ROOT, path);
  if (!existsSync(abs)) return [];
  if (!statSync(abs).isDirectory()) return [abs];
  return readdirSync(abs, { withFileTypes: true }).flatMap((d) =>
    ['node_modules', '.git', 'storybook-static', 'dist'].includes(d.name) ? [] : walk(join(abs, d.name)),
  );
};

const changedFiles = () =>
  [...new Set([...lines(git('diff', '--name-only', 'HEAD')), ...lines(git('ls-files', '--others', '--exclude-standard'))])]
    .filter((f) => existsSync(join(ROOT, f)));

const readFile = (f) => readFileSync(resolve(ROOT, f), 'utf8');

// ── Salida ──

const format = (problems) =>
  problems
    .map((p) => `✗ ${p.file}:${p.line}  ${p.rule}: ${p.detail}\n    ${p.source}`)
    .join('\n');

const FOOTER =
  '\nSolo se usan tokens (AGENTS.md). Cambia cada valor por su variable de src/tokens/tokens.json.\n' +
  'Si el valor no existe como token, no lo escribas a mano: pregunta, porque primero hay que crearlo en Figma.';

const report = (problems, files) => {
  if (!problems.length) {
    console.log(`✓ Solo tokens (${files} fichero${files === 1 ? '' : 's'} revisado${files === 1 ? '' : 's'})`);
    return 0;
  }
  console.error(format(problems) + '\n' + FOOTER);
  return 1;
};

const checkMany = async (files, read = readFile) =>
  (await Promise.all(files.map((f) => checkFull(f, read(f))))).flat();

const runFiles = async (files, read = readFile) => {
  const list = [...new Set(files)].filter(isChecked);
  return report(await checkMany(list, read), list.length);
};

// ── Hooks de Claude Code ──


/** PreToolUse: calcula cómo quedaría el fichero y bloquea si la edición mete valores en crudo. */
async function hookPre() {
  const input = HOOK_INPUT;
  const { tool_name: tool, tool_input: args = {} } = input;
  const file = args.file_path;
  if (!file || !isChecked(file)) return 0;

  const before = existsSync(file) ? readFileSync(file, 'utf8') : '';
  let after;
  if (tool === 'Write') after = args.content ?? '';
  else {
    const edits = tool === 'MultiEdit' ? args.edits ?? [] : [args];
    after = before;
    for (const e of edits) {
      if (e.old_string === undefined || e.new_string === undefined) continue;
      if (e.old_string === '') after = e.new_string;
      else if (e.replace_all) after = after.split(e.old_string).join(e.new_string);
      else if (after.includes(e.old_string)) after = after.replace(e.old_string, () => e.new_string);
      else after += '\n' + e.new_string; // la edición fallará igual; al menos se revisa el texto nuevo
    }
  }

  // Solo cuenta lo que la edición añade; lo que ya estaba lo recoge el hook Stop o el pre-commit.
  const key = (p) => `${p.rule}|${p.detail}|${p.source}`;
  const old = new Map();
  for (const p of await checkFull(file, before)) old.set(key(p), (old.get(key(p)) ?? 0) + 1);
  const added = (await checkFull(file, after)).filter((p) => {
    const n = old.get(key(p)) ?? 0;
    if (n > 0) {
      old.set(key(p), n - 1);
      return false;
    }
    return true;
  });
  if (!added.length) return 0;
  console.error(`Edición bloqueada: ${rel(file)} tendría valores escritos a mano.\n${format(added)}\n${FOOTER}`);
  return 2;
}

/** Stop: antes de dar el turno por terminado, revisa todo lo cambiado (también lo escrito por Bash). */
async function hookStop() {
  const input = HOOK_INPUT;
  const files = changedFiles().filter(isChecked);
  const problems = await checkMany(files);
  if (!problems.length) return 0;
  const message = `Hay valores escritos a mano en ficheros cambiados.\n${format(problems)}\n${FOOTER}`;
  if (input.stop_hook_active) {
    // Ya se pidió corregirlo una vez en este turno: avisa sin bloquear para no entrar en bucle.
    // El pre-commit y la GitHub Action siguen impidiendo que entre en el repositorio.
    console.error(message);
    return 1;
  }
  console.error(`${message}\nCorrígelo antes de terminar.`);
  return 2;
}

// ── Entrada ──

const argv = process.argv.slice(2);
let code;
if (argv[0] === '--hook') code = await (argv[1] === 'stop' ? hookStop() : hookPre());
else if (argv[0] === '--staged') {
  const staged = lines(git('diff', '--cached', '--name-only', '--diff-filter=ACMR'));
  code = await runFiles(staged, (f) => git('show', `:${f}`));
} else if (argv[0] === '--changed') code = await runFiles(changedFiles());
else if (argv.length) code = await runFiles(argv.flatMap(walk));
else {
  // Sin git (p. ej. algunos builds de Vercel) se recorre la carpeta entera.
  const tracked = lines(git('ls-files', '--cached', '--others', '--exclude-standard'));
  code = await runFiles(tracked.length ? tracked : walk('.'));
}
process.exit(code);
