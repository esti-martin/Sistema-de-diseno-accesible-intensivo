#!/usr/bin/env node
// Avisa a los agentes de un proyecto de que la librería trae su documentación.
//
//   npx @esti-martin/autiblog-ds init           escribe o actualiza el aviso en AGENTS.md (y CLAUDE.md lo carga)
//   npx @esti-martin/autiblog-ds init --check   no escribe: sale con 1 si falta o está desactualizado
//
// Solo toca lo que hay entre sus dos marcas. No necesita ninguna dependencia.
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAQUETE = '@esti-martin/autiblog-ds';
const INICIO = '<!-- BEGIN:autiblog-ds -->';
const FIN = '<!-- END:autiblog-ds -->';
const COMANDO = `npx ${PAQUETE} init`;
const PROYECTO = process.cwd();

const salir = (mensaje) => {
  console.error(mensaje);
  process.exit(1);
};

/** Carpeta de la librería vista desde el proyecto: node_modules puede estar más arriba (monorepos). */
function carpetaDeLaLibreria() {
  for (let dir = PROYECTO; ; dir = dirname(dir)) {
    const candidata = join(dir, 'node_modules', PAQUETE);
    if (existsSync(join(candidata, 'dist/docs/index.md'))) return relative(PROYECTO, candidata).split(sep).join('/');
    if (dirname(dir) === dir) break;
  }
  return salir(`No encuentro ${PAQUETE} instalada en este proyecto. Instálala y vuelve a ejecutar: ${COMANDO}`);
}

function bloque(carpeta) {
  const indice = readFileSync(join(PROYECTO, carpeta, 'dist/docs/index.md'), 'utf8');
  const componentes = [...indice.matchAll(/^- \[(\w+)\]\(\.\/\1\.md\)/gm)].map((m) => m[1]);
  return `${INICIO}
## Sistema de diseño Autiblog

La interfaz de este proyecto usa \`${PAQUETE}\`. Su documentación viene con la librería, en \`${carpeta}/dist/docs/\`, y es la de la versión instalada: fíate de ella antes que de lo que recuerdes.

- **Antes de usar una componente, lee su página**, \`${carpeta}/dist/docs/<Componente>.md\`: cuándo usarla, propiedades, ejemplos y accesibilidad.
- Componentes: ${componentes.join(', ')}. Úsalas antes de crear otras. Para montar la librería y ver qué hace cada una: \`${carpeta}/dist/docs/index.md\`.
- **Solo tokens**: ni colores, ni medidas, ni fuentes escritos a mano. Están en \`${carpeta}/dist/docs/fundamentos/\` (Roles, Medidas y Tipografia).

Este bloque lo escribe \`${COMANDO}\`; no lo edites a mano.
${FIN}`;
}

const leer = (archivo) => (existsSync(join(PROYECTO, archivo)) ? readFileSync(join(PROYECTO, archivo), 'utf8') : null);

/** AGENTS.md con el bloque puesto: en su sitio si ya estaba, o al final. */
function conBloque(actual, nuevo) {
  if (!actual?.trim()) return `${nuevo}\n`;
  const desde = actual.indexOf(INICIO);
  const hasta = actual.indexOf(FIN);
  if (desde < 0 && hasta < 0) return `${actual.trimEnd()}\n\n${nuevo}\n`;
  if (desde < 0 || hasta < desde) salir(`AGENTS.md tiene una sola de las marcas ${INICIO} y ${FIN}, o están al revés. Corrígelo y repite: ${COMANDO}`);
  return actual.slice(0, desde) + nuevo + actual.slice(hasta + FIN.length);
}

/** Claude Code lee CLAUDE.md: basta con que cargue AGENTS.md. */
function conImportacion(actual) {
  if (!actual?.trim()) return '@AGENTS.md\n';
  if (/(^|\s)@(\.\/)?AGENTS\.md(?=\s|$)/m.test(actual)) return actual;
  return `@AGENTS.md\n\n${actual}`;
}

const [orden, ...opciones] = process.argv.slice(2);
if (orden !== 'init' || opciones.some((o) => o !== '--check')) {
  salir(`Uso:\n  ${COMANDO}           añade a AGENTS.md el aviso de que la librería trae su documentación\n  ${COMANDO} --check   comprueba que el aviso está al día`);
}

// Si CLAUDE.md es un enlace a AGENTS.md (o al revés), son el mismo archivo: no hay nada que importar.
const real = (archivo) => (existsSync(join(PROYECTO, archivo)) ? realpathSync(join(PROYECTO, archivo)) : null);
const mismoArchivo = real('CLAUDE.md') !== null && real('CLAUDE.md') === real('AGENTS.md');

const agentes = leer('AGENTS.md');
const claude = leer('CLAUDE.md');
const cambios = [['AGENTS.md', agentes, conBloque(agentes, bloque(carpetaDeLaLibreria()))]];
if (!mismoArchivo) cambios.push(['CLAUDE.md', claude, conImportacion(claude)]);
const pendientes = cambios.filter(([, antes, despues]) => antes !== despues);

if (opciones.includes('--check')) {
  if (pendientes.length) salir(`Desactualizado: ${pendientes.map(([a]) => a).join(' y ')}. Ejecuta: ${COMANDO}`);
  console.log('El aviso para agentes está al día.');
} else {
  for (const [archivo, , contenido] of pendientes) writeFileSync(join(PROYECTO, archivo), contenido);
  console.log(pendientes.length ? `Actualizado: ${pendientes.map(([a]) => a).join(' y ')}.` : 'Ya estaba al día.');
}
