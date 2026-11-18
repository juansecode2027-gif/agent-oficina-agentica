# Branding de Tareas Aurora (ficticio)

Marca inventada para el repositorio de prueba. Los valores viven en `src/styles/tokens.css`; si algo cambia, cambia ahí.

| Qué | Token | Valor |
|---|---|---|
| Color primario | `--color-primario` | `#0f766e` |
| Primario al pasar el cursor | `--color-primario-oscuro` | `#115e59` |
| Texto sobre el primario | `--color-sobre-primario` | `#ffffff` |
| Acento | `--color-acento` | `#f59e0b` |
| Fondo y superficie | `--color-fondo`, `--color-superficie` | `#f8fafc`, `#ffffff` |
| Texto y texto suave | `--color-texto`, `--color-texto-suave` | `#0f172a`, `#64748b` |
| Borde | `--color-borde` | `#cbd5e1` |
| Elementos deshabilitados | `--color-deshabilitado-fondo`, `--color-deshabilitado-texto` | `#e2e8f0`, `#94a3b8` |
| Foco de teclado | `--color-foco` | `#f59e0b` |
| Tipografía | `--fuente-base` | Inter |
| Espacios | `--espacio-1` a `--espacio-6` | 4, 8, 12, 16 y 24 px |
| Radio | `--radio-md` | 10 px |

## Reglas
1. Ningún componente escribe un color, un espacio o una tipografía sueltos: usa un token.
2. El estado de foco con teclado siempre se ve.
3. Los elementos deshabilitados usan los tokens de deshabilitado.
