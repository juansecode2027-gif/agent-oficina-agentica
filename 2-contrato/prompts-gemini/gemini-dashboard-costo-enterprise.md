# Prompt para Gemini: sección «7 · Claude Enterprise»

> Redactado por Claude el 2026-11-14 a pedido de Juanse. Usa el contrato ampliado: `2-contrato/dashboard.md` §3, §8 y §13 (decisión A61), y el ejemplo `2-contrato/datos-ejemplo/dashboard/oficina-ai/enterprise.ejemplo.json`.

## Antes de pegarlo (para ti, no para Gemini)
1. **El contrato ampliado tiene que estar en `main`** (PR `humano/contrato-costo-enterprise`). Después, en la rama de Gemini: `git merge main`.
2. Puedes adjuntar una captura de la sección Costos o de Inicio como referencia de estilo, recortada si sale tu nombre o tu correo.
3. El generador real ya existe. Mientras no haya corridas reales, Gemini verá el ejemplo (con datos inventados) o el real (asientos con su valor y uso en «sin datos todavía»).
4. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Sección nueva «7 · Claude Enterprise»: simulación de costos, con su botón destacado

## Qué te pido
Una **sección nueva y propia** del dashboard, **«7 · Claude Enterprise»**, que simula cuánto costaría la oficina **si cada agente fuera una persona con su asiento de Claude Enterprise**. No es salario: es el gasto de tokens de la organización, generado por la actividad de los agentes, cobrado como lo cobra Enterprise (**asiento fijo + uso a precio de API**). **Toda** la información de Enterprise va solo aquí: no toques la gráfica de Inicio ni la sección Costos para esto.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits que empiecen con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Los datos (léelos primero)
Lee `2-contrato/dashboard.md`, **secciones 3, 8 y 13**, y el ejemplo `enterprise.ejemplo.json`. El formato manda.
- **Ruta nueva:** `enterprise`, botón **«7 · Claude Enterprise»**. Ya viene en `alcances.json` (`rutas[]`), después de Costos. La dirección es `?alcance=oficina-ai&route=enterprise`. Por ahora existe **solo en el alcance `oficina-ai`**: en Proyectos el botón no aparece.
- **Archivo:** `oficina-ai/enterprise.json`, con la misma cascada real → ejemplo de las demás secciones.
- **Bloques:** `supuestos`, `organizacion`, `periodos{dia, semana, mes}`, `por_departamento[]` y `por_agente[]`, más cinco `kpis`. Además trae `simulado: true` y `hoy` (la fecha de corte).
- **Cada barra** de `semana` y `mes` trae `asientos_usd`, `uso_usd` y `total_usd`. En `dia` hay una barra por corrida con `uso_usd`, y los asientos del día van solo en `total`.
- **Inicio** trae una tarjeta nueva en la franja de accesos (`tarjetas[]` con `ruta: enterprise`): el costo del mes simulado y la etiqueta «Simulación».
- **Ningún número a mano.** Los dólares los calcula Claude. `null` se muestra como «—» con «sin datos todavía», nunca como cero. Sin corridas, los asientos sí traen valor y el uso viene en `null`.
- Dólares con formato es-CO: «US$980», «US$32,22», «US$0,0934» si es menos de un centavo.

## 1. El botón que sobresale
- Va **en todos los lugares donde están los demás botones de sección**: la barra lateral, la fila de secciones (si existe) y la **franja de accesos de Inicio**, siempre **después de «6 · Costos»**.
- Su acento es **rosa intenso** (`#BE185D` en claro, `#F472B6` en oscuro). Créalo como token (`--accent-enterprise`) en `globals.css`, con sus dos valores.
- **Es el único botón relleno:** fondo del acento y texto con contraste AA (blanco en claro, oscuro en modo oscuro), mientras los demás siguen con su estilo de siempre. Lleva un ícono de `lucide-react` (por ejemplo `Building2` o `BadgeDollarSign`) y una insignia pequeña **«Simulación»**.
- La tarjeta de Inicio usa el mismo acento y la misma insignia.
- Si el rosa se confunde con el fucsia de LLMOps en tu pantalla, propón otro tono y dímelo. Lo que no cambia es que sea el único botón relleno.

## 2. La sección, de arriba a abajo
1. **Encabezado:** título «Claude Enterprise», la `pregunta`, la insignia «Simulación» y una línea con `supuestos.supuesto_principal`.
2. **Cinco tarjetas** con los `kpis`, en el orden recibido: costo del mes, parte que son asientos, vacantes ociosas, costo por vacante usada y proyección al cierre del mes. Alerta en ámbar si el `estado` es `alerta`.
3. **Gráfica de gasto** con el patrón de la gráfica de Inicio (Día · Semana · Mes) y un selector **«Enterprise · Solo API»**:
   - **Enterprise:** barras apiladas en dólares, con los **asientos** abajo en gris neutro y el **uso** arriba en el azul de los datos (`--chart-1`). La línea punteada es `tope_usd.valor`, con la etiqueta «Tope (propuesta): US$…» si `es_propuesta` es verdadero. En **Día**, las barras son las corridas (solo uso) y una pastilla dice «Asientos de hoy: US$32,22».
   - **Solo API:** las mismas barras solo con `uso_usd`, para ver cuánto pesan los asientos.
   - Debajo, la barra **«Consumido del tope del período»** con `total.total_usd` sobre `tope_usd.valor` (`uso_tope`) y el desglose: «US$225,53 de asientos + US$8,19 de uso». Ámbar desde el 80 %, rojo desde el 100 %.
   - El período y el modo van en la dirección: `&periodo=semana&modo_costo=enterprise`.
4. **Tarjeta de la organización:** asientos (uno por agente), asientos cobrados (si el mínimo de 20 obliga a pagar más, dilo: «se cobran 20 aunque haya 12»), US$ al mes, US$ al año, US$ por día y el tope del mes con la marca «propuesta».
5. **Tabla por departamento** (`por_departamento`): punto de color del departamento, asientos, asientos US$/mes, uso US$/mes, total, una barra fina de `uso_tope` contra el tope (con «propuesta») y vacantes ociosas. Los departamentos sin agentes van al final, atenuados: «sin agentes, sin asientos». Fila clicable a su `ruta`.
6. **Tabla por agente** (`por_agente`): nombre, departamento, modelo, uso US$/mes, total US$/mes, tokens del mes, corridas, y una insignia **«activo»** o **«ociosa»** (`activo`). Se ordena por total de mayor a menor, todas las columnas numéricas se pueden ordenar, y lleva búsqueda y el filtro «⊕ Departamento».
7. **Tarjeta de supuestos** (`supuestos`): el precio del asiento, el mínimo, la facturación, cómo se cobra el uso, cómo se reparten los asientos por día (`prorrateo`), una tabla pequeña de **precios de API por modelo** (entrada, salida y caché), las **fuentes como enlaces** y la fecha de consulta. Debajo, el `aviso` completo en una franja discreta.

## Calidad
- Mismo branding de la plantilla en todo lo demás: tarjetas, insignias y barras con una sola forma, solo tokens de color, y dentro de la sección los asientos siempre en neutro y el uso en azul.
- Todo con teclado: selectores con flechas y `aria-pressed`, tablas ordenables con `aria-sort`, tooltips que se abren con el foco.
- Los siete estados: cargando, con datos, vacío, datos de ejemplo, error de lectura, versión incompatible y sin conexión.
- Sin desplazamiento horizontal de la página; las tablas se desplazan dentro de su contenedor.
- No cambies la gráfica de Inicio ni la sección Costos.

## Entrega
1. Capturas en **oscuro y en claro** de: la barra lateral y la franja de accesos de Inicio con el botón destacado, la sección completa en Semana, el modo «Solo API» y el modo Día.
2. Una tabla: bloque, componente usado, tokens nuevos, lo pendiente y dudas sobre el contrato (si algo no te alcanza, dímelo y Claude lo cambia).
3. Cómo se prueba (comando y URL), con el enlace `?alcance=oficina-ai&route=enterprise`.
~~~~
