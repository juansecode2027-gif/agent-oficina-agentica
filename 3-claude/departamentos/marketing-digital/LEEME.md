# Marketing digital

**Identificador:** `marketing-digital` (no cambia) · **Dónde trabaja:** un **edificio independiente** tipo rascacielos, frente a la entrada de DevMinus, con el 30 % de la altura de la torre (decisión A24); ya no es un piso de la torre · **Estado:** borrador, por aprobar con Juanse.

Es una **fábrica de contenido y ventas**: convierte el contenido propio de Juanse en libros digitales pequeños, los vende en **Hotmart** y los promociona con **videos cortos en caricatura** (1 a 3 minutos, con conversaciones) en **YouTube**. Reemplaza la definición anterior del piso (páginas de aterrizaje, SEO y analítica). Decisión A23.

El flujo de punta a punta, con los 16 pasos explicados, está en `Documentación/Marketing digital/v1.0_2026-11-06_flujo-marketing-digital.md` (y su versión HTML con el diagrama).

## Equipo (13 agentes, dos orquestaciones)

| Agente | Modelo | Rol | Orquestación |
|---|---|---|---|
| [Líder de marketing digital](agentes/lider-marketing-digital.md) | Opus | Líder general del piso | Libros y Videos |
| [Curador de contenido](agentes/curador-contenido.md) | Sonnet | Solo lectura | Libros |
| [Arquitecto de libros](agentes/arquitecto-libros.md) | Opus | Diseño | Libros |
| [Redactor de libros](agentes/redactor-libros.md) | Sonnet | Escritura de contenido | Libros |
| [Editor de libros](agentes/editor-libros.md) | Sonnet | Solo lectura | Libros |
| [Revisor de cumplimiento](agentes/revisor-cumplimiento.md) | Opus | Solo lectura | Libros |
| [Estratega de contenido](agentes/estratega-contenido.md) | Opus | Diseño | Videos |
| [Guionista](agentes/guionista.md) | Sonnet | Escritura de contenido | Videos |
| [Revisor de guion](agentes/revisor-guion.md) | Opus | Solo lectura | Videos |
| [Productor de video](agentes/productor-video.md) | Sonnet | Producción con herramientas del catálogo | Videos |
| [Revisor de video](agentes/revisor-video.md) | Sonnet | Solo lectura | Videos |
| [Publicador y promotor](agentes/publicador-promotor.md) | Sonnet | Publicación, solo con aprobación | Videos |
| [Analista de rendimiento](agentes/analista-rendimiento.md) | Sonnet | Solo lectura | Videos |

## Orquestaciones

1. **[Libros](orquestaciones/libros.md)** (`marketing-digital/libros`): del tema elegido al paquete listo para Hotmart. Grafo: `3-claude/arnes/grafo/marketing-digital--libros.json`.
2. **[Videos y canal](orquestaciones/videos.md)** (`marketing-digital/videos`): del libro aprobado a los videos publicados y medidos. Grafo: `3-claude/arnes/grafo/marketing-digital--videos.json`.

Las dos van **en secuencia**: los videos parten de un libro aprobado. Cada una tiene su propia aprobación de Juanse (el libro y cada video), y el Líder presenta las dos.

## Dónde interviene Juanse

- Elige el tema y confirma qué contenido suyo se usa (paso 1).
- Aprueba cada libro y cada video. Nada se publica sin su aprobación.
- Sube a mano el primer libro a Hotmart y el primer video a YouTube.

## Herramientas

Hotmart y YouTube, más las herramientas de voz, imagen o animación y montaje, que se eligen después de ver los ejemplos de videos de Juanse. Todas deben entrar al catálogo (`3-claude/catalogo-herramientas/`) antes de usarse. Ninguna credencial de Hotmart ni de YouTube se escribe en archivos.

## Por confirmar con Juanse

- **Cómo se presenta el libro en el video.** Regla mínima del piso: el libro se presenta abiertamente y la promoción se avisa (ver `compartidos/reglas.md`). Juanse quiere conversarlo con sus ejemplos delante.
- Sus ejemplos de videos (estilo, ritmo, cierre), el idioma, el nicho y los primeros temas.
- Las herramientas de video y si más adelante se automatiza la subida a Hotmart y a YouTube (hay que verificar sus reglas y la auditoría de la API de YouTube).

## Archivos

- [proceso.md](proceso.md): los pasos del piso frente a lo que cubre el equipo.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.

Fuente: conversación del 2026-11-06 (plan aprobado por Juanse) y `Documentación/Marketing digital/v1.0_2026-11-06_flujo-marketing-digital.md`.
