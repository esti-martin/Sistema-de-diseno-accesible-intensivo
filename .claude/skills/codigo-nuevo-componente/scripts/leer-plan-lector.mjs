// Lee el plan de pruebas de lector de pantalla que publica la W3C (ARIA-AT) para un ejemplo de la APG.
//
//   node leer-plan-lector.mjs                  → lista de planes disponibles
//   node leer-plan-lector.mjs disclosure-faq   → situaciones, qué se debe transmitir y soporte real
const PLANES = 'https://api.github.com/repos/w3c/aria-at/contents/tests/apg';
const DATOS = 'https://raw.githubusercontent.com/w3c/aria-at/master/tests/apg';
const SOPORTE = 'https://aria-at.w3.org/embed/reports/apg';
const PRIORIDAD = { 1: 'imprescindible', 2: 'recomendable', 3: 'opcional' };

async function pedir(url) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`${respuesta.status} en ${url}`);
  return respuesta.text();
}

/** CSV con comillas: un campo puede llevar comas, comillas dobles y saltos de línea. */
function leerCsv(texto) {
  const filas = [[]];
  let campo = '';
  let entreComillas = false;
  const limpio = texto.replace(/\r/g, '');
  for (let i = 0; i < limpio.length; i++) {
    const c = limpio[i];
    if (entreComillas) {
      if (c === '"' && limpio[i + 1] === '"') campo += limpio[++i];
      else if (c === '"') entreComillas = false;
      else campo += c;
    } else if (c === '"') entreComillas = true;
    else if (c === ',' || c === '\n') {
      filas.at(-1).push(campo);
      campo = '';
      if (c === '\n') filas.push([]);
    } else campo += c;
  }
  filas.at(-1).push(campo);
  const [cabecera, ...resto] = filas.filter((fila) => fila.some(Boolean));
  return resto.map((fila) => Object.fromEntries(cabecera.map((nombre, i) => [nombre.trim(), fila[i] ?? ''])));
}

async function verSoporte(plan) {
  const html = await pedir(`${SOPORTE}/${plan}`);
  const texto = (trozo) => trozo.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const filas = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(([, fila]) =>
    [...fila.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map(([, celda]) => texto(celda)).join(' | '),
  );
  if (!filas.length) return console.log('Sin informe publicado.');
  if (/Unapproved Report/i.test(html)) console.log('(Informe candidato: aún sin aprobar por los fabricantes.)');
  filas.forEach((fila) => console.log(`- ${fila}`));
}

const plan = process.argv[2];
try {
  if (!plan) {
    const carpetas = JSON.parse(await pedir(PLANES)).filter(({ type }) => type === 'dir');
    console.log(carpetas.map(({ name }) => name).join('\n'));
  } else {
    if (!/^[a-z0-9_-]+$/.test(plan)) throw new Error(`«${plan}» no es un nombre de plan.`);
    const [pruebas, afirmaciones] = await Promise.all(
      ['tests', 'assertions'].map(async (nombre) => leerCsv(await pedir(`${DATOS}/${plan}/data/${nombre}.csv`))),
    );
    const porId = new Map(afirmaciones.map((fila) => [fila.assertionId, fila]));
    for (const { title, assertions } of pruebas) {
      console.log(`\n## ${title}`);
      for (const ref of assertions.split(/\s+/).filter(Boolean)) {
        // Una prueba puede cambiar la prioridad de una afirmación: «2:roleButton».
        const [, propia, id] = /^(?:(\d):)?(.+)$/.exec(ref);
        const fila = porId.get(id);
        const prioridad = propia ?? fila?.priority;
        if (prioridad !== '0') console.log(`- [${PRIORIDAD[prioridad] ?? prioridad}] ${fila?.assertionStatement ?? id}`);
      }
    }
    console.log('\n## Soporte real (imprescindible | recomendable)');
    await verSoporte(plan).catch((error) => console.log(`No se ha podido leer: ${error.message}`));
  }
} catch (error) {
  console.error(`No se ha podido leer el plan: ${error.message}`);
  process.exitCode = 1;
}
