# Permisos por rol

Qué herramientas del catálogo (`3-claude/catalogo-herramientas/herramientas/`) lleva cada agente. Es la parte del arnés que convierte lo que dice el perfil («no puedo editar», «solo pruebo») en un candado: el ejecutor le pasa a cada agente **solo** sus herramientas, y el motor valida que las reglas se cumplan (`3-claude/arnes/motor/permisos.py`).

Un archivo por piso. Hoy: [`ai-engineering.json`](ai-engineering.json) y [`frontend-ux.json`](frontend-ux.json).

**Pisos sin permisos todavía:** `backend-apis`, `datos-sql`, `marketing-digital` y `recepcion-triaje`. Sin su archivo el ejecutor no corre: `EjecutorClaudeCode` lanza «faltan permisos por rol» y `correr_fabrica.py` dice que el piso no está listo. Escribirlos es parte de construir el arnés de ese piso, antes de la primera corrida real.

## Frontend

| Agente | Herramientas | Por qué |
|---|---|---|
| `lider-frontend` | `leer-archivo`, `buscar-archivos`, `buscar-texto`, `buscar-conocimiento`, `escribir-documento`, `ver-cambios` | Coordina, escribe el plan y el resumen y mira qué cambió. No escribe código ni ejecuta nada. |
| `analista-interfaz` | `leer-archivo`, `buscar-archivos`, `buscar-texto`, `buscar-conocimiento`, `escribir-documento` | Solo lee y escribe su diagnóstico. No ejecuta código. |
| `disenador-ux-ui` | `leer-archivo`, `buscar-archivos`, `buscar-texto`, `buscar-conocimiento`, `escribir-documento`, `ver-cambios` | Escribe la maqueta y, en el loop de diseño, compara lo construido con ella. |
| `ingeniero-componentes` | `leer-archivo`, `buscar-archivos`, `buscar-texto`, `buscar-conocimiento`, `escribir-documento`, `editar-codigo`, `comprobar-tipos`, `compilar`, `instalar-dependencias`, `ver-cambios`, `guardar-cambios` | Construye pantallas y componentes, y comprueba que compilan. No corre pruebas: eso lo hace el Tester. |
| `ingeniero-estado-datos` | `leer-archivo`, `buscar-archivos`, `buscar-texto`, `buscar-conocimiento`, `escribir-documento`, `editar-codigo`, `comprobar-tipos`, `compilar`, `instalar-dependencias`, `ver-cambios`, `guardar-cambios` | Escribe estado, servicios y llamadas a la API, y comprueba que compilan. No corre pruebas. |
| `tester-frontend` | `leer-archivo`, `buscar-archivos`, `buscar-texto`, `buscar-conocimiento`, `escribir-documento`, `editar-pruebas`, `correr-pruebas`, `instalar-dependencias`, `ver-cambios`, `guardar-cambios` | Escribe y corre las pruebas. No toca el código de la aplicación para que una prueba pase. |
| `revisor-calidad` | `leer-archivo`, `buscar-archivos`, `buscar-texto`, `buscar-conocimiento`, `escribir-documento`, `comprobar-tipos`, `compilar`, `ver-cambios` | Revisa con evidencia: comprueba tipos y compila, pero no edita ni corre pruebas, así no arregla lo que critica. |

**Rutas de los que escriben** (el motor rechaza una edición fuera de ellas):

| Agente | Puede editar | No puede editar |
|---|---|---|
| `ingeniero-componentes` | `src/**/*.tsx`, `src/**/*.jsx`, `src/**/*.css`, `public/**`, `index.html`, `tailwind.config.*`, `postcss.config.*` | Lo del Ingeniero de estado y datos y los archivos de prueba |
| `ingeniero-estado-datos` | `src/stores/**`, `src/store/**`, `src/services/**`, `src/lib/**`, `src/contexts/**`, `src/hooks/**`, `src/types/**`, `src/**/*Store.ts`, `src/**/*Service.ts`, `src/supabaseClient.ts` | Los archivos de prueba |
| `tester-frontend` | `**/*.test.ts`, `**/*.test.tsx`, `src/test/**`, `src/setupTests.ts`, `vitest.config.*` | Todo el código de la aplicación |

Si un agente necesita un archivo fuera de sus rutas, no lo toca: lo pide al Líder.

## Reglas que el motor hace cumplir

1. Cada herramienta asignada existe en el catálogo.
2. Quien edita código no corre pruebas, y quien corre pruebas no edita código (quien escribe nunca verifica).
3. Los roles de solo lectura no tienen herramientas de escritura de código.
4. Las rutas de dos agentes que escriben código no se pisan.
5. Solo quien tiene `editar-codigo` o `editar-pruebas` tiene `guardar-cambios`.

---
Historial: 0.1.0 (2026-11-06) borrador inicial del piso Frontend (decisión A36).
