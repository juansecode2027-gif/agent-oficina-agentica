# Prompt para Gemini: dos propuestas de lujo para la oficina de Backend (una con el branding de DevMinus y otra con un branding nuevo)

> Redactado por Claude el 2026-11-18 a pedido de Juanse, a partir de una foto de referencia que él eligió. Solo visual: no cambia el contrato ni los datos de la oficina.

## Antes de pegarlo (para ti, no para Gemini)
1. **Adjunta la foto de referencia** (`e1f8ccaeaf1efbff4b9c5af906e3b460.jpg`, en tu carpeta de Descargas; las dos copias son el mismo archivo). Gemini tiene que verla, no solo leer la descripción.
2. Adjunta también una captura de la oficina de Backend tal como está hoy (`?concept=oficina-backend`), para que vea la distribución que se conserva.
3. Pega todo lo que está dentro del bloque.
4. Cuando veas las dos propuestas, le dices a Gemini cuál queda como predeterminada.

## Prompt

~~~~markdown
# Oficina de Backend: dos propuestas de lujo para escoger, a partir de la foto de referencia

## Qué te pido
Crea **dos propuestas de diseño de lujo** para la oficina de Backend (`?concept=oficina-backend`), para que Juanse escoja una. Las dos toman la **composición y el nivel de acabados de la foto de referencia adjunta**: una oficina ejecutiva de lujo, con muy buenos acabados y muy buena iluminación. Cambian los materiales, los colores y la marca:

| Propuesta | Variante | Branding |
|---|---|---|
| **1 · «DevMinus»** | `?concept=oficina-backend&diseno=devminus` | Mantiene el branding de DevMinus |
| **2 · «Noche y plata»** | `?concept=oficina-backend&diseno=noche` | Branding nuevo, también de lujo |

Deja **un artefacto de revisión por propuesta**, con sus capturas y un recorrido corto, para compararlas lado a lado. Mientras Juanse no elija, la oficina sin `&diseno=` se queda como está hoy.

**Aprovecha la tarjeta gráfica** para que las dos se vean en calidad HD. En las dos, los agentes deben verse como **ingenieros de backend** trabajando.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime cuál recomiendas y por qué.

## La composición de la foto (va en las dos propuestas)
Mira cada detalle de la foto (proporciones, materiales, luz) y llévalo a la oficina:
1. **Paredes en paneles verticales**, separados por ranuras finas, con el **borde superior ondulado**.
2. **Paneles de piedra retroiluminada**, de piso a techo, con vetas y una luz que sale desde atrás. Son el elemento protagonista: ponlos como fondo detrás del puesto de Juanse y en uno o dos puntos más de la sala.
3. **Lámparas colgantes lineales** con una pieza escultórica de alambre, colgadas de un riel en el techo. Una sobre cada grupo de escritorios.
4. **Escritorios volados:** cubierta muy delgada que descansa en un extremo sobre un **mueble de cajones de madera**. **Sillas ejecutivas de cuero.** Lámpara de arquitecto en algunos escritorios.
5. **Zona de reunión:** dos **butacas curvas tapizadas** con base giratoria de cuatro patas, alrededor de una **mesa auxiliar escultórica** con base metálica curva.
6. **Alfombras grandes** con tejido texturizado en dos tonos, bajo cada zona.
7. **Estanterías empotradas** con **luz bajo cada repisa**, objetos metálicos y libros.
8. **Ventanal de piso a techo** con persianas en la parte alta, por donde entra la luz del día y se ve la ciudad.
9. **Detalles:** un florero con flores secas, un jarrón cerámico y objetos metálicos.

## Propuesta 1 · «DevMinus» (`&diseno=devminus`): fiel a la foto, con el branding de DevMinus
Los materiales y colores son **los de la foto**:
- **Paredes greige cálido** con ranuras negras.
- **Ónix ámbar retroiluminado**, con vetas blancas y oscuras.
- **Escritorios de cubierta crema** sobre muebles de **nogal**, con **sillas de cuero crema**.
- **Butacas en bouclé gris carbón**.
- **Mesa con base de bronce dorado**.
- **Lámparas y bases negras**.
- **Alfombra gris** en dos tonos.

| Uso | Color aproximado (tomado de la foto) |
|---|---|
| Paredes | `#B5A595` |
| Ónix ámbar encendido | `#D89A55`, con vetas `#F2DCC0` y `#7A4E2A` |
| Crema | `#ECE4D8` |
| Nogal | `#6E4A30` |
| Carbón | `#3B3B3E` |
| Negro | `#121212` |
| Bronce dorado | `#B08A52` |
| Gris de la alfombra | `#8D9095` |

**Luz cálida** (de 2.700 a 3.000 K).

**Branding:** la barra superior, la barra inferior, la barra lateral, el logo «DM · DEVMINUS» y las etiquetas de los agentes **no cambian de estilo**. El acento ámbar del ónix debe convivir con el naranja de la marca DevMinus. Consulta `Documentación/Prototipos frontend DevMinus/devminus-ambar.html` para ver cómo combina la marca con el ámbar.

## Propuesta 2 · «Noche y plata» (`&diseno=noche`): la misma composición, con un branding nuevo
Una identidad propia, **también de lujo**, más nocturna y tecnológica, y distinta de la oficina de Frontend:
- **Paredes en paneles azul noche** con ranuras en plata.
- **Piedra retroiluminada blanca y gris perla** (ónix blanco), con vetas plateadas y luz neutra.
- **Escritorios de cubierta de mármol gris piedra** sobre muebles de **nogal oscuro**, con **sillas de cuero gris grafito**.
- **Butacas en terciopelo azul petróleo**.
- **Mesa con base de acero cepillado**.
- **Lámparas en plata y negro**.
- **Alfombra en grises fríos** con un hilo plateado.

| Uso | Color aproximado |
|---|---|
| Paredes azul noche | `#1C2433` |
| Piedra retroiluminada | `#E9ECEF`, con vetas `#B8BEC6` |
| Plata y acero cepillado | `#C9CED6` |
| Mármol gris piedra | `#8E8A86` |
| Nogal oscuro | `#3E2A1E` |
| Grafito (sillas) | `#2E3036` |
| Terciopelo azul petróleo | `#1F4E5F` |
| Acento de la marca nueva | `#6FA8DC` (azul hielo) |

**Luz neutra** (de 3.500 a 4.000 K), con la piedra blanca como fuente principal y acentos cálidos solo en las repisas.

**Branding nuevo, solo en esta oficina:**
- Los acentos de la interfaz de la oficina (etiquetas de los agentes, botón activo, resaltados y píldora de pasos) usan la paleta nueva, con el **azul hielo como acento**.
- El logo «DM · DEVMINUS» se conserva como texto, en plata y azul hielo en vez del naranja.
- Todo vive en el tema de esta oficina. **No cambies la marca de la app en general ni de las otras oficinas.**

## La iluminación (en las dos)
Luz **en capas**:
- La piedra retroiluminada como fuente principal de ambiente.
- Las lámparas lineales sobre los escritorios.
- La luz bajo las repisas.
- Las lámparas de escritorio.
- La luz del día por el ventanal.
- Sombras suaves.

Que se note el cambio con los modos de hora:
- **Mediodía:** manda la luz del ventanal.
- **Atardecer dorado:** la piedra y la luz del día se mezclan.
- **Noche:** la piedra, las lámparas lineales y las repisas encendidos, y la ciudad iluminada al otro lado del ventanal.

## Los agentes como ingenieros de backend (en las dos)
- **Personajes con ropa de ingeniero de backend en una oficina de lujo:** camisa o suéter oscuro, algunos con audífonos. Que no parezcan ejecutivos de traje ni los mismos personajes de AI Engineering.
- **Cada escritorio con dos monitores** y un teclado mecánico. **Lo que muestra cada pantalla corresponde a su función:**

| Agente | Lo que muestra su pantalla |
|---|---|
| Analista de backend | El diagnóstico del repositorio: rutas, servicios y esquema encontrados |
| Líder Backend | El plan y el avance de los 13 pasos |
| Arquitecto de API | El contrato de la API: endpoints con método, ruta y respuesta |
| Ingeniero de servicios | Código de un endpoint y una terminal |
| Ingeniero de persistencia | El esquema de la base de datos y una migración |
| Ingeniero de integraciones | Servicios externos, webhooks y sus respuestas |
| Tester Backend | Resultados de las pruebas en verde y en rojo |
| Revisor de seguridad y rendimiento | Gráfica de latencia y hallazgos de seguridad |

  Hoy varios monitores reutilizan tipos de AI Engineering (`prompts`, `mcp`, `jest`). Cámbialos por estos.
- **Un rack de servidores de lujo**, en vez de racks industriales: un gabinete de madera y vidrio con luz, en los materiales de cada propuesta. Representa la parte de infraestructura del piso.
- **La puerta del medio** («Aprobar migraciones que borran o cambian datos») tiene que verse como un elemento propio de la sala, entre la zona de construir y la de revisar.

## Lo que se conserva (en las dos)
- **La misma distribución:** los 8 escritorios de los agentes en sus zonas, el puesto de Juanse al centro, el Líder, la pantalla gigante y el panel de agentes. Cambian los materiales, los muebles, la luz y la decoración, no la ubicación de los espacios.
- **Todo lo que funciona:** etiquetas, monitores, barras, flujo de pasos, las tres puertas humanas y los modos de hora.
- **Los datos de la oficina** (`backend_apis_data.js`): solo cambian los `monitorKind`; el resto, no.
- **Las otras oficinas** (`oficina-ai` y `oficina-frontend`, incluidos sus diseños en curso): no se tocan. Los cambios van en el tema de Backend (`backend_apis_theme.js`) o en un módulo de decoración propio de esta oficina, nunca en lo que comparten todas.
- **No copies ninguna marca de agua ni texto de la foto de referencia.**

## Corrige de paso (restos de AI Engineering)
Si la pantalla gigante, los letreros o la píldora de pasos todavía dicen «AI ENGINEERING» o «de 17», que digan **Backend & APIs** y **13 pasos**, sacados de los datos de la oficina y no escritos a mano.

## Calidad HD con la tarjeta gráfica (medida, en las dos)
- **Materiales físicos (PBR):**
  - La piedra translúcida y emisiva.
  - El metal (bronce o acero) con reflejos.
  - El cuero con su brillo suave.
  - El tapizado y la alfombra con relieve (mapas de normales).
  - La madera con veta.
- **Luces de área** para las lámparas lineales y la piedra, sombras suaves, mapeo de tonos cinematográfico y un brillo sutil (bloom) solo en la piedra y las luces.
- **Reflejos con un mapa de entorno**, para el metal y el vidrio.
- Resolución de pantalla de la máquina, hasta 2×, y filtrado anisotrópico en las texturas.
- **Texturas generadas por código** (vetas de la piedra, veta de la madera, tejido). Si usas un recurso externo, que sea de licencia libre (CC0) y anota de dónde salió.
- **Mide los cuadros por segundo** en la máquina de Juanse, en las dos propuestas y a las tres horas del día. Meta: de 50 a 60. Si no alcanza, agrega un selector de calidad (Alta y Media) y dilo.
- Reutiliza geometrías y materiales (instancias) y libera la memoria al cambiar de oficina o de propuesta.

## Calidad
- `npm run build` sin errores y la consola limpia.
- `oficina-ai` y `oficina-frontend` iguales que antes (captura antes y después).
- Las etiquetas de los agentes se leen bien sobre los dos fondos.

## Entrega
1. **Los dos artefactos de revisión**, con capturas de cada propuesta a mediodía, al atardecer y de noche, una al lado de la foto de referencia y un recorrido corto.
2. **Una tabla por propuesta:** detalle de la foto, cómo lo resolviste y con qué material.
3. **Cuadros por segundo** a cada hora, llamadas de dibujo y peso de las texturas, por propuesta.
4. **Los archivos que tocaste** y de dónde salió cada recurso externo, si usaste alguno.
5. **Cuál recomiendas y por qué**, y lo que cambiarías.
~~~~
