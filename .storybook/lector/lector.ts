// Pruebas con lector de pantalla para los `play` de las historias.
//
// Usa el lector virtual de Guidepup, que calcula desde la página lo que anunciaría un lector al mover
// el foco o el cursor de lectura. Es una simulación: no sustituye a probar con NVDA y VoiceOver.
// Cada paso se envía a la pestaña «Lector de pantalla» (manager.tsx).
import { Virtual } from '@guidepup/virtual-screen-reader';
import { addons } from 'storybook/preview-api';
import { expect } from 'storybook/test';
import { traducir } from './traducir';
import { EVENTO_LECTOR, type Paso, type Transcripcion } from './transcripcion';

const esperar = (ms: number) => new Promise((listo) => setTimeout(listo, ms));

/** Lo que se anuncia de un elemento tal como está ahora, sin mover el cursor de lectura. */
async function describir(elemento: Element): Promise<string> {
  const virtual = new Virtual();
  await virtual.start({ container: elemento });
  const frase = traducir(await virtual.lastSpokenPhrase(), elemento);
  await virtual.stop();
  return frase;
}

/**
 * Un campo de texto con el foco no se vuelve a leer cuando cambia: ni lo escrito, ni «no válido», ni su
 * descripción. Escuchado con VoiceOver y Chrome (27-12-2026): el error que aparece así no se oye.
 */
const esCampoDeTexto = (elemento: Element) =>
  elemento instanceof HTMLInputElement || elemento instanceof HTMLTextAreaElement;

let historia: { id: string; lienzo: HTMLElement } | null = null;
let activo: Lector | null = null;

function publicar(transcripcion: Transcripcion) {
  addons.getChannel().emit(EVENTO_LECTOR, transcripcion);
}

export class Lector {
  #virtual = new Virtual();
  #lienzo: HTMLElement;
  #storyId: string;
  #modo: 'prueba' | 'lectura';
  #leidas = 0;
  #pasos: Paso[] = [];

  constructor(storyId: string, lienzo: HTMLElement, modo: 'prueba' | 'lectura') {
    this.#storyId = storyId;
    this.#lienzo = lienzo;
    this.#modo = modo;
  }

  async arrancar() {
    await this.#virtual.start({ container: this.#lienzo });
    // Al arrancar dice dónde está el cursor: no es algo que haya hecho la persona.
    this.#leidas = (await this.#virtual.spokenPhraseLog()).length;
  }

  /** Hace la acción (una tecla, un cambio de estado) y apunta lo que se anuncia después. */
  async paso(accion: string, hacer: () => unknown): Promise<string[]> {
    const focoAntes = document.activeElement;
    const enLienzo = (elemento: Element | null): elemento is Element => !!elemento && this.#lienzo.contains(elemento);
    const antes = enLienzo(focoAntes) ? await describir(focoAntes) : '';
    await hacer();
    await this.#asentar();
    // Si la ventana no tiene el foco (mientras miras la pestaña), el navegador mueve el foco sin avisar
    // y el lector no se entera: se le avisa con el mismo evento.
    const foco = document.activeElement;
    if (!document.hasFocus() && foco !== focoAntes && enLienzo(foco)) {
      if ((await this.#virtual.spokenPhraseLog()).length === this.#leidas) {
        foco.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        await this.#asentar();
      }
    }
    const frases = await this.#nuevas();
    // Dos silencios del lector virtual que no tiene uno real: cuando el cursor de lectura ya estaba en el
    // elemento que recibe el foco, y cuando el elemento con foco cambia de estado (de contraído a expandido),
    // salvo en los campos de texto.
    if (enLienzo(foco)) {
      const ahora = await describir(foco);
      const callado = foco !== focoAntes ? !frases.length : !esCampoDeTexto(foco) && ahora !== antes;
      if (callado && ahora && !frases.includes(ahora)) frases.unshift(ahora);
    }
    return this.#apuntar(accion, frases);
  }

  /** Mueve el cursor de lectura al elemento siguiente, sin mover el foco. */
  async leerSiguiente(): Promise<string[]> {
    await this.#virtual.next();
    return this.#apuntar('Leer siguiente', await this.#nuevas());
  }

  /** Lee la historia entera, de arriba abajo. */
  async leerTodo(): Promise<string[]> {
    await this.#virtual.stop();
    await this.arrancar();
    const frases: string[] = [];
    const inicio = this.#virtual.activeNode;
    const primera = await this.#virtual.lastSpokenPhrase();
    // El primer elemento ya se ha dicho al arrancar.
    frases.push(traducir(primera, inicio));
    // Al llegar al final, el cursor vuelve al principio. El tope evita un bucle sin fin.
    for (let i = 0; i < 1000 && this.#lienzo.isConnected; i++) {
      await this.#virtual.next();
      const nodo = this.#virtual.activeNode;
      // Al salir del primer elemento también es el nodo activo, pero con otra frase («end of …»).
      if (nodo === null || (nodo === inicio && (await this.#virtual.lastSpokenPhrase()) === primera)) break;
      frases.push(...(await this.#nuevas()));
    }
    this.#leidas = (await this.#virtual.spokenPhraseLog()).length;
    return this.#apuntar('Lectura completa', frases.filter(Boolean));
  }

  /**
   * Comprueba que en el último paso se anunció exactamente esto: ni más, ni menos, ni en otro orden.
   * Sin argumentos, comprueba que no se anunció nada.
   */
  async esperarAnuncio(...esperado: string[]) {
    const ultimo = this.#pasos.at(-1);
    if (!ultimo) throw new Error('Antes de esperarAnuncio hay que dar un paso: paso(), leerSiguiente() o leerTodo().');
    ultimo.esperado = esperado;
    ultimo.cumple = JSON.stringify(ultimo.frases) === JSON.stringify(esperado);
    this.#publicar();
    const i = ultimo.frases.findIndex((frase, n) => frase !== esperado[n]);
    const n = i === -1 ? ultimo.frases.length : i;
    const decir = (frase?: string) => (frase === undefined ? 'silencio' : `«${frase}»`);
    await expect(
      ultimo.frases,
      `Tras «${ultimo.accion}», anuncio ${n + 1}: se oye ${decir(ultimo.frases[n])} y se esperaba ${decir(esperado[n])}`,
    ).toEqual(esperado);
  }

  async parar() {
    await this.#virtual.stop();
  }

  /** Espera a que deje de hablar y el foco se quede quieto (150 ms), o dos segundos como mucho. */
  async #asentar() {
    let antes = '';
    let foco: Element | null = null;
    let quietas = 0;
    for (let i = 0; i < 40 && quietas < 3; i++) {
      await esperar(50);
      const ahora = String((await this.#virtual.spokenPhraseLog()).length);
      quietas = ahora === antes && foco === document.activeElement ? quietas + 1 : 0;
      antes = ahora;
      foco = document.activeElement;
    }
  }

  /** Las frases que aún no se han apuntado, en español. */
  async #nuevas(): Promise<string[]> {
    const registro = await this.#virtual.spokenPhraseLog();
    const nuevas = registro.slice(this.#leidas);
    this.#leidas = registro.length;
    return nuevas.map((frase) => traducir(frase, this.#virtual.activeNode)).filter(Boolean);
  }

  #apuntar(accion: string, frases: string[]) {
    this.#pasos.push({ accion, frases });
    this.#publicar();
    return frases;
  }

  #publicar() {
    publicar({ storyId: this.#storyId, modo: this.#modo, pasos: structuredClone(this.#pasos) });
  }
}

/** Arranca el lector en la historia. Se para solo al terminar o al cambiar de historia. */
export async function iniciarLector(modo: 'prueba' | 'lectura' = 'prueba'): Promise<Lector> {
  if (!historia) throw new Error('iniciarLector solo funciona dentro del play de una historia.');
  await activo?.parar();
  activo = new Lector(historia.id, historia.lienzo, modo);
  // Al repetir la historia, el foco puede seguir donde lo dejó la vez anterior: se empieza de cero.
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  await activo.arrancar();
  return activo;
}

/** Antes de cada historia (preview.ts). Devuelve la limpieza. */
export function prepararHistoria(id: string, lienzo: HTMLElement) {
  historia = { id, lienzo };
  publicar({ storyId: id, modo: 'vacia', pasos: [] });
  return pararLector;
}

export async function pararLector() {
  const anterior = activo;
  activo = null;
  await anterior?.parar();
}

/** Lee entera la historia si su `play` no ha usado el lector. */
export async function leerSiNoHayPrueba() {
  if (activo) return;
  const lector = await iniciarLector('lectura');
  await lector.leerTodo();
}
