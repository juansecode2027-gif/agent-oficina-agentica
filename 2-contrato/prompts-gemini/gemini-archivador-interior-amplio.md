# Prompt para Gemini: interior del Archivador — monitores de frente e interior amplio

> Redactado por Claude el 2026-11-18 a pedido de Juanse, después de revisar en la app el commit de Gemini «implementar interior del hangar Archivador General y panel 2D de consulta». El panel 2D funciona y sigue el contrato; lo que falla es la escena 3D por dentro. Solo visual: no cambia el contrato ni los datos.

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta la captura del interior tal como se ve hoy (los monitores pegados a la pared izquierda, de lado).
2. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Hangar «Archivador General»: monitores de frente e interior amplio

## Qué pasa hoy
El panel 2D del Archivador funciona muy bien y sigue el contrato. El problema está en la escena 3D por dentro: al entrar con «Ver interior (X-Ray)», Juanse no ve nada útil.
- **Los dos monitores quedaron pegados a la pared izquierda y de lado**: uno se ve a medias y el otro queda casi fuera de la pantalla.
- El centro de la vista lo ocupan el letrero de flujo («AR · Archivador General · Etapa 01–04») y unos pilares blancos.
- Por el techo abierto se ven los letreros de la Torre («P11–P23 · FRONTEND», «P6–P10 · RECEPCIÓN Y TRIAJE»), que tapan la escena y rompen la sensación de estar adentro.
- La tarjeta de información de la derecha tapa el tercio derecho de la pantalla.

## La causa (léela en el código antes de tocar nada)
El hangar del Archivador tiene `alignZAxis: true`, así que su grupo está **girado 90°** (`group.rotation.y = Math.PI / 2` en `concept4_builder.js`). `buildArchivadorInterior4` colocó los monitores como si el frente del hangar mirara hacia +Z (`x: ±14.5`, `z: -18`, pantallas mirando a +Z local). Con el giro, el eje X local pasa a ser la profundidad y el Z local pasa a ser el lado: los dos monitores terminan en la pared izquierda (X mundial −18 respecto del centro), uno cerca y otro lejos, y mirando hacia un costado. La cámara de interior está en `interiorCameraOffset {x: -145, y: 26, z: 314}` mirando a `interiorLookAtOffset {x: -145, y: 22, z: 252}`, es decir, a lo largo del hangar. Confírmalo y corrígelo **teniendo en cuenta el giro del grupo** (o calculando las posiciones en el marco del mundo), no con valores ajustados a ojo.

Medidas del hangar: `HANGAR_W = 132`, `HANGAR_D = 81.84`, `HANGAR_H = 46` (con el giro, 132 m quedan a lo largo de la vista y unos 82 m de ancho).

## Qué te pido (dos cosas)

### 1. Los monitores de frente y bien encuadrados
- Los **dos monitores en la pared del fondo** (la que la cámara de interior tiene enfrente), lado a lado, **de frente a la cámara**, a la altura de la vista, completos en la pantalla sin girar la cámara.
- Que se lean desde la entrada: tamaño grande y buen contraste.
- **La tarjeta de información no los tapa:** al entrar al interior, la tarjeta se colapsa a una barra pequeña (o se mueve), o los monitores quedan en la zona de la pantalla que la tarjeta no cubre. Elige lo que se vea mejor y dilo.
- El **letrero de flujo** sube a la parte alta de la pared del fondo, **encima** de los monitores, sin taparlos.
- La **consola central** queda delante de los monitores, más baja que ellos, sin tapar las pantallas. Sigue abriendo el panel 2D al hacer clic.
- Los **pilares blancos** del centro salen del pasillo central: si son de la plantilla de los hangares, en este hangar van a los lados.

### 2. Que desde adentro se vea muy amplio
Al entrar, Juanse tiene que sentir que está dentro de una nave grande, de 132 m de fondo y 46 m de alto.
- **Cámara de entrada:** desde la puerta, a una altura algo mayor que la de una persona (por ejemplo, entre 8 y 12 m), mirando a lo largo de toda la nave, con una leve inclinación hacia abajo. Que se vean el piso, las dos paredes laterales, el techo y la pared del fondo con los monitores: la perspectiva hasta el fondo es lo que da la sensación de amplitud.
- **Campo de visión más abierto solo en el interior** (por ejemplo, de 60° a 65°), y que vuelva al valor normal al salir.
- **Techo cerrado al estar adentro:** en el modo interior se ve el techo desde abajo (con franjas de luz o tragaluces), no el cielo. El corte del techo (X-Ray) se queda para la vista desde afuera.
- **Ocultar los letreros flotantes de los demás edificios** mientras se está adentro (los de la Torre se ven a través del techo y de las paredes).
- **Escala y repetición:** racks de almacenamiento alineados a lo largo de las paredes laterales, en fila hasta el fondo; columnas o pórticos estructurales repetidos a lo largo de la nave; y, si quieres, dos o tres siluetas de personas pequeñas para que se entienda el tamaño.
- **Luz de nave:** luz cenital en franjas a lo largo del techo, piso con un reflejo suave y la pared del fondo un poco más iluminada para que la mirada vaya a los monitores. Que funcione en las tres horas del día.
- **Despejado:** nada grande en el pasillo central entre la cámara y la pared del fondo.

## Lo que no cambia
- El panel 2D, la fuente de datos, las rutas fijas del servidor, el contrato y el botón «Abrir Archivador General (Panel 2D)».
- El exterior del hangar, su ubicación y los demás hangares (Memoria, Evals, Centro de operaciones): iguales que antes.
- Que hacer clic en un monitor o en la consola abra el panel 2D.

## Rendimiento
- Instancias para lo repetido (racks, columnas, luces), materiales compartidos y sin sombras dinámicas nuevas.
- Mide los cuadros por segundo dentro del hangar y en la vista general, antes y después. Meta: 60 en `concept4`.
- Los monitores siguen redibujándose de 8 a 10 veces por segundo y solo si se ven.

## Calidad
- `npm run build` sin errores y la consola limpia.
- Probado entrando con «Ver interior (X-Ray)» desde el menú de la izquierda (AR), con la tarjeta de información abierta y cerrada.
- Al salir del interior, la cámara, el campo de visión, el techo y los letreros vuelven como estaban.

## Entrega
1. La causa que encontraste, confirmada en el código.
2. Capturas desde la cámara de interior, con la tarjeta abierta y cerrada, a mediodía, al atardecer y de noche.
3. Una captura del exterior para mostrar que no cambió.
4. Cuadros por segundo antes y después, y los archivos que tocaste.
5. Lo que cambiarías.
~~~~
