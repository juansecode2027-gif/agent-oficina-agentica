# Prompt para Gemini: letrero con el nombre del departamento sobre las pantallas (oficina de Backend, dos propuestas)

> Redactado por Claude el 2026-11-18 a pedido de Juanse. Solo visual: no cambia el contrato ni los datos de los agentes.

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta la captura de la oficina de Backend con el diseño DevMinus (`?concept=oficina-backend&diseno=devminus`) y el recorte de la pared de arriba de las pantallas.
2. Pega todo lo que está dentro del bloque.
3. Cuando veas las dos propuestas, le dices a Gemini cuál queda.

## Prompt

~~~~markdown
# Oficina de Backend: un letrero con el nombre del departamento sobre las pantallas (dos propuestas para escoger)

## Qué te pido
El diseño **DevMinus (Ámbar)** queda como el diseño de la oficina de Backend (`?concept=oficina-backend&diseno=devminus`). Sobre él, crea **dos propuestas de letrero** con el nombre del departamento, ubicado **arriba de las pantallas** (la pantalla gigante y la de «BACKEND & APIS» de la derecha), para que Juanse escoja una:

| Propuesta | Variante |
|---|---|
| **A · «Bronce y ónix»** | `?concept=oficina-backend&diseno=devminus&letrero=a` |
| **B · «Luz lineal»** | `?concept=oficina-backend&diseno=devminus&letrero=b` |

Las dos tienen que **adecuarse al entorno de la oficina** (paredes greige con ranuras, ónix ámbar retroiluminado, nogal, bronce y negro) y a la vez ser **llamativas**: el nombre del departamento es lo primero que se lee al entrar a la sala. Que sean **distintas entre sí en estilo, forma y material**, no la misma idea en dos colores.

Deja **un artefacto de revisión por propuesta**, con capturas y un recorrido corto. Mientras Juanse no elija, la oficina sin `&letrero=` se queda como está hoy.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime cuál recomiendas y por qué.

## El texto del letrero
- **Nombre principal:** «BACKEND & APIs».
- **Línea secundaria, más pequeña:** «DevMinus · Departamento de Backend» (o equivalente corto que quepa bien).
- **Que salga de los datos de la oficina, no escrito a mano en la escena.** Hoy `backend_apis_data.js` tiene `name: 'Oficina Backend & APIs'`. Agrega un campo propio para el letrero (por ejemplo `letrero: { titulo, subtitulo }`) y léelo desde ahí. Así la misma pieza servirá después para Frontend y AI Engineering cambiando solo sus datos (no lo actives todavía en esas oficinas).

## Propuesta A · «Bronce y ónix» (elegante, de materiales)
- **Letras corpóreas en bronce dorado** (`#B08A52`), con volumen real y bordes biselados, montadas a unos centímetros de la pared.
- **Retroiluminación en halo:** una luz cálida (2.700–3.000 K) sale por detrás de cada letra y dibuja su contorno sobre una **franja de ónix ámbar** o de nogal que corre de lado a lado sobre las pantallas.
- La línea secundaria en letras más finas, en negro mate (`#121212`) o bronce.
- Que se sienta como el letrero de la recepción de un hotel de lujo en Dubái.

## Propuesta B · «Luz lineal» (llamativa, tecnológica)
- **Una sola pieza colgada del riel del techo**, con la misma familia que las lámparas lineales de la sala: un marco largo y delgado en negro (`#121212`) con remates de bronce.
- **El nombre escrito con luz**: trazo continuo tipo neón en ámbar y naranja DevMinus, con un brillo (bloom) moderado.
- **Una tira de estado debajo del nombre**, conectada a los datos de la oficina: el paso actual («Pasos 6–8 de 13 · Servicios») y un punto por cada agente con el color de su estado (trabajando, en espera, terminado). Así el letrero también informa.
- Una animación sutil (un barrido de luz cada pocos segundos o el punto del agente activo que pulsa), nunca un parpadeo molesto.

## Lo que comparten las dos
- **Ubicación:** centrado sobre la pantalla gigante, abarcando también la pantalla de la derecha. Si la pared no tiene altura suficiente (hoy la franja entre las pantallas y el borde superior es corta), sube la pared o cuelga el letrero del techo; no lo encojas hasta que no se lea.
- **El letrerito actual de «BACKEND & APIS»** sobre la pantalla de la derecha: si queda redundante con el letrero nuevo, quítalo o conviértelo en el título de esa pantalla.
- **Se lee bien desde la cámara inicial** y a las tres horas: a mediodía por contraste, al atardecer con la luz cálida, y de noche como la pieza más luminosa de la pared junto al ónix.
- **Tipografía con licencia libre** (OFL o similar), elegante y geométrica; anota cuál usaste y de dónde salió. Nada de logos ni marcas registradas.
- **Rendimiento:** el texto en una textura o geometría reutilizable; sin subir las llamadas de dibujo de forma notable. Mide los cuadros por segundo con y sin letrero (meta de 50 a 60).
- Libera la memoria del letrero al cambiar de oficina o de propuesta.

## Lo que se conserva
- El diseño DevMinus de la oficina, la distribución, los agentes, las pantallas, las barras, las puertas y los modos de hora.
- Los diseños `noche` y `base`, y las oficinas `oficina-ai` y `oficina-frontend`: iguales que antes. El letrero vive en el tema o en un módulo de decoración de Backend.

## Calidad
- `npm run build` sin errores y la consola limpia.
- Capturas antes y después de `oficina-ai` y `oficina-frontend`.

## Entrega
1. **Los dos artefactos de revisión**, con capturas de cada propuesta a mediodía, al atardecer y de noche, y un plano cercano del letrero.
2. **Una tabla:** propuesta, materiales, cuadros por segundo con y sin letrero, llamadas de dibujo.
3. **Los archivos que tocaste**, el campo nuevo de los datos y la tipografía usada.
4. **Cuál recomiendas y por qué**, y lo que cambiarías.
~~~~
