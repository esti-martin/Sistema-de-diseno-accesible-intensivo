// Solo lectura. Para figma_execute (figma-console) o use_figma, en 1 llamada.
// Devuelve el set de la componente (propiedades, variantes y tokens enlazados por capa)
// y los textos de su ficha, lámina por lámina.
// Cambia NOMBRE antes de ejecutar. FICHA solo si la página no se llama "> NOMBRE"
// y la descripción del set no la indica (Button → '>  Botón', Link → '> Enlaces').
const NOMBRE = 'Button';
const FICHA = null; // por ejemplo '> Enlaces'

const avisos = [];
const limpia = (s) => s.replace(/^>\s+/, '').trim();

// ── El set ──
const pagComp = await figma.getNodeByIdAsync('10:1170');
if (pagComp?.type !== 'PAGE') return { error: 'No encuentro la página 05 Componentes (10:1170)' };
await pagComp.loadAsync();
const set = pagComp
  .findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })
  .find((n) => n.name === NOMBRE && (n.type === 'COMPONENT_SET' || n.parent?.type !== 'COMPONENT_SET'));
if (!set) return { error: `No hay ningún set o componente "${NOMBRE}" en 05 Componentes` };

const nombreVar = new Map();
async function variable(id) {
  if (!nombreVar.has(id)) nombreVar.set(id, (await figma.variables.getVariableByIdAsync(id))?.name ?? `?${id}`);
  return nombreVar.get(id);
}
const nombreEstilo = new Map();
async function estilo(id) {
  if (!id || typeof id !== 'string') return null;
  if (!nombreEstilo.has(id)) nombreEstilo.set(id, (await figma.getStyleByIdAsync(id))?.name ?? `?${id}`);
  return nombreEstilo.get(id);
}

// Tokens enlazados a una capa: variables (medidas, colores), estilo de texto y estilo de efecto.
async function tokensDe(nodo) {
  const out = {};
  for (const [prop, ref] of Object.entries(nodo.boundVariables || {})) {
    if (prop === 'fills' || prop === 'strokes' || prop === 'effects') continue;
    const refs = Array.isArray(ref) ? ref : [ref];
    const nombres = [];
    for (const r of refs) if (r?.id) nombres.push(await variable(r.id));
    if (nombres.length) out[prop] = nombres.join(' · ');
  }
  for (const key of ['fills', 'strokes']) {
    const paints = nodo[key];
    if (!Array.isArray(paints)) continue;
    for (const p of paints) {
      if (p.visible === false) continue;
      const id = p.boundVariables?.color?.id;
      if (id) out[key === 'fills' ? 'fill' : 'stroke'] = await variable(id);
      else if (p.type === 'SOLID') avisos.push(`${nodo.name}: ${key} sin variable`);
    }
  }
  if (nodo.type === 'TEXT') {
    const t = await estilo(nodo.textStyleId);
    if (t) out.textStyle = t;
    else avisos.push(`${nodo.name}: texto sin estilo`);
    out.text = nodo.characters.slice(0, 80);
  }
  const ef = await estilo(nodo.effectStyleId);
  if (ef) out.effectStyle = ef;
  if (nodo.layoutMode && nodo.layoutMode !== 'NONE') out.layout = nodo.layoutMode;
  return out;
}

async function capas(raiz) {
  const filas = [];
  async function recorre(n, ruta) {
    const t = await tokensDe(n);
    if (Object.keys(t).length) filas.push({ capa: ruta, ...t });
    if ('children' in n) for (const h of n.children) if (h.visible !== false) await recorre(h, `${ruta}/${h.name}`);
  }
  await recorre(raiz, raiz.type === 'COMPONENT' ? '·' : raiz.name);
  return filas;
}

const defs = set.componentPropertyDefinitions || {};
const propiedades = Object.entries(defs).map(([k, d]) => ({
  nombre: k.split('#')[0],
  tipo: d.type,
  valores: d.variantOptions ?? null,
  porDefecto: d.defaultValue,
}));

const variantes = [];
const piezas = set.type === 'COMPONENT_SET' ? set.children : [set];
for (const v of piezas) {
  variantes.push({ id: v.id, nombre: v.name, ancho: Math.round(v.width), alto: Math.round(v.height), capas: await capas(v) });
}

// ── La ficha ──
let nombreFicha = FICHA;
const desc = set.description || '';
const m = desc.match(/Ficha:\s*(?:página\s*)?(>\s*.+)$/m);
if (!nombreFicha && m) nombreFicha = m[1].trim();
const paginas = figma.root.children;
const pagFicha =
  paginas.find((p) => nombreFicha && limpia(p.name) === limpia(nombreFicha)) ||
  paginas.find((p) => p.name.startsWith('>') && limpia(p.name) === NOMBRE) ||
  null;

let ficha = null;
if (!pagFicha) {
  avisos.push('No encuentro la ficha. Pon FICHA con el nombre de la página o créala con /figma-nuevo-componente.');
} else {
  await pagFicha.loadAsync();
  ficha = { pagina: pagFicha.name, id: pagFicha.id, laminas: {} };
  for (const lam of pagFicha.children.filter((n) => n.type === 'FRAME')) {
    const textos = lam
      .findAllWithCriteria({ types: ['TEXT'] })
      .filter((t) => t.visible !== false && t.characters.trim())
      .map((t) => {
        const b = t.absoluteBoundingBox || { x: 0, y: 0 };
        // Ruta corta: la sección (hija directa del cuerpo) y la capa.
        let p = t.parent, seccion = '';
        // lámina > cuerpo > sección: la sección es el nodo a dos niveles de la lámina.
        while (p && p !== lam) {
          if (p.parent?.parent === lam) seccion = p.name;
          else if (p.parent === lam && !seccion) seccion = p.name;
          p = p.parent;
        }
        return { y: b.y, x: b.x, seccion, capa: t.name, texto: t.characters };
      })
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .map(({ seccion, capa, texto }) => ({ seccion, capa, texto }));
    // Texto guía de la plantilla: una línea entera entre corchetes, o Lorem.
    const pendientes = textos.filter((t) => /^\s*\[[^\]]*\]\s*$|Lorem/m.test(t.texto));
    if (pendientes.length) avisos.push(`${lam.name}: ${pendientes.length} textos guía sin rellenar`);
    ficha.laminas[lam.name] = textos;
  }
}

const salida = {
  set: { id: set.id, nombre: set.name, tipo: set.type, descripcion: desc },
  propiedades,
  variantes,
  ficha,
  avisos: [...new Set(avisos)],
};
// Si es muy grande, las capas de las variantes que no son Default se resumen.
if (JSON.stringify(salida).length > 80000) {
  for (const v of salida.variantes) if (!/Status=Default/.test(v.nombre)) v.capas = `${v.capas.length} capas (resumidas)`;
  salida.avisos.push('Salida recortada: lee las variantes que necesites una a una.');
}
return salida;
