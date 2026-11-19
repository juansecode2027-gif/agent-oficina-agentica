# Archivador General

Decisión A34. Guarda lo que producen los agentes. **No es una cuarta memoria:** las memorias guardan punteros hacia aquí.

## Qué hay hoy (2026-11-18)

| Pieza | Estado |
|---|---|
| Qué oficina pertenece a qué edificio | Hecho. Vive en la tabla única de nombres, `../departamentos/nombres.json` (A78) |
| `../memoria/archivador.py` | Hecho. Lee las carpetas de corridas **sin moverlas** y publica `memoria/feed/archivador.json` para el panel (contrato: `2-contrato/archivador.md`) |
| Carpeta de documentos en cinco niveles (`edificio / oficina / corrida / agente / archivo`) | **Aplazada** (opción b). Hoy los documentos siguen donde los deja el lanzador: `<raíz de corridas>/<corrida>/documentos/<agente>/` |
| Índice SQLite | **Aplazado.** El panel trae como máximo 2.000 archivos, los más recientes; el resto sigue en disco |

La raíz de corridas es `arnes/estado-local/corridas/` o la que diga `OFICINA_RAIZ_CORRIDAS`. Git no la versiona: puede traer datos de repositorios.

## Reglas

- **Solo lectura.** El indexador nunca abre el contenido de un documento: solo lee nombres, tamaños y fechas, más la traza de la corrida.
- **Un archivo es «entregable»** si la traza lo nombra como el documento de un paso. Lo demás (instrucciones, salidas crudas, registros de la guardia) es «interno».
- **El estado de un archivo es el de su corrida.** Si la traza no se encuentra, el estado es `sin_traza`.
- **Cambiar una oficina de edificio** (o un nombre) es editar `departamentos/nombres.json`; no se mueve ninguna carpeta.

## Cómo se publica

Lo publica `publicar.py` junto con los demás monitores del Centro (una oficina no lo recibe). Escribe `memoria/feed/archivador.json`, que Git ignora:

    python -I 3-claude/memoria/publicar.py
