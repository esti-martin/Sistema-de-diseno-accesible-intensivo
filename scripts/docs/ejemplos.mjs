// Convierte el código de una historia de Storybook en un ejemplo que se puede copiar en otro proyecto:
// sin las utilidades de prueba, con sus importaciones y con las piezas que usa (iconos, datos, estilos).
import ts from 'typescript';

const parse = (codigo, nombre = 'ejemplo.tsx') =>
  ts.createSourceFile(nombre, codigo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

// Nombres que da el navegador o TypeScript.
const GLOBALES = new Set(['Record', 'Partial', 'Pick', 'Omit', 'undefined', 'console', 'document', 'window', 'Math', 'String', 'Number', 'Array', 'Object', 'JSON', 'Date', 'setTimeout', 'clearTimeout', 'const', 'FormData', 'Boolean', 'Promise', 'HTMLElement', 'HTMLInputElement', 'HTMLAnchorElement', 'HTMLButtonElement', 'HTMLFormElement', 'HTMLDivElement', 'requestAnimationFrame', 'isNaN', 'parseFloat']);

/** Nombres que se usan en un trozo de código sin que él mismo los declare. */
export function nombresLibres(codigo) {
  const usados = new Set();
  const declarados = new Set();
  const declarar = (n) => {
    if (ts.isIdentifier(n)) declarados.add(n.text);
    else n.elements?.forEach((e) => e.name && declarar(e.name));
  };
  const visitar = (n) => {
    if ((ts.isVariableDeclaration(n) || ts.isParameter(n)) && n.name) declarar(n.name);
    if ((ts.isFunctionDeclaration(n) || ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n) || ts.isImportSpecifier(n)) && n.name) declarados.add(n.name.text);
    if (ts.isImportClause(n) && n.name) declarados.add(n.name.text);
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const esPropiedad =
        (ts.isPropertyAccessExpression(p) && p.name === n) ||
        (ts.isPropertyAssignment(p) && p.name === n) ||
        (ts.isPropertySignature(p) && p.name === n) ||
        (ts.isBindingElement(p) && p.propertyName === n) ||
        (ts.isQualifiedName(p) && p.right === n) ||
        (ts.isImportSpecifier(p) && p.propertyName === n) ||
        ts.isJsxAttribute(p) ||
        ts.isJsxNamespacedName(p) ||
        ((ts.isJsxOpeningElement(p) || ts.isJsxClosingElement(p) || ts.isJsxSelfClosingElement(p)) && /^[a-z]/.test(n.text));
      if (!esPropiedad) usados.add(n.text);
    }
    ts.forEachChild(n, visitar);
  };
  visitar(parse(codigo));
  return [...usados].filter((n) => !declarados.has(n) && !GLOBALES.has(n));
}

/** Lo que un archivo de historias declara o importa en su primer nivel, sin las historias. */
function piezasDe(fuente) {
  const sf = parse(fuente);
  const locales = new Map();
  const importadas = new Map();
  for (const s of sf.statements) {
    if (ts.isImportDeclaration(s)) {
      const de = s.moduleSpecifier.text;
      const c = s.importClause;
      if (c?.name) importadas.set(c.name.text, { de, porDefecto: true });
      for (const e of c?.namedBindings?.elements ?? []) {
        importadas.set(e.name.text, { de, tipo: Boolean(c.isTypeOnly || e.isTypeOnly) });
      }
    } else if (ts.isVariableStatement(s)) {
      for (const d of s.declarationList.declarations) {
        if (ts.isIdentifier(d.name) && !/^\s*(preview\.meta|meta\.story)/.test(d.initializer?.getText(sf) ?? '')) {
          locales.set(d.name.text, s.getText(sf).replace(/^export /, ''));
        }
      }
    } else if ((ts.isFunctionDeclaration(s) || ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) && s.name) {
      locales.set(s.name.text, s.getText(sf).replace(/^export /, ''));
    }
  }
  return { locales, importadas };
}

/**
 * Quita los espías de Storybook (`onClick={fn(…)}`): en los enlaces además impiden navegar, y nadie debe
 * copiar eso. Fuera de un atributo se queda la función que envuelven. Cambia `v('sizes/…')` por su variable CSS.
 */
export function limpiar(codigo, cssVar) {
  const cambios = [];
  const sf = parse(codigo);
  const esEspia = (n) => n && ts.isCallExpression(n) && n.expression.getText(sf) === 'fn';
  const visitar = (n) => {
    if (ts.isJsxAttribute(n) && esEspia(n.initializer?.expression)) {
      cambios.push([n.getFullStart(), n.getEnd(), '']);
      return;
    }
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
      if (n.expression.text === 'fn') {
        cambios.push([n.getStart(sf), n.getEnd(), n.arguments[0]?.getText(sf) ?? '() => {}']);
        return;
      }
      if (n.expression.text === 'v' && ts.isStringLiteral(n.arguments[0])) {
        cambios.push([n.getStart(sf), n.getEnd(), `'var(${cssVar(n.arguments[0].text)})'`]);
        return;
      }
    }
    ts.forEachChild(n, visitar);
  };
  visitar(sf);
  return cambios.reverse().reduce((texto, [a, b, nuevo]) => texto.slice(0, a) + nuevo + texto.slice(b), codigo);
}

/**
 * Lo que necesita un trozo de código para funcionar: sus importaciones y las piezas del archivo de historias
 * (con las piezas que estas usan a su vez).
 * `publicos`: lo que exporta la librería. `soloComponentes`: en los ejemplos escritos a mano solo se
 * buscan componentes, porque el resto (`guardar`, `enviar`…) lo pone quien los copia.
 */
export function resolver(codigo, fuente, { paquete, publicos, cssVar, soloComponentes = false }) {
  const { locales, importadas } = piezasDe(fuente);
  const piezas = new Map();
  const imports = new Map();
  const problemas = [];
  const importar = (de, nombre) => imports.set(de, (imports.get(de) ?? new Set()).add(nombre));

  const buscar = (trozo, filtrar, directo) => {
    for (const nombre of nombresLibres(trozo)) {
      if (filtrar && !/^[A-Z][a-z]/.test(nombre)) continue;
      if (piezas.has(nombre)) continue;
      const importada = importadas.get(nombre);
      if (publicos.has(nombre)) directo && importar(paquete, nombre);
      else if (locales.has(nombre)) {
        const pieza = limpiar(locales.get(nombre), cssVar);
        piezas.set(nombre, null);
        buscar(pieza, false, false);
        piezas.delete(nombre);
        piezas.set(nombre, pieza); // detrás de las piezas que necesita
      } else if (importada?.de === 'react') directo && importar('react', `${importada.tipo ? 'type ' : ''}${nombre}`);
      else if (importada?.porDefecto && /\.(png|svg|jpe?g|webp)$/.test(importada.de)) {
        piezas.set(nombre, `const ${nombre} = '/${importada.de.split('/').at(-1)}'; // cámbiala por la ruta de tu imagen`);
      } else problemas.push(nombre);
    }
  };
  buscar(codigo, soloComponentes, true);
  return {
    imports: [...imports].map(([de, n]) => `import { ${[...n].sort().join(', ')} } from '${de}';`),
    piezas,
    problemas,
  };
}
