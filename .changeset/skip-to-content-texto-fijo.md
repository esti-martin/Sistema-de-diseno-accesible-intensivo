---
"@esti-martin/autiblog-ds": major
---

SkipToContent y Nav: el texto del enlace de salto es siempre «Saltar a contenido principal» y no se puede cambiar. SkipToContent ya no admite contenido propio, `aria-label` ni `aria-labelledby`, y el Nav ya no tiene `skipToContentText`: si los usabas, quítalos. El enlace aparece flotando por encima de la cabecera, sin moverla: ya no se pierde un clic en el menú con el enlace a la vista, ni se ensancha la página con un texto traducido más largo. El contraste del enlace se comprueba solo en cada cambio.
