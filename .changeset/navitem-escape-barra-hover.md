---
"@esti-martin/autiblog-ds": minor
---

NavItem: como botón, Escape cierra el panel abierto y devuelve el foco al botón, también si el foco está dentro del panel. Para cerrarlo llama al mismo `onClick` que lo abre, así que `onClick` tiene que alternar entre abierto y cerrado y `aria-expanded` tiene que decir cómo está; si ya cerrabas el panel con Escape por tu cuenta, quita ese código. La ficha aclara que los enlaces se abren en la misma pestaña salvo que se indique `target`. No es para el pie de página. La barra de la página actual, el aspecto en Hover, el área táctil de todas las variantes y el resto de promesas de la ficha se comprueban solos en cada cambio.
