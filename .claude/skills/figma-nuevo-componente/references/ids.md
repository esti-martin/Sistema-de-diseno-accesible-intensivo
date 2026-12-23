# Datos del archivo de Figma

Archivo: [Autiblog – Curso Diseño Accesible](https://www.figma.com/design/rrM1A4zC8cOtKlgREpKHyw/Autiblog---Curso-Dise%C3%B1o-Accesible--Esti-?node-id=10-1169)

- **fileKey:** `rrM1A4zC8cOtKlgREpKHyw`

Los IDs se leyeron el 13-12-2026 y la plantilla se creó el 14-12-2026. Si uno no resuelve, búscalo por nombre y tipo, y actualiza esta tabla.

## Páginas

| Página | ID |
|---|---|
| `01 Portada` | `10:1168` |
| `02 Brief` | `0:1` |
| `03 Pantallas` | `24:9345` |
| `04 Fundamentos` | `10:1169` |
| `05 Componentes` | `10:1170` |
| `--> 06 Fichas de componentes` (separador vacío) | `24:9777` |
| `>  Botón` (ojo: lleva dos espacios) | `10:1171` |
| `> Enlaces` | `13:2968` |
| `> NavItem` | `10:1172` |
| `> Nav` | `23:5949` |
| `> PricingCards` | `19:664` |
| `> Badge` (la prueba de la skill) | `54:1553` |
| `> Input` | `54:2535`: láminas `1 Uso` `54:2536`, `2 Especificaciones` `54:2608`, `3 Accesibilidad` `54:2816` |
| `> Skip to content` (título visible "Enlace de salto", 15-12-2026) | `64:2114`: láminas `1 Uso` `64:2115`, `2 Especificaciones` `64:2187`, `3 Accesibilidad` `64:2395` |
| `> Logo` | `64:2511`: láminas `1 Uso` `64:2512`, `2 Especificaciones` `64:2584`, `3 Accesibilidad` `64:2792` |
| `_Plantilla ficha` (justo después del separador) | `54:176`: láminas `1 Uso` `54:177`, `2 Especificaciones` `54:265`, `3 Accesibilidad` `54:589` |

## 05 Componentes

- Sección `Componentes`: `12:2160`. Todas las componentes maestras viven dentro.
- `Button` (set): `4:1040`. Sus variantes son la referencia de estructura y de tokens de foco. Status: `Default`, `Hover`, `Focus`, `Disabled` (sin `Active`, igual que `Link`). En código: `src/components/Button`.
- Otras: `Link` `8:549`, `NavItem` `5:1389`, `PricingCards` `5:1508`, `PricingCardsGroup` `64:803` (COMPONENT, 15-12-2026; ficha: sección `Layout` «Varias tarjetas» `64:1008` en `2 Especificaciones` de `> PricingCards`), `Input` `5:1565`, `Icons` `5:1250`, `Logo` `24:9135`, `Nav` `5:1221` (COMPONENT suelto), `Skip to content` `24:8698`, `Badge` `54:1552`.

## Ficha de referencia (Botón)

| Lámina | ID |
|---|---|
| `1 Uso` | `12:2281` |
| `2 Especificaciones` | `12:2361` |
| `3 Accesibilidad` | `12:2666` |

## Variables y estilos

- Colecciones: `Primitive` (colores base, `Size/*`, `Type/*`) y `Alias` (`Color/surface`, `Color/text`, `Color/icons`, `Color/borders`, `Color/shadow`, `sizes/spacing`, `sizes/borders`, `sizes/radius`, `sizes/shadow`, `sizes/target`, `sizes/type`). Las componentes se enlazan **solo a `Alias`**.
- Estilos de efecto locales (sombras, creados el 14-12-2026): `Shadow S`, `Shadow S hover`, `Shadow inner`, `Shadow L`. Su color sale de `Color/shadow/default` o `Color/shadow/soft` y sus medidas de `sizes/shadow/<estilo>/offset-x|offset-y|blur`.
- Estilos de texto locales: `Title XL`, `Title L`, `Title M`, `Title S`, `Title XS`, `Body XL`, `Body L`, `Body M`, `Body S`, `Body XS`, `Body XXS`, `Outstanding XS`, `Button`, `Link button`, `Link`.

Tokens que usa la ficha:

| Uso | Token |
|---|---|
| Fondo de lámina | la variable `VariableID:3:643` enlazada a `1 Uso` (falta leer su nombre al crear la plantilla y apuntarlo aquí) |
| Fondo de la cabecera, barra y título de sección | `Color/surface/background/secondary dark` |
| Texto de la cabecera | `Color/text/body/white` |
| Borde punteado de las cajas | `Color/borders/default/light black` |
| Texto de las cajas | `Color/text/body/light black` + `Body XS` |
| Fondo de la Nota | `Color/surface/background/primary light` |
