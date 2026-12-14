// Funciones para rellenar una lámina de la ficha.
// Funciona con use_figma (MCP de Figma) y con figma_execute (figma-console).
// Úsalo en una llamada por lámina: copia las funciones y escribe al final
// solo las órdenes de esa lámina. Las capas se buscan por los nombres
// estables de la plantilla (ver references/ficha.md).
// Solo usa API estándar del plugin: nada de node.query ni figma.createAutoLayout,
// que figma-console no tiene.

const PAGE_ID = 'PEGAR_ID_DE_LA_PAGINA';           // de duplicar-plantilla.js
const LAMINA = '1 Uso';                             // '1 Uso' | '2 Especificaciones' | '3 Accesibilidad'
const SET_ID = 'PEGAR_ID_DEL_COMPONENT_SET';        // del paso 4

const page = await figma.getNodeByIdAsync(PAGE_ID);
if (page?.type !== 'PAGE') return { error: 'pageNotFound', PAGE_ID };
await page.loadAsync();
const lamina = page.children.find(n => n.name === LAMINA && n.type === 'FRAME');
if (!lamina) return { error: 'No encuentro la lámina', LAMINA };

const cambiados = [], creados = [], borrados = [], avisos = [];
const porNombre = (nombre, tipo, ambito = lamina) =>
  ambito.findAll(n => n.name === nombre && (!tipo || n.type === tipo));

// Carga todas las fuentes de un texto, aunque tenga varias (mixed).
async function cargarFuentes(t) {
  for (const s of t.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(s.fontName);
}

// Cambia el texto de una capa TEXT (debe haber una sola con ese nombre en el ámbito).
// Conserva el estilo de texto, las variables y las viñetas.
async function texto(nombreCapa, contenido, ambito = lamina) {
  const ts = porNombre(nombreCapa, 'TEXT', ambito);
  if (ts.length !== 1) { avisos.push(`${nombreCapa}: ${ts.length} coincidencias`); return null; }
  await cargarFuentes(ts[0]);
  ts[0].characters = contenido;
  cambiados.push(ts[0].id);
  return ts[0];
}

// Leyenda de anatomía: «Parte: descripción», con la parte en Outstanding XS y el resto en Body XS.
async function leyenda(nombreCapa, parte, descripcion) {
  const t = await texto(nombreCapa, `${parte}: ${descripcion}`);
  if (!t) return;
  const estilos = await figma.getLocalTextStylesAsync();
  const xs = estilos.find(s => s.name === 'Body XS'), oxs = estilos.find(s => s.name === 'Outstanding XS');
  await figma.loadFontAsync(xs.fontName); await figma.loadFontAsync(oxs.fontName);
  await t.setRangeTextStyleIdAsync(0, t.characters.length, xs.id);
  await t.setRangeTextStyleIdAsync(0, parte.length + 1, oxs.id);
}

// Duplica una fila o celda (p. ej. 'Properties/Fila') tantas veces como datos haya.
// rellenar(clon, dato) escribe los textos dentro del clon con texto(nombre, valor, clon).
async function filas(nombreFila, datos, rellenar) {
  const base = porNombre(nombreFila, 'FRAME');
  if (base.length !== 1) { avisos.push(`${nombreFila}: ${base.length} coincidencias`); return []; }
  const modelo = base[0], padre = modelo.parent, out = [];
  let i = padre.children.indexOf(modelo);
  for (const d of datos) {
    const c = modelo.clone(); padre.insertChild(++i, c); creados.push(c.id);
    await rellenar(c, d); out.push(c);
  }
  borrados.push(modelo.id); modelo.remove();
  return out;
}

// Pone en un hueco 'Instance slot' una instancia de la variante pedida y quita el texto «[Instancia]».
async function instancia(slot, variante /* p. ej. 'Type=Primary, Status=Default' */) {
  const set = await figma.getNodeByIdAsync(SET_ID);
  const main = set?.type === 'COMPONENT_SET'
    ? set.children.find(c => c.name === variante)
    : (set?.type === 'COMPONENT' ? set : null);
  if (!main) { avisos.push(`variante no encontrada: ${variante}`); return null; }
  for (const t of slot.findAll(n => n.name === 'Slot/Texto')) t.remove();
  const i = main.createInstance();
  if (slot.layoutMode && slot.layoutMode !== 'NONE') {
    slot.appendChild(i);
  } else {
    // Hueco de un diagrama (Anatomy/Slot, Measurements/Slot): la instancia ocupa su sitio.
    const p = slot.parent; p.insertChild(p.children.indexOf(slot), i);
    i.x = slot.x; i.y = slot.y; slot.remove();
  }
  creados.push(i.id);
  return i;
}

// Filas «propiedad → token» de las variables enlazadas a un nodo (para Measurements y Tokens).
async function tokensDe(nodo) {
  const filasOut = [];
  for (const [prop, v] of Object.entries(nodo.boundVariables || {})) {
    if (prop === 'fills' || prop === 'strokes') continue;
    for (const ref of (Array.isArray(v) ? v : [v])) {
      const varb = ref?.id && await figma.variables.getVariableByIdAsync(ref.id);
      if (varb) filasOut.push({ prop, token: varb.name });
    }
  }
  for (const key of ['fills', 'strokes']) {
    const paints = nodo[key];
    if (Array.isArray(paints)) for (const p of paints) {
      const id = p.boundVariables?.color?.id;
      const varb = id && await figma.variables.getVariableByIdAsync(id);
      if (varb) filasOut.push({ prop: key === 'fills' ? 'fill' : 'border', token: varb.name });
    }
  }
  if (nodo.type === 'TEXT' && typeof nodo.textStyleId === 'string' && nodo.textStyleId) {
    const s = await figma.getStyleByIdAsync(nodo.textStyleId);
    if (s) filasOut.push({ prop: 'typography', token: s.name });
  }
  return filasOut;
}

// Clave real de una propiedad del set: Figma añade un sufijo ('Text' → 'Text#54:0').
// Úsala con instancia.setProperties({ [clave]: 'Disponible' }).
async function claveProp(nombre) {
  const set = await figma.getNodeByIdAsync(SET_ID);
  const defs = set.type === 'COMPONENT_SET' || set.type === 'COMPONENT' ? set.componentPropertyDefinitions : {};
  return Object.keys(defs).find(k => k.split('#')[0] === nombre) || null;
}

// Medidas: coloca la instancia en el hueco del diagrama y reajusta las cotas.
// Las piezas de la plantilla se llaman 'Cota/Banda', 'Cota/Linea' y 'Cota/<qué mide>'.
// valores = { 'Alto total': 32, 'Alto contenido': 24, 'Padding izquierda': 8, 'Padding derecha': 8,
//             'Padding arriba': 4, 'Padding abajo': 4, 'Ancho': 'Desktop: hug\nResponsive: hug' }
async function cotas(variante, valores) {
  const md = porNombre('Measurements/Diagrama', 'FRAME')[0];
  const slot = porNombre('Measurements/Slot', 'FRAME', md)[0];
  if (!md || !slot) { avisos.push('Measurements: falta diagrama o hueco'); return; }
  const set = await figma.getNodeByIdAsync(SET_ID);
  const main = set.type === 'COMPONENT_SET' ? set.children.find(c => c.name === variante) : set;
  // Caja de referencia de la plantilla: las bandas miden 131×48 aunque el hueco mida 135×52.
  const L = slot.x, T = slot.y, R = L + 131, B = T + 48;
  const i = main.createInstance(); md.insertChild(md.children.indexOf(slot), i); i.x = L; i.y = T; slot.remove();
  creados.push(i.id);
  const nR = L + i.width, nB = T + i.height;
  // Lo que está cerca de un borde se mueve con ese borde; lo del centro se escala.
  const mx = x => x <= L + 8 ? x : x >= R - 8 ? x + (nR - R) : (L + 8) + (x - (L + 8)) * ((nR - 8) - (L + 8)) / ((R - 8) - (L + 8));
  const my = y => y <= T + 6 ? y : y >= B - 6 ? y + (nB - B) : (T + 6) + (y - (T + 6)) * ((nB - 6) - (T + 6)) / ((B - 6) - (T + 6));
  for (const n of md.children) {
    if (n.id === i.id) continue;
    if (/^Cota\/(Banda|Linea)$/.test(n.name)) {
      const x1 = mx(n.x), x2 = mx(n.x + n.width), y1 = my(n.y), y2 = my(n.y + n.height);
      n.x = Math.round(x1); n.y = Math.round(y1);
      n.resizeWithoutConstraints(Math.max(1, Math.round(x2 - x1)), Math.max(1, Math.round(y2 - y1)));
    } else if (n.name.startsWith('Cota/')) {
      const t = n.findOne(c => c.type === 'TEXT');
      const v = valores[n.name.slice(5)];
      if (t && v !== undefined) { await cargarFuentes(t); t.characters = String(v); }
      n.x = Math.round(mx(n.x + n.width / 2) - n.width / 2); n.y = Math.round(my(n.y + n.height / 2) - n.height / 2);
    }
  }
  // En componentes bajos, separa las cotas de la derecha para que no se solapen.
  const arriba = porNombre('Cota/Padding arriba', 'FRAME', md)[0], abajo = porNombre('Cota/Padding abajo', 'FRAME', md)[0];
  if (arriba && abajo && abajo.y < arriba.y + arriba.height + 4) { arriba.y = T - arriba.height + 6; abajo.y = nB - 6; }
  const ancho = porNombre('Cota/Ancho', 'FRAME', md)[0];
  if (ancho) { ancho.x = Math.round(L + i.width / 2 - ancho.width / 2); ancho.y = T - ancho.height - 20; }
  const minX = Math.min(...md.children.map(n => n.x)), minY = Math.min(...md.children.map(n => n.y));
  for (const n of md.children) { n.x -= minX; n.y -= minY; }
  md.resizeWithoutConstraints(Math.max(...md.children.map(n => n.x + n.width)), Math.max(...md.children.map(n => n.y + n.height)));
}

// Contraste WCAG entre dos variables de color (para la lámina de Accesibilidad). Devuelve p. ej. 4.62.
async function contraste(idVarA, idVarB) {
  async function rgb(id) {
    let v = await figma.variables.getVariableByIdAsync(id), val = v.valuesByMode[Object.keys(v.valuesByMode)[0]], g = 0;
    while (val && val.type === 'VARIABLE_ALIAS' && g++ < 5) { const t = await figma.variables.getVariableByIdAsync(val.id); val = t.valuesByMode[Object.keys(t.valuesByMode)[0]]; }
    return val;
  }
  const lum = c => { const f = x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const [a, b] = [lum(await rgb(idVarA)), lum(await rgb(idVarB))].sort((p, q) => q - p);
  return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
}

// Borra una sección entera (la capa de sección: 'Variants', 'States'…).
function borrarSeccion(nombre) {
  const s = porNombre(nombre, 'FRAME');
  if (s.length !== 1) { avisos.push(`sección ${nombre}: ${s.length} coincidencias`); return; }
  borrados.push(s[0].id); s[0].remove();
}

// ---- Órdenes de esta lámina (ejemplo para '1 Uso') ----
// for (const t of porNombre('Header/Titulo', 'TEXT')) { await cargarFuentes(t); t.characters = 'Etiquetas'; }
// await texto('Overview/Texto', 'El componente “Badge” permite…\n\n⚠️ Aclaración: …');
// await texto('When to use/Si', '…\n…');      // cada línea es una viñeta
// await filas('Variants/Fila', ['Primary', 'Secondary'], async (fila, type) => { … });
// borrarSeccion('Variants');                   // solo si no hay Type

// Comprobación: no puede quedar ningún texto guía [entre corchetes] ni ningún hueco.
const guias = lamina.findAll(n => n.type === 'TEXT' && /\[[^\]]+\]/.test(n.characters)).map(t => t.name);
const huecos = lamina.findAll(n => n.name === 'Slot/Texto').length;

return { mutatedNodeIds: cambiados, createdNodeIds: creados, removedNodeIds: borrados, avisos, guiasPendientes: guias, huecosPendientes: huecos };
