// Compara lo que se anuncia con lo que se esperaba, para señalar en la pestaña la frase que falla.

/** Una línea de la lectura. Si `oido` y `esperado` son iguales, coincide; si falta uno, falta o sobra. */
export type Linea = { oido?: string; esperado?: string };

/**
 * Empareja las dos listas buscando la secuencia común más larga: así una frase de más o de menos se
 * señala sola y no arrastra a todas las siguientes.
 */
export function comparar(oidas: string[], esperadas: string[]): Linea[] {
  const comunes = Array.from({ length: oidas.length + 1 }, () => new Array<number>(esperadas.length + 1).fill(0));
  for (let i = oidas.length - 1; i >= 0; i--) {
    for (let j = esperadas.length - 1; j >= 0; j--) {
      comunes[i][j] =
        oidas[i] === esperadas[j] ? comunes[i + 1][j + 1] + 1 : Math.max(comunes[i + 1][j], comunes[i][j + 1]);
    }
  }

  const lineas: Linea[] = [];
  let sobran: string[] = [];
  let faltan: string[] = [];
  // Lo que sobra y lo que falta en el mismo punto se enseña junto: «se oye esto, se esperaba esto otro».
  const cerrar = () => {
    for (let n = 0; n < Math.max(sobran.length, faltan.length); n++) {
      lineas.push({ oido: sobran[n], esperado: faltan[n] });
    }
    sobran = [];
    faltan = [];
  };

  let i = 0;
  let j = 0;
  while (i < oidas.length || j < esperadas.length) {
    if (i < oidas.length && j < esperadas.length && oidas[i] === esperadas[j]) {
      cerrar();
      lineas.push({ oido: oidas[i++], esperado: esperadas[j++] });
    } else if (j >= esperadas.length || (i < oidas.length && comunes[i + 1][j] >= comunes[i][j + 1])) {
      sobran.push(oidas[i++]);
    } else {
      faltan.push(esperadas[j++]);
    }
  }
  cerrar();
  return lineas;
}
