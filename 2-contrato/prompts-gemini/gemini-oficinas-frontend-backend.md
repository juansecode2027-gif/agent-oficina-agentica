# Prompt para Gemini: oficinas 3D de Frontend y de Backend (maqueta, sobre la base de la de AI Engineering)

> Redactado por Claude el 2026-11-17 a pedido de Juanse. No cambia el contrato: Gemini lee las fichas, las reglas y los grafos de cada departamento directamente, como hizo para la oficina de AI Engineering.

## Antes de pegarlo (para ti, no para Gemini)
1. **Primero, unir a `main` la rama de AI Engineering** (`claude/reglas-ai-engineering`): trae las 49 fichas corregidas. Después, en la rama de Gemini: `git merge main`. Si no, Gemini leería fichas viejas.
2. Adjunta la captura de la oficina de AI Engineering (`?concept=oficina-ai`) como referencia de estructura.
3. Pega todo lo que está dentro del bloque.
4. Para más adelante, no ahora: el diseño propio de cada oficina. La «Arena viva» está reservada para Frontend, y hay que cambiar el piso blanco.

## Prompt

~~~~markdown
# Oficinas 3D de Frontend y de Backend: maqueta sobre la base de la de AI Engineering

## Qué te pido
Crea dos oficinas departamentales nuevas, **`?concept=oficina-frontend`** y **`?concept=oficina-backend`**, con el mismo motor, la misma sala y el mismo estilo que **`?concept=oficina-ai`**. Es una **maqueta**: por ahora se ven como la de AI Engineering, y más adelante cada una tendrá su diseño propio. Lo que sí cambia desde ya es el contenido: los agentes, los pasos, los entregables y las cifras de cada departamento, sacados de sus archivos.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`: léelos. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Paso 0 · Que el motor sirva para cualquier departamento (antes de clonar)
El motor tiene `ai-engineering` y `lider-ai-engineering` escritos a mano en unos diez lugares: `offices/engine/DepartmentOfficeBuilder.js` (líder por defecto, piso de los loops, departamento del tablero, informes `/informes/*-ai-engineering.html`, rama y PR simulados), `WorkflowFlowController.js`, `OfficeScreenRenderers.js` y `offices/tablero/DecisionesBandejaWidget.js`.
- Haz que salgan de **`officeData.pisoId`** y **`officeData.leader.id`**.
- Comprueba que **`?concept=oficina-ai` se ve y se comporta exactamente igual que antes** (captura antes y después).

## Paso 1 · Los archivos de cada oficina (mismo patrón que AI Engineering)
- `offices/departments/frontend_ux_data.js` (`FRONTEND_UX_DATA`) y `offices/departments/backend_apis_data.js` (`BACKEND_APIS_DATA`), con las **mismas claves** que `ai_engineering_data.js`.
- `offices/themes/frontend_ux_theme.js` y `backend_apis_theme.js`: por ahora, **copia del tema de AI Engineering**. El diseño propio viene después.
- En `concepts/registry.js`: `oficina-frontend` (número 6) y `oficina-backend` (número 7), con `isDepartmentOffice: true`, su título y su badge, creadas con `createDepartmentOfficeBuilderClass`.
- Que las dos se puedan abrir desde el mismo lugar donde hoy se elige `oficina-ai`.

## Las fuentes (léelas; no inventes nada)
Para cada departamento:
- `3-claude/departamentos/<piso>/LEEME.md` y `orquestaciones/`.
- `3-claude/departamentos/<piso>/agentes/*.md`: una ficha por agente, con nombre, modelo, rol, qué recibe, qué entrega (sección 3), quién lo revisa (sección 7) e instrucciones (sección 9).
- `3-claude/departamentos/<piso>/compartidos/reglas.md`.
- `3-claude/arnes/grafo/<piso>.json`: pasos, grupos en paralelo, opcionales, revisiones y puertas.

Pon esas rutas en el comentario de cabecera de cada archivo de datos, como en AI Engineering. **El nombre y el modelo de cada agente salen exactos de su ficha.**

## Frontend (`pisoId: 'frontend-ux'`)
**7 agentes: 1 Opus y 6 Sonnet.** Tope por trabajo: (7 + 6) × 40.000 = **520.000** tokens.

| Agente (id de la ficha) | Modelo | Pasos del grafo | Revisa |
|---|---|---|---|
| Líder Frontend (`lider-frontend`) | Opus | preguntas, plan (mide el tamaño), resumen | |
| Analista de interfaz (`analista-interfaz`) | Sonnet | diagnóstico | |
| Diseñador UX/UI (`disenador-ux-ui`) | Sonnet | maqueta (opcional), revisión de diseño | ✅ |
| Ingeniero de componentes (`ingeniero-componentes`) | Sonnet | componentes (en paralelo «construir») | |
| Ingeniero de estado y datos (`ingeniero-estado-datos`) | Sonnet | estado (opcional, en paralelo «construir») | |
| Tester Frontend (`tester-frontend`) | Sonnet | pruebas (en paralelo «revisar») | ✅ |
| Revisor de calidad (`revisor-calidad`) | Sonnet | calidad (en paralelo «revisar») | ✅ |

**12 pasos:** diagnóstico → preguntas → puerta «Responder las preguntas del piso» → plan → maqueta (opcional) → componentes + estado (en paralelo) → revisión de diseño → pruebas + calidad (en paralelo) → resumen → puerta «Aprobar el trabajo de Frontend».

**Entregable:** `type: 'web'`. En construcción se ve con `previewImage` como **maqueta de interfaz en Canvas** (el contrato del entregable ya lo prevé para departamentos visuales); terminado, con `anatomy`.

## Backend (`pisoId: 'backend-apis'`)
**8 agentes: 3 Opus y 5 Sonnet.** Tope por trabajo: (8 + 6) × 40.000 = **560.000** tokens.

| Agente (id de la ficha) | Modelo | Pasos del grafo | Revisa |
|---|---|---|---|
| Líder Backend (`lider-backend`) | Opus | preguntas, plan, resumen | |
| Analista de backend (`analista-backend`) | Sonnet | diagnóstico | |
| Arquitecto de API (`arquitecto-api`) | Opus | contrato | |
| Ingeniero de servicios (`ingeniero-servicios`) | Sonnet | servicios (en paralelo «construir») | |
| Ingeniero de persistencia (`ingeniero-persistencia`) | Sonnet | persistencia (en paralelo «construir») | |
| Ingeniero de integraciones (`ingeniero-integraciones`) | Sonnet | integraciones (opcional, en paralelo «construir») | |
| Tester Backend (`tester-backend`) | Sonnet | pruebas (en paralelo «revisar») | ✅ |
| Revisor de seguridad y rendimiento (`revisor-seguridad-rendimiento`) | Opus | revisión (en paralelo «revisar») | ✅ |

**13 pasos:** diagnóstico → preguntas → puerta «Responder las preguntas del piso» → plan → contrato → servicios + persistencia + integraciones (en paralelo) → puerta **«Aprobar migraciones que borran o cambian datos»** → pruebas + revisión (en paralelo) → resumen → puerta «Aprobar el trabajo de Backend». Es la única oficina con **tres puertas humanas**: la del medio tiene que verse.

**Entregable:** `type: 'service'`, con `anatomy` de contrato de API, servicios, persistencia e integraciones.

## Cómo llenar cada agente
Con los mismos campos que en AI Engineering:
- `id`, `name`, `shortName`, `initials`, `model`: de la ficha.
- `permissionRole`: el `rol` de la ficha.
- `roleTitle`: su función y su paso.
- `deliverable`: lo que dice la sección 3 de la ficha.
- `passesTo` y `receivesFrom`: según el orden del grafo.
- `revisores`: según la sección 7.
- `tasks`: tres, resumidas de la sección 9.
- `monitorKind` y `color`: los que correspondan a su función.

**La sala:** la misma de AI Engineering, con **7 escritorios en Frontend y 8 en Backend**, sin escritorios vacíos. Juanse en el centro, como quien aprueba.

**Lo simulado** (tokens iniciales, métricas, eventos de la traza, rama y PR del repositorio simulado): igual que en AI Engineering, rotulado **«Datos simulados»** en el subtítulo y coherente con el departamento (por ejemplo, una rama `feat/frontend-…` o `feat/backend-…`). Nunca nombres, correos ni repositorios reales.

## Una corrección en AI Engineering, de paso
`ai_engineering_data.js` dice «13 agentes (1 Líder + 12 especialistas)» y `topeTrabajo: 760000`. Son **12 agentes**: el Líder y 11 especialistas (`3-claude/departamentos/ai-engineering/agentes/`). El tope es (12 + 6) × 40.000 = **720.000**. Corrígelo.

## Lo que no se hace todavía
- **Diseño distinto por oficina:** viene después.
- **Conectar datos reales nuevos o cambiar el contrato:** no.
- Si el panel de agentes (`PanelAgentesModal`) solo tiene datos reales de AI Engineering, en Frontend y Backend usa los agentes del archivo de datos de la oficina y dilo en la entrega.

## Calidad
- `?concept=oficina-ai` igual que antes.
- `npm run build` sin errores y la consola limpia en las tres oficinas.
- Todos los textos en español; los nombres de los agentes, exactos de las fichas.
- No más objetos 3D que en la oficina de AI Engineering.

## Entrega
1. Capturas de las tres oficinas a mediodía y de noche.
2. Una tabla por oficina: agente, escritorio, monitor y de qué archivo salió cada dato.
3. La lista de los lugares donde quitaste `ai-engineering` escrito a mano.
4. Lo que cambiarías y tus dudas sobre los datos.
~~~~
