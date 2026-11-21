# Prompt para Gemini · Corrección del canvas de la línea CI/CD: escala, suelo y cámara

> Redactado por Claude el 2026-11-20 tras ver la primera entrega de `?concept=linea-cicd`. Corrige el mismo canvas; no toca el campus.
> **Diagnóstico** (leído en `concepts/cicd_line/CicdLineBuilder.js`, `registry.js` y `main.js`):
> - La línea mide 840 m, pero sus piezas quedaron a la escala del artefacto original: banda de 3,2 m, rodillos de 0,12 m, estaciones de 2 a 7 m de alto, pórticos de 16 m y piezas de 1,8 m. Al lado de los vecinos (32 a 48 m de alto) y vista desde lejos, la línea se ve como una tira plana.
> - No hay suelo fuera de la explanada de 260 m: lo café que llena la pantalla es la mitad baja del domo del cielo (`uGroundColor`).
> - La cámara de llegada no encuadra la línea.
> - El prompt anterior pedía «escala de campus» sin dar medidas; aquí van.

## Prompt

~~~~markdown
# Corrección del canvas `?concept=linea-cicd`: escala de campus, suelo y cámara

Vi la primera entrega y ya se puede revisar, pero hay tres problemas. **Corrige el mismo canvas.** No toques el campus ni las demás escenas. Commits con `[gemini]`.

## 1 · Escala: la línea se ve como una tira plana
La línea mide 840 m, pero sus piezas quedaron a la escala del artefacto original:
- banda de 3,2 m y rodillos de 0,12 m;
- estaciones de 2 a 7 m de alto y pórticos de 16 m;
- piezas de 1,8 m.

Al lado de los vecinos (32 a 48 m) desaparece. Llévala a **escala de campus**: debe leerse como una obra del tamaño de los hangares, que miden 46 m de alto.

| Elemento | Hoy | Medida nueva |
|---|---|---|
| Banda principal | 3,2 m de ancho, a ras del piso | **16 m** de ancho, elevada **5 m** sobre pilares, con barandas y rodillos visibles |
| Banda roja de retorno | 2,4 m | **8 m** de ancho, elevada 3 m |
| Piezas que viajan | 1,8 m | **8 a 10 m**, luminosas |
| Arcos de la fase B (estaciones 3 a 10) | ~2 m | Pórticos de **30 m de alto × 40 m de ancho** que la banda atraviesa |
| Naves de las estaciones | 2 a 7 m | **25 a 45 m** de alto, cada una con forma propia |
| Máquina de empaquetado (11) | 18 × 14 × 32 m | **60 × 35 × 45 m**: la pieza más grande de la línea |
| Aprobación humana (14) | caseta de 4 m | Compuerta monumental de **35 m** con la barrera cruzando la banda |
| Pantalla final (T) | 32 × 18 m | **90 × 50 m**, de pie y mirando al frente |
| Pórtico «05 · CI/CD · GitHub Actions» | 26 × 16 m | **70 m de ancho × 40 m de alto** |
| Números de estación | pequeños | **10 a 12 m** de alto, legibles desde la vista de llegada |
| Lámparas de estado | esferas de 0,55 m | **3 a 4 m**, con brillo |
| Árboles | conos de 7 m | **15 a 20 m** |

Las posiciones no cambian: eje x = +540, de z = −220 a +620, las fases donde están y 20 m de explanada entre fases. Si al crecer algo choca con su vecina, achica la nave, nunca la explanada. Mantén las distancias mínimas a los vecinos: 40 m a SpaceX, Binance y Frameworks, y 80 m a Memoria, Evals y RAG.

## 2 · Suelo: todo se ve café
Fuera de la explanada de 260 m no hay suelo, y lo café que llena la pantalla es la mitad baja del domo del cielo.
- Agrega **un terreno de campus amplio**, de al menos 4 × 4 km, con el mismo material y color del suelo del concepto 4, para que la escena se vea igual que el campus real.
- La explanada de la línea va encima, más clara, con sus juntas y los bordes de color de cada fase.
- Revisa que el cielo se vea en los tres modos (Mediodía, Atardecer dorado y Noche).

## 3 · Cámara de llegada
Hoy la línea se ve diminuta y lejos.
- La vista de llegada debe mostrar **la línea completa en diagonal**, ocupando unas tres cuartas partes del ancho de la pantalla, desde unos 30° de altura. La pantalla final queda al frente y la fase A al fondo.
- Calcula la posición a partir del tamaño de la línea; no uses números fijos que dejen la línea pequeña.
- La cámara de cada fase debe encuadrar sus estaciones de cerca, con la nave más alta completa en pantalla.

## Detalles
- **Vecinos:** grises, con opacidad baja (0,25 a 0,35) y su nombre en un letrero grande y legible. Hoy los letreros no se leen.
- **Barra superior:** se corta a la derecha («Ver vecin…»). Compáctala o pásala a dos filas en pantallas de 1920 px o menos.

## Qué me entregas
1. Las mismas capturas que la vez pasada:
   - vista de llegada de día y de noche;
   - vista desde arriba;
   - una por fase y otra de la pantalla final;
   - *Falla en evals* y *Rollback* a mitad de recorrido.
2. Una captura de cerca de la banda con piezas pasando por un arco de la fase B.
3. Los fps en la vista de llegada.
4. Las distancias a los vecinos, medidas otra vez después de agrandar.
~~~~
