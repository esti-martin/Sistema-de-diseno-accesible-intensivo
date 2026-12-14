// Para use_figma, en 1 llamada y solo lectura.
// Comprueba si la componente ya existe, si existe la plantilla,
// y qué variables Alias y estilos de texto hay.
// Cambia NOMBRE antes de ejecutar.
const NOMBRE = 'Badge';

const paginas = figma.root.children.map(p => ({ id: p.id, name: p.name }));
const plantilla = paginas.find(p => p.name === '_Plantilla ficha') || null;
const paginaFicha = paginas.find(p => p.name.replace(/^>\s+/, '') === NOMBRE) || null;

const comp = await figma.getNodeByIdAsync('10:1170');
if (comp?.type !== 'PAGE') return { error: 'No encuentro la página 05 Componentes (10:1170)', paginas };
await figma.setCurrentPageAsync(comp);
const seccion = await figma.getNodeByIdAsync('12:2160');
const existentes = comp
  .findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })
  .filter(n => n.type === 'COMPONENT_SET' || n.parent?.type !== 'COMPONENT_SET')
  .map(n => ({ id: n.id, name: n.name, type: n.type }));
const yaExiste = existentes.find(n => n.name === NOMBRE) || null;

// Hueco libre: debajo de lo más bajo de la sección.
let hueco = null;
if (seccion?.type === 'SECTION') {
  const fondo = seccion.children.reduce((m, n) => Math.max(m, n.y + n.height), 0);
  hueco = { x: 100, y: fondo + 80, seccionAlto: seccion.height };
}

const colecciones = await figma.variables.getLocalVariableCollectionsAsync();
const alias = colecciones.find(c => c.name === 'Alias');
let variablesAlias = [];
if (alias) {
  const vars = await Promise.all(alias.variableIds.map(id => figma.variables.getVariableByIdAsync(id)));
  variablesAlias = vars.filter(Boolean).map(v => ({ id: v.id, name: v.name, type: v.resolvedType }));
}
const estilos = (await figma.getLocalTextStylesAsync()).map(s => ({ id: s.id, name: s.name }));

const salida = { plantilla, paginaFicha, yaExiste, existentes, hueco, estilos, variablesAlias };
const bytes = JSON.stringify(salida).length;
// Si la salida es grande, devuelve solo los nombres de las variables.
if (bytes > 60000) salida.variablesAlias = variablesAlias.map(v => v.name);
return salida;
