# Oficina agéntica DevMinus Dubái

Oficina virtual 3D de agentes de IA, dentro de una torre en Dubái. Se conecta un repositorio, el CEO lo lleva al piso que corresponde y un equipo de agentes lo mejora en loops, con aprobación humana antes de aplicar cualquier cambio.

## Quién hace qué: tres zonas

```
1-gemini/     TODO lo que se hace desde Gemini (Antigravity)   → la parte visual
2-contrato/   Único punto de encuentro entre las dos             → cambia solo con aprobación
3-claude/     TODO lo que se hace desde Claude (Claude Code)     → la lógica y los agentes
```

**Regla simple:** si algo está en `1-gemini/`, lo hizo Gemini. Si está en `3-claude/`, lo hizo Claude. Las dos herramientas se hablan solo por `2-contrato/`.

Las dependencias van en una sola dirección: lo visual solo conoce al contrato, la lógica solo conoce al contrato. Nunca se conocen entre sí.

## Archivos de la raíz y de quién son

Algunas herramientas exigen sus archivos de configuración en la raíz, así que no caben en su carpeta.

| Archivo o carpeta | Dueño | Para qué |
|---|---|---|
| `CLAUDE.md`, `.claude/`, `.mcp.json` | Claude | Configuración de Claude Code |
| `NOTAS.md`, `DECISIONES.md` | Claude (con el dueño) | Bitácora y registro de decisiones |
| `scripts/` | **Nadie, protegido** | Código neutral: el mapa de estructura y el chequeo de zonas |
| `reglas/` | **Nadie, protegido** | Reglas de cada herramienta; ninguna edita sus propias reglas |
| `.github/`, `.githooks/` | **Nadie, protegido** | Los candados que hacen cumplir las zonas |
| `estructura.yaml`, `ESTRUCTURA.md` | Claude | Manifiesto de carpetas y su mapa de avance |
| `Documentación/` (planeación, artefactos, análisis legal) | Los dueños | Contexto del proyecto, solo lectura para las herramientas |

## Convenciones para que se vea quién hizo qué

- **Ramas:** `gemini/<tema>` para Gemini, `claude/<tema>` para Claude, `humano/<tema>` para cambios que hace una persona (contrato, reglas, scripts).
- **Commits:** empezar con la etiqueta `[gemini]` o `[claude]`.
- **Ver el historial de cada lado:** `git log -- 1-gemini/` y `git log -- 3-claude/`.

## Los candados

`scripts/verificar-zonas.py` rechaza un cambio si una rama `gemini/` toca algo fuera de `1-gemini/`, o si una rama `claude/` toca `1-gemini/` o las zonas protegidas. Corre dos veces:

1. **Localmente**, antes de cada commit (hook en `.githooks/`). Se activa una vez por clon con `git config core.hooksPath .githooks`.
2. **En GitHub**, en cada pull request (`.github/workflows/zonas.yml`).

Límite honesto: el chequeo se basa en el nombre de la rama. Quien trabaje en una rama `humano/` o en `main` no queda restringido por el chequeo.

## Orden de trabajo

1. Se aprueba el contrato (`2-contrato/`).
2. Gemini construye lo visual con la librería simulada, un piso a la vez.
3. Claude construye la lógica que emite los eventos reales.
4. Se prueba junto, un repo de prueba recorriendo un piso completo.

## Dónde está el contexto

Los documentos de planeación están en `Documentación/Planeación del proyecto/` (planeación v1.9, arnés compartido y prompts de Gemini), el análisis legal en `Documentación/Legal devMinus/` y los artefactos de referencia en `Documentación/Artefactos Estructura en Dubai/` y `Documentación/Artefactos Candidatos/`. Cómo no perder el contexto al cambiar de cuenta de Claude está en `Documentación/Contexto entre cuentas/`, y el estado actual del proyecto, al principio de `NOTAS.md`. El mapa de qué carpetas tienen contenido está en `ESTRUCTURA.md`.
