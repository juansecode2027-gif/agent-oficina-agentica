# Prompt para Gemini: oficina de Ciberseguridad en dos canvas, con la arquitectura de Frontend y la calidez de la foto de referencia

> Redactado por Claude el 2026-11-19 a pedido de Juanse. Reemplaza la versión anterior de este prompt (la del pasillo corporativo de Nueva York). Juanse eligió dos referencias: **la estructura de la oficina de Frontend** (`?concept=oficina-frontend`), porque se ve muy amplia, y **los colores y la calidez de una sala residencial de lujo** (crema, marfil, roble claro, bouclé blanco y luz de mañana). Solo visual: no cambia el contrato ni define agentes. El equipo de agentes de Ciberseguridad todavía no está diseñado; Claude lo define después y lo publica en los datos de la oficina.

## Antes de pegarlo (para ti, no para Gemini)
1. **Adjunta la captura de la oficina de Frontend** (`localhost:5173/?concept=oficina-frontend`, vista general a mediodía): es la estructura que se copia.
2. **Adjunta la foto de la sala** (`2022-11-18-colinmiller-ows-0002-2099-v2-6426b054368cf.avif`, en tu carpeta de Descargas). Si Gemini no acepta el formato AVIF, usa la copia en PNG: `C:\Users\juans\AppData\Local\Temp\claude\9990ca906a96401d\5e351dc8-e616-4e86-b007-4189c5685556\scratchpad\ref-calidez\ref.png`.
3. Pega todo lo que está dentro del bloque.
4. Cuando veas los dos canvas, le dices a Gemini cuál queda como predeterminado.

## Prompt

~~~~markdown
# Oficina de Ciberseguridad: dos canvas con la arquitectura de Frontend y la calidez de la foto de la sala

## Qué te pido
Crea la **oficina de Ciberseguridad** (pisos P51–P56 de la Torre, id `seguridad` en `concept4_data.js`) como una oficina nueva: `?concept=oficina-ciberseguridad`. Haz **dos propuestas** y deja **un canvas por propuesta** (un artefacto de revisión con capturas y un recorrido corto) para que Juanse las compare lado a lado y escoja una.

Te adjunto dos imágenes y cada una aporta una cosa distinta:

| Imagen | Qué se toma de ella | Qué NO se toma |
|---|---|---|
| **1 · La oficina de Frontend** (captura de `?concept=oficina-frontend`) | **La estructura y los espacios:** la planta, las proporciones, la distribución de los puestos, la pantalla del fondo, el ventanal lateral y la sensación de amplitud | Sus colores: el azul marino, el dorado intenso, el piso de mármol blanco frío y la alfombra azul con estrellas |
| **2 · La foto de la sala** | **El branding visual:** los colores, los materiales, la luz cálida de mañana y la calidez | La planta de una sala de apartamento: aquí sigue siendo una oficina |

En una frase: **los espacios de la oficina de Frontend, vestidos con los colores y la calidez de la sala.**

| Canvas | Variante | Idea |
|---|---|---|
| **1 · «Mañana»** | `?concept=oficina-ciberseguridad&diseno=manana` | Lo más fiel a la foto: marfil y crema dominantes, bouclé blanco, piso de roble claro, cortinas de lino y luz de mañana |
| **2 · «Travertino»** | `?concept=oficina-ciberseguridad&diseno=travertino` | La misma estructura y la misma paleta cálida, con más piedra: travertino en el muro del fondo y en los escritorios, roble un tono más dorado y latón en los detalles |

Las dos comparten estructura y paleta; se distinguen por **los materiales protagonistas** (textil y madera en «Mañana», piedra y latón en «Travertino») y por cómo se ve el muro del fondo. Mientras Juanse no elija, `?concept=oficina-ciberseguridad` sin `&diseno=` abre «Mañana».

**Calidad HD:** aprovecha la tarjeta gráfica para que las dos se vean como una fotografía de interiores. La meta es que una captura, puesta al lado de la foto de la sala, se sienta igual de cálida y luminosa.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime cuál recomiendas y por qué.

## 1. La estructura: la misma de la oficina de Frontend
Lee cómo está construida `oficina-frontend` y **reutiliza su estructura**. Cambian los materiales, la luz y los muebles, no la planta:
1. **Una sala rectangular abierta y amplia**, sin divisiones, vista desde una cámara alta y en diagonal, como la vista general de Frontend.
2. **El ventanal lateral izquierdo de piso a techo**, a todo lo largo de la sala, con la ciudad de Dubái afuera.
3. **El muro del fondo** con la **pantalla grande del proceso** al centro y, a su derecha, **la pantalla del panel de agentes**, a la misma altura y en el mismo lugar que en Frontend.
4. **Una plataforma circular al centro**, donde está el **Líder**, y delante el **puesto de Juanse** (de frente a la cámara), igual que en Frontend.
5. **Dos islas de puestos**, una a cada lado de la plataforma, cada una sobre su alfombra. En Frontend hay 3 puestos por lado; aquí van **4 por lado** (8 en total), sin perder la amplitud: si hace falta, la sala se alarga un poco, pero el pasillo central queda igual de despejado.
6. **Al frente**, una **alfombra grande** delante de Juanse, como la de Frontend.
7. **Esquina del fondo a la izquierda:** el lugar que en Frontend ocupan los racks de servidores. **Lado derecho:** el mueble que en Frontend está junto a la pared.
8. **Plantas** en las esquinas, como en Frontend.
9. **Todo lo que funciona en Frontend sigue funcionando:** etiquetas flotantes de los agentes con su estado, monitores, la píldora de pasos, la barra de abajo (Entregable, Arnés, Orquestación, Bucle, Repositorio, Métricas), las vistas y los modos de hora. Reutiliza lo compartido sin cambiarlo.

## 2. Los agentes: todavía no existen, no los inventes
El equipo de agentes de Ciberseguridad lo define Claude más adelante. Por ahora:
- Deja **8 puestos genéricos**, el **Líder** y el **puesto de Juanse**, con personajes trabajando.
- Etiquétalos «Puesto 1» a «Puesto 8», «Líder» y «Juanse», leídos de un archivo de datos propio (`src/offices/departments/ciberseguridad_data.js`) con la misma forma que el de Frontend, para que luego solo haya que cambiar los datos.
- Las pantallas muestran contenido **de ejemplo, marcado como «EJEMPLO»**: un mapa de alertas, una lista de hallazgos con su gravedad, una terminal y una gráfica de eventos. Nada de nombres de personas reales, correos ni datos que parezcan reales.
- Personajes con ropa de analista de seguridad en una oficina cálida y de lujo: suéter o camisa en tonos crema, arena, camel o gris claro, algunos con audífonos. Distintos de los de AI Engineering, Frontend y Backend.

## 3. El branding: la foto de la sala, detalle por detalle (va en los dos canvas)
Mira la foto con cuidado y lleva cada detalle a la oficina:
1. **Paredes marfil cálido**, con **molduras de paneles** (marcos rectangulares en relieve) en la parte baja, como el zócalo de la foto bajo los ventanales. Reemplazan al azul marino de Frontend.
2. **Ventanales de piso a techo con marcos delgados** en blanco cálido o bronce claro (no dorado), y **cortinas de lino translúcido**, recogidas a los lados de cada tramo, que dejan pasar la luz y se mueven apenas.
3. **Piso de roble claro** en tablas anchas, con un acabado mate y cálido. Reemplaza al mármol blanco frío.
4. **Alfombras redondas o de bordes suaves** en lana crema, con textura, bajo cada isla y delante de Juanse. Reemplazan a las alfombras grises y a la azul con estrellas.
5. **Muebles curvos de bouclé blanco**: una zona de espera o de descanso con sofás y butacas de líneas redondeadas (en el lugar del mueble del lado derecho de Frontend o junto al ventanal), con una manta tejida sobre un brazo.
6. **Mesa de centro redonda de piedra clara** (travertino o mármol crema) sobre patas cilíndricas blancas con **remates de latón**, con libros, un cuenco de cerámica y un jarrón con orquídeas blancas y amarillas.
7. **Lámparas de arco** con pantalla de **acero cromado** en forma de cúpula: una sobre la zona de descanso y, si se ve bien, una sobre cada isla.
8. **Un ficus** en maceta clara junto al ventanal, y plantas verdes en las esquinas.
9. **Un espejo redondo** con repisas, sobre una consola delgada, en una pared lateral.
10. **Mesas auxiliares** pequeñas de madera y piedra.
11. **Escritorios de roble claro** con cubierta crema, sillas tapizadas en bouclé o cuero crema y base de latón cepillado. Cada puesto con dos monitores de marco blanco o cálido y un teclado claro.
12. **Plataforma central del Líder** en roble claro con un canto de piedra crema, en vez de la plataforma dorada.
13. **Los racks de la esquina** se vuelven **gabinetes de roble claro con cubierta de travertino** y puertas de vidrio esmerilado; adentro se adivinan los servidores con luces suaves. Son la infraestructura del piso, pero se ven como mobiliario.
14. **Las dos pantallas del fondo** con un marco delgado de latón cepillado o roble, sin brillo dorado.

### Colores (aproximados, tomados de la foto)

| Uso | Color |
|---|---|
| Paredes marfil | `#F3EEE6` |
| Molduras y techo | `#F7F3EC` |
| Bouclé y cortinas de lino | `#F5F1EA` |
| Crema de alfombras y tapizados | `#EAE2D6` |
| Roble claro del piso y los escritorios | `#C9A47A` |
| Travertino y piedra crema | `#E2D6C3` |
| Latón cepillado | `#B89664` |
| Acero cromado de las lámparas | `#C8CBCF` |
| Verde de las plantas | `#3F6B3A` |
| Cielo de la mañana | `#BFD6E8` |
| Acento de Ciberseguridad | `#ef4444` (el color del piso en la Torre), solo en puntos pequeños: luces de estado, una línea en la pantalla, el punto de un hallazgo grave. Nunca en superficies grandes |

### La luz
- **Luz de mañana** como en la foto: sol cálido y suave que entra por los ventanales, atraviesa el lino y deja sombras largas y difusas sobre el roble.
- Interior **muy luminoso, casi sin sombras duras**, con luz cálida (3.000 a 3.500 K) de las lámparas de arco y de luces escondidas en las molduras del techo.
- **Atardecer dorado:** el sol entra más bajo y más naranja, y la piedra y el bouclé se entibian. **Noche:** las lámparas de arco y las luces del techo encendidas, las cortinas un poco más cerradas y la ciudad iluminada afuera.

## 4. Lo que distingue a cada canvas

**Canvas 1 · «Mañana» (`&diseno=manana`):** lo más cercano a la foto.
- Muro del fondo en **marfil con molduras de paneles**; las pantallas, enmarcadas en roble claro.
- Mucho textil: bouclé, lino, lana. La piedra solo en la mesa de centro.
- Roble claro natural (`#C9A47A`).

**Canvas 2 · «Travertino» (`&diseno=travertino`):** la misma estructura y la misma paleta, con más piedra.
- Muro del fondo revestido en **travertino** en placas grandes con juntas finas; las pantallas, enmarcadas en latón cepillado.
- Escritorios con **cubierta de travertino** sobre base de roble; la plataforma del Líder, de travertino con canto de roble.
- Roble un tono más dorado (`#B98F5E`) y más latón en los detalles (bases, remates, marcos).
- El bouclé y el lino se mantienen, en menor cantidad.

## 5. Lo que se conserva
- **Las otras oficinas** (`oficina-ai`, `oficina-frontend`, `oficina-backend`, con sus diseños en curso): no se tocan. Lo nuevo va en un tema propio (`ciberseguridad_theme.js`) y un módulo de decoración propio. Si para reutilizar la estructura de Frontend hace falta sacarla a algo compartido, hazlo sin cambiar cómo se ve Frontend.
- **La Torre:** el piso de Ciberseguridad (P51–P56) abre esta oficina al hacer clic, como los demás.
- **La interfaz de la app** (barras, logo «DM · DEVMINUS», etiquetas): no cambia de estilo. Las etiquetas flotantes tienen que leerse bien sobre el fondo claro (si hace falta, dales un fondo crema con borde suave).
- **No copies ninguna marca de agua, texto ni libro de la foto.**

## 6. Calidad HD con la tarjeta gráfica (medida, en los dos)
- **Materiales físicos (PBR):** bouclé con relieve (mapa de normales); lino translúcido; roble con veta; travertino con sus poros; latón y cromo con reflejo; lana de las alfombras con textura.
- **Luz del sol** con sombras suaves; luces de área en las lámparas y molduras; mapeo de tonos cinematográfico; un brillo sutil (bloom) solo en el sol de los ventanales y en las pantallas.
- **Reflejos con un mapa de entorno** para el cromo, el latón y los vidrios.
- Resolución de pantalla de la máquina, hasta 2×, antialiasing y filtrado anisotrópico.
- **Texturas generadas por código** (veta del roble, poros del travertino, tejido del bouclé y de la lana). Si usas un recurso externo, que sea de licencia libre (CC0) y anota de dónde salió.
- **Mide los cuadros por segundo** en la máquina de Juanse, en los dos canvas y a las tres horas. Meta: de 50 a 60. Si no alcanza, agrega un selector de calidad (Alta y Media) y dilo.
- Instancias para lo repetido (escritorios, sillas, monitores, molduras), materiales compartidos, y libera la memoria al cambiar de oficina o de propuesta.

## 7. Calidad
- `npm run build` sin errores y la consola limpia.
- Las otras oficinas, iguales que antes (captura antes y después de Frontend).
- Las etiquetas se leen bien sobre el fondo claro.

## 8. Entrega
1. **Los dos canvas**, cada uno con capturas desde la vista general a mediodía, al atardecer y de noche, y un recorrido corto.
2. **Una captura de cada canvas al lado de la captura de Frontend** (para mostrar que la estructura es la misma) **y al lado de la foto de la sala** (para mostrar que la calidez es la misma).
3. **Una tabla por canvas** con los 14 detalles de la sección 3: cómo lo resolviste y con qué material.
4. **Cuadros por segundo** a cada hora, llamadas de dibujo y peso de las texturas, por canvas.
5. **Los archivos que tocaste** y de dónde salió cada recurso externo, si usaste alguno.
6. **Cuál recomiendas y por qué**, y lo que cambiarías.
~~~~
