# Checklist de DevOps de punta a punta · v1.0 · 2026-12-12

Qué está construido del piso DevOps (`devops-cloud`) y qué falta para que funcione de punta a punta: desde que otro piso termina un cambio hasta que queda publicado, vigilado y con su vuelta atrás. Fuente: decisiones A96, A97, A98 y A99, aplazado P63, y los PR #140, #141 y #142.

**Leyenda:** ✅ construido · 🟡 construido a medias · ❌ falta · ⏸ aplazado a propósito

## Resumen

Cuenta de las casillas de las secciones 3 a 7 y 9:

| | Cuántas |
|---|---|
| ✅ Construido | 22 |
| 🟡 A medias | 1 |
| ❌ Falta | 16 |
| ⏸ Aplazado | 6 |

**Estado en una frase:** el diseño, las fichas y el arnés están hechos y probados con pruebas automáticas, pero **ningún agente de DevOps ha corrido todavía** y **no existen los scripts que publican**. Hoy el piso puede producir un plan de despliegue revisado; todavía no puede publicar nada.

**Nada de esto está en `main`:** los tres PR esperan que Juanse los una, en orden (#140 → #141 → #142).

## 1. Las cinco partes de la construcción (A98)

| Parte | Qué es | Estado | PR |
|---|---|---|---|
| 0 | Diseño: 4 agentes y 3 scripts, dueños de migraciones, variables, comprobación y vuelta atrás | ✅ | #140 (A96, A97, P63) |
| 1 | Piso, fichas, orquestaciones y rúbrica | ✅ | #141 |
| 2 | Arnés: permisos, grafos, modelos y comprobaciones por código | ✅ | #142 (A99) |
| 3 | Lanzador con `--orquestacion` y disparo de Incidentes desde la alerta | ❌ | — |
| 4 | Scripts `desplegar`, `aplicar-migraciones` y `verificar-salud`, con modo ensayo, pruebas y trazas | ❌ | — |
| 5 | Repositorio de prueba (con tubería y migraciones) y prueba de humo | ❌ | — (gasta del plan: pide permiso) |

## 2. Los siete puntos por departamento (A86)

| # | Punto | Estado | Qué hay | Qué falta |
|---|---|---|---|---|
| 1 | **Loops** | 🟡 | Loop 1 en los 4 agentes; Loop 2 del Revisor con vuelta a plataforma o a plan (3 vueltas); rechazo de Juanse en las dos orquestaciones | Loop 3 (mejora periódica), aplazado para toda la torre (P35) |
| 2 | **Arnés** | 🟡 | Permisos por rol, grafos, topes, guardia, tabla de modelos | Arrancar Incidentes (parte 3) |
| 3 | **Rúbricas** | ✅ | `revision.md` 1.1.0: 14 criterios, 9 por código y 5 por juez | — |
| 4 | **Evals con corrida real** | ❌ | — | Casos de prueba, repositorio de prueba, primera corrida y línea base |
| 5 | **LLMOps** | ❌ | — | Medir costo, calidad y tiempo por agente con corridas reales (E01) |
| 6 | **Trazas** | 🟡 | Las corridas de agentes dejan traza (A37), como en todos los pisos | Las trazas de los scripts (parte 4) |
| 7 | **Dashboards con datos reales** | 🟡 | DevOps ya aparece en Agentes, Loops y Costos con sus 4 agentes | Datos reales (no hay corridas) y la alerta de `verificar-salud` en el dashboard |

## 3. Piso y fichas (parte 1)

- [x] `LEEME.md` del piso: dos orquestaciones, cuatro agentes, dos aprobaciones
- [x] `proceso.md`: 25 pasos de un despliegue frente a quién cubre cada uno
- [x] `compartidos/reglas.md`: 15 reglas (seguridad, trabajo y repositorios que ya existen)
- [x] `compartidos/montaje-inicial.md`: lista de Vercel con Supabase que hace Juanse a mano, y que el Líder recibe en su contexto
- [x] Orquestación **Despliegue** (`devops-cloud`): 8 pasos, tope de 360.000 tokens
- [x] Orquestación **Incidentes** (`devops-cloud/incidentes`): 3 pasos, tope de 320.000 tokens
- [x] Ficha **Líder DevOps** (Opus, 0.2.0)
- [x] Ficha **Ingeniero de plataforma** (Sonnet, 0.2.0)
- [x] Ficha **Revisor de despliegue** (Opus, 0.2.0)
- [x] Ficha **Diagnosticador de incidentes** (Sonnet, 0.2.0)
- [x] Rúbrica `revision.md` y su `LEEME.md`
- [x] Decisión A98 y muestra del dashboard con los 4 agentes

## 4. Arnés (parte 2)

- [x] Permisos por rol `devops-cloud.json`: ningún agente instala, compila ni se conecta a una plataforma
- [x] El Ingeniero edita solo `.github/workflows/**`, `vercel.json`, `.env.example` y `.gitignore`
- [x] Grafo `devops-cloud.json` (Despliegue)
- [x] Grafo `devops-cloud--incidentes.json` (Incidentes)
- [x] Tabla de modelos `modelos--devops-cloud.md` (2 Opus y 2 Sonnet, todo por regla)
- [x] Guardia: `.env.example` se lee y se escribe; cualquier otra variante de `.env` sigue prohibida
- [x] Ids de criterio de dos letras (`CF`, `PD`, `GD`)
- [x] Nueve comprobaciones por código con sus pruebas: CF1 secretos · CF2 `.env` real e ignorado · CF3 `.env.example` completo y sin valores · CF4 configuración legible · CF5 permisos de los flujos · CF6 acciones con versión fija · PD1 secciones del plan · GD1 rutas del dueño · GD2 antes y después
- [x] Recepción puede programar a DevOps al final de la ruta
- [x] Decisión A99
- [ ] 🟡 CF4 interpreta el YAML solo en su estructura básica (la oficina no instala PyYAML); el resto lo mira el Revisor

## 5. Lanzador y disparo (parte 3)

- [ ] `correr_fabrica.py --orquestacion devops-cloud/incidentes`: hoy solo arranca el grafo que se llama como el piso
- [ ] Pasar la alerta y los registros de los scripts como documentos de la corrida de Incidentes
- [ ] Que una alerta de `verificar-salud` arranque Incidentes sola (hoy la arranca Juanse a mano)

## 6. Scripts (parte 4)

Viven en `3-claude/departamentos/devops-cloud/scripts/` (A98) y no llaman a Claude.

- [ ] `aplicar-migraciones`: respaldo, aplicar y comprobar; antes del código que la necesita
- [ ] `desplegar`: publicar en pruebas y en producción con la CLI de Vercel
- [ ] `desplegar --volver-atras`: volver a la versión anterior
- [ ] `desplegar --entorno produccion` pide confirmación y **se niega sin el ensayo en pruebas de la misma versión**
- [ ] `verificar-salud`: pruebas rápidas después de publicar y vuelta atrás automática si fallan
- [ ] `verificar-salud --vigilar`: cada pocos minutos, deja la alerta en un archivo y en el dashboard
- [ ] Modo ensayo (sin tocar nada) en los tres scripts
- [ ] Pruebas de los scripts y sus trazas (A37)

## 7. Pruebas y puesta en marcha (parte 5)

- [ ] Repositorio de prueba con `package.json`, un flujo de GitHub Actions, `vercel.json` y una migración
- [ ] Casos de prueba de DevOps (primera vez, repositorio que ya publica, migración que borra datos)
- [ ] Prueba de humo de los 4 agentes (gasta del plan: pide permiso)
- [ ] Primera corrida real de Despliegue sobre el repositorio de prueba
- [ ] Aprobar las versiones del piso (A91): fichas, reglas, permisos y rúbrica. Sin eso, una corrida real se detiene antes de empezar

## 8. Recorrido de un despliegue de punta a punta

| # | Paso | Quién | Estado |
|---|---|---|---|
| 1 | Entra el cambio aprobado de otro piso | Arnés del proyecto | ✅ |
| 2 | Diagnóstico de cómo se publica | Ingeniero de plataforma | ✅ |
| 3 | Preguntas y respuestas de Juanse | Líder y Juanse | ✅ |
| 4 | Montaje inicial (solo la primera vez) | Juanse con la lista del Líder | ✅ |
| 5 | Plan de despliegue | Líder | ✅ |
| 6 | Tubería, `vercel.json`, `.env.example` y `.gitignore` | Ingeniero de plataforma | ✅ |
| 7 | Revisión con rúbrica y comprobaciones por código | Revisor y código | ✅ |
| 8 | Resumen y aprobación del plan | Líder y Juanse | ✅ |
| 9 | Migraciones en pruebas | `aplicar-migraciones` | ❌ |
| 10 | Publicar en pruebas | `desplegar` | ❌ |
| 11 | Ensayo de la vuelta atrás | `desplegar --volver-atras` | ❌ |
| 12 | Comprobación en pruebas | `verificar-salud` | ❌ |
| 13 | Aprobación de producción | Juanse corre el script | ❌ |
| 14 | Migraciones y publicación en producción | Scripts | ❌ |
| 15 | Comprobación inmediata y vuelta atrás automática | `verificar-salud` | ❌ |
| 16 | Vigilancia | `verificar-salud --vigilar` | ❌ |
| 17 | Alerta en archivo y dashboard | Script y dashboard | ❌ |
| 18 | Diagnóstico del incidente | Diagnosticador | 🟡 (no se puede arrancar hasta la parte 3) |

Los pasos 1 a 8 son la orquestación de agentes; los 9 a 17, los scripts. Por eso hoy el piso llega hasta un plan aprobado y se detiene ahí.

## 9. Aplazado a propósito

- [ ] ⏸ Alertas por correo o mensaje (A98: por ahora, archivo y dashboard)
- [ ] ⏸ Versiones y notas de cada publicación (P63)
- [ ] ⏸ Respaldos periódicos de producción (P63, antes del primer cliente)
- [ ] ⏸ Cierre del incidente y aprendizaje (P63)
- [ ] ⏸ Medir el piso: los cuatro números de DevOps y el costo de la plataforma (P63, con las evals)
- [ ] ⏸ LLMOps de producción (P52)

## 10. Pendientes por decidir

- Frontera entre el Revisor de despliegue y Ciberseguridad: los dos miran secretos y permisos; falta decir qué revisa cada uno (por ejemplo, las dependencias vulnerables).

---
Historial: v1.0 (2026-12-12) primera versión, al cerrar la parte 2 (PR #142).
