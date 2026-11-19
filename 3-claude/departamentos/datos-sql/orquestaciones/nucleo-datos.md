---
id: datos-sql
nombre: Núcleo de Datos
departamento: datos-sql
lider: lider-datos
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Núcleo de Datos

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `lider-datos` | Opus | Líder | 2, 6 y escalamientos |
| `analista-datos` | Sonnet | Solo lectura | 1 |
| `arquitecto-datos` | Opus | Diseño | 3 |
| `ingeniero-migracion-datos` | Sonnet | Scripts y guiones de migración (no ejecuta) | 4 y 5 |
| `revisor-rendimiento-seguridad-datos` | Opus | Solo lectura | 7 |

## 2. Entrada

Por el arnés del proyecto: la copia de trabajo y la ficha de ruta, o un caso grande que le manda el Líder Backend. El piso no se conecta a ninguna base de datos: lo que necesite ver de ella (un volcado del esquema, los conteos por tabla) lo entrega Juanse, y se lo pide el Líder en la pregunta del stack.

## 3. Loop principal

1. **Diagnóstico.** El Analista escribe `diagnostico-datos.md`: qué hay en las tablas, cuánto pesan, cómo se relacionan, qué está mal y qué falta definir.
2. **Preguntas y plan.** El Líder junta lo que falta del stack en una sola pregunta para Juanse y escribe `plan.md`: objetivo medible, alcance y criterio de terminado.
3. **Diseño.** El Arquitecto escribe `modelo-y-plan-de-cambio.md`: el modelo nuevo y cómo se pasa del actual al nuevo, distinguiendo migración de estructura y de datos.
4. **Respaldo y guion para la copia.** El Ingeniero de migración escribe los scripts de migración, de reversión y de verificación (conteos antes y después) y `reporte-migracion-copia.md`: el guion para hacer y verificar el respaldo y aplicar todo en una copia. No ejecuta nada. Juanse lo aplica en la copia y compara los conteos con los esperados en la puerta del medio (sección 6).
5. **Guion para lo real.** Solo con la aprobación aparte de Juanse, el Ingeniero escribe `reporte-migracion.md`: el guion para aplicar sobre los datos reales, con la lista exacta de lo que se toca. Lo aplica Juanse.
6. **Revisión.** El Revisor escribe `reporte-revision-datos.md`: rendimiento e índices, respaldos, datos sensibles y que no se perdió información.
7. **Corrección.** Si algo falla, se activa el loop de la sección 5.
8. **Aprobación.** El Líder escribe `resumen-aprobacion.md` y lo manda al arnés del proyecto.

Los pasos 4 y 5 son secuenciales: nunca se prepara lo real sin que la copia haya salido bien y sin la aprobación aparte. Los agentes escriben; **nunca aplican** (decisión A80, igual que Backend).

## 4. Paralelo

No hay paralelo en este piso: el trabajo comparte un solo modelo y un solo respaldo, y mezclar pasos arriesgaría los datos. Es intencional.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Migración | La prueba en la copia o el Revisor | Ingeniero de migración | 3 vueltas | El Líder escala a Juanse con la explicación |
| Diseño | El Ingeniero o el Revisor encuentran un problema de fondo en el modelo | Arquitecto de datos | 3 vueltas | El Líder escala a Juanse |
| Diagnóstico | Al Revisor le falta en el diagnóstico el motor, las tablas, las relaciones o los problemas | Analista de datos (se repite todo desde el diagnóstico) | 3 vueltas | El Líder escala a Juanse |

## 6. Aprobación

Hay dos momentos, con aprobaciones distintas:
- **Aprobación del cambio general:** Juanse ve `resumen-aprobacion.md` con objetivo, modelo nuevo, evidencia y riesgos.
- **Aprobación aparte para borrar o cambiar datos:** antes del paso 5, Juanse aplica el guion en la copia, compara los conteos con los que el guion anuncia y ve la lista exacta de qué se toca, cuántos registros, el respaldo verificado y cómo se revierte.

Si rechaza, el Líder registra el motivo y vuelve al paso 2; esa vuelta cuenta para el tope.

## 7. Salida

Al arnés del proyecto, nunca directo a otro piso: el resumen aprobado y el modelo de datos nuevo, para que Backend siga.

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 440.000 tokens por trabajo del piso: (5 agentes + 6) × 40.000.
- 3 vueltas por loop de corrección.
- Tiempo máximo: por definir con el arnés.

---
Historial: 0.1.1 (2026-11-19) los agentes escriben los scripts y los guiones, no ejecutan; Juanse aplica (A80). 0.1.0 (2026-11-04) borrador inicial desde la planeación v1.9, sección 7.6.
