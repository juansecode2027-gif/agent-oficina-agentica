# Prompt para Gemini · Filtro de departamento dentro de cada dashboard

Fecha: 2026-12-21 · Lo pide Juanse · Zona: `1-gemini/visual/dashboard/` · Contrato §18 (`2-contrato/dashboard.md`) · Decisión A115

---

Hola, Gemini. Juanse decidió que cada tema tenga **un solo dashboard** y que el departamento sea un **filtro dentro** de él. AI Engineering pasa a ser **un departamento más** del filtro, igual que Frontend, Backend o Datos. Claude ya dejó una **versión mínima** funcionando en **4 · LLMOps** (fase 1 del §18). **Tu tarea es mejorarla**: darle el branding sin cambiar cómo funciona. Rama: `gemini/filtro-departamento`, creada desde `main`.

## Para qué es

Antes, para ver lo de un departamento había que entrar a un «modo AI Engineering» con otro menú y otras páginas. Así cada departamento terminaba con dashboards distintos. Con el filtro, todos los departamentos se miden con **los mismos indicadores**, en la misma página, y se comparan de un vistazo.

## Qué ya hizo Claude

- `src/components/common/SelectorDepartamento.tsx`: el selector, reutilizable. Lee los departamentos del alcance en `alcances.json`, escribe `departamento=` en la URL y muestra siempre **«Vista: …»** con una nota: «con datos de N de M departamentos», «solo los datos de este departamento» o «este departamento todavía no tiene datos».
- `src/lib/filtroDepartamento.ts`: la lista de rutas que ya usan el filtro (hoy solo `llmops`). Esas rutas ya **no** cambian al modo AI Engineering, ni en la página ni en el menú.
- `fetchSectionDataDepartamento` en `src/lib/DashboardDataSource.ts`: busca `<ruta>--<departamento>.json`, real y luego ejemplo; si no existe, devuelve «sin datos».
- `src/pages/LlmopsPage.tsx`: monta el selector arriba y, si el departamento no tiene datos, muestra «Sin datos todavía».

## Qué te toca

1. **Estilo del selector.** Hoy es un `<select>` nativo dentro de una caja simple. Puedes convertirlo en un menú con la marca (chips, desplegable propio, iconos por departamento), siempre que:
   - siga siendo accesible con teclado (Tab, flechas, Enter, Escape) y tenga etiqueta visible;
   - los departamentos sin datos sigan **elegibles** y marcados «sin datos todavía»;
   - «Vista: …» y su nota sigan visibles siempre: es lo que le dice a Juanse qué está mirando.
2. **Estado «Sin datos todavía».** Hoy usa `EmptyState`. Puedes dibujar algo mejor, por ejemplo con los mismos bloques de la página en gris, pero **sin números**.
3. **Modo claro y oscuro**: revisa los dos.

## Lo que no puedes cambiar

- **Nunca** mostrar el total ni los datos de otro departamento cuando uno no tiene datos (§18). Ni como relleno ni como ejemplo.
- El parámetro de la URL es solo `departamento=`. No reintroduzcas `dep`.
- No cambies `fetchSectionDataDepartamento`, la lista de `filtroDepartamento.ts` ni los archivos de datos. Si necesitas otro dato, pídelo a Claude por el contrato.
- No agregues el filtro a otros dashboards: cada uno entra en su fase, cuando Claude genere sus datos por departamento (fase 2).
- Todo texto que venga de los datos se pinta como texto (sin `dangerouslySetInnerHTML`).

## Cómo probar

`?route=llmops` (total), `?route=llmops&departamento=ai-engineering` (con datos) y `?route=llmops&departamento=frontend-ux` (sin datos todavía). Corre `npx tsc --noEmit` antes del commit.

## Algo que ya viste y no es de este cambio

En el bloque del router, «Pasos redundantes» muestra `promptsarnestrazas pasos`: las palabras se pegan. Ya estaba así antes. Si lo arreglas, hazlo en un commit aparte.
