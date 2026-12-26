// Añade la pestaña a la interfaz. Se registra como addon en main.ts (y no en manager.ts) para que
// salga justo detrás de Accessibility: las pestañas siguen el orden de esa lista.
import { fileURLToPath } from 'node:url';

export const managerEntries = (entradas: string[] = []) => [
  ...entradas,
  fileURLToPath(new URL('./manager.tsx', import.meta.url)),
];
