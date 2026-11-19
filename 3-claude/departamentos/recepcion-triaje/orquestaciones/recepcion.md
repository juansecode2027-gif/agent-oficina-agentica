---
id: recepcion-triaje
nombre: Recepción
departamento: recepcion-triaje
lider: lider-recepcion
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Recepción

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `lider-recepcion` | Opus | Líder | 1, 3, 4, 5 y 8 |
| `analista-repositorio` | Sonnet | Solo lectura | 2 |
| `redactor-encargo` | Sonnet | Diseño (documentos) | 2 y 6 |
| `revisor-ruta` | Sonnet | Solo lectura | 7 |

## 2. Entrada

Juanse, por el panel de chat del piso: el repositorio conectado (el arnés hace la copia de trabajo), sus instrucciones y, si quiere, artefactos adjuntos. Hoy las instrucciones entran como texto (el encargo de la corrida); cómo entran los adjuntos se decide con el puente del widget (P31).

## 3. Loop principal

1. **Entrada.** Llegan el repositorio, las instrucciones y los adjuntos. El Líder confirma por el chat que los recibió.
2. **En paralelo, con datos separados:**
   - El Analista de repositorio escribe `diagnostico-recepcion.md`: stack, partes del repositorio y señales de qué pisos necesita.
   - El Redactor de encargo escribe el borrador de `encargo.md` a partir de lo tuyo.
3. **Preguntas.** El Líder cruza los dos resúmenes y devuelve solo lo que cambia la ruta o el encargo: máximo 2 preguntas por ronda, como tarjetas con opciones y una recomendación. **Juanse las responde en una puerta propia** (`responder-preguntas`) antes de que se decida la ruta; si no hay preguntas, la puerta se salta.
4. **Ruta.** El Líder decide qué pisos participan, solo de los disponibles (`compartidos/pisos-disponibles.md`) y en el orden de la regla 9, y el **modo** de cada uno (`mejorar` o `desde cero`). Lo que hace falta y no existe va como pendiente de construir.
5. **Programación.** El Líder escribe `ficha-de-ruta.md`: cada etapa con su modo, lo que recibe, lo que entrega, su condición de arranque y el tope del piso, más las entregas entre pisos.
6. **Encargo por piso.** El Redactor lee la ficha y cierra la sección «Por piso» del encargo: una por cada piso de la ruta, con su modo.
7. **Revisión.** El Revisor de ruta escribe `reporte-ruta.md`, con la rúbrica `revision`.
8. **Aprobación.** El Líder presenta la ficha a Juanse en el panel, con la ruta dibujada sobre la torre.
9. **Lanzamiento.** Con la ficha aprobada, el arnés del proyecto lanza la etapa 1.

## 4. Paralelo

Solo en el paso 2, y es obligatorio que sea con datos separados: el Analista nunca ve las instrucciones de Juanse y el Redactor nunca ve el repositorio. Así una instrucción escondida en el repositorio no puede colarse en el encargo.

**Lo hace cumplir el arnés, no solo las fichas** (decisión A82). La clave `ve` de los permisos del piso dice qué ve cada agente: el ejecutor no le pasa el encargo al Analista ni le muestra los resúmenes de los demás, y la guardia niega leer la copia al Redactor, al Líder y al Revisor, y los documentos de otros agentes a quien no le tocan.

| Agente | Encargo de Juanse | Copia del repositorio | Documentos de |
|---|---|---|---|
| Líder | Sí | No | Analista, Redactor y Revisor |
| Analista | **No** | Sí | Nadie más |
| Redactor | Sí | **No** | Líder (la ficha) |
| Revisor | Sí | No | Analista, Redactor y Líder |

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Ruta | Revisor de ruta | Líder (programación), Redactor (encargo por piso) o Analista (diagnóstico), según quién causó el hallazgo | 3 vueltas | El Líder escala a Juanse con las dos versiones |
| No encaja | Líder de recepción | Juanse, en la puerta de preguntas (máximo 2) | 1 ronda | La ficha dice «no encaja», sin etapas, y Juanse la rechaza o decide |

## 6. Aprobación

Juanse ve en el panel la ficha de ruta, el encargo por piso, el reporte del Revisor y la ruta encendida sobre la torre. Puede aprobar o rechazar con un motivo. **Si rechaza, la ruta se vuelve a armar desde el paso 4** y la ficha sube de versión, hasta 3 veces (en el grafo, `si_rechaza` vuelve a `ruta`).

## 7. Salida

Al arnés del proyecto: `ficha-de-ruta.md` aprobada y `encargo.md`. El arnés lanza la etapa 1 y, cada vez que Juanse aprueba una etapa, la siguiente (ver `compartidos/ficha-de-ruta.md`).

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 400.000 tokens por recepción: (4 agentes + 6) × 40.000.
- 3 vueltas en el loop de ruta; 1 ronda de preguntas si el repositorio no encaja.
- Tiempo máximo: por definir con el arnés.

---
Historial: 0.2.0 (2026-11-19) puerta de preguntas, rechazo que vuelve a armar la ruta, paso propio para «Por piso», pisos disponibles, modo, entregas entre pisos, topes reales y aislamiento que hace cumplir el arnés (A82). 0.1.0 (2026-11-04) borrador inicial, planteamiento 2.
