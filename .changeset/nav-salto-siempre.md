---
"@esti-martin/autiblog-ds": major
---

Nav: el enlace «Saltar a contenido principal» está siempre, oculto hasta que se pulsa Tab por primera vez. Ya no existe `showSkipToContent`: si lo usabas, quítalo. El `<main>` de la página tiene que llevar `id="contenido-principal"`, o el `id` que indiques en `skipToContentHref`. Si ponías un `SkipToContent` suelto antes del Nav, quítalo para que no salga dos veces. La ficha ya no da por comprobado lo que dicen los lectores de pantalla reales, y el destino del salto, el nombre de la navegación y el orden visual se comprueban solos en cada cambio.
