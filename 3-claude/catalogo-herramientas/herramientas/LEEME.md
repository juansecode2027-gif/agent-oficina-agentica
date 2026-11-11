# Herramientas de agente

Las acciones concretas que un agente puede hacer cuando corre de verdad. Qué herramientas lleva cada agente lo dice su permiso en `3-claude/arnes/permisos-por-rol/`. La fuente es [`herramientas.json`](herramientas.json); este archivo la explica.

| Id | Nombre | Qué hace | Alcance | Comandos exactos |
|---|---|---|---|---|
| `leer-archivo` | Leer archivo | Abre un archivo para leerlo. | copia, corrida | — |
| `buscar-archivos` | Buscar archivos | Encuentra archivos por nombre o patrón. | copia, corrida | — |
| `buscar-texto` | Buscar texto | Busca palabras o patrones dentro de los archivos. | copia, corrida | — |
| `buscar-conocimiento` | Buscar conocimiento | Busca en la biblioteca de la oficina (RAG) y devuelve fragmentos con su cita `archivo#sección`, su fecha y si siguen vigentes; sin fuente, «no sé». | corpus | `python -I 3-claude/rag/buscador.py <corpus> "<pregunta>"` |
| `escribir-documento` | Escribir documento | Crea o reescribe los documentos de su paso (diagnóstico, plan, maqueta, cambios, reportes, resumen). | carpeta-propia | — |
| `editar-codigo` | Editar código | Crea o cambia archivos de la aplicación, solo en las rutas de su especialidad. | copia, rutas | — |
| `editar-pruebas` | Editar pruebas | Crea o cambia archivos de prueba y la configuración de Vitest; nunca el código de la aplicación. | copia, rutas | — |
| `comprobar-tipos` | Comprobar tipos | Revisa que el código TypeScript no tenga errores de tipos. | copia | `npm run typecheck`<br>`npx tsc --noEmit` |
| `compilar` | Compilar | Compila la aplicación para comprobar que se construye. | copia | `npm run build` |
| `correr-pruebas` | Correr pruebas | Ejecuta las pruebas con Vitest. | copia | `npx vitest run` |
| `instalar-dependencias` | Instalar dependencias | Instala las dependencias del proyecto o un paquete de la lista permitida. Un paquete fuera de la lista pide aprobación de Juanse. | copia, paquetes | `npm install`<br>`npm install <paquete>` |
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

## En evaluación (no se usan sin aprobación de Juanse)

- **Revisar estilo (ESLint)**: Solo hellominus.com lo usa; se añade si Juanse lo aprueba.
- **Capturas de pantalla (Playwright)**: Permitiría comparar la pantalla real con la maqueta; hoy solo se usa Vitest.
- **Abrir la aplicación (vite dev)**: Va junto con las capturas de pantalla.
- **Buscar documentación en la web**: Abre internet; necesita la decisión de Juanse.

---
Historial: 0.2.0 (2026-11-10) herramientas de la fábrica de agentes y del RAG (A39, A40). 0.1.0 (2026-11-06) borrador inicial con las herramientas del piso Frontend (decisión A36).
