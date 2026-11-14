# Memoria de diseño y rutas · `1-gemini` (Oficina DevMinus)

Estas decisiones fijan el flujo y la identidad visual de la aplicación real (`1-gemini/visual/app/`) para futuras sesiones. No las reviertas sin confirmación explícita de Juanse.

## Ruta de navegación principal (oficina 3D → Dos puertas → AI Engineering)
1. **Botón superior «Dashboard General ↗»** (`#btn-open-tablero-top`) y botón de comandos (`#btn-open-tablero`) abren directamente el Dashboard General (`http://localhost:5174/?alcance=oficina-ai&route=inicio`). La **Pantalla Gigante 3D** (`isGiantScreenWall` en `?concept=oficina-ai`) y rutas `#proyecto` abren la portada «Dos puertas», conservando `?concept=oficina-ai` en la URL.
2. **Puerta 1 («1 · La fábrica · La arquitectura de agentes»)** en `#proyecto` navega siempre directo a **`#ai-engineering/resumen`** (`?concept=oficina-ai#ai-engineering/resumen`, la vista Resumen completa).
   - `#proyecto/fabrica` (`resumen`, `agentes`, `arnes`, `llm`, `llmops`, `evals`) se mantiene accesible desde el botón secundario al pie de Puerta 1 y por ruta hash directa.
3. **Puerta 2 («2 · Los repositorios»)** en `#proyecto` navega a **`#proyecto/repos`** (Kanban de 4 columnas) y sus detalles **`#proyecto/repos/<id>[/<pestaña>]`**.
4. **Botón «Proyecto · Dos puertas»** permanece arriba del menú lateral (`#tb-sidebar`) para volver en un clic desde cualquier departamento o piso.

## Branding obligatorio en todo el Tablero
- **Misma identidad que `AI Engineering › Resumen` (Fox Admin oscuro)**:
  - Mantener siempre visible la **barra lateral DevMinus (`#tb-sidebar`)** también dentro de `#proyecto`, `#proyecto/fabrica/...` y `#proyecto/repos/...` (en móvil `<= 880 px` se colapsa en menú).
  - Reutilizar exclusivamente los tokens `--tb-*` y `Poppins` de `src/offices/tablero/tablero_styles.js` (`#0E1A2E`, `#0B1526`, `#131F36`, `#162540`, `#1F2F4D`).
  - Usar las tarjetas **`.tb-kpi-solid`** (`red`, `amber`, `sky`, `violet`, `cream`, `cyan`) con íconos SVG lineales tanto en la portada Dos puertas como en las métricas de los paneles internos.
  - Colores por objetivo: Objetivo 1 (`#42A9F2`), Objetivo 2 (`#7C5CF2` / `#B4A2FF`). Verde (`#22C55E`), ámbar (`#FFB020`) y rojo (`#E03A5C`) quedan reservados para estados.

## Contratos y límites
- No duplicar JSONs de `2-contrato/` ni `3-claude/` dentro de `1-gemini/`: leer por middleware en `vite.config.js` (`/__paneles-proyecto/{real,ejemplo}.json` y `/__panel-agentes/{real,ejemplo,loop}.json`).
- Insertar textos del JSON con `textContent` (nunca `innerHTML`).
- Mantener intactos la escena 3D (`DepartmentOfficeBuilder.js`), los 8 departamentos (`#toda-la-oficina`, `#ai-engineering/<tema>`, etc.) y las 6 vistas de `PanelAgentesModal`.

