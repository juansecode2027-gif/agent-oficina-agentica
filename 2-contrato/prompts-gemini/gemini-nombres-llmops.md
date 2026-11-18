# Prompt para Gemini: nombres «AI Engineering y LLMOps» y «DevOps y LLMOps de producción»

> Redactado por Claude el 2026-11-18 a pedido de Juanse (decisión A77). Solo cambia el texto visible: no cambia el contrato, los identificadores ni los datos de los agentes.

## Antes de pegarlo (para ti, no para Gemini)
1. Une a `main` el PR con la decisión A77 y los nombres del lado de Claude (rama `claude/nombres-llmops`), y haz `git merge main` en la rama de Gemini. Así lee la ficha del Líder ya con su nombre nuevo.
2. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Nombres nuevos: «AI Engineering y LLMOps» y «DevOps y LLMOps de producción»

## Qué te pido
Cambia **solo el texto visible** de la app para que el departamento de AI Engineering y el piso de DevOps lleven su nombre nuevo. Es para que se identifique dónde está el LLMOps. No cambies ningún identificador, ruta, nombre de archivo ni URL.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`: léelos. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Los nombres (exactos, con estas mayúsculas)

| Qué | Antes | Ahora |
|---|---|---|
| Departamento `ai-engineering` | AI Engineering | **AI Engineering y LLMOps** |
| Edificio o grupo «AI Engineer» (el que reúne AI Engineering y Costos) | AI Engineer | **AI Engineer y LLMOps** |
| Agente `lider-ai-engineering` | Líder AI Engineering | **Líder AI Engineering y LLMOps** |
| Piso `devops-cloud` | Producción (DevOps y LLMOps) / DevOps y LLMOps | **DevOps y LLMOps de producción** |

En letreros en mayúsculas: «AI ENGINEERING Y LLMOPS» y «DEVOPS Y LLMOPS DE PRODUCCIÓN». El nombre del agente Líder sale **exacto de su ficha** (`3-claude/departamentos/ai-engineering/agentes/lider-ai-engineering.md`, campo `nombre`). Los otros once agentes de AI Engineering no cambian de nombre.

## Lo que NO cambia (muy importante)
- **Identificadores y claves:** `ai-engineering`, `devops-cloud`, `lider-ai-engineering`, `pisoId`, los `id` de pasos y de agentes.
- **URLs y rutas:** `?concept=oficina-ai`, `?concept=oficina-frontend`, `?concept=oficina-backend`, y los nombres de archivo como `entregable-ai-engineering.html` y `metricas-ai-engineering.html` (cambian sus títulos visibles, no sus nombres de archivo).
- **Nombres de archivos de datos y de código:** `ai_engineering_data.js`, `ai_engineering_theme.js`, etc.
- **Los comentarios de código y las rutas que apuntan a `3-claude/departamentos/ai-engineering`.**
- Las oficinas de Frontend y Backend y todo lo demás: iguales que antes.

## Dónde está el texto visible (búscalo tú también, esta lista puede estar incompleta)
- `src/concepts/concept4_data.js`: `TORRE_DEPARTMENTS_4` (los nombres de `ai-engineering` y de `devops-cloud`, que alimentan el letrero de la torre) y el nombre del edificio o grupo «AI Engineer», si lo hay en los letreros del campus.
- `src/concepts/concept4_memory_evals_datasource.js` (`targetName: 'P105–P125 · AI Engineering'`).
- `src/concepts/registry.js`: título, insignia y subtítulo de `oficina-ai`.
- `src/offices/departments/ai_engineering_data.js`: `name`, el título del arnés, el nombre y la categoría del Líder, y la categoría de los demás agentes (`AI Engineering · rol`). El texto simulado del evento del Líder también.
- `src/offices/themes/ai_engineering_theme.js`: `departmentTitle`, `neonSignText` y `floorSubtitle`.
- `src/offices/engine/DepartmentOfficeBuilder.js` (el letrero `AI ENGINEERING · DEVMINUS` y los textos del Líder) y `OfficeScreenRenderers.js` (la pantalla gigante). **Si el texto sale del tema o de los datos de la oficina, hazlo salir de ahí y no de un texto escrito a mano en el motor.**
- `src/offices/tablero/tablero_data.js`: el nombre del departamento, el del Líder, el título del proceso y los actores de los pasos; y el nombre y el resumen del piso `devops-cloud`.
- `src/main.js` e `index.html`: botones, tooltips y textos como «Adentro · Oficina AI Engineering», «Ir adentro de la oficina (AI Engineering)» y la ayuda de la pantalla gigante.
- `src/offices/panel/PanelAgentesModal.js` y `src/offices/tablero/TableroAgentesOverlay.js`: los títulos que muestren el nombre.
- `public/informes/entregable-ai-engineering.html` y `metricas-ai-engineering.html`: el título y el encabezado.
- El botón del panel de agentes que hoy dice «AI ENGINEER»: ahora **«AI ENGINEER Y LLMOPS»** (viene de `3-claude/memoria/panel_agentes.py`, campo `boton`; si el visor lo lee del JSON publicado, no lo escribas a mano).

## El piso «DevOps y LLMOps de producción»
- Sigue **vacío a propósito**: no dibujes agentes, escritorios ni oficina para él. El LLMOps de producción está aplazado hasta que haya una aplicación con IA publicada.
- En el Tablero de agentes, su resumen debe decir algo como «Despliegue y operación. El LLMOps de producción llega cuando haya una aplicación con IA publicada.»
- No crees ninguna oficina nueva ni ninguna vista nueva para LLMOps.

## Que los nombres largos quepan
Los nombres ahora son más largos. Revisa que se lean bien en todos estos lugares y, si no caben, ajusta el tamaño de letra o parte el texto en dos líneas, sin abreviar el nombre y sin cortarlo con «…» donde sea el título principal:
- El letrero de la torre (el piso de AI Engineering y el de DevOps).
- La etiqueta flotante de la torre y el panel de información al seleccionarla.
- El letrero de neón de la oficina, la pantalla gigante y la barra superior de la oficina.
- Las píldoras, botones y el selector de oficinas.
- El panel de agentes, el Tablero y los informes.
- La etiqueta 3D del Líder sobre su escritorio: si el nombre largo no cabe, deja «Líder» y pon el nombre completo en el tooltip y en el panel.

## Calidad
- `npm run build` sin errores y la consola limpia.
- Busca en todo `1-gemini/` que no quede ningún texto visible con el nombre viejo: `AI Engineering`, `AI ENGINEERING`, `AI Engineer` y `Producción (DevOps y LLMOps)`. Las únicas apariciones que pueden quedar son los identificadores, las rutas, los nombres de archivo y los comentarios de código de la sección «Lo que NO cambia».
- `?concept=oficina-ai`, `?concept=oficina-frontend` y `?concept=oficina-backend` abren igual que antes (captura antes y después).
- Que ningún nombre nuevo desborde su caja en ninguna de las tres horas del día.

## Entrega
1. Una **tabla** con cada texto cambiado: archivo y línea, antes y ahora.
2. Capturas: el letrero de la torre con los dos pisos, el neón y la pantalla gigante de la oficina, la barra superior, el botón del panel de agentes, el Tablero y la etiqueta del Líder.
3. La lista de lugares donde el nombre largo no cabía y qué hiciste.
4. Lo que cambiarías y tus dudas.
~~~~
