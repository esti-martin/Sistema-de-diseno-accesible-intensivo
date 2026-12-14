# Sistema de diseño Autiblog

Librería de componentes en React + TypeScript, documentada con Storybook.
La fuente de verdad del diseño es [Figma](https://www.figma.com/design/rrM1A4zC8cOtKlgREpKHyw/Autiblog---Curso-Dise%C3%B1o-Accesible--Esti-?node-id=10-1169). Las reglas de trabajo están en [AGENTS.md](AGENTS.md).

## Arrancar Storybook

```bash
npm install
npm run storybook
```

Se abre en http://localhost:6006. La sección **Fundamentos** documenta la paleta, los roles de color, la tipografía y las medidas.

## Tokens

- `src/tokens/tokens.json`: valores copiados de las variables, los estilos de texto y los estilos de efecto (sombras) de Figma. Es el único sitio con valores.
- `src/tokens/tokens.css`: **generado**, no se edita a mano. Contiene las variables CSS, las sombras (`--shadow-…`) y las clases de estilos de texto.
- `src/tokens/fonts.css`: carga Literata y Lato.

Para actualizar los tokens tras un cambio en Figma, actualiza `tokens.json` y ejecuta:

```bash
npm run tokens
```

## Storybook publicado

Storybook se publica en Vercel: https://sistema-de-diseno-accesible-intensi-two.vercel.app

- Cada cambio que entra en `main` se publica automáticamente.
- Cada pull request recibe su propia vista previa en Vercel.
- La configuración del despliegue está en `vercel.json`.
