# Propiedades de seguridad de la oficina: proteger lo que el agente ve y lo que puede filtrar

Los puntos S1 a S5 del checklist (`checklist-ingenieria-agentica-teoria.md`) cuidan **lo que el agente hace**. Estos seis cuidan **lo que el agente ve y lo que puede filtrar**: los datos y los secretos. Es una lista propia del proyecto, **aparte de los 31 puntos del checklist**, que se queda como está. Redactada el 2026-11-17.

| # | Punto | En palabras simples | Cómo lo tenemos hoy | Estado |
|---|---|---|---|---|
| S6 | Manejo de secretos | Las claves (API keys, `.env`) nunca entran al prompt, a la traza ni al repositorio | La guardia prohíbe leer y escribir `.env` y `.git` a todos los agentes. Las trazas tapan llaves, tokens y contraseñas conocidos y recortan el texto libre a 280 caracteres. La rúbrica de Frontend comprueba por código que no queden secretos en lo tocado. El ejecutor quita `ANTHROPIC_API_KEY` y otras 4 variables del entorno del subproceso. **Hueco:** el resto del entorno de la sesión de Juanse pasa tal cual al subproceso | ◐ |
| S7 | Aislamiento entre clientes | La memoria y los datos de un repositorio no se cruzan con los de otro | Cada corrida trabaja en su propia copia y su propia carpeta de documentos, y la guardia no deja salir de ellas. El historial para Git usa un código corto del repositorio, nunca su nombre. Los repositorios externos tienen su índice de RAG en su propio repositorio. Probado solo con agentes simulados y sin una prueba con dos repositorios | ◐ |
| S8 | Protección de datos sensibles | Detectar y ocultar datos personales; definir cuánto tiempo se guardan | Solo se tapan secretos, **no datos personales**. **No hay política de cuánto tiempo se guardan** las trazas crudas ni los documentos de las corridas | ❌ |
| S9 | Control de salida | Revisar lo que el agente envía hacia afuera (correos, llamadas, archivos) para que no saque datos | Hoy los agentes no tienen ningún canal hacia afuera: `WebFetch`, `WebSearch` y `git push` están prohibidos y no hay herramienta de correo. Por eso no existe un filtro de salida. **Hará falta si algún piso envía o publica algo** (por ejemplo el Publicador del piso de Marketing digital) | ◐ |
| S10 | Tools y dependencias confiables | Solo tools del catálogo; nada descargado de fuentes desconocidas | Solo herramientas del catálogo (regla 7 de los pisos); cada agente tiene su lista de herramientas y de paquetes permitidos; un paquete fuera de la lista pide la aprobación de Juanse. No se verifica el origen del paquete en sí (por ejemplo, el registro de npm) | ◐ |
| S11 | Botón de parada | Detener todo de inmediato si algo se descontrola, y saber cómo responder | El archivo `PAUSA` detiene la corrida, y Ctrl+C la corta; después se retoma con `--reanudar` (A68). `PAUSA` se mira **entre pasos**, no a mitad de uno. No hay una guía escrita de qué hacer ante un incidente | ◐ |

## Qué falta, en orden
1. **S8:** decidir qué datos personales se detectan y cuánto tiempo se guardan las trazas y los documentos. Importa antes de usar repositorios con datos de clientes.
2. **S6, el entorno del subproceso:** pasarle solo las variables que necesita, en vez de casi todo el entorno.
3. **S9:** el filtro de salida, cuando un piso tenga un canal hacia afuera.
4. **S11:** parada a mitad de un paso y una guía corta de respuesta a incidentes.

Lo que se prueba con agentes simulados queda sin comprobar con datos reales hasta las primeras corridas reales.
