# Prompt para Gemini · Atlas lateral: navegación del campus con riel y explorador

Fecha: 2026-11-23 · Escribió: Claude a pedido de Juanse · Aplicado por Gemini en `f29efcd` y `cccd38e` · Diseño elegido: Propuesta B «Atlas lateral»
Prototipo de referencia (ábrelo y úsalo antes de empezar): https://claude.ai/artifact/W1HpDvPmE8AFpeiKtGzaWD

---

```
CONTEXTO
Proyecto: Oficina agéntica DevMinus Dubái. Trabajas SOLO en 1-gemini/ (no edites 2-contrato/, 3-claude/, scripts/, reglas/, .github/, .githooks/).
App: 1-gemini/visual/app (escena 3D del campus, concepto concept4, puerto 5173).
Juanse eligió un nuevo modelo de navegación llamado «Atlas lateral». Hay un prototipo HTML de referencia que te paso aparte (captura o enlace). Tu trabajo es ADAPTARLO a la app real, manteniendo el branding actual de DevMinus, no copiar el prototipo tal cual.

QUÉ HAY HOY (léelo antes de tocar nada)
- index.html: barra superior #hud-top-bar (una fila con marca, buscador «Ir a…», volver/inicio/adelante, migas «Estás en», luz Mediodía/Atardecer/Noche, Techos X-Ray, Ocultar letras, Modo cinemático, Captura HD, «?», pestañas Campus/Departamentos/Dashboards y menú «Ver»).
- index.html: riel izquierdo #sector-rail-wrapper (w-14, top-16 left-3) con #sector-rail-icons y su cajón #sector-drawer (w-80) «Herradura de Distritos». En móvil, el botón «☰ Hangares».
- src/concepts/CampusTopBarVariants.js: Modelo 1 de la barra, con campusZones (6 zonas y sus lugares con x/z), office3DMap (5 oficinas 3D) y los megamenús.
- src/concepts/CampusNavigationManager.js: buscador Ctrl+K y «/», historial goBack/goHome, favoritos en localStorage 'devminus_favorites_v1' (máximo 9, teclas 1–9), vuelos flyToView / flyToTowerDepartment / flyToCicdGeneral.
- src/concepts/dashboards_lista.js: los 14 dashboards numerados 0–13 (0–7 abren el dashboard web en ?route=…; 8–13 tienen acciones en la escena 3D).
- src/concepts/concept4_data.js: los 13 grupos de pisos de la torre (id, pisos, nombre, color).
- #minimap-widget abajo a la derecha, selector de pisos y botón «Despegar helicóptero».

OBJETIVO
Que moverse por el campus sea ordenado y rápido: una barra superior mínima, un riel vertical con 5 secciones a la izquierda y un explorador de tres columnas (sección → lugar → vista previa).

1 · BARRA SUPERIOR MÍNIMA (#hud-top-bar)
Deja solo:
- Marca «DM · DEVMINUS» (MINUS en #F26B21) y «Sovereign Cyber-Foundry» (oculto en pantallas pequeñas).
- Volver · Inicio · Adelante (los mismos de hoy, misma lógica).
- Migas «Estás en: Zona › Lugar». Cada miga es clicable: la zona abre el explorador en esa zona.
- Estrella de favorito del lugar actual (#btn-toggle-favorite, la misma lógica de hoy).
- Buscador como botón «Buscar · Ctrl K» (abre el buscador que ya existe; no hagas otro).
Todo lo demás sale de la barra: luz, techos, letras, cinemático, captura y «?» pasan a la sección Escena; Campus/Departamentos/Dashboards pasan al riel. El menú «Ver» desaparece si su contenido ya queda en Escena; si tiene algo que no encaje, dímelo antes de borrarlo.
La franja secundaria de la línea CI/CD (fases y escenarios) sigue apareciendo solo dentro de la línea, igual que hoy.

2 · RIEL VERTICAL (fusionar con #sector-rail-wrapper)
No crees un segundo riel. El riel actual de hangares pasa a ser el riel del Atlas, en el mismo sitio y con el mismo vidrio (hud-glass). Arriba, cinco botones con icono y etiqueta corta:
  Campus (badge «6 zonas») · Torre (badge «13») · Dashboards (badge «14») · Favoritos · ── separador ── · Escena
El botón activo se resalta con el acento ámbar de la app. Los íconos y números de hangares que hoy vive en #sector-rail-icons pasan a estar dentro del explorador (sección Campus), no se pierden.
Atajos: Alt+1 a Alt+5 abren cada sección (las teclas 1–9 ya son favoritos, 0/H es inicio y «/» es buscar: no las cambies). Esc cierra el explorador.

3 · EXPLORADOR DE TRES COLUMNAS (reemplaza a #sector-drawer)
Se abre a la derecha del riel, con hud-glass-strong. Ancho máximo ~960 px y nunca tapa el minimapa ni el botón del helicóptero. Columnas:
  a) Categorías de la sección (≈200 px)
  b) Lista de lugares (flexible)
  c) Vista previa (≈300 px) con botones de acción
Un clic en un lugar lo selecciona y actualiza la vista previa; doble clic o el botón principal ejecuta la acción. Enter también ejecuta. Flechas arriba/abajo recorren la lista.

Contenido por sección (usa los datos que ya existen, no los copies a mano):
- Campus: categorías = las 6 zonas de campusZones (Sede, Centro, Construcción, Entrega · CI/CD, Laboratorios, Frameworks IA) con su color y cuántos lugares tiene. Lista = lugares de la zona. Vista previa = minimapa pequeño del campus con TODOS los lugares como puntos tenues y el elegido resaltado con un anillo, más zona y coordenadas «x … · z …». Botón «Ir aquí» (usa el vuelo que ya existe).
- Torre: columna (a) = la torre dibujada como barra vertical con los 13 tramos a escala de pisos y el tramo elegido encendido. Lista = los 13 grupos de pisos de concept4_data.js de arriba hacia abajo («P105 AI Engineering y LLMOps · oficina 3D»). Vista previa = pisos, cantidad, si tiene oficina 3D. Botones «Ir al piso» (flyToTowerDepartment) y «Entrar» (solo activo si está en office3DMap).
- Dashboards: categorías «Todos (14)» y «Favoritos». Lista = galería de tarjetas con el NÚMERO grande, el nombre y una etiqueta «WEB» o «ESCENA 3D». Sin familias ni grupos: del 0 al 13 en orden (decisión A85). Un filtro arriba por nombre o número. Vista previa = número, nombre, la pregunta que responde (campo whatItAnswers), dónde se abre y «Datos de ejemplo». Botón «Abrir»: hace exactamente lo que ya hace dashboards_lista.js (0–7 pestaña nueva con window.open(url,'_blank','noopener'); 8–13 su acción en la escena).
- Favoritos: los favoritos que ya existen (lugares) MÁS dashboards marcados con estrella. Guarda los dashboards en el mismo almacenamiento 'devminus_favorites_v1' con un campo de tipo, sin romper los favoritos guardados hoy ni el atajo 1–9. Si no hay ninguno, muestra un estado vacío que explique «Marca con ★ un lugar o un dashboard».
- Escena: Luz (Mediodía / Atardecer dorado / Noche como selector de tres), Capas (Techos retráctiles X-Ray, Letreros visibles, Modo cinemático como interruptores) y Acciones (Captura HD, Atajos). Deben llamar a las mismas funciones que los botones de hoy; solo cambia dónde están.

4 · MEJORAS DE EXPERIENCIA (añádelas)
- «Recientes»: en Campus y Torre, arriba de la lista, los últimos 5 lugares visitados (del historial que ya existe), para volver con un clic.
- Al volar a un lugar, el explorador se cierra solo y las migas se actualizan; al volver con «←» se puede reabrir donde estaba (recuerda sección y selección).
- Sugerencia contextual: si la cámara está en un lugar que tiene dashboard (Archivador → 9, línea CI/CD → 12, hangares Memoria/Evals → 13, oficina AI Engineering → 8), la vista previa de ese lugar muestra un botón secundario «Ver su dashboard (n)».
- Transiciones cortas (150–200 ms) al abrir y cerrar; respeta prefers-reduced-motion.
- Foco visible con el teclado en todos los botones; aria-label en los botones de solo icono; el explorador se anuncia como diálogo y devuelve el foco al riel al cerrarse.

5 · BRANDING (mantener el de la app, no el del prototipo)
- El prototipo usa turquesa como acento: en la app usa el ÁMBAR que ya tiene la interfaz (text-amber-300 / el resaltado de «Mediodía»), y #F26B21 solo para «MINUS».
- Mismo vidrio (hud-glass, hud-glass-strong), mismas fuentes (font-title para títulos, mono para números y coordenadas), mismos radios (rounded-xl / rounded-2xl) y bordes blancos tenues.
- Los colores de cada zona y de cada grupo de pisos salen de los datos (campusZones y concept4_data.js).

6 · MÓVIL Y PANTALLAS PEQUEÑAS
- En móvil el riel se oculta y el botón «☰ Hangares» pasa a llamarse «☰ Navegar»: abre el explorador como hoja inferior, con las 5 secciones como pestañas arriba y las tres columnas apiladas (lista, luego vista previa).
- Entre 768 y 1100 px: dos columnas (lista + vista previa); las categorías pasan a ser pestañas arriba de la lista.

NO HAGAS
- No cambies el minimapa (#minimap-widget), el selector de pisos ni el botón del helicóptero; solo asegúrate de que el explorador no los tape.
- No cambies las rutas ni los números de los dashboards, ni el dashboard web (1-gemini/visual/dashboard).
- No cambies la lógica de vuelo, historial, buscador ni favoritos: reutilízala.
- No intercambies los hangares 02 y 03 en este cambio (queda para otro prompt).
- No pongas claves ni credenciales en ningún archivo.
- Deja el Modelo 1 accesible con ?nav=1 por si hay que compararlo; el Atlas es el modo por defecto.

ENTREGA Y PRUEBAS
- Rama tuya (gemini/atlas-lateral) y commits con el prefijo [gemini]. Corre `npm run build` y confirma que compila.
- Prueba y cuéntame, paso a paso:
  1. Vista general → riel «Campus» → Laboratorios → Binance Core → Ir aquí: la cámara vuela y las migas dicen «Laboratorios › Binance Core».
  2. Riel «Torre» → AI Engineering y LLMOps → Entrar: entra a la oficina 3D.
  3. Riel «Dashboards» → tarjeta 12 → Abrir; tarjeta 3 → Abrir (pestaña nueva con ?route=arnes).
  4. Marcar con ★ el dashboard 5 y el lugar LangSmith: aparecen en Favoritos; las teclas 1–9 siguen funcionando.
  5. Escena → Noche y Techos X-Ray: cambia la escena igual que con los botones viejos.
  6. Alt+1…Alt+5, Esc, Enter, flechas y «←» volver.
  7. Que el explorador no tape el minimapa ni el helicóptero en 1366×768 y 1920×1080.
  8. Móvil (390 px): «☰ Navegar» abre la hoja inferior y todo se puede usar con el pulgar.
  9. 60 fps con el explorador abierto.
- Entrega capturas: barra nueva, cada una de las 5 secciones abiertas, y la vista móvil.
```
