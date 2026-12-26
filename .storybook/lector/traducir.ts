// El lector virtual habla en inglés y dice primero el rol: «button, Suscríbete, disabled».
// Aquí se pasa a español y al orden de las fichas: nombre, rol, valor, estados y descripción
// («Suscríbete, botón, atenuado»). Es una traducción nuestra, parecida a VoiceOver, no literal.
// Si falta un término, sale en inglés y la prueba falla: se añade a estas listas.
import { computeAccessibleDescription } from 'dom-accessibility-api';

const ROLES: Record<string, string> = {
  alert: 'alerta',
  alertdialog: 'diálogo de alerta',
  article: 'artículo',
  banner: 'cabecera',
  blockquote: 'cita',
  button: 'botón',
  checkbox: 'casilla',
  combobox: 'cuadro combinado',
  complementary: 'complementario',
  contentinfo: 'pie de página',
  dialog: 'diálogo',
  figure: 'figura',
  form: 'formulario',
  group: 'grupo',
  heading: 'encabezado',
  image: 'imagen',
  img: 'imagen',
  link: 'enlace',
  list: 'lista',
  listbox: 'cuadro de lista',
  listitem: 'elemento de lista',
  main: 'principal',
  menu: 'menú',
  menuitem: 'elemento de menú',
  navigation: 'navegación',
  option: 'opción',
  radio: 'botón de opción',
  radiogroup: 'grupo de opciones',
  region: 'región',
  search: 'búsqueda',
  searchbox: 'campo de búsqueda',
  separator: 'separador',
  status: 'estado',
  switch: 'interruptor',
  tab: 'pestaña',
  tablist: 'lista de pestañas',
  tabpanel: 'panel de pestaña',
  table: 'tabla',
  textbox: 'campo de texto',
};

/** Los lectores reales leen su contenido, pero no dicen que son un párrafo o un documento. */
const ROLES_MUDOS = new Set(['document', 'paragraph', 'generic', 'strong', 'emphasis']);

/** Solo se avisa al salir de los contenedores que ayudan a orientarse. */
const ROLES_CON_FIN = new Set([
  'alertdialog', 'article', 'banner', 'complementary', 'contentinfo', 'dialog', 'form', 'list', 'main', 'navigation', 'region', 'search',
]);

/** Una cadena vacía es un estado que los lectores reales no dicen («not invalid»). */
const ESTADOS: Record<string, string> = {
  busy: 'ocupado',
  'not busy': '',
  checked: 'marcado',
  'not checked': 'sin marcar',
  'partially checked': 'parcialmente marcado',
  'current item': 'elemento actual',
  'not current item': '',
  'current page': 'página actual',
  'current step': 'paso actual',
  'current location': 'ubicación actual',
  disabled: 'atenuado',
  'not disabled': '',
  expanded: 'expandido',
  'not expanded': 'contraído',
  'has popup dialog': 'abre un diálogo',
  'has popup listbox': 'abre una lista',
  'has popup menu': 'abre un menú',
  invalid: 'no válido',
  'not invalid': '',
  modal: 'modal',
  'not modal': '',
  'multi-selectable': 'selección múltiple',
  'not multi-selectable': '',
  'no autocomplete': '',
  'orientated horizontally': '',
  'orientated vertically': '',
  pressed: 'pulsado',
  'not pressed': 'sin pulsar',
  'partially pressed': 'parcialmente pulsado',
  'read only': 'solo lectura',
  'not read only': '',
  required: 'obligatorio',
  'not required': '',
  selected: 'seleccionado',
  'not selected': 'sin seleccionar',
};

/** Estados con un valor detrás. `1 control` y `1 error message` no se dicen al recibir el foco. */
const ESTADOS_CON_VALOR: [RegExp, (valor: string) => string][] = [
  [/^level (\d+)$/, (n) => `nivel ${n}`],
  [/^position (\d+)$/, (n) => `${n} de`],
  [/^set size (\d+)$/, (n) => n],
  [/^placeholder (.+)$/, (texto) => texto],
  [/^current value (.+)$/, (valor) => valor],
  [/^m(?:ax|in) value (.+)$/, () => ''],
  [/^(\d+) (?:controls?|error messages?)$/, () => ''],
];

function traducirEstado(parte: string): string | undefined {
  if (parte in ESTADOS) return ESTADOS[parte];
  for (const [patron, traducir] of ESTADOS_CON_VALOR) {
    const valor = patron.exec(parte)?.[1];
    if (valor !== undefined) return traducir(valor);
  }
  return undefined;
}

/** Su contenido es su nombre: ya se ha leído al llegar a ellos y un lector real no lo repite. */
const NOMBRE_POR_CONTENIDO =
  'a[href], button, summary, h1, h2, h3, h4, h5, h6, [role="button"], [role="link"], [role="heading"], [role="tab"], [role="option"], [role="menuitem"], [role="checkbox"], [role="radio"], [role="switch"]';

const SEPARADOR = ', ';
const unir = (partes: string[]) => partes.filter(Boolean).join(SEPARADOR);

/**
 * Pasa una frase del lector virtual a español. Devuelve una cadena vacía si un lector no diría nada.
 * `nodo` es el elemento anunciado: sirve para separar el valor y la descripción del nombre, que
 * también pueden llevar comas.
 */
export function traducir(frase: string, nodo?: Node | null): string {
  // Región viva: «polite: Enviado» se oye sin más.
  const viva = /^(?:polite|assertive): (.*)$/s.exec(frase);
  if (viva) return traducir(viva[1]);

  // Un texto suelto se lee tal cual, aunque coincida con un rol o un estado.
  if (nodo?.nodeType === Node.TEXT_NODE) return nodo.parentElement?.closest(NOMBRE_POR_CONTENIDO) ? '' : frase;

  const partes = frase.split(SEPARADOR);
  const fin = /^end of (.+)$/.exec(partes[0]);
  const rol = fin?.[1] ?? partes[0];
  const conRol = rol in ROLES || ROLES_MUDOS.has(rol);
  if (partes[0] === 'end' || (fin && !ROLES_CON_FIN.has(rol))) return '';
  if (conRol) partes.shift();
  // El nivel solo se dice en los encabezados y en las listas anidadas.
  if (rol === 'listitem' && partes[0] === 'level 1') partes.shift();

  // Los estados van al final de la frase.
  const estados: string[] = [];
  while (partes.length) {
    const estado = traducirEstado(partes[partes.length - 1]);
    if (estado === undefined) break;
    estados.unshift(estado);
    partes.pop();
  }

  let nombre = partes.join(SEPARADOR);
  if (fin) return unir([nombre, `fin de ${ROLES[rol] ?? rol}`]);

  const separar = (texto: string) => {
    if (!texto || !nombre.endsWith(SEPARADOR + texto)) return '';
    nombre = nombre.slice(0, -(SEPARADOR + texto).length);
    return texto;
  };
  const elemento = nodo instanceof Element ? nodo : null;
  const descripcion = elemento ? separar(computeAccessibleDescription(elemento)) : '';
  const valor = elemento instanceof HTMLInputElement ? separar(elemento.value) : '';

  return unir([nombre, ROLES[rol] ?? '', valor, ...estados, descripcion]).replace(/(\d+) de, (\d+)/, '$1 de $2');
}
