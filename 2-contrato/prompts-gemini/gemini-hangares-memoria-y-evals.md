# Prompt para Gemini: hangares Memoria y Evals cerca del Archivador

> Creado el 2026-11-10. Destino: Gemini, sobre `Repositorios NO comerciales/OFICINA AGENTICA DEVMINUS DUBAI/1-gemini/visual/app/` (escena `concept4`).
> Fuente de lo que llevan los hangares: decisiones A19 (Memoria con tres monitores), A20 y A21 (Evals de dos pisos) y A34 (el Archivador guarda el contenido; las memorias guardan punteros) del `DECISIONES.md` del proyecto de Dubái. Hoy ninguno de los dos hangares existe en `concept4_data.js`.
> Solo se dibuja: la lógica y los datos reales los construye Claude en `3-claude/` (`publicar.py`). Mientras tanto, los monitores muestran los datos de ejemplo.
> Pegar después de que el piso AI Engineering se haya replanteado, o antes: no depende de eso.

## Prompt

```text
Quiero agregar dos hangares nuevos al distrito de concept4, cerca del Archivador General: Memoria y Evals. No cambies la distribución existente, la torre, el campus de Frameworks IA ni la lógica: solo agrega estos dos edificios y sus datos. No toques nada fuera de 1-gemini/. Reglas: primero propón la ubicación y espera mi visto bueno; luego construye.

## Qué son (para que los dibujes con sentido)
- Memoria: el hangar donde se guardan los tres tipos de memoria de los agentes. Lleva tres monitores grandes, uno por tipo:
  1. Semantic: los documentos .md de este proyecto (no de repositorios de clientes).
  2. Episodic: las trazas, organizadas por oficina y, dentro, por orquestación; cada oficina saca de aquí solo las suyas.
  3. Procedural: los agentes, orquestaciones, reglas y grafos de cada oficina, más los casos de prueba.
- Evals: el hangar de la medición de calidad. Tiene dos pisos:
  · Piso General: los evals compartidos por todos los que comparten el arnés grande, con un monitor grande y un panel de indicadores.
  · Piso Independiente: un panel donde se elige a qué se le aplican evals (un piso de la torre, una orquestación o un agente), cada uno con evals independientes de los generales; también con monitor grande y panel de indicadores.
  Los paneles muestran categorías y fórmulas de indicadores (solo teoría y datos de ejemplo; sin casos reales de ningún proyecto).
- Relación con el Archivador: el Archivador guarda el contenido completo; la Memoria guarda solo punteros hacia él y no duplica nada. Las trazas de la Memoria alimentan a Evals.

## Paso 1: lee y propón (no construyas todavía)
1. Lee concept4_data.js (PIPELINE_STAGES_4, las entradas 'hangar-operaciones' y 'hangar-archivador'), las constantes de posición (ARCHIVADOR_Z = 260, OPERACIONES_Z = 415, HANGAR_X, tamaños HANGAR_W/D/H) y cómo concept4_builder.js construye el Archivador (busca stage.id === 'hangar-archivador') y los carriles y la explanada del eje central.
2. Mide el espacio libre alrededor del Archivador sin pisar carriles, explanada, hangares de las columnas (±343.20 m) ni la plaza de la sede. Propón dos o tres opciones de ubicación para Memoria y Evals, con coordenadas, distancia a los edificios vecinos y por qué. Criterios: cerca del Archivador; Memoria lo más pegada posible a él (porque guarda punteros hacia él); Evals junto a Memoria (recibe sus trazas); simetría respecto al eje X = 0 si es posible; que se lean como un grupo («Archivo y medición») sin tapar la vista del eje central.
3. Dime qué costaría en draw calls y triángulos (el hardware objetivo es una RTX 3050 de 4 GB; hoy concept4 va a 60 FPS) y cómo lo mantendrías: instancias para lo repetido, materiales compartidos, sin sombras dinámicas nuevas.
4. Espera mi confirmación.

## Paso 2: construye
- Agrega dos entradas a PIPELINE_STAGES_4, copiando la forma de la entrada del Archivador: ids 'hangar-memoria' y 'hangar-evals', codeNumber 'ME' y 'EV', isCentralAxis false, step null, mismas dimensiones HANGAR_W/D/H, color propio cada uno (que no choque con la paleta de los vecinos), cámaras exterior e interior como las demás, flowSteps y flowText:
  · Memoria: 'Documento / traza / agente' → 'Puntero al Archivador' → 'Consulta por oficina' → 'Monitor'.
  · Evals: 'Trazas de la Memoria' → 'Casos y datasets' → 'Evaluadores' → 'Indicadores'.
- Fachada, letrero y rótulo de techo con el mismo estilo de los demás hangares (letrero legible, nombre en español, tipografía y tamaños consistentes).
- Interior de Memoria: tres monitores grandes en fila o en U, cada uno con su título (Semantic, Episodic, Procedural), su contador de elementos de ejemplo y un listado corto de ejemplos inventados. Un conducto o línea de luz suave de «punteros» que sale de la Memoria hacia el Archivador (discreta, sin animaciones pesadas).
- Interior de Evals: dos pisos visibles (por transparencia parcial o corte, como lo hayas hecho en otros hangares). Piso General: un monitor grande con un panel de indicadores (barras o medidores de ejemplo). Piso Independiente: un monitor grande con un selector (lista de piso de la torre, orquestación y agente) y, al lado, el panel de indicadores del elegido. Los números son de ejemplo y se marcan como «datos de ejemplo».
- Los monitores se dibujan en canvas, como las pantallas de la oficina: se redibujan entre 8 y 10 veces por segundo y solo si se están viendo. Deja los datos detrás de una función o fuente de datos (como OfficeDataSource), para que después Claude conecte los JSON reales sin tocar el dibujo. Hoy usa datos de ejemplo.
- El panel de información al seleccionar cada hangar (como el del Archivador) debe contar en dos o tres líneas qué guarda y cómo se conecta con los vecinos.
- Si el mapa o la lista de navegación (menú, minimapa, atajos de cámara) muestra los hangares, incluye los dos nuevos con su nombre.

## Verificación
- Corre el build y revisa que la consola esté limpia.
- Reporta FPS, draw calls y triángulos antes y después, en las vistas: entrada, vista aérea y cada hangar nuevo por dentro. Debe mantenerse en 60 FPS en concept4.
- Muéstrame capturas del exterior de ambos hangares junto al Archivador y del interior de cada uno.
- Dime qué archivos cambiaste y qué datos de ejemplo usaste, para que Claude sepa qué JSON tiene que publicar.
```

## Después de que Gemini lo termine (para ti)

1. Avisa a la sesión de Claude del proyecto de Dubái: los dos hangares ya existen en `concept4_data.js` y esperan los JSON reales de Memoria (`publicar.py`, un JSON por monitor) y de Evals (cuando existan trazas reales y se construya P16, P18 y P19).
2. Hoy los monitores de Evals son de ejemplo a propósito: los evals propios (P16 a P19) siguen aplazados hasta que haya trazas reales.
