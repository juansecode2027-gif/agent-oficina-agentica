# Prompt para Gemini: que la cámara llegue a todos los pisos de la Torre DevMinus

> Redactado por Claude el 2026-11-18 a pedido de Juanse. Solo visual y de navegación: no cambia el contrato, la torre ni sus departamentos.

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta las capturas de la torre donde no llegas a los pisos de arriba.
2. Si ya pegaste el prompt de los nombres «AI Engineering y LLMOps», espera a que Gemini lo termine: este usa esos nombres.
3. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Torre DevMinus: que la cámara llegue a todos los pisos

## El problema
En `concept4`, Juanse no logra llevar la cámara a los pisos de arriba de la Torre DevMinus (AI Engineering y LLMOps en P105–P125, Sala de resultados en P126–P131 y Dirección en P132–P140, entre unos 400 y 590 m de altura).

Leyendo el código, la causa parece ser la navegación, no un tope de altura:
- `OrbitControls` gira y acerca alrededor de un punto fijo (`controls.target`). Las vistas «Torre» y «Torre · Pisos y agentes» lo dejan a 310 m y a 175 m.
- La rueda acerca hacia ese punto, no hacia lo que se ve, y no hay ninguna vista ni botón que lleve a los pisos altos. Para subir, hay que mover el punto con el clic derecho, y no es evidente.
- No hay tope de altura: el plano lejano de la cámara está en 40.000 m y la torre mide 770 m.

**Confirma la causa en la app antes de arreglar.** Si es otra, dímelo y arregla esa.

## Qué te pido (tres cosas)

### 1. Ir a un departamento con un clic (lo principal)
- Agrega en el menú «Vistas» una entrada **«Torre · Ir a un departamento»** que abra la lista de los 13 departamentos de `TORRE_DEPARTMENTS_4`, de abajo hacia arriba o de arriba hacia abajo, con su rango de pisos y su color (por ejemplo «P105–P125 · AI Engineering y LLMOps»).
- Al elegir uno, la cámara **vuela** (con `flyToView`, la misma transición de las demás vistas) hasta quedar frente a ese departamento, centrado en la pantalla, con el punto de giro (`controls.target`) en la altura media de sus pisos. Así, después de llegar, girar y acercar funciona alrededor de ese departamento.
- **La altura de cada departamento sale de los datos de la torre, no escrita a mano:** el constructor ya recorre los 140 pisos con su altura real (`floorsMeta` en `concept4_builder.js`: 128 pisos de oficina de unos 3,94 m y 12 de transición de 7,10 m). Expón desde ahí la altura inicial y final de cada departamento y úsala.
- Que también funcione al hacer clic en el letrero de un departamento sobre la torre, si hoy los letreros son clicables.
- Si la vista «Torre» muestra la lista de departamentos en algún panel, que cada uno lleve a su piso.

### 2. Acercar hacia donde apunta el cursor
- Activa el acercamiento hacia el cursor en las vistas de exterior (`controls.zoomToCursor = true` si la versión de Three.js lo tiene; si no, impleméntalo moviendo el punto de giro hacia el punto del cursor). Así la rueda acerca al piso que Juanse está viendo, no al centro de la torre.
- En las oficinas por dentro no cambies nada.

### 3. Subir y bajar la cámara
- Un control vertical discreto, a la derecha de la pantalla y solo cuando la vista es la torre, con los departamentos marcados en su altura: arrastrarlo sube o baja la cámara y el punto de giro juntos, sin girar.
- Y con el teclado: `Re Pág` y `Av Pág` (o `Q` y `E`) suben y bajan al departamento siguiente o anterior.

## Lo que no cambia
- La torre: su altura, sus 140 pisos, los rangos de cada departamento y sus identificadores. **No muevas ni bajes ningún departamento.**
- Las demás vistas y el comportamiento de las oficinas por dentro.
- Los límites que evitan que la cámara atraviese el suelo (`target.y >= 0` y la cámara por encima de 1,5 m).

## Calidad
- `npm run build` sin errores y la consola limpia.
- Probado con los 13 departamentos: desde la vista general, elegir cada uno lleva la cámara a ese piso y se puede girar alrededor de él.
- El vuelo dura lo mismo que en las otras vistas y no atraviesa la torre ni otros edificios.
- Las demás vistas («General», «Torre», «Helipuerto», «Plaza»…) funcionan igual que antes.
- Los cuadros por segundo no bajan.

## Entrega
1. La causa que encontraste, confirmada en la app.
2. Capturas: la lista de departamentos y la cámara llegando a AI Engineering y LLMOps, a Sala de resultados y a Dirección.
3. Los archivos que tocaste y de dónde sale la altura de cada departamento.
4. Lo que cambiarías.
~~~~
