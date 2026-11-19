# Permisos por rol

Qué herramientas del catálogo (`3-claude/catalogo-herramientas/herramientas/`) lleva cada agente. Es la parte del arnés que convierte lo que dice el perfil («no puedo editar», «solo pruebo») en un candado: el ejecutor le pasa a cada agente **solo** sus herramientas, y el motor valida que las reglas se cumplan (`3-claude/arnes/motor/permisos.py`).

Un archivo por piso. Hoy: [`ai-engineering.json`](ai-engineering.json), [`frontend-ux.json`](frontend-ux.json), [`backend-apis.json`](backend-apis.json), [`datos-sql.json`](datos-sql.json) y [`recepcion-triaje.json`](recepcion-triaje.json).

**Pisos sin permisos todavía:** `marketing-digital`. Sin su archivo el ejecutor no corre: `EjecutorClaudeCode` lanza «faltan permisos por rol» y `correr_fabrica.py` dice que el piso no está listo. Escribirlos es parte de construir el arnés de ese piso, antes de la primera corrida real.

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

## Backend

Stack estándar (decisión A76): **Node + Express sobre Supabase con PostgreSQL**, el backend en `backend/` (o `server/`) y las migraciones en `supabase/migrations/`, como en hellominus.com. **Los agentes escriben migraciones y nunca las aplican:** ninguna herramienta del catálogo se conecta a una base.

| Agente | Herramientas | Por qué |
|---|---|---|
| `lider-backend` | lectura, `buscar-conocimiento`, `escribir-documento`, `ver-cambios` | Coordina, escribe preguntas, plan y resumen y mira qué cambió. No escribe código ni ejecuta nada. |
| `analista-backend` | lectura, `buscar-conocimiento`, `escribir-documento` | Solo lee y escribe su diagnóstico. |
| `arquitecto-api` | lectura, `buscar-conocimiento`, `escribir-documento`, `ver-cambios` | Escribe el contrato y, en el loop de contrato, lo compara con lo construido. No escribe código. |
| `ingeniero-servicios` | lectura, `escribir-documento`, `editar-codigo`, `comprobar-sintaxis`, `comprobar-tipos`, `instalar-dependencias`, `ver-cambios`, `guardar-cambios` | Endpoints, lógica de negocio y validación. No corre pruebas. |
| `ingeniero-persistencia` | las mismas que servicios | Modelos, consultas y migraciones reversibles. No tiene con qué aplicarlas. |
| `ingeniero-integraciones` | las mismas que servicios | Servicios externos en modo de prueba. |
| `tester-backend` | lectura, `escribir-documento`, `editar-pruebas`, `correr-pruebas-backend`, `instalar-dependencias`, `ver-cambios`, `guardar-cambios` | Escribe y corre las pruebas, incluidas las de acceso indebido. No toca el código de la aplicación. |
| `revisor-seguridad-rendimiento` | lectura, `escribir-documento`, `comprobar-sintaxis`, `comprobar-tipos`, `ver-cambios` | Revisa con evidencia sin editar ni correr pruebas. |

«Lectura» es `leer-archivo`, `buscar-archivos` y `buscar-texto`.

**Rutas de los que escriben** (con `backend/` o `server/` delante):

| Agente | Puede editar | Paquetes |
|---|---|---|
| `ingeniero-servicios` | `index.js`, `app.js`, `server.js`, `routes/`, `controllers/`, `middleware/`, `services/`, `validators/`, `utils/`, `config/` | express, cors, jsonwebtoken, bcryptjs, multer, dotenv |
| `ingeniero-persistencia` | `supabase/migrations/`, `supabase/seed*.sql`, `db/`, `models/`, `repositories/`, `queries/`, `migrations/` | pg, @supabase/supabase-js |
| `ingeniero-integraciones` | `integrations/`, `webhooks/`, `mailers/` | nodemailer |
| `tester-backend` | `*.test.js`, `*.spec.js` (y `.ts`), `test/`, `tests/`, `__tests__/`, `vitest.config.*`, `supabase/tests/` | vitest, supertest |

Nadie edita `package.json` a mano (lo cambia `instalar-dependencias`), `.env`, `uploads/` ni `supabase/config.toml`. Otra estructura de carpetas se pide al Líder y Juanse decide.

## Reglas que el motor hace cumplir

1. Cada herramienta asignada existe en el catálogo.
2. Quien edita código no corre pruebas, y quien corre pruebas no edita código (quien escribe nunca verifica).
3. Los roles de solo lectura no tienen herramientas de escritura de código.
4. Las rutas de dos agentes que escriben código no se pisan.
5. Solo quien tiene `editar-codigo` o `editar-pruebas` tiene `guardar-cambios`.

---
Historial: 0.4.0 (2026-11-19) permisos de Recepción y la clave `ve`: qué ve cada agente (encargo, copia y documentos de otros), que hace cumplir la guardia (decisión A82). 0.3.0 (2026-11-19) permisos del piso Datos: solo el Ingeniero edita y nadie aplica migraciones (decisión A80). 0.2.0 (2026-11-18) permisos del piso Backend (decisión A76). 0.1.0 (2026-11-06) borrador inicial del piso Frontend (decisión A36).
