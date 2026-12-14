// Para use_figma, en 1 llamada.
// Clona '_Plantilla ficha' como '> NOMBRE' y la pone después de la última página '> …'.
// Es seguro repetirlo: si la página ya existe, la devuelve y no crea otra.
const NOMBRE = 'Badge';
const DESTINO = `> ${NOMBRE}`;

const ya = figma.root.children.find(p => p.name === DESTINO);
if (ya) return { yaExistia: true, pageId: ya.id };

const plantilla = figma.root.children.find(p => p.name === '_Plantilla ficha');
if (!plantilla) return { error: 'Falta la página _Plantilla ficha (ver references/ficha.md#plantilla)' };

const copia = plantilla.clone();
copia.name = DESTINO;

// Colocar después de la última página de ficha ('> …').
const paginas = figma.root.children;
let ultima = -1;
paginas.forEach((p, i) => { if (/^>\s/.test(p.name) && p.id !== copia.id) ultima = i; });
if (ultima >= 0) figma.root.insertChild(ultima + 1, copia);

await figma.setCurrentPageAsync(copia);
const laminas = copia.children.map(n => ({ id: n.id, name: n.name, type: n.type }));
return { createdNodeIds: [copia.id], pageId: copia.id, laminas };
