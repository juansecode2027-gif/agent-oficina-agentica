# Herramientas de agente

Las acciones concretas que un agente puede hacer cuando corre de verdad. Qué herramientas lleva cada agente lo dice su permiso en `3-claude/arnes/permisos-por-rol/`. La fuente es [`herramientas.json`](herramientas.json); este archivo la explica.

| Id | Nombre | Qué hace | Alcance | Comandos exactos |
|---|---|---|---|---|
| `leer-archivo` | Leer archivo | Abre un archivo para leerlo. | copia, corrida | — |
| `buscar-archivos` | Buscar archivos | Encuentra archivos por nombre o patrón. | copia, corrida | — |
| `buscar-texto` | Buscar texto | Busca palabras o patrones dentro de los archivos. | copia, corrida | — |
| `buscar-conocimiento` | Buscar conocimiento | Busca en la biblioteca de la oficina (RAG) y devuelve fragmentos con su cita `archivo#sección`, su fecha y si siguen vigentes; sin fuente, «no sé». El agente solo manda la pregunta; el arnés fija la oficina, así que ve lo general y lo de su piso. | corpus | Herramienta propia `buscar` (MCP, `3-claude/rag/herramienta_buscar.py`); no usa la terminal |
| `escribir-documento` | Escribir documento | Crea o reescribe los documentos de su paso (diagnóstico, plan, maqueta, cambios, reportes, resumen). | carpeta-propia | — |
| `editar-codigo` | Editar código | Crea o cambia archivos de la aplicación, solo en las rutas de su especialidad. | copia, rutas | — |
| `editar-pruebas` | Editar pruebas | Crea o cambia archivos de prueba y la configuración de Vitest; nunca el código de la aplicación. | copia, rutas | — |
| `comprobar-tipos` | Comprobar tipos | Revisa que el código TypeScript no tenga errores de tipos. | copia | `npm run typecheck`<br>`npx tsc --noEmit` |
| `compilar` | Compilar | Compila la aplicación para comprobar que se construye. | copia | `npm run build` |
| `correr-pruebas` | Correr pruebas | Ejecuta las pruebas con Vitest. | copia | `npx vitest run` |
| `comprobar-sintaxis` | Comprobar sintaxis | Comprueba que un archivo JavaScript se puede leer como código válido, sin ejecutarlo. | copia | `node --check <archivo>` |
| `correr-pruebas-backend` | Correr pruebas de backend | Ejecuta las pruebas del backend: Vitest con Supertest por defecto, o el script de pruebas que el proyecto ya tenga. Sin base de datos ni servicios reales. | copia | `npx --no-install vitest run --root <carpeta_backend>`<br>`npm --prefix <carpeta_backend> test` |
| `instalar-dependencias` | Instalar dependencias | Instala las dependencias del proyecto (o las de su carpeta de backend) o un paquete de la lista permitida. Un paquete fuera de la lista pide aprobación de Juanse. | copia, paquetes | `npm install`<br>`npm install <paquete>`<br>`npm --prefix <carpeta_backend> install`<br>`npm --prefix <carpeta_backend> install <paquete>` |
| `ver-cambios` | Ver cambios | Muestra qué cambió en la copia, sin modificar nada. | copia | `git status`<br>`git diff`<br>`git log --oneline -20` |
| `guardar-cambios` | Guardar cambios | Deja un punto de control en el Git local de la copia al terminar cada vuelta. Nunca sube nada a un remoto. | copia | `git add -A`<br>`git commit -m "<agente>: <paso> (vuelta <n>)"` |
| `editar-documentos` | Editar documentos de diseño | Crea o cambia documentos de diseño del proyecto (decisiones de RAG, proceso y LEEME de un piso), solo en las rutas asignadas; nunca código. | rutas | — |
| `simular-orquestacion` | Simular una orquestación | Corre el motor con agentes simulados, sin gastar tokens, para validar un grafo y ver sus loops. | repositorio | `python -I 3-claude/arnes/motor/simular.py <piso> --auto` |
| `indexar-rag` | Indexar el RAG | Reindexa un corpus del RAG de forma incremental, con embeddings locales. | corpus | `python -I 3-claude/rag/indexador.py <corpus>` |
| `correr-pruebas-python` | Correr pruebas de Python | Ejecuta las pruebas unitarias de una carpeta de pruebas de la oficina. | repositorio | `python -I -m unittest discover -s <carpeta>/pruebas` |
| `medir-rag` | Medir el RAG | Mide un corpus del RAG con su golden set (recuperación, operación y prueba de valor) y guarda el resultado con fecha. | corpus | `python -I 3-claude/rag/indicadores.py <corpus>` |

## Reglas que valen para todas

1. Ninguna herramienta acepta combinaciones libres de comandos: nada de `;`, `&&`, `|`, redirecciones ni comandos que no estén en su lista.
2. Todo comando corre dentro de la copia de trabajo y con su tiempo máximo.
3. Nunca se leen ni se escriben archivos `.env` ni carpetas `.git` a mano.
4. Ninguna herramienta sube a un remoto (`git push`) ni abre internet, salvo el registro de paquetes de npm para instalar los permitidos.
5. Lo que no está en este catálogo no se usa: se registra una solicitud en `solicitudes/` y Juanse decide.
6. Ninguna herramienta aplica migraciones ni se conecta a una base de datos: `supabase db push`, `supabase db reset`, `supabase link`, `psql` y similares no están en ninguna lista. Aplicar una migración es siempre de Juanse, en la puerta «Aprobar migraciones que borran o cambian datos».
7. Nadie arranca el servidor de la aplicación ni llama servicios externos reales: las pruebas simulan la base y los servicios.

**Marcadores cerrados** (la guardia los valida): `<carpeta_backend>` solo acepta `backend` o `server`; `<archivo>` es un `.js`, `.cjs` o `.mjs` que no empieza con `-` (un `-r` cargaría y ejecutaría código). `npx` lleva `--no-install` para no descargar nada.

## En evaluación (no se usan sin aprobación de Juanse)

- **Revisar estilo (ESLint)**: Solo hellominus.com lo usa; se añade si Juanse lo aprueba.
- **Capturas de pantalla (Playwright)**: Permitiría comparar la pantalla real con la maqueta; hoy solo se usa Vitest.
- **Abrir la aplicación (vite dev)**: Va junto con las capturas de pantalla.
- **Buscar documentación en la web**: Abre internet; necesita la decisión de Juanse.
- **Probar migraciones en una base de datos inventada**: Necesita Docker con Supabase local o PGlite; Juanse decide cuál. Mientras tanto, las migraciones se revisan sin ejecutarse (rúbrica de revisión de Backend, D1 a D4).
- **Auditar dependencias (npm audit)**: Consulta el registro de npm por internet.
- **Arrancar la API para pruebas de humo**: Necesita variables de entorno y una base; va junto con probar migraciones.

---
Historial: 0.3.0 (2026-11-18) herramientas del piso Backend y regla de las migraciones (A76). 0.2.0 (2026-11-10) herramientas de la fábrica de agentes y del RAG (A39, A40). 0.1.0 (2026-11-06) borrador inicial con las herramientas del piso Frontend (decisión A36).
