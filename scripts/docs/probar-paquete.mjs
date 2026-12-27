#!/usr/bin/env node
// Prueba el paquete tal como lo recibe otro proyecto: lo empaqueta, lo pone en un proyecto vacío (temporal) y comprueba
// que trae la documentación, que `init` funciona y que los ejemplos de las historias compilan.
//
// Uso: npm run test:docs   (después de `npm run build:lib`)
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const PAQUETE = '@esti-martin/autiblog-ds';
const proyecto = mkdtempSync(join(tmpdir(), 'autiblog-ds-'));
const instalada = join(proyecto, 'node_modules', PAQUETE);
const docs = join(instalada, 'dist/docs');

const init = (donde, ...opciones) =>
  spawnSync(process.execPath, [join(instalada, 'bin/autiblog-ds.mjs'), 'init', ...opciones], { cwd: donde, encoding: 'utf8' });
const leer = (...ruta) => readFileSync(join(...ruta), 'utf8');

try {
  // Instalar.
  const [{ filename }] = JSON.parse(
    execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', proyecto], { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }),
  );
  mkdirSync(instalada, { recursive: true });
  execFileSync('tar', ['-xzf', join(proyecto, filename), '-C', instalada, '--strip-components=1']);
  for (const p of ['react', 'react-dom', '@types', 'csstype']) symlinkSync(join(RAIZ, 'node_modules', p), join(proyecto, 'node_modules', p));

  // Trae una página por componente.
  const componentes = [...leer(RAIZ, 'src/index.ts').matchAll(/components\/(\w+)'/g)].map((m) => m[1]);
  for (const c of componentes) assert.ok(existsSync(join(docs, `${c}.md`)), `Falta la página de ${c}`);

  // init en un proyecto sin nada, dos veces.
  assert.equal(init(proyecto, '--check').status, 1, '--check tiene que fallar si falta el aviso');
  assert.ok(!existsSync(join(proyecto, 'AGENTS.md')), '--check no puede escribir');
  assert.equal(init(proyecto).status, 0);
  const primero = leer(proyecto, 'AGENTS.md');
  assert.equal(init(proyecto).status, 0);
  assert.equal(leer(proyecto, 'AGENTS.md'), primero, 'init no puede duplicar el aviso');
  assert.equal(leer(proyecto, 'CLAUDE.md'), '@AGENTS.md\n');
  assert.equal(init(proyecto, '--check').status, 0);
  for (const c of componentes) assert.match(primero, new RegExp(`\\b${c}\\b`));
  for (const [, ruta] of primero.matchAll(/`(node_modules\/[^`<]+)`/g)) assert.ok(existsSync(join(proyecto, ruta)), `El aviso apunta a ${ruta}, que no existe`);

  // init conserva lo que ya había, y dentro de un monorepo encuentra la librería más arriba.
  const app = join(proyecto, 'apps/web');
  mkdirSync(app, { recursive: true });
  writeFileSync(join(app, 'AGENTS.md'), `# Mis reglas\n\n<!-- BEGIN:autiblog-ds -->\nviejo\n<!-- END:autiblog-ds -->\n\n## Más reglas\n`);
  writeFileSync(join(app, 'CLAUDE.md'), '# Lo mío\n');
  assert.equal(init(app).status, 0);
  const agentes = leer(app, 'AGENTS.md');
  assert.ok(agentes.startsWith('# Mis reglas\n\n<!-- BEGIN') && agentes.endsWith('END:autiblog-ds -->\n\n## Más reglas\n') && !agentes.includes('viejo'));
  assert.match(agentes, /`\.\.\/\.\.\/node_modules\/@esti-martin/);
  assert.equal(leer(app, 'CLAUDE.md'), '@AGENTS.md\n\n# Lo mío\n');

  // Una marca suelta no se arregla a ciegas.
  const roto = '# Reglas\n<!-- BEGIN:autiblog-ds -->\n';
  writeFileSync(join(app, 'AGENTS.md'), roto);
  assert.equal(init(app).status, 1);
  assert.equal(leer(app, 'AGENTS.md'), roto);

  // Los ejemplos de las historias compilan (los escritos a mano llevan huecos a propósito).
  const ejemplos = join(proyecto, 'ejemplos');
  mkdirSync(ejemplos);
  let total = 0;
  for (const pagina of readdirSync(docs).filter((f) => f.endsWith('.md'))) {
    const nombre = pagina.slice(0, -3);
    const md = leer(docs, pagina);
    const piezas = md.match(/## Piezas que usan los ejemplos\n[\s\S]*?```tsx\n([\s\S]*?)\n```/)?.[1];
    if (piezas) {
      const nombres = [...piezas.matchAll(/^(?:const|function) (\w+)/gm)].map((m) => m[1]);
      writeFileSync(join(ejemplos, `${nombre}.piezas.tsx`), `${piezas}\nexport { ${nombres.join(', ')} };\n`);
    }
    for (const [, codigo] of md.matchAll(/^Ejemplo «[^\n]+»:\n\n```tsx\n([\s\S]*?)\n```/gm)) {
      const conPiezas = codigo.replace(/^\/\/ (.+): en «Piezas.*$/m, `import { $1 } from './${nombre}.piezas';`);
      writeFileSync(join(ejemplos, `${nombre}.${++total}.tsx`), `${conPiezas}\nexport {};\n`);
    }
  }
  writeFileSync(
    join(proyecto, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: { strict: true, noEmit: true, skipLibCheck: true, target: 'es2023', lib: ['ES2023', 'DOM'], module: 'esnext', moduleResolution: 'bundler', jsx: 'react-jsx', types: [] },
      include: ['ejemplos'],
    }),
  );
  const tsc = spawnSync(join(RAIZ, 'node_modules/.bin/tsc'), ['-p', proyecto], { cwd: proyecto, encoding: 'utf8' });
  assert.equal(tsc.status, 0, `Hay ejemplos que no compilan en otro proyecto:\n${tsc.stdout}`);

  console.log(`El paquete funciona en un proyecto vacío: ${componentes.length} componentes documentadas y ${total} ejemplos que compilan.`);
} finally {
  rmSync(proyecto, { recursive: true, force: true });
}
