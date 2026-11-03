# Prompt · Cambios al Concepto 03 de Gemini (hangares, torre, helicóptero y blockchain)

**Estado: BORRADOR PENDIENTE DE APROBACIÓN.**

Sirve para que Gemini, en Antigravity, ajuste el proyecto que tiene abierto (la app Vite de `localhost:5173`, «Concepto 03 · Sovereign Cyber-Foundry»). El objetivo es que quede coherente con la planeación y con la maqueta de Claude. El prompt va en cuatro partes: un **encabezado** que se pega siempre y **tres partes** que se pegan de una en una, en orden.

## Antes de pegar: decisiones que tomé por ti

Revísalas. Si alguna no te sirve, cámbiala en el texto antes de pegarlo.

1. **De los ocho hangares de Gemini quedan cuatro edificios más la torre.**
   - El 01 (inventario y repositorios) pasa a ser el **Muelle de repositorios**.
   - Del 02 al 05 (Supabase, RAG, MCP y frameworks) se unen en un solo **Cuarto de herramientas** con cuatro naves. La planeación dice «una máquina por herramienta» y un solo catálogo.
   - El 07 (Guardrails) entra en el **Hangar ARNÉS**, porque permisos, topes, aprobación e interruptor son piezas del arnés.
   - El 08 (planta full-stack) **es la torre**, porque ahí trabajan los departamentos.
2. **Ubicación:** el Muelle en el lote suroeste (L5), al lado de la entrada. El Cuarto de herramientas en el lote noroeste (L1), junto al ARNÉS. Los lotes L2, L3 y L4 quedan libres.
3. **Se deja solo el Concepto 03**, que es el que tenías activo, y se quitan las pestañas 01 y 02.
4. **La sala de resultados sigue dentro de la torre,** como dice la planeación. La propuesta de sacarla a un pabellón sigue sin decidir.
5. **Los rangos de pisos** salen de repartir 140 pisos por peso. Son de la maqueta, no del contrato, y pueden cambiar.

## Cómo usarlo

1. Antes de empezar, guarda una copia del proyecto de Gemini, o haz commit allá.
2. Pega el **encabezado** y luego la **Parte A**. Revisa con la lista del final.
3. Si quedó bien, pega el encabezado con la **Parte B**, y después con la **Parte C**.
4. Lo que apruebes lo traes al repositorio, a `1-gemini/visual/v2/`, en una rama `gemini/...`, sin la carpeta `.git` de allá.

---

## Encabezado (pégalo siempre al inicio)

```text
Vas a modificar el proyecto que tienes abierto: la escena 3D "Concepto 03 · Sovereign Cyber-Foundry" (Vite + Three.js). No empieces de cero: edita los archivos que ya existen y conserva lo que funciona.

REGLAS:
- Haz solo lo que pide la parte de abajo. No toques lo demás.
- No inventes cifras ni nombres. Los datos válidos son los de este mensaje. Si te falta un dato, no lo muestres y dímelo al final.
- El nombre de la empresa es DEVMINUS (DEV en blanco, MINUS en naranja #F26B21). Nunca "DevMinos".
- Unidades en metros. Ejes: +Z es el sur (la entrada), -Z es el norte (el Burj Khalifa queda al fondo), -X es el oeste (el mar).
- Que siga fluido en un portátil con RTX 3050: instancing para lo repetido, sombras de 2048, pixel ratio máximo 2.
- Antes de terminar, comprueba que todo lo que ya funcionaba sigue funcionando.
- Al final, entrégame: la lista de archivos que cambiaste, qué hiciste en cada uno, y los supuestos que tomaste.
```

---

## Parte A · Limpieza, coherencia y títulos

```text
PARTE A: LIMPIEZA DE LA INTERFAZ, COHERENCIA DE DATOS Y TÍTULOS. No cambies la geometría de los edificios en esta parte.

1. CORRIGE LOS DATOS
- La torre se llama "Torre DevMinus" y mide 770 m en total (590 m de cuerpo + aguja). Reemplaza todo "DevMinos" y todo "490 m".
- El helipuerto está a 547 m, no a 490 m.
- Contexto real permitido: Burj Khalifa 828 m (al fondo, norte-noreste) y Burj Al Arab 321 m (en el mar, al oeste).

2. QUITA
- El recuadro con el modelo del equipo ("ASUS TUF A15 // RTX 3050"), los FPS y las "calls". Déjalo solo si la URL lleva ?debug.
- Las pestañas "01. Isla Costera" y "02. Desierto Real". Queda solo el Concepto 03, sin pestañas.
- El botón "Disparar Dron" (sale dos veces) y el dron.
- Los cuatro botones de ángulo de cámara (Desde arriba, Diagonal, Eje central, Desde torre 490 m): pásalos a un solo menú "Vistas".
- El texto "Ampliado 4X Lateral / 3X Longitudinal" del título.

3. DEJA
- El plano 2D de la derecha, con clic para volar a cada edificio.
- La lista de edificios de la izquierda, como índice.
- "Ocultar letras 3D", "Modo Cinemático", "Atardecer dorado" y "Rayos X".
- La vía central que une los edificios.

4. ORDENA LOS CONTROLES EN TRES GRUPOS
- Arriba a la izquierda: marca DEVMINUS y el nombre de la escena.
- Arriba al centro: menú "Vistas" (General, Torre, Helipuerto, Muelle, Arnés, Herramientas, Minus Blockchain, Plano).
- Arriba a la derecha: luz (Mediodía, Atardecer dorado, Noche), Rayos X, Ocultar letras y Modo Cinemático.
- El botón principal "Traer repositorio" va solo, abajo al centro. Por ahora no hace nada: se programa en la Parte C.

5. TÍTULOS DE LOS EDIFICIOS
- En la escena 3D, solo un título corto: número + una o dos palabras, por ejemplo "01 · MUELLE". El nombre completo y su descripción van en una tarjeta al hacer clic o pasar el cursor.
- El título depende de la distancia: lejos, solo un punto de color con el número; a media distancia, número y nombre corto; cerca, nombre y una línea de qué hace.
- Si dos títulos se solapan en pantalla, esconde el menos importante. El edificio seleccionado siempre se ve.
- En la lista de la izquierda los nombres no se cortan con "…": que salten de línea.
- Numera los edificios por el recorrido del trabajo y dibuja una línea de color que una el 01 con el 02:
  01 · MUELLE (Muelle de repositorios)
  02 · TORRE (Torre DevMinus)
  03 · ARNÉS (Hangar ARNÉS, agente y LLMS)
  04 · HERRAMIENTAS (Cuarto de herramientas)
  05 · BLOCKCHAIN (Minus Blockchain)
  Del 03 y el 04 a la torre, línea punteada (dan servicio a la torre). El 05 no lleva línea.
```

---

## Parte B · Estructura del sitio, torre, hangares y blockchain

```text
PARTE B: ESTRUCTURA DEL SITIO Y DE LOS EDIFICIOS. Reorganiza y construye según este plano. Conserva los materiales, la luz y los efectos que ya tienes.

1. SUELO Y ENTORNO
- Quita el suelo plano naranja con cuadrícula. Pon: arena clara del desierto, plaza de travertino, calles de asfalto con línea central, y el mar del Golfo al oeste (la costa en x ≈ -1000, con playa y una fila de palmeras).
- Cada edificio va en un lote propio: losa de piedra clara con bordillo. Los lotes con edificio llevan bordillo dorado; los libres, bordillo de piedra y un cartel "LOTE Lx · libre para construir".
- Calles: dos norte-sur en x = -330 y x = +330; una este-oeste en z = -330 (norte) y otra en z = +640 (sur); el acceso desde la entrada en x = 0, de z = +360 a z = +640.

2. PLANO DE LOTES (centro x, z · ancho x fondo)
- 02 TORRE: centro (0, 0), con su laguna.
- 03 ARNÉS: lote oeste, (-572, 0) · 455 x 460.
- 05 BLOCKCHAIN: lote este, (+572, 0) · 455 x 460.
- 04 HERRAMIENTAS: lote L1, (-572, -460) · 455 x 200.
- 01 MUELLE: lote L5, (-572, +430) · 455 x 260.
- Libres: L2 (0, -460) · 560 x 200; L3 (+572, -460) · 455 x 200; L4 (+572, +430) · 455 x 260.

3. 02 · TORRE DEVMINUS (Espiral del Desierto)
- 770 m en total: 590 m de cuerpo de vidrio y una aguja de acero hasta los 770 m, con tres anillos dorados a 600, 640 y 680 m y una luz roja de aviación que parpadea en la punta.
- Planta en Y de tres lóbulos redondeados (radio de cada lóbulo entre 18 y 52 m).
- Siete escalones. Cada uno gira 12° respecto al de abajo y es más pequeño (factor de escala):
  0–140 m: 1,00 · 140–250 m: 0,88 · 250–340 m: 0,76 · 340–420 m: 0,64 · 420–490 m: 0,53 · 490–545 m: 0,43 · 545–590 m: 0,33.
- Una banda plateada marca el borde de cada escalón.
- Fachada de vidrio azul plateado con aletas verticales plateadas cada 3 m, y una línea fina en cada piso (4,2 m por piso, 140 pisos).
- Podio de lobby de 16 m de alto, un poco más ancho que la torre.
- Letrero DEVMINUS de 54 m de ancho en la fachada sur, a 398 m, entre dos lóbulos del cuarto escalón. Otro letrero de 92 m sobre dos postes en la entrada (z = +288).
- Helipuerto en voladizo desde el sexto escalón, a 547 m, de 13 m de radio: losa oscura, círculo dorado, "H" blanca, luces verdes en el borde, apoyado en una viga cajón y una diagonal de acero.
- Alrededor: plaza circular de 150 m de radio, laguna turquesa entre 152 y 240 m con 48 fuentes en anillo (a 196 m), paseo hasta 262 m con palmeras, y una calzada de 36 m de ancho que cruza la laguna hacia el sur.
- Al sur de la torre, el parqueadero del dueño y los socios (6 deportivos, sin marcas) y, al lado, el parqueadero de agentes (4 filas ordenadas).

4. DEPARTAMENTOS DENTRO DE LA TORRE (de abajo hacia arriba)
Cada departamento ocupa una franja de pisos. Al seleccionarlo, su franja se ilumina con su color y aparece una tarjeta. Los rangos son de la maqueta y pueden cambiar. Solo seis departamentos tienen número de agentes; los demás dicen "Equipo por definir". El total de agentes es 46.

| Pisos | Departamento | id | Recibe repos | Agentes | Color |
|---|---|---|---|---|---|
| P1–P4 | Recepción y triaje | recepcion-triaje | sí | por definir | #c9a96e |
| P5–P14 | Frontend y UX | frontend-ux | sí | 7 | #3b82f6 |
| P15–P25 | Backend y APIs | backend-apis | sí | 8 | #22c55e |
| P26–P32 | Datos y SQL | datos-sql | sí | 5 (crece a 7) | #06b6d4 |
| P33–P38 | QA y pruebas | qa-pruebas | sí | por definir | #84cc16 |
| P39–P45 | DevOps y nube | devops-cloud | sí | 6 | #f97316 |
| P46–P51 | Seguridad | seguridad | sí | por definir | #ef4444 |
| P52–P57 | Arquitectura y calidad | arquitectura-calidad | sí | por definir | #f0abfc |
| P58–P62 | Documentación y producto | documentacion-producto | sí | por definir | #e5e7eb |
| P63–P66 | Cuarto de máquinas (arnés, loop y grafo) | cuarto-maquinas-arnes | no | por definir | #64748b |
| P67–P70 | Cuarto de herramientas | cuarto-herramientas | no | por definir | #a8a29e |
| P71–P83 | AI Engineering | ai-engineering | sí | 11 | #7c3aed |
| P84–P89 | Costos y eficiencia | costos-eficiencia | no | 9 | #2dd4bf |
| P90–P96 | Marketing Digital | marketing-digital | sí | por definir | #ec4899 |
| P97–P103 | Blockchain | blockchain | sí | por definir | #f59e0b |
| P104–P122 | Pisos de reserva | reserva | no | por definir | #94a3b8 |
| P123–P127 | Sala de resultados | sala-resultados | no | por definir | #38bdf8 |
| P128–P140 | Dirección y suite presidencial | direccion-ceo | no | por definir | #d9a521 |

Qué hace cada uno (para la tarjeta, una línea):
- Recepción y triaje: el CEO recibe el repositorio, lo clasifica y lo asigna al piso que corresponde.
- Frontend y UX: interfaces, componentes, accesibilidad y rendimiento web.
- Backend y APIs: servicios, endpoints, autenticación y lógica de negocio.
- Datos y SQL: esquemas, migraciones, consultas y calidad de los datos.
- QA y pruebas: pruebas unitarias, de integración y de extremo a extremo.
- DevOps y nube: integración continua, contenedores, despliegue y monitoreo.
- Seguridad: secretos expuestos, dependencias vulnerables y permisos.
- Arquitectura y calidad: revisión de código, refactorización y deuda técnica.
- Documentación y producto: README, documentación técnica y hoja de ruta.
- Cuarto de máquinas: la máquina del arnés y su configuración.
- Cuarto de herramientas: el catálogo único de herramientas.
- AI Engineering: LLM y prompts, RAG, agentes y MCP. Es el piso central del proyecto.
- Costos y eficiencia: mide tokens, contexto y llamadas de los agentes y propone ahorros.
- Marketing Digital: páginas de aterrizaje, SEO, analítica y contenido.
- Blockchain: contratos inteligentes, nodos y auditoría.
- Pisos de reserva: obra gris para sumar departamentos sin mover los demás.
- Sala de resultados: maqueta holográfica de lo construido o mejorado.
- Dirección y suite presidencial: oficina del CEO, con acceso directo al helipuerto.

5. 01 · MUELLE DE REPOSITORIOS (antes "Mega-Hangar de Inventarios & Repositorios")
- Nave de carga de unos 160 x 90 m y 30 m de alto, con fachada de vidrio y estructura metálica oscura.
- En la cubierta, un helipuerto propio de 13 m de radio, con luces verdes: ahí recoge el helicóptero.
- Tres bahías de espera iguales, con un indicador "máximo 3": la cola del arnés admite tres repositorios a la vez.
- Cada repositorio se ve como un cubo luminoso de 4 m. No le pongas nombres de repositorios reales.

6. 03 · HANGAR ARNÉS, AGENTE Y LLMS (absorbe el antiguo "07 Guardrails")
- Hangar de 240 x 200 m: muros de vidrio de 50 m y bóveda acristalada con 32 m de flecha (82 m en total), pórticos metálicos con costillas, letrero "ARNÉS" en la fachada sur (ARN blanco, ÉS naranja) y un portón al este por donde salen los cables.
- Dentro, nueve estaciones, cada una con su rótulo:
  1. Cola de repositorios (máximo 3): tres contenedores naranjas.
  2. Grafo de agentes: nodos violetas unidos por líneas, girando despacio.
  3. Motor de loops (en el centro): tres anillos que giran (mejorar, revisar, aprobar, repetir).
  4. Preguntas y decisiones: una pila de paneles amarillos.
  5. Aprobación humana: un pórtico con un campo verde. Nada se aplica sin un sí.
  6. Registro de eventos: una pantalla larga con líneas que se desplazan.
  7. Permisos por rol: cuatro arcos de colores, cada uno con su llave.
  8. Topes: tres medidores (vueltas, tiempo, costo).
  9. Interruptor de emergencia: un botón rojo grande con jaula.
- Al este del hangar, el AGENTE: un robot blanco de unos 196 m sobre una base de acoplamiento, con detalles naranjas y núcleo azul en el pecho. Lleva puesto el arnés: correas verticales y una horizontal en el pecho, cinturón, lazos en los muslos y un bastidor dorsal dorado con seis puertos. Seis cables de colores salen del portón del hangar y llegan a esos puertos, con pulsos de luz que viajan por ellos. El robot da la espalda al hangar.
- Sobre la cabeza del robot flota un CEREBRO de unos 68 m, a unos 270 m de altura: dos hemisferios con pliegues, cerebelo y tronco, puntos de luz como sinapsis y dos anillos que orbitan. Un haz de luz azul con anillos que suben lo une a la cabeza. Encima, el letrero "LLMS", que siempre mira a la cámara.

7. 04 · CUARTO DE HERRAMIENTAS (absorbe los antiguos 02 Supabase, 03 RAG, 04 MCP y 05 Frameworks)
- Un solo edificio de unos 200 x 90 m, con cuatro naves iguales en fila, cada una con su rótulo:
  Bases de datos · Vectores y RAG · MCP y conectores · Frameworks.
- En la fachada, la regla del catálogo: "Si no está en el catálogo, no se usa".

8. 05 · MINUS BLOCKCHAIN
- Cinco pisos monumentales de 22 m de alto sobre un podio de piedra de 6 m. Planta de 300 x 190 m.
- Cada piso es un bloque de vidrio con una losa blanca gruesa (2,2 m) y montantes oscuros cada 8 m. Los bloques se desplazan 9 m a un lado y al otro, alternando.
- Una cadena dorada de eslabones grandes sube por las cuatro esquinas, de la base a la cubierta: los bloques encadenados.
- Pórtico de ocho columnas doradas en la fachada sur, de la base a la cubierta, con el centro libre.
- Escalinata, plaza con espejo de agua y una fila de faroles al frente.
- En la cubierta, el letrero "MINUS BLOCKCHAIN" (MINUS naranja, BLOCKCHAIN blanco) y dos balizas rojas.
- Pisos, con su nombre en la fachada y algo visible dentro:
  1 · RECEPCIÓN: mostrador dorado curvo, columnas y muro con el logo.
  2 · TRANSACCIONES: bloques de colores que viajan por cuatro carriles.
  3 · TRAZABILIDAD BLOCKCHAIN: una cadena de doce bloques y un anillo que la recorre.
  4 · CONTABILIDAD BLOCKCHAIN: filas de puestos con pantalla y un muro tipo libro mayor.
  5 · RESERVA: obra gris, piso por definir.
```

---

## Parte C · El helicóptero trae el repositorio

```text
PARTE C: RECORRIDO "TRAER REPOSITORIO". Programa el botón "Traer repositorio" de la Parte A. Reemplaza el botón "Despegar Helicóptero".

EL HELICÓPTERO
- Ejecutivo negro con detalles dorados, rotor de cuatro palas, rotor de cola, patines dorados y una luz roja que parpadea.
- En reposo está posado en el helipuerto de la torre (547 m), con el rotor detenido.

ANTES DE DESPEGAR
- Al pulsar "Traer repositorio" aparece un selector con los departamentos que reciben repositorios (los marcados "sí" en la tabla de la Parte B) y la opción "Que decida el CEO", que elige uno al azar entre ellos.

EL RECORRIDO (duraciones aproximadas)
1. Despegue (3 s): el rotor acelera y el helicóptero sube 40 m sobre el helipuerto.
2. Ida (10 s): vuela en curva suave hasta el Muelle de repositorios (lote L5), bajando hasta unos 150 m.
3. Recogida (4 s): aterriza en el helipuerto del muelle. Un cubo luminoso, el repositorio, sale de una de las tres bahías y se engancha bajo el helicóptero.
4. Vuelta (10 s): regresa a la torre con el cubo colgando y aterriza en el helipuerto de 547 m.
5. Bajada a recepción (5 s): el cubo baja por el núcleo central de la torre hasta Recepción y triaje (P1–P4). Durante la bajada la torre pasa a Rayos X (semitransparente) para que se vea el cubo.
6. Triaje (2 s): el cubo se detiene en recepción y aparece una tarjeta: "El CEO clasifica el repositorio y lo asigna".
7. Subida al departamento (5 s): el cubo sube por el núcleo hasta el departamento elegido. Su franja de pisos se ilumina con su color y aparece su tarjeta (nombre, pisos y agentes, o "Equipo por definir").
8. Fin: la torre vuelve a verse normal, el helicóptero queda posado con el rotor detenido y la cámara queda libre.

LA CÁMARA
- Mientras vuela el helicóptero, la cámara lo sigue desde atrás y un poco arriba (unos 55 m detrás y 16 m arriba), con movimiento suave. Cuando aterriza, se aleja un poco (unos 70 m detrás y 30 m arriba) para que se vea la plataforma.
- En las fases 5 a 7 la cámara sigue al cubo desde un costado de la torre, a unas tres veces el radio de la torre a esa altura.
- Si el usuario arrastra la cámara, deja de seguir y aparecen dos botones: "Seguir el recorrido" y "Cancelar". "Cancelar" deja el helicóptero en la torre y quita el cubo.
- Si no se ha pulsado "Traer repositorio", la cámara es libre y el helicóptero no se mueve.
- Con prefers-reduced-motion, salta de fase en fase sin animación.

UN INDICADOR
- Mientras dura el recorrido, una barra pequeña abajo muestra la fase actual: Despegue, Recogida, Vuelta, Recepción, Departamento.
```

---

## Qué revisar antes de aprobar cada parte

**Parte A**
- [ ] No aparece «DevMinos», «490 m», el modelo del equipo ni los FPS (salvo con `?debug`).
- [ ] Solo queda el Concepto 03, sin dron ni botones duplicados.
- [ ] Los controles quedan en tres grupos y el botón «Traer repositorio» va abajo al centro.
- [ ] Los títulos no se pisan y la lista no corta nombres.

**Parte B**
- [ ] La torre mide 770 m, con los siete escalones girados y el helipuerto a 547 m.
- [ ] Hay cinco edificios numerados del 01 al 05, en sus lotes, y tres lotes libres.
- [ ] Los 18 departamentos aparecen en ese orden; solo seis tienen número de agentes y la suma da 46.
- [ ] El ARNÉS tiene sus nueve estaciones, el robot lleva el arnés puesto con seis cables, y el cerebro LLMS flota encima.
- [ ] MINUS BLOCKCHAIN tiene sus cinco pisos con nombre, la cadena dorada y el pórtico.

**Parte C**
- [ ] El recorrido completo funciona: despegue, recogida en el muelle, vuelta, recepción, departamento.
- [ ] La cámara sigue al helicóptero y luego al cubo, y se puede soltar y retomar.
- [ ] Solo se puede elegir un departamento que recibe repositorios.

## Frases para corregir un resultado

| Si pasa esto | Escribe |
|---|---|
| Cambió una cifra o un nombre | Restaura los datos exactamente como están en mi mensaje. No inventes cifras. |
| Rehízo todo desde cero | No empieces de cero: edita los archivos existentes y conserva lo que funcionaba. |
| Se volvió lento | Reduce la carga: instancing, menos sombras y menos polígonos. Que siga fluido en una RTX 3050. |
| La cámara se pierde | La cámara debe seguir al helicóptero desde atrás y arriba, con movimiento suave, y luego al cubo. |
| Cortó partes del código | Entrégame los archivos completos, sin comentarios del tipo "el resto igual". |
