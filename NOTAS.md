# Notas del proyecto

Bitácora: qué se repitió, qué falló, qué se aprendió.

## 2026-11-01

- Se armó la estructura en tres zonas por herramienta. El árbol sale de `estructura.yaml` y `scripts/estructura.py` (copiados del skill de andamio y adaptados: `LEEME.md` no cuenta como contenido, para que un `LEEME` no marque una carpeta como terminada).
- `.claude/agents`, `skills`, `commands` y `workflows` llevan `.gitkeep` y no `_VACIA.md`: un `.md` suelto ahí podría leerse como definición de agente.
- Los permisos de Claude Code (`.claude/settings.json`) restringen edición en `1-gemini/` y piden confirmación en las zonas protegidas. Solo cubren las herramientas de edición de Claude: un comando de terminal no pasa por esa regla. Por eso el candado principal es el chequeo del repositorio.
- Pendiente de confirmar en la documentación de Antigravity: dónde y con qué nombre se definen las reglas por carpeta. Mientras tanto las reglas para Gemini están en `reglas/gemini.md`.
- El chequeo de zonas se basa en el nombre de la rama. Una rama `humano/` o `main` no queda restringida.
- En un repositorio privado del plan gratuito de GitHub, la protección de ramas y la revisión obligatoria no se aplican. El archivo `CODEOWNERS` queda escrito pero no obliga hasta que el plan lo permita.
- Las cinco carpetas de documentación se movieron a `Documentación/`. Se actualizaron las referencias en `LEEME.md`, `CLAUDE.md`, `DECISIONES.md` y los `LEEME` de cada zona. El chequeo de zonas ahora permite a Claude escribir en `Documentación/` y no en las cinco carpetas sueltas.
- Hangar «ARNÉS» y agente gigante: se probaron dos versiones. Gemini hizo una dentro de `1-gemini/visual/torre/torre-devminus-definitiva.html` («ARNESS», interior con racks genéricos). Claude hizo otra en `Documentación/Artefactos Candidatos/v1.1_2026-11-01_posible-definitivo-hangar-arnes-boceto.html`, con nueve estaciones que corresponden a las piezas del arnés de la planeación y el arnés puesto en el agente. **Decisión del dueño (2026-11-01): se mantiene la versión de Claude.** El letrero va «ARNÉS», con tilde. La versión de Gemini queda como referencia, sin borrarla.
- Ese boceto es de cajas y cilindros. El realismo «tipo cine» del hangar y el agente se buscará con renders, igual que con la torre. Sigue sin lógica real: solo muestra las piezas del arnés.
- 2026-11-03: se definió el arnés en tres niveles (proyecto, orquestación y agente) y las células dentro de un departamento. AI Engineering pasa a 17 agentes y Backend a 11. Los demás departamentos quedan con su condición de separación en `DECISIONES.md` (P3 a P7). Documento nuevo: arnés v1.1 en `Documentación/Planeación del proyecto/`. El HTML de esa versión no se generó; la v1.0 sigue en HTML y Markdown.
