# Formato de la ficha de ruta

La escribe el Líder de recepción, la revisa el Revisor de ruta y la aprueba Juanse. La ejecuta el arnés del proyecto.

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
| # | Piso | Objetivo en este piso | Entrega | Arranca cuando | Tope de tokens |
|---|---|---|---|---|---|
| 1 | frontend-ux | … | Cambios + resumen aprobado | Juanse aprueba esta ficha | 520.000 |
| 2 | backend-apis | … | API + contrato versionado | Juanse aprueba la etapa 1 | 680.000 |
| 3 | devops-cloud | … | Despliegue en pruebas y producción | Juanse aprueba la etapa 2 | 360.000 |

## Pisos que no participan, y por qué
- datos-sql: no hay cambios grandes de datos.

## Riesgos y supuestos

## Preguntas ya respondidas
(Quedan como decisiones del proyecto y no se repiten en los pisos.)
```

## Cómo se programa y se ejecuta

1. **Recepción programa, el arnés ejecuta.** El Líder de recepción escribe las etapas y su condición de arranque; quien las lanza es el arnés del proyecto (nivel 3), porque las entregas entre pisos pasan siempre por él.
2. **Revisión previa en cada paso de piso.** La condición de arranque de una etapa es siempre la aprobación de Juanse de la etapa anterior. Esa aprobación es la única del piso y la presenta su líder.
3. **Al aprobar, sigue sola.** Cuando Juanse aprueba la etapa N, el arnés lanza la N+1 con la entrega de la N y la sección del encargo que le corresponde.
4. **Si Juanse rechaza,** la ruta se detiene en ese piso, que corrige con su propio loop. No se salta al siguiente.
5. **Cambiar la ruta en curso:** Juanse puede pausar o pedir un cambio desde el panel. El cambio vuelve a Recepción, se revisa y se aprueba como una versión nueva de la ficha (`version_ficha` sube).
6. **Producción** siempre va al final y conserva su aprobación aparte (arnés v1.1, sección 3.3).
