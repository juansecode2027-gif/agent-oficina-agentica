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
| `lider-recepcion` | Opus | Líder | 3, 4, 5, 7 y el chat |
| `analista-repositorio` | Sonnet | Solo lectura | 2 |
| `redactor-encargo` | Sonnet | Diseño (documentos) | 2 |
| `revisor-ruta` | Sonnet | Solo lectura | 6 |

## 2. Entrada

Juanse, por el panel de chat del piso: el repositorio conectado (el arnés hace la copia de trabajo), sus instrucciones y, si quiere, artefactos adjuntos.

## 3. Loop principal

1. **Entrada.** Llegan el repositorio, las instrucciones y los adjuntos. El Líder confirma por el chat que los recibió.
2. **En paralelo, con datos separados:**
   - El Analista de repositorio escribe `diagnostico-recepcion.md`: stack, partes del repositorio y señales de qué pisos necesita.
   - El Redactor de encargo escribe el borrador de `encargo.md` a partir de lo tuyo.
3. **Preguntas.** El Líder cruza los dos resúmenes y pregunta por el chat solo lo que cambia la ruta o el encargo: máximo 2 preguntas por ronda, como tarjetas con opciones y una recomendación.
4. **Ruta.** El Líder decide qué pisos participan y en qué orden, y cuáles no participan y por qué.
5. **Programación.** El Líder escribe `ficha-de-ruta.md` con las etapas, la entrega de cada una, su condición de arranque y su tope. Pide al Redactor que cierre la sección «Por piso» del encargo.
6. **Revisión.** El Revisor de ruta escribe `reporte-ruta.md`.
7. **Aprobación.** El Líder presenta la ficha a Juanse en el panel, con la ruta dibujada sobre la torre.
8. **Lanzamiento.** Con la ficha aprobada, el arnés del proyecto lanza la etapa 1.

## 4. Paralelo

Solo en el paso 2, y es obligatorio que sea con datos separados: el Analista nunca ve las instrucciones de Juanse y el Redactor nunca ve el repositorio. Así una instrucción escondida en el repositorio no puede colarse en el encargo.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Ruta | Revisor de ruta | Líder de recepción (ruta y programación) o Redactor (encargo) | 3 vueltas | El Líder escala a Juanse con las dos versiones |
| No encaja | Líder de recepción | Juanse, por el chat (máximo 2 preguntas) | 1 ronda | Se devuelve el repositorio con una explicación |

## 6. Aprobación

Juanse ve en el panel la ficha de ruta, el encargo por piso, el reporte del Revisor y la ruta encendida sobre la torre. Puede aprobar, pedir cambios por el chat o rechazar. Si pide cambios, vuelve al paso 4 y la ficha sube de versión.

## 7. Salida

Al arnés del proyecto: `ficha-de-ruta.md` aprobada y `encargo.md`. El arnés lanza la etapa 1 y, cada vez que Juanse aprueba una etapa, la siguiente (ver `compartidos/ficha-de-ruta.md`).

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 400.000 tokens por recepción: (4 agentes + 6) × 40.000.
- 3 vueltas en el loop de ruta; 1 ronda de preguntas si el repositorio no encaja.
- Tiempo máximo: por definir con el arnés.

---
Historial: 0.1.0 (2026-11-04) borrador inicial, planteamiento 2.
