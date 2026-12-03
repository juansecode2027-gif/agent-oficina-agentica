---
id: ficha-de-ruta
version: 0.1.0
estado: borrador
---
# Formato de la ficha de ruta

La escribe el Líder de recepción, la revisa el Revisor de ruta y la aprueba Juanse. La ejecuta el arnés del proyecto. Un programa revisa su formato (rúbrica `revision`, criterios de código), así que **las columnas y los títulos van tal cual**.

```markdown
---
repositorio: <nombre de la copia de trabajo>
version_ficha: 1
estado: propuesta | aprobada | en curso | terminada | detenida
---

# Ficha de ruta · <repositorio>

## Resumen
Qué se va a hacer, en dos o tres frases.

## Etapas
| # | Piso | Modo | Objetivo en este piso | Recibe | Entrega | Arranca cuando | Tope de tokens |
|---|---|---|---|---|---|---|---|
| 1 | frontend-ux | mejorar | … | El encargo | Cambios + resumen aprobado | Juanse aprueba esta ficha | 520.000 |
| 2 | backend-apis | mejorar | … | Entrega de la etapa 1 | API + contrato versionado | Juanse aprueba la etapa 1 | 560.000 |

## Pisos que no participan, y por qué
- datos-sql: no hay cambios grandes de datos.
- Ciberseguridad: pendiente de construir; habría revisado la seguridad de la API.

## Entregas entre pisos
- backend-apis puede cambiar el contrato de la API que usa frontend-ux. Si lo cambia, su líder lo marca en el resumen y la ruta vuelve a Recepción para reabrir la etapa 1 en una versión nueva de esta ficha.

## Cambios al orden de la ruta
(Solo si el orden no sigue la regla 9: qué se movió y por qué.)

## Riesgos y supuestos

## Preguntas ya respondidas
(Quedan como decisiones del proyecto y no se repiten en los pisos.)
```

## Qué va en cada columna

| Columna | Qué va |
|---|---|
| **Piso** | El id de un piso de `pisos-disponibles.md`. Un piso que no está disponible nunca va aquí: va en «Pisos que no participan» como pendiente de construir |
| **Modo** | `mejorar` si el repositorio ya tiene esa parte (el diagnóstico lo dice) o `desde cero` si no. Decide qué regla aplica el piso (la de lo que ya existe, decisión A72) |
| **Recibe** | De dónde sale lo que necesita: «El encargo» en la primera etapa, o «Entrega de la etapa N» |
| **Arranca cuando** | Siempre la aprobación de Juanse: de la ficha (etapa 1) o de la etapa anterior |
| **Tope de tokens** | El del piso, tal cual dice `pisos-disponibles.md` (sale de su orquestación). No se inventa |

## Cómo se programa y se ejecuta

1. **Recepción programa, el arnés ejecuta.** El Líder de recepción escribe las etapas y su condición de arranque; quien las lanza es el arnés del proyecto (nivel 3), porque las entregas entre pisos pasan siempre por él.
2. **Revisión previa en cada paso de piso.** La condición de arranque de una etapa es siempre la aprobación de Juanse de la etapa anterior. Esa aprobación es la única del piso y la presenta su líder.
3. **Al aprobar, sigue sola.** Cuando Juanse aprueba la etapa N, el arnés lanza la N+1 con la entrega de la N y la sección del encargo que le corresponde.
4. **Si Juanse rechaza,** la ruta se detiene en ese piso, que corrige con su propio loop. No se salta al siguiente.
5. **Cambiar la ruta en curso:** Juanse puede pausar o pedir un cambio desde el panel. El cambio vuelve a Recepción, se revisa y se aprueba como una versión nueva de la ficha (`version_ficha` sube).
6. **Una etapa que cambia lo ya entregado** (por ejemplo, Backend cambia el contrato de la API después de que Frontend trabajó) lo marca en el resumen de su piso. Juanse lo ve al aprobar esa etapa, y la ruta vuelve a Recepción: una versión nueva de la ficha reabre la etapa afectada. Nadie sigue con una entrega vieja sin saberlo (decisión A82, versión mínima de las entregas entre pisos).
7. **Producción** siempre va al final y conserva su aprobación aparte (arnés v1.1, sección 3.3). Hoy no está disponible: nada se publica desde la torre.
