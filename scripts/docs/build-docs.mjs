#!/usr/bin/env node
// Genera la documentación que viaja dentro de la librería (dist/docs), para los agentes de otros proyectos.
// No se escribe a mano: sale de las páginas .mdx de Storybook, del README y del CHANGELOG.
//
// Uso: npm run build:docs   (después de construir la librería; `npm run build:lib` ya lo incluye)
//
// Falla, y por tanto la librería no se publica, si una componente no tiene página, si algo no se puede
// convertir a texto, si a un ejemplo le falta una pieza o si hay un enlace roto.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import mdx from '@mdx-js/rollup';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import rehypeParse from 'rehype-parse';
import rehypeRemark from 'rehype-remark';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { storyNameFromExport, toId } from 'storybook/internal/csf';
import { unified } from 'unified';
import { createServer } from 'vite';
import { limpiar, resolver } from './ejemplos.mjs';

const RAIZ = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const SALIDA = join(RAIZ, 'dist/docs');
const TIPOS = join(RAIZ, 'dist/types');
const leer = (ruta) => readFileSync(join(RAIZ, ruta), 'utf8');
const { name: PAQUETE, version: VERSION } = JSON.parse(leer('package.json'));

const errores = [];
const error = (pagina, mensaje) => errores.push(`${pagina}: ${mensaje}`);

// ── Qué se documenta ──

const COMPONENTES = [...leer('src/index.ts').matchAll(/from '\.\/components\/(\w+)'/g)].map((m) => m[1]);
/** Todo lo que se puede importar de la librería (componentes y tipos). */
const PUBLICOS = new Set(
  COMPONENTES.flatMap((c) =>
    [...leer(`src/components/${c}/index.ts`).matchAll(/export (?:type )?\{([^}]+)\}/g)].flatMap((m) =>
      m[1].split(',').map((n) => n.trim()),
    ),
  ),
);
/** Mismo orden que en el menú de Storybook; una página nueva sin orden va al final. */
const ORDEN = ['Introduccion', 'Paleta', 'Roles', 'Tipografia', 'Medidas'];
const puesto = (n) => (ORDEN.includes(n) ? ORDEN.indexOf(n) : ORDEN.length);
const FUNDAMENTOS = readdirSync(join(RAIZ, 'src/foundations'))
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => f.slice(0, -4))
  .sort((a, b) => puesto(a) - puesto(b));

const PAGINAS = [
  ...COMPONENTES.map((c) => ({ nombre: c, mdx: `src/components/${c}/${c}.mdx`, md: `${c}.md`, titulo: `Componentes/${c}`, componente: true })),
  ...FUNDAMENTOS.map((f) => ({ nombre: f, mdx: `src/foundations/${f}.mdx`, md: `fundamentos/${f}.md`, componente: false })),
].filter((p) => {
  if (existsSync(join(RAIZ, p.mdx))) return true;
  error(p.nombre, `no tiene página de documentación (${p.mdx}).`);
  return false;
});
for (const p of PAGINAS) p.titulo ??= leer(p.mdx).match(/<Meta title="([^"]+)"/)?.[1] ?? `Fundamentos/${p.nombre}`;
const porIdDeStorybook = new Map(PAGINAS.map((p) => [toId(p.titulo, 'Docs'), p]));

// ── Propiedades y ejemplos, tal como los entiende Storybook ──

const ejecutar = promisify(execFile);
const storybook = new Map();
async function leerStorybook(componente) {
  const id = toId(`Componentes/${componente}`, 'x').replace(/--x$/, '');
  const { stdout } = await ejecutar(
    join(RAIZ, 'node_modules/.bin/storybook'),
    ['tools', '--no-attach', '--json', 'docs', 'show', '--id', id],
    { cwd: RAIZ, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, STORYBOOK_DISABLE_TELEMETRY: '1' } },
  );
  storybook.set(componente, JSON.parse(stdout.slice(stdout.indexOf('{'))).entry.component);
}

// ── Pintar las páginas .mdx ──

const servidor = await createServer({
  root: RAIZ,
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  resolve: { alias: { '@storybook/addon-docs/blocks': join(RAIZ, 'scripts/docs/bloques.tsx') } },
  plugins: [
    {
      // Las historias no se ejecutan: basta con saber a cuál apunta cada ejemplo.
      name: 'autiblog-historias',
      enforce: 'pre',
      resolveId(id, desde) {
        if (id.endsWith('.stories') && desde) return `\0historias:${resolve(dirname(desde), id)}.tsx`;
      },
      load(id) {
        if (!id.startsWith('\0historias:')) return;
        const archivo = id.slice('\0historias:'.length);
        const componente = archivo.match(/(\w+)\.stories\.tsx$/)[1];
        const nombres = [...readFileSync(archivo, 'utf8').matchAll(/export const (\w+) = \w+\.story\(/g)].map((m) => m[1]);
        return [
          `export const componente = ${JSON.stringify(componente)};`,
          ...nombres.map((h) => `export const ${h} = ${JSON.stringify({ componente, historia: h })};`),
        ].join('\n');
      },
    },
    { enforce: 'pre', ...mdx({ remarkPlugins: [remarkGfm] }) },
  ],
});
const { cssVar } = await servidor.ssrLoadModule('/src/tokens/tokens.ts');
const opciones = { paquete: PAQUETE, publicos: PUBLICOS, cssVar };

// ── De HTML a Markdown ──

const texto = (n) => (n.type === 'text' ? n.value : (n.children ?? []).map(texto).join(''));
const esElemento = (n, ...nombres) => n.type === 'element' && nombres.includes(n.tagName);
const buscarTodos = (n, nombre, r = []) => {
  if (esElemento(n, nombre)) r.push(n);
  n.children?.forEach((h) => buscarTodos(h, nombre, r));
  return r;
};

/** Quita lo que solo se ve y adapta lo que Markdown no tiene. */
const adaptarHtml = () => (arbol) => {
  const visitar = (n) => {
    if (!n.children) return;
    n.children = n.children
      .filter((h) => {
        const p = h.properties ?? {};
        return !(p.ariaHidden === 'true' || p.ariaHidden === true || 'dataSoloVisual' in p || 'dataSoloEquipo' in p);
      })
      .flatMap((h) => {
        // Las tablas no tienen título en Markdown: va delante.
        if (esElemento(h, 'table')) {
          const titulos = h.children.filter((x) => esElemento(x, 'caption'));
          h.children = h.children.filter((x) => !esElemento(x, 'caption'));
          return [
            ...titulos.map((c) => ({
              type: 'element',
              tagName: 'p',
              properties: {},
              children: [{ type: 'element', tagName: 'strong', properties: {}, children: c.children }],
            })),
            h,
          ];
        }
        // Lista de «término: valor»: una línea por pareja.
        if (esElemento(h, 'dl')) {
          const parejas = h.children.filter((x) => esElemento(x, 'div'));
          const enLinea = (x) => (esElemento(x, 'dt', 'dd') ? x.children : [x]);
          return [{ ...h, tagName: 'ul', children: parejas.map((x) => ({ ...x, tagName: 'li', children: x.children.flatMap(enLinea) })) }];
        }
        if (esElemento(h, 'br')) return [{ type: 'text', value: ' · ' }];
        if (esElemento(h, 'kbd')) return [{ ...h, tagName: 'code' }];
        return [h];
      });
    n.children.forEach(visitar);
    // Columnas vacías: eran muestras de color.
    if (esElemento(n, 'table')) {
      const filas = buscarTodos(n, 'tr');
      const cuerpo = filas.slice(1);
      for (let i = filas[0].children.length - 1; i >= 0 && cuerpo.length; i--) {
        if (cuerpo.every((f) => !f.children[i] || !texto(f.children[i]).trim())) filas.forEach((f) => f.children.splice(i, 1));
      }
    }
  };
  visitar(arbol);
};

/** Cambia los enlaces de Storybook por enlaces entre páginas y comprueba que no se ha perdido nada. */
const revisarMarkdown = (pagina) => () => (arbol) => {
  const visitar = (n) => {
    if (n.type === 'link') {
      const interno = n.url.match(/^\?path=\/docs\/(.+)$/);
      if (interno) {
        const destino = porIdDeStorybook.get(decodeURIComponent(interno[1]));
        if (destino) n.url = `${pagina.componente ? './' : '../'}${destino.md}`;
        else error(pagina.nombre, `enlace roto: ${n.url}`);
      } else if (!/^(https:|mailto:|#)/.test(n.url)) error(pagina.nombre, `enlace que solo funciona aquí: ${n.url}`);
    }
    if (n.type === 'html' || (n.type === 'text' && /\[object Object\]|\bundefined\b|\bNaN\b/.test(n.value))) {
      error(pagina.nombre, `algo no se ha podido convertir a texto: «${n.value.trim().slice(0, 80)}»`);
    }
    n.children?.forEach(visitar);
  };
  visitar(arbol);
  // Un apartado vacío suele ser un bloque que solo pinta algo visual.
  arbol.children.forEach((n, i) => {
    const sig = arbol.children[i + 1];
    if (n.type === 'heading' && (!sig || (sig.type === 'heading' && sig.depth <= n.depth))) {
      error(pagina.nombre, `el apartado «${texto(n)}» se queda vacío al pasarlo a texto.`);
    }
  });
};

const aMarkdown = async (html, pagina) =>
  String(
    await unified()
      .use(rehypeParse, { fragment: true })
      .use(adaptarHtml)
      .use(rehypeRemark)
      .use(revisarMarkdown(pagina))
      .use(remarkGfm, { tablePipeAlign: false })
      .use(remarkStringify, { bullet: '-', rule: '-', emphasis: '_' })
      .process(html),
  );

// ── Cada página ──

const PIEZAS = 'Piezas que usan los ejemplos';
const fuenteDe = (c) => leer(`src/components/${c}/${c}.stories.tsx`);

async function generar(pagina) {
  const vistos = new Map();
  const piezas = new Map();
  const apuntar = (r, donde) => {
    r.piezas.forEach((codigo, nombre) => piezas.set(nombre, codigo));
    if (r.problemas.length) error(pagina.nombre, `${donde} usa algo que no se explica: ${r.problemas.join(', ')}.`);
  };

  globalThis.__autiblogDocs = {
    ejemplo: ({ componente, historia }) => {
      const id = toId(`Componentes/${componente}`, storyNameFromExport(historia));
      const datos = storybook.get(componente).stories.find((s) => s.id === id);
      if (!datos?.snippet) throw new Error(`Storybook no da el código de la historia ${historia} (${id}).`);
      let codigo = limpiar(datos.snippet, cssVar);
      // El nombre de la historia puede coincidir con el de una componente (`Icon`, `Link`…): se compara sin él.
      const clave = codigo.replace(/^const \w+ = /, '');
      if (vistos.has(clave)) return { nombre: datos.name, codigo, igualQue: vistos.get(clave) };
      vistos.set(clave, datos.name);
      const r = resolver(codigo, fuenteDe(componente), opciones);
      apuntar(r, `el ejemplo «${datos.name}»`);
      const aviso = r.piezas.size ? `// ${[...r.piezas.keys()].join(', ')}: en «${PIEZAS}», al final de la página` : '';
      return { nombre: datos.name, codigo: [[...r.imports, aviso].filter(Boolean).join('\n'), codigo].filter(Boolean).join('\n\n') };
    },
    props: (componente) =>
      Object.values(storybook.get(componente).reactComponentMeta.props).map((p) => ({
        name: p.name,
        required: p.required,
        type: p.type.raw ?? p.type.name,
        // React describe en inglés algunos atributos; se queda lo que hemos escrito nosotros.
        description: (p.description ?? '').replace(/^(Defines|Identifies|Indicates) .*\n/, ''),
        defaultValue: p.defaultValue?.value ?? null,
      })),
  };

  const { default: Contenido } = await servidor.ssrLoadModule(`/${pagina.mdx}`);
  let md = await aMarkdown(renderToStaticMarkup(createElement(Contenido)), pagina);

  if (pagina.componente) {
    // Ejemplos escritos a mano: también pueden usar piezas de las historias, como los iconos.
    for (const [, codigo] of leer(pagina.mdx).matchAll(/^```tsx\n([\s\S]*?)^```/gm)) {
      if (/from '\.|storybook/.test(codigo)) error(pagina.nombre, 'un ejemplo importa algo que solo existe en este repositorio.');
      const { imports, ...r } = resolver(codigo, fuenteDe(pagina.nombre), { ...opciones, soloComponentes: true });
      // Sin importaciones es un fragmento ilustrativo; con ellas, tiene que estar completo.
      if (/^import /m.test(codigo) && imports.length) error(pagina.nombre, `a un ejemplo le falta esta importación: ${imports.join(' ')}`);
      apuntar(r, 'un ejemplo escrito a mano');
    }
    if (piezas.size) {
      const todas = [...piezas.values()].join('\n\n');
      const { imports } = resolver(todas, fuenteDe(pagina.nombre), opciones);
      md += `\n## ${PIEZAS}\n\nIconos, datos y estilos de muestra. No forman parte de la librería: cópialos o cámbialos por los tuyos.\n\n\`\`\`tsx\n${[imports.join('\n'), todas].filter(Boolean).join('\n\n')}\n\`\`\`\n`;
    }
    const tipos = `../types/components/${pagina.nombre}/${pagina.nombre}.d.ts`;
    if (!existsSync(join(SALIDA, tipos))) error(pagina.nombre, 'no se han generado sus tipos.');
    md += `\n## Tipos exactos\n\n[${pagina.nombre}.d.ts](${tipos}): las propiedades tal como las comprueba TypeScript, con las combinaciones obligatorias.\n`;
  }
  return md.trim() + '\n';
}

// ── Índice: sale del README, de los principios y de la descripción de cada componente ──

const apartado = (md, titulo, nivel = 2) => {
  const lineas = md.split('\n');
  const desde = lineas.indexOf(`${'#'.repeat(nivel)} ${titulo}`);
  if (desde < 0) {
    error('Índice', `falta el apartado «${titulo}».`);
    return '';
  }
  const hasta = lineas.findIndex((l, i) => i > desde && new RegExp(`^#{1,${nivel}} `).test(l));
  return lineas.slice(desde + 1, hasta < 0 ? undefined : hasta).join('\n').trim();
};

const resumen = (c) => storybook.get(c).description.split('\n\n')[0].replace(/\s*\n\s*/g, ' ');

const indice = (introduccion) => `# ${PAQUETE} ${VERSION}

${JSON.parse(leer('package.json')).description} Esta documentación es la de la versión instalada.

**Antes de usar una componente, lee su página**: dice cuándo usarla, cuándo no, sus propiedades y qué necesita para ser accesible.

## Componentes

${COMPONENTES.map((c) => `- [${c}](./${c}.md): ${resumen(c)}`).join('\n')}

## Fundamentos

${PAGINAS.filter((p) => !p.componente)
  .map((p) => `- [${p.titulo.split('/').at(-1)}](./${p.md})`)
  .join('\n')}

## Principios

${apartado(introduccion, 'Principios')}

## Instalación

${apartado(leer('README.md'), 'Instalar la librería en otro proyecto')}

## Cambios entre versiones

[CHANGELOG.md](./CHANGELOG.md)
`;

/** Los tipos son lo primero que consulta un agente: dicen dónde está la documentación. */
function anotarTipos() {
  const anotar = (archivo, comentario) => {
    const ruta = join(TIPOS, archivo);
    const contenido = readFileSync(ruta, 'utf8').replace(/^\/\/ Documentación.*\n/, '');
    writeFileSync(ruta, `// Documentación${comentario}\n${contenido}`);
  };
  anotar('index.d.ts', ` de la librería (uso, propiedades, tokens y accesibilidad): ${PAQUETE}/dist/docs/index.md. Léela antes de usar una componente.`);
  for (const c of COMPONENTES) {
    anotar(`components/${c}/${c}.d.ts`, ` de ${c} (cuándo usarla, ejemplos y accesibilidad): ${PAQUETE}/dist/docs/${c}.md. Léela antes de usarla.`);
  }
}

// ── Generar ──

try {
  if (!existsSync(TIPOS)) throw new Error('Falta dist/types: ejecuta antes `npm run build:lib`.');
  rmSync(SALIDA, { recursive: true, force: true });
  mkdirSync(join(SALIDA, 'fundamentos'), { recursive: true });
  for (const c of COMPONENTES) await leerStorybook(c);

  const generadas = new Map();
  for (const pagina of PAGINAS) {
    try {
      generadas.set(pagina.nombre, await generar(pagina));
      writeFileSync(join(SALIDA, pagina.md), generadas.get(pagina.nombre));
    } catch (e) {
      error(pagina.nombre, e.message);
    }
  }
  writeFileSync(join(SALIDA, 'index.md'), indice(generadas.get('Introduccion') ?? ''));
  writeFileSync(join(SALIDA, 'CHANGELOG.md'), leer('CHANGELOG.md'));
  anotarTipos();

  // Enlaces entre páginas.
  for (const p of [{ nombre: 'Índice', md: 'index.md' }, ...PAGINAS]) {
    const ruta = join(SALIDA, p.md);
    if (!existsSync(ruta)) continue;
    for (const [, url] of readFileSync(ruta, 'utf8').matchAll(/\]\((\.[^)#]+)\)/g)) {
      if (!existsSync(resolve(dirname(ruta), url))) error(p.nombre, `enlace roto: ${url}`);
    }
  }
} catch (e) {
  error('Documentación', e.message);
} finally {
  await servidor.close();
}

if (errores.length) {
  console.error(`La documentación de la librería no se puede generar:\n${[...new Set(errores)].map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`Documentación generada en dist/docs: ${COMPONENTES.length} componentes, ${FUNDAMENTOS.length} fundamentos y el índice.`);
process.exit(0);
