# Estructura del proyecto — Oficina agéntica DevMinus Dubái

**Avance:** 55 de 86 carpetas con contenido.

Generado por `scripts/estructura.py`. No editar a mano: se sobrescribe.

| | Carpeta | Para |
|---|---|---|
| ✅ | `1-gemini/` | TODO lo que se hace desde Gemini (Antigravity). Claude no edita aquí |
| ✅ | `1-gemini/visual/` | Capa visual 3D: solo recibe datos del contrato y los dibuja, sin lógica de agentes |
| ⬜ | `1-gemini/visual/torre/` | Torre Espiral del Desierto (770 m), fachada de vidrio azul plateado con líneas verticales, letrero en fachada y entrada |
| ⬜ | `1-gemini/visual/entorno/` | Burj Khalifa de fondo, Burj Al Arab en el mar, helipuerto, plaza y parqueaderos (dueño y socios, y agentes) |
| ⬜ | `1-gemini/visual/pisos/` | Un módulo por piso; la lista de pisos sale de 2-contrato/estructura-edificio.json, nunca escrita a mano |
| ⬜ | `1-gemini/visual/personajes/` | Agentes con sastrería italiana, avatar del CEO y maletín del repositorio |
| ⬜ | `1-gemini/visual/ui/` | HUD de vidrio, pantalla de aprobación, burbujas de pregunta y paneles de los cuartos técnicos |
| ⬜ | `1-gemini/visual/versiones/` | Cada entrega de Gemini guardada como versión, con copia del original antes de reemplazar |
| ✅ | `1-gemini/visual/app/` | App visual de Gemini (Vite + Three.js), con su propio package.json. Se corre con npm run dev dentro de esta carpeta |
| ✅ | `2-contrato/` | Único punto de encuentro entre Gemini y Claude. Cambia solo con aprobación de los dueños |
| ⬜ | `2-contrato/cliente/` | Librería cliente con dos versiones: simulada (eventos de ejemplo) y real (endpoint de Minus) |
| ✅ | `2-contrato/datos-ejemplo/` | Eventos y datos simulados para que la parte visual funcione sola desde el primer día |
| ✅ | `2-contrato/prompts-gemini/` | Prompts para Gemini escritos por Claude y aprobados por el dueño; Gemini solo los lee |
| ✅ | `3-claude/` | TODO lo que se hace desde Claude. Gemini no edita aquí |
| ⬜ | `3-claude/backend/` | Lógica de Minus: orquestación, cola, eventos, aprobaciones y conexión con repos |
| ⬜ | `3-claude/backend/orquestador/` | Cola de repositorios (máximo 3 a la vez), asignación a pisos y estado de cada trabajo |
| ⬜ | `3-claude/backend/eventos/` | Emisor de eventos hacia las oficinas, según el formato fijo de 2-contrato |
| ⬜ | `3-claude/backend/aprobacion/` | Recibe aprobar o rechazar (cambio, producción, migraciones) y aplica la regla de quién aprueba |
| ⬜ | `3-claude/backend/repos/` | Registro de repos y conexión con GitHub (una sola aplicación instalada en la organización) |
| ⬜ | `3-claude/backend/preguntas-stack/` | Preguntas al dueño cuando falta el stack y memoria de las respuestas como decisiones del proyecto |
| ⬜ | `3-claude/evals/` | Datos para medir si la oficina mejora: historial de corridas, casos de regresión y experimentos |
| ⬜ | `3-claude/evals/historial/` | Resumen limpio de cada corrida (sin texto ni nombres), versionado en Git para no perder la medición |
| ⬜ | `3-claude/backend/costos/` | Registro de consumo por agente, loop, piso y repositorio, y aplicación de topes |
| ✅ | `3-claude/arnes/` | Arnés compartido: lo que hace funcionar a todos los agentes (no debe depender del modelo) |
| ⬜ | `3-claude/arnes/versiones/` | Versión vigente del arnés, copia de la anterior y registro de cambios |
| ⬜ | `3-claude/arnes/perfiles/` | Perfil de cada departamento: equipo, líder, herramientas por rol y orden de pantallas |
| ✅ | `3-claude/arnes/permisos-por-rol/` | Qué herramienta puede usar cada rol; quien escribe nunca revisa |
| ✅ | `3-claude/arnes/topes/` | Máximo de vueltas, de tiempo y de costo por trabajo |
| ✅ | `3-claude/arnes/pruebas/` | Pruebas de las herramientas sueltas del arnés (respaldo mensual) |
| ✅ | `3-claude/arnes/grafo/` | Mapa de quién le entrega trabajo a quién en cada loop |
| ✅ | `3-claude/arnes/motor/` | Motor mínimo del arnés (decisión A18): corre un loop paso a paso con paralelo, correcciones de máximo 3 vueltas, topes, pausa, cola de 3 repos, aprobación y trazas. Sin llamar a Claude: el ejecutor real va aparte |
| ✅ | `3-claude/arnes/motor/pruebas/` | Pruebas del motor con agentes simulados, sin gastar tokens |
| ✅ | `3-claude/catalogo-herramientas/` | Catálogo único de herramientas que los repos pueden usar; si no está, no se usa |
| ✅ | `3-claude/catalogo-herramientas/herramientas/` | Una ficha por herramienta: tipo, qué permite, quién la usa, cómo se accede (sin secretos) y estado |
| ⬜ | `3-claude/catalogo-herramientas/solicitudes/` | Herramientas pedidas que no están en el catálogo, con contador de frecuencia |
| ✅ | `3-claude/departamentos/` | Un equipo de agentes por piso; el identificador es la función, no el número |
| ✅ | `3-claude/departamentos/_plantilla/` | Molde de un piso (decisión A15): LEEME.md, agente.md y orquestacion.md. Cada piso lleva LEEME.md, proceso.md, orquestaciones/, agentes/ y compartidos/ |
| ✅ | `3-claude/departamentos/recepcion-triaje/` | Piso recepcion-triaje: 4 agentes (decisión A17): recibe el repositorio por el chat, escribe el encargo y programa la ficha de ruta |
| ✅ | `3-claude/departamentos/recepcion-triaje/orquestaciones/` | La orquestación de Recepción: loop, paralelo con datos separados, corrección y aprobación |
| ✅ | `3-claude/departamentos/recepcion-triaje/agentes/` | Un perfil por agente del piso recepcion-triaje, con el formato de la plantilla |
| ✅ | `3-claude/departamentos/recepcion-triaje/compartidos/` | Reglas del piso y formatos de la ficha de ruta y del encargo |
| ✅ | `3-claude/departamentos/marketing-digital/` | Oficina marketing-digital (edificio independiente, decisión A24): 13 agentes en dos orquestaciones, Libros y Videos y canal (decisión A23): libros digitales para Hotmart y videos cortos para YouTube, con aprobación de Juanse antes de publicar |
| ✅ | `3-claude/departamentos/marketing-digital/orquestaciones/` | Las orquestaciones Libros y Videos y canal |
| ✅ | `3-claude/departamentos/marketing-digital/agentes/` | Un perfil por agente del piso marketing-digital |
| ✅ | `3-claude/departamentos/marketing-digital/compartidos/` | Reglas del piso: contenido propio, honestidad comercial y plataformas |
| ✅ | `3-claude/departamentos/frontend-ux/` | Piso frontend-ux: 7 agentes: interfaces, componentes, accesibilidad y rendimiento web. Lleva LEEME.md, proceso.md, orquestaciones/, agentes/ y compartidos/ |
| ✅ | `3-claude/departamentos/frontend-ux/orquestaciones/` | Un archivo por orquestación del piso frontend-ux |
| ✅ | `3-claude/departamentos/frontend-ux/agentes/` | Un archivo por agente del piso frontend-ux: foco, permisos y entrega |
| ✅ | `3-claude/departamentos/frontend-ux/compartidos/` | Documentos que cada agente del piso frontend-ux deja para que el siguiente continúe |
| ✅ | `3-claude/departamentos/backend-apis/` | Piso backend-apis: 8 agentes en una orquestación, el Núcleo de Backend (decisión A16). Lleva LEEME.md, proceso.md, orquestaciones/, agentes/ y compartidos/ |
| ✅ | `3-claude/departamentos/backend-apis/orquestaciones/` | Un archivo por orquestación del piso backend-apis |
| ✅ | `3-claude/departamentos/backend-apis/agentes/` | Un archivo por agente del piso backend-apis: foco, permisos y entrega |
| ✅ | `3-claude/departamentos/backend-apis/compartidos/` | Documentos que cada agente del piso backend-apis deja para que el siguiente continúe |
| ✅ | `3-claude/departamentos/datos-sql/` | Piso datos-sql: 5 agentes (crece a 7): esquemas, migraciones grandes, ETL y reportes. Lleva LEEME.md, proceso.md, orquestaciones/, agentes/ y compartidos/ |
| ✅ | `3-claude/departamentos/datos-sql/orquestaciones/` | Un archivo por orquestación del piso datos-sql |
| ✅ | `3-claude/departamentos/datos-sql/agentes/` | Un archivo por agente del piso datos-sql: foco, permisos y entrega |
| ✅ | `3-claude/departamentos/datos-sql/compartidos/` | Documentos que cada agente del piso datos-sql deja para que el siguiente continúe |
| ⬜ | `3-claude/departamentos/devops-cloud/` | Piso devops-cloud: 6 agentes: CI/CD, despliegue, infraestructura y monitoreo. Lleva lider.md, loops.md, preguntas-stack.md, agentes/ y compartidos/ |
| ⬜ | `3-claude/departamentos/devops-cloud/agentes/` | Un archivo por agente del piso devops-cloud: foco, permisos y entrega |
| ⬜ | `3-claude/departamentos/devops-cloud/compartidos/` | Documentos que cada agente del piso devops-cloud deja para que el siguiente continúe |
| ✅ | `3-claude/departamentos/ai-engineering/` | Piso ai-engineering (decisión A31): 13 agentes en una orquestación, el Núcleo de AI Engineering. Lleva LEEME.md, proceso.md, orquestaciones/, agentes/ y compartidos/ |
| ✅ | `3-claude/departamentos/ai-engineering/agentes/` | Un archivo por agente del piso ai-engineering: foco, permisos y entrega |
| ✅ | `3-claude/departamentos/ai-engineering/compartidos/` | Lo que leen todos los agentes del piso ai-engineering (reglas.md) |
| ✅ | `3-claude/departamentos/ai-engineering/orquestaciones/` | El Núcleo de AI Engineering (ai-engineering.md); su grafo está en 3-claude/arnes/grafo/ai-engineering.json |
| ✅ | `3-claude/departamentos/ai-engineering/rubricas/` | Rúbricas del Loop 2 de AI Engineering, una por paso de revisión y versionadas (evaluacion.md, seguridad-costos.md); la traza guarda qué versión usó cada corrida |
| ⬜ | `3-claude/departamentos/costos-eficiencia/` | Piso costos-eficiencia: 9 agentes: mide y reduce el gasto de los agentes del edificio. Lleva lider.md, loops.md, preguntas-stack.md, agentes/ y compartidos/ |
| ⬜ | `3-claude/departamentos/costos-eficiencia/agentes/` | Un archivo por agente del piso costos-eficiencia: foco, permisos y entrega |
| ⬜ | `3-claude/departamentos/costos-eficiencia/compartidos/` | Documentos que cada agente del piso costos-eficiencia deja para que el siguiente continúe |
| ⬜ | `3-claude/departamentos/_pendientes/` | Pisos por agentizar: QA y pruebas y ciberseguridad (marketing digital ya tiene su piso; blockchain salió de la torre) |
| ✅ | `3-claude/memoria/` | Memoria del proyecto en tres tipos (hangar 11): semántica, episódica y procedimental. Lo que cambia en cada corrida (trazas) no se sube a Git |
| ❌ | `3-claude/memoria/feed/` | Datos de los tres monitores del hangar de Memoria, generados por publicar.py (un JSON por monitor). Git los ignora y se rehacen |
| ✅ | `3-claude/memoria/panel/` | Textos propios de cada agente de AI Engineering para el panel de agentes (función y una mejora anclada en algo medido). Lo demás sale de fichas, grafos y permisos |
| ✅ | `3-claude/memoria/pruebas/` | Pruebas de publicar.py: qué entra en cada monitor y que cada oficina reciba solo lo suyo |
| ⬜ | `3-claude/memoria/semantica/` | Lo que se sabe: puntero a documentos y decisiones del proyecto (CLAUDE.md, DECISIONES, NOTAS, planeación). No copia, enlaza |
| ✅ | `3-claude/rag/` | RAG de la oficina (hangar RAG): indexador, buscador (la herramienta buscar-conocimiento) e indicadores. El índice vive en 3-claude/db/rag.sqlite y no va a Git |
| ✅ | `3-claude/rag/corpus/` | Un archivo por corpus del RAG (qué entra, qué no, qué oficinas lo consultan). Cada corpus tiene su índice y no se mezcla |
| ✅ | `3-claude/rag/evals/` | Golden set del RAG (preguntas con sus fuentes esperadas) para medir la recuperación y aplicar la prueba de valor |
| ✅ | `3-claude/rag/evals/resultados/` | Cada medición del RAG con su fecha, para comparar versiones (una perilla por ciclo) |
| ✅ | `3-claude/rag/pruebas/` | Pruebas del RAG sin descargar modelos (embebedor falso) |
| ⬜ | `3-claude/memoria/episodica/` | Lo que pasó: trazas de los loops en capas crudas (nunca se editan), de trabajo (con anotaciones) y casos de prueba, cada una ordenada en <capa>/<oficina>/<orquestación>/. Ignorada por Git |
| ✅ | `3-claude/memoria/procedimental/` | Cómo se hace: versiones aprobadas de perfiles, reglas, pasos de loop y casos de prueba. Solo cambia con aprobación de Juanse |
| ⬜ | `3-claude/db/` | Base SQLite local del sistema (decisión del 2026-11-05): cola, aprobaciones pendientes e índice de trazas. Las trazas siguen en archivos. Git la ignora |
| ⬜ | `3-claude/db/migrations/` | Reservada para migraciones si el estado pasa a Postgres o Supabase. El esquema de SQLite se versiona con PRAGMA user_version |
| ✅ | `3-claude/agentes-sdk/` | Lo que llama a Claude y corre en local. Hoy el ejecutor con Claude Code (usa el plan de Juanse); el del SDK está aplazado (P29) |
| ✅ | `3-claude/agentes-sdk/pruebas/` | Pruebas del ejecutor con un Claude Code de mentira (no gastan tokens) |
| ✅ | `reglas/` | PROTEGIDA: reglas de cada herramienta. Ninguna herramienta edita sus propias reglas |

✅ con contenido · ⬜ vacía, pendiente · ❌ no existe en disco

Las carpetas vacías se dejan a propósito: sostienen la estructura completa
del full stack. Cada una lleva un `_VACIA.md` que la mantiene visible en el
explorador y versionada en Git. El marcador desaparece solo al agregar el
primer archivo real y volver a correr el script.
