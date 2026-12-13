# Checklist de DevOps de punta a punta · v1.3 · 2026-12-12

Qué está construido del piso DevOps (`devops-cloud`) y qué falta para que funcione de punta a punta. Fuente: decisiones A96 a A99, **A100 y A101**, aplazados P63 y P64, y los PR #140 a #145 más el de la parte 4.

**Leyenda:** ✅ construido · 🟡 construido a medias · ❌ falta · ⏸ aplazado a propósito

## Qué cambió frente a las versiones anteriores

**v1.3:** la parte 4 quedó construida: el kit de operación (9 plantillas y su `LEEME.md`), cinco comprobaciones por código nuevas (OP1 a OP5) con sus pruebas, y las fichas, reglas, permisos y montaje inicial ajustados. Se suma a la parte 5 confirmar los comandos de Vercel y Supabase del kit.

**v1.2:** la parte 3 quedó construida (lanzador con `--orquestacion` y `--documento`).

**v1.1:**

Con A100 la oficina **construye** la operación de cada proyecto y el proyecto la **ejecuta**: el 100 % de su información vive en su repositorio. A101 rediseña las partes 3 y 4 con ese enfoque:

- **Parte 4:** los tres scripts que corría Juanse desde la oficina pasan a ser un **kit de operación**: plantillas que el Ingeniero de plataforma adapta y entrega en el PR del proyecto, escritas como flujos de GitHub Actions con shell.
- **Parte 3:** el lanzador arranca Incidentes **solo a pedido**, con el texto del issue como documento. El disparo automático sale de la oficina y queda aplazado (P64).
- **Alertas:** un issue en el repositorio del proyecto, en vez de un archivo y el dashboard de la oficina.

## Resumen

Cuenta de las casillas de las secciones 3 a 7 y 9:

| | v1.0 | v1.1 | v1.2 | v1.3 |
|---|---|---|---|---|
| ✅ Construido | 22 | 22 | 24 | 36 |
| 🟡 A medias | 1 | 1 | 1 | 1 |
| ❌ Falta | 16 | 19 | 17 | 6 |
| ⏸ Aplazado | 6 | 7 | 7 | 7 |

**Estado en una frase:** las partes 0 a 4 están hechas y probadas con pruebas automáticas, pero **ningún agente de DevOps ha corrido todavía** y **el kit nunca se ha ejecutado en un repositorio real**. Lo que falta es la parte 5: el repositorio de prueba, la prueba de humo y la primera corrida real.

**Nada de esto está en `main`:** los PR esperan que Juanse los una, en orden (#140 → #141 → #142 → #143 con #144 → #145 → el de la parte 4).

## 1. Las cinco partes de la construcción (A98, con A101)

| Parte | Qué es | Estado | PR |
|---|---|---|---|
| 0 | Diseño: 4 agentes, dueños de migraciones, variables, comprobación y vuelta atrás | ✅ | #140 (A96, A97, P63) |
| 1 | Piso, fichas, orquestaciones y rúbrica | ✅ | #141 |
| 2 | Arnés: permisos, grafos, modelos y comprobaciones por código | ✅ | #142 (A99) |
| 3 | Lanzador: `--orquestacion` y `--documento` para arrancar Incidentes a pedido | ✅ | #145 |
| 4 | Kit de operación: plantillas que se entregan al proyecto, con sus comprobaciones | ✅ | el de la parte 4 |
| 5 | Repositorio de prueba y prueba de humo | ❌ | — (gasta del plan: pide permiso) |

## 2. Los siete puntos por departamento (A86)

| # | Punto | Estado | Qué hay | Qué falta |
|---|---|---|---|---|
| 1 | **Loops** | 🟡 | Loop 1 en los 4 agentes; Loop 2 del Revisor (3 vueltas); rechazo de Juanse en las dos orquestaciones | Loop 3 (mejora periódica), aplazado para toda la torre (P35) |
| 2 | **Arnés** | ✅ | Permisos por rol (con `ops/**`), grafos, topes, guardia, tabla de modelos; las plantillas llegan como documentos de entrada | — |
| 3 | **Rúbricas** | ✅ | `revision.md` 1.2.0: 20 criterios, 14 por código y 6 por juez | Calibrarla con corridas reales (parte 5) |
| 4 | **Evals con corrida real** | ❌ | — | Casos de prueba, repositorio de prueba, primera corrida y línea base |
| 5 | **LLMOps** | ❌ | — | Medir costo, calidad y tiempo por agente con corridas reales (E01) |
| 6 | **Trazas** | 🟡 | Las corridas de agentes dejan traza (A37) | Con A100: en la oficina solo el resumen en números de cada corrida sobre un proyecto externo; los registros de operación quedan en el proyecto |
| 7 | **Dashboards con datos reales** | 🟡 | DevOps aparece en Agentes, Loops y Costos con sus 4 agentes | Datos reales (no hay corridas) |

## 3. Piso y fichas (parte 1) · ajustadas en la parte 4

- [x] `LEEME.md` del piso: dos orquestaciones, cuatro agentes, dos aprobaciones
- [x] `proceso.md`: 25 pasos de un despliegue frente a quién cubre cada uno
- [x] `compartidos/reglas.md` 0.2.0: 16 reglas; la 6 y la 9 hablan del kit, la 16 dice que lo de producción se queda en el proyecto
- [x] `compartidos/montaje-inicial.md` 0.2.0: lista de Vercel con Supabase que hace Juanse a mano, más los entornos de GitHub con aprobación, los secretos por entorno y los parámetros
- [x] Orquestación **Despliegue** (`devops-cloud`): 8 pasos, tope de 360.000 tokens
- [x] Orquestación **Incidentes** (`devops-cloud/incidentes`): 3 pasos, tope de 320.000 tokens
- [x] Ficha **Líder DevOps** (Opus, 0.3.0): pregunta los parámetros del kit
- [x] Ficha **Ingeniero de plataforma** (Sonnet, 0.3.0): adapta y entrega el kit
- [x] Ficha **Revisor de despliegue** (Opus, 0.3.0): criterios OP
- [x] Ficha **Diagnosticador de incidentes** (Sonnet, 0.3.0): lee el issue
- [x] Rúbrica `revision.md` (1.2.0) y su `LEEME.md`
- [x] Decisión A98 y muestra del dashboard con los 4 agentes

## 4. Arnés (parte 2) · ajustado en la parte 4

- [x] Permisos por rol `devops-cloud.json` (0.2.0): ningún agente instala, compila ni se conecta a una plataforma
- [x] El Ingeniero edita solo `.github/workflows/**`, `ops/**`, `vercel.json`, `.env.example` y `.gitignore`
- [x] Grafo `devops-cloud.json` (Despliegue, 0.1.1)
- [x] Grafo `devops-cloud--incidentes.json` (Incidentes)
- [x] Tabla de modelos `modelos--devops-cloud.md` (2 Opus y 2 Sonnet, todo por regla)
- [x] Guardia: `.env.example` se lee y se escribe; cualquier otra variante de `.env` sigue prohibida
- [x] Ids de criterio de dos letras (`CF`, `PD`, `GD`, `OP`)
- [x] Catorce comprobaciones por código con sus pruebas: CF1 a CF6, OP1 a OP5, PD1, GD1 y GD2
- [x] Recepción puede programar a DevOps al final de la ruta
- [x] Decisión A99
- [ ] 🟡 CF4 interpreta el YAML solo en su estructura básica (la oficina no instala PyYAML); el resto lo mira el Revisor

## 5. Lanzador (parte 3, rediseñada en A101)

- [x] `correr_fabrica.py --orquestacion devops-cloud/incidentes`: corre cualquier orquestación del mismo piso; sin la opción, la que se llama como el piso. `--reanudar` recuerda cuál era
- [x] `--documento <archivo>` (se puede repetir): se copia a `documentos/entrada/`, de solo lectura y solo para los agentes que reciben el encargo (lo hace cumplir la guardia). En la traza queda el nombre y el tamaño, nunca el contenido. El diagnóstico vuelve al proyecto como comentario del issue

El disparo automático salió de esta parte: ver P64 en la sección 9.

## 6. Kit de operación (parte 4, rediseñada en A101)

En la oficina viven solo las plantillas, en `3-claude/departamentos/devops-cloud/plantillas/` (con su `LEEME.md`: qué trae, cómo se adapta, qué hace Juanse y sus límites). Se escriben como flujos de GitHub Actions con shell y no llaman a Claude.

**Las plantillas**
- [x] `ops/parametros.yaml`: plataforma, entornos y URL, recorridos críticos, respaldos, vuelta atrás, quién aprueba, tope de gasto. Reemplaza la «ficha del repositorio» del montaje inicial
- [x] `publicar.yml`: pruebas → ensayo de la vuelta atrás → verificación → aprobación de Juanse → migraciones (con respaldo antes) → producción → verificación → vuelta atrás automática si falla
- [x] Producción depende del ensayo en pruebas **del mismo commit**, y el entorno «producción» de GitHub exige la aprobación de Juanse
- [x] `volver-atras.yml`: volver a la versión anterior con un botón, con el motivo escrito
- [x] `vigilar.yml`: programado cada pocos minutos; abre **un issue por problema**, sin datos personales
- [x] `ops/*.sh`: `desplegar`, `aplicar-migraciones` (respaldo antes), `verificar-salud` y `alertar`, todos con `--ensayo`; más `ops/recorridos.txt`

**Lo que cambia en lo ya construido**
- [x] Permisos: el Ingeniero de plataforma suma `ops/**` a sus rutas
- [x] Las plantillas le llegan a los agentes como documentos de la corrida, en `documentos/entrada/plantillas/` (la copia de trabajo es del proyecto); en la traza, cuántos archivos y cuánto pesan
- [x] Rúbrica y Revisor: criterios del kit (OP1 a OP5 por código, OP6 por juez)
- [x] Ficha del Diagnosticador: lee el issue en vez de los registros y propone `volver-atras.yml`
- [x] Montaje inicial: crear el entorno «producción» con aprobación y cargar los secretos en GitHub (lo hace Juanse)

**Las pruebas del kit (en la oficina)**
- [x] Comprobaciones por código: producción con aprobación y ensayo (OP1), verificación y vuelta atrás automática (OP2), una sola alerta por problema (OP3), parámetros sin marcadores (OP4) y scripts con modo ensayo (OP5); las plantillas reales, rellenadas, pasan todas, junto con CF1 a CF6

## 7. Pruebas y puesta en marcha (parte 5)

- [ ] Repositorio de prueba con `package.json`, `vercel.json` y una migración, donde se entrega el kit
- [ ] Casos de prueba de DevOps (primera vez, repositorio que ya publica, migración que borra datos)
- [ ] Prueba de humo de los 4 agentes (gasta del plan: pide permiso)
- [ ] Primera corrida real de Despliegue sobre el repositorio de prueba, que termine en un PR con el kit y su bitácora de obra
- [ ] Confirmar en el repositorio de prueba los comandos de Vercel y Supabase del kit en las versiones que se fijen (el más dudoso, `vercel rollback`, está marcado «VERIFICAR»)
- [ ] Aprobar las versiones del piso (A91): fichas, reglas, permisos y rúbrica. Sin eso, una corrida real se detiene antes de empezar

## 8. Recorrido de punta a punta (con A101)

| # | Paso | Quién | Dónde | Estado |
|---|---|---|---|---|
| 1 | Entra el cambio aprobado de otro piso | Arnés | Oficina | ✅ |
| 2 | Diagnóstico de cómo se publica | Ingeniero de plataforma | Oficina | ✅ |
| 3 | Preguntas y respuestas de Juanse (y `ops/parametros.yaml`) | Líder y Juanse | Oficina | ✅ |
| 4 | Montaje inicial (solo la primera vez) | Juanse con la lista del Líder | Plataforma y GitHub | ✅ |
| 5 | Plan de despliegue | Líder | Oficina | ✅ |
| 6 | Kit de operación adaptado | Ingeniero de plataforma | Oficina → PR al proyecto | ✅ (sin corrida real) |
| 7 | Revisión con rúbrica y comprobaciones por código | Revisor y código | Oficina | ✅ |
| 8 | Resumen y aprobación; se entrega el PR | Líder y Juanse | Oficina → proyecto | ✅ |
| 9 | Pruebas, ensayo de la vuelta atrás y verificación | `publicar.yml` | Proyecto | 🟡 (escrito; se prueba en la parte 5) |
| 10 | Aprobación de producción | Juanse, en GitHub | Proyecto | 🟡 (escrito; se prueba en la parte 5) |
| 11 | Migraciones y publicación en producción | `publicar.yml` | Proyecto | 🟡 (escrito; se prueba en la parte 5) |
| 12 | Verificación y vuelta atrás automática | `publicar.yml` | Proyecto | 🟡 (escrito; se prueba en la parte 5) |
| 13 | Vigilancia y alerta como issue | `vigilar.yml` | Proyecto | 🟡 (escrito; se prueba en la parte 5) |
| 14 | Diagnóstico del incidente, a pedido | Diagnosticador | Oficina → comentario en el issue | ✅ |

Los pasos 1 a 8 son la orquestación de agentes en la oficina; los 9 a 13 corren solos en el proyecto, sin la oficina.

## 9. Aplazado a propósito

- [ ] ⏸ **Disparo automático del diagnóstico** con un diagnosticador propio del proyecto (P64)
- [ ] ⏸ Alertas por otros canales además del issue (correo o mensaje propio)
- [ ] ⏸ Versiones y notas de cada publicación (P63)
- [ ] ⏸ Respaldos periódicos de producción (P63, antes del primer cliente)
- [ ] ⏸ Cierre del incidente y aprendizaje (P63)
- [ ] ⏸ Medir el piso: los cuatro números de DevOps y el costo de la plataforma (P63, con las evals)
- [ ] ⏸ LLMOps de producción (P52)

## 10. Pendientes por decidir

- Frontera entre el Revisor de despliegue y Ciberseguridad: los dos miran secretos y permisos; falta decir qué revisa cada uno.
- Los pendientes de A100 que tocan a DevOps: que las trazas detalladas no guarden contenido del proyecto y dónde se crea la copia de trabajo de un repositorio externo.

---
Historial: v1.0 (2026-12-12) al cerrar la parte 2 (PR #142) · v1.1 (2026-12-12) rediseño de las partes 3 y 4 con A100 y A101 · v1.2 (2026-12-12) parte 3 construida · v1.3 (2026-12-12) parte 4 construida.
