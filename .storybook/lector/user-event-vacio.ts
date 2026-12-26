// Sustituye a @testing-library/user-event dentro del lector virtual (alias en .storybook/main.ts).
// Al arrancar, el lector prepara la página con su propia copia de user-event, que choca con la de
// Storybook: React deja de recibir lo que se escribe en los campos. No la necesitamos, porque las
// historias pulsan las teclas con el `userEvent` de Storybook y el lector solo escucha.
const sinUso = () => {
  throw new Error('El lector virtual no pulsa teclas: usa el userEvent de la historia dentro de lector.paso().');
};

export const userEvent = {
  setup: () => ({ click: sinUso, keyboard: sinUso, type: sinUso, pointer: sinUso }),
};
