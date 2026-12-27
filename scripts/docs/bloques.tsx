// Versión en texto de los bloques de Storybook, para la documentación que viaja en la librería.
// scripts/docs/build-docs.mjs las usa en lugar de '@storybook/addon-docs/blocks'. Los bloques propios
// (src/docs/blocks.tsx y src/foundations/blocks/) no necesitan versión en texto: se convierten tal cual.
import type { ReactNode } from 'react';

export type Historia = { componente: string; historia: string };
type Prop = { name: string; required: boolean; type: string; description: string; defaultValue: string | null };
type Datos = {
  /** Código de una historia; `igualQue`, si ya se ha enseñado el mismo código en la página. */
  ejemplo: (historia: Historia) => { nombre: string; codigo: string; igualQue?: string };
  props: (componente: string) => Prop[];
};

const datos = () => (globalThis as unknown as { __autiblogDocs: Datos }).__autiblogDocs;

/** Pinta como código lo que va `entre comillas invertidas`. */
const conCodigo = (texto: string) =>
  texto.replace(/<kbd>(.*?)<\/kbd>/g, '`$1`').split(/`([^`]+)`/).map((trozo, i) => (i % 2 ? <code key={i}>{trozo}</code> : trozo.replace(/\s*\n\s*/g, ' ')));

export const Meta = () => null;
export const Unstyled = ({ children }: { children: ReactNode }) => <>{children}</>;

/** El ejemplo visual se sustituye por su código. */
export const Canvas = ({ of }: { of: Historia }) => {
  if (!of) throw new Error('Un <Canvas> apunta a una historia que no existe.');
  const { nombre, codigo, igualQue } = datos().ejemplo(of);
  if (igualQue) {
    return (
      <p>
        {igualQue === nombre
          ? `Ejemplo «${nombre}»: es el que está más arriba.`
          : `Ejemplo «${nombre}»: mismo código que «${igualQue}».`}
      </p>
    );
  }
  return (
    <>
      <p>Ejemplo «{nombre}»:</p>
      <pre>
        <code className="language-tsx">{codigo}</code>
      </pre>
    </>
  );
};

export const ArgTypes = ({ of }: { of: { componente: string } }) => (
  <table>
    <thead>
      <tr>
        <th>Propiedad</th>
        <th>Tipo</th>
        <th>Por defecto</th>
        <th>Descripción</th>
      </tr>
    </thead>
    <tbody>
      {datos()
        .props(of.componente)
        .map((p) => (
          <tr key={p.name}>
            <td>
              <code>{p.name}</code>
              {p.required && ' (obligatoria)'}
            </td>
            <td>
              <code>{p.type}</code>
            </td>
            <td>{p.defaultValue === null ? '—' : <code>{p.defaultValue}</code>}</td>
            <td>{conCodigo(p.description)}</td>
          </tr>
        ))}
    </tbody>
  </table>
);
