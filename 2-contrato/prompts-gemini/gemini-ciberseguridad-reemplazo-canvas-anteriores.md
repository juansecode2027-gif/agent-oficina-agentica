# Prompt para Gemini: los canvas nuevos de Ciberseguridad reemplazan a los anteriores

> Redactado por Claude el 2026-11-19 a pedido de Juanse. Es un mensaje corto de seguimiento para pegar **después** del prompt grande de la oficina de Ciberseguridad (`gemini-oficina-ciberseguridad-dos-canvas.md`). Sirve para que no queden restos de la primera versión («Galería» y «Bóveda», la del pasillo de Nueva York) mezclados con la nueva («Mañana» y «Travertino», con la estructura de Frontend). Solo visual.

## Antes de pegarlo (para ti, no para Gemini)
1. Pégalo en la misma conversación donde ya pegaste el prompt grande.
2. Si Gemini ya terminó y no quedan restos, no hace falta.

## Prompt

~~~~markdown
# Ciberseguridad: «Mañana» y «Travertino» reemplazan a «Galería» y «Bóveda»

Los dos canvas anteriores de la oficina de Ciberseguridad («Galería», el pasillo de Nueva York, y «Bóveda», la planta circular) **ya no se quieren**. Los dos canvas nuevos («Mañana» y «Travertino», con la estructura de Frontend y los colores de la sala) **los reemplazan, no se suman**. Deja la oficina como si los anteriores nunca hubieran existido.

## Qué hacer
1. **Borra lo viejo:** el código, las variantes, los textos y los comentarios de «Galería» y «Bóveda» en `ciberseguridad_data.js`, `ciberseguridad_variants.js`, `ciberseguridad_theme.js` y en cualquier otro archivo que los mencione. Por ejemplo, el comentario de `DepartmentOfficeBuilder.js` que todavía habla de `diseno=galeria|boveda`.
2. **Sin restos de la estructura anterior:** nada del pasillo largo, de la sala de juntas de vidrio ni del núcleo cilíndrico. La planta es la de Frontend, con 4 puestos por lado.
3. **Las direcciones viejas no se rompen:** `?concept=oficina-ciberseguridad&diseno=galeria` y `&diseno=boveda` abren «Mañana», sin error y sin pantalla en blanco. Sin `&diseno=` también abre «Mañana». Las dos direcciones válidas son `&diseno=manana` y `&diseno=travertino`.
4. **Los textos de la interfaz** de la oficina dicen «Mañana» y «Travertino», sin ningún nombre de la versión anterior.
5. **No toques** `oficina-ai`, `oficina-frontend` ni `oficina-backend`. Compruébalo con una captura de Frontend antes y después.
6. `npm run build` sin errores y la consola limpia.

## Entrega
Lo mismo que pedía el prompt grande (sección 8), más una lista corta de los archivos donde borraste restos de la versión anterior. Commit con `[gemini]`.
~~~~
