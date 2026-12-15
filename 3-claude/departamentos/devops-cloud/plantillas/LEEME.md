---
id: plantillas-kit-operacion
version: 0.1.0
fecha: 2026-12-12
estado: borrador
---

# Plantillas · Kit de operación

Es lo que el piso DevOps y LLMOps de producción **entrega** a un proyecto para que se publique, se vigile y vuelva atrás solo (decisión A101). En la oficina viven solo estas plantillas; el kit adaptado vive en el repositorio del proyecto, igual que todo lo que produce cuando opera (A100).

Lo corren los flujos de GitHub Actions del proyecto, nunca un agente. No llama a Claude y no agrega dependencias: solo usa bash, `curl`, `git`, `gh` y las CLI oficiales de la plataforma, en versión fija.

## Qué trae

| Archivo | Para qué |
|---|---|
| `ops/parametros.yaml` | Lo único que la oficina necesita saber del proyecto: plataforma, entornos y URL, recorridos críticos, respaldos, vuelta atrás, vigilancia, alertas, quién aprueba y los **nombres** de los secretos. Reemplaza la «ficha del repositorio» del montaje inicial |
| `ops/recorridos.txt` | Las rutas que se revisan después de publicar y en la vigilancia, con el código HTTP que se espera. Solo rutas públicas, sin sesión |
| `ops/verificar-salud.sh` | Abre cada recorrido y compara el código. Guarda solo ruta, código, tiempo y hora: nunca lo que responde la página |
| `ops/desplegar.sh` | Publica en pruebas o producción, publica en pruebas la versión de producción (`--version-anterior`, el ensayo) o vuelve atrás (`--volver-atras`) |
| `ops/aplicar-migraciones.sh` | Respaldo de la base, ensayo de las migraciones y luego las aplica. Si no hay `supabase/migrations`, no hace nada |
| `ops/alertar.sh` | Abre **un** issue por problema, o comenta en el que ya está abierto; avisa cuando se recupera |
| `.github/workflows/publicar.yml` | Pruebas → entorno de pruebas → ensayo de la vuelta atrás → **aprobación de Juanse** → producción → verificación → vuelta atrás automática si falla. Todo sobre el mismo commit |
| `.github/workflows/volver-atras.yml` | Volver a la versión anterior con un botón, con el motivo escrito |
| `.github/workflows/vigilar.yml` | Programado: revisa los recorridos y llama a `alertar.sh` |

Cada script tiene `--ensayo`: muestra lo que haría, con las llaves tapadas, sin tocar nada.

## Cómo se adapta (Ingeniero de plataforma)

1. Escribe `ops/parametros.yaml` con las respuestas de Juanse que trae el plan del Líder. Si falta una respuesta, no la inventes: devuélvela como pregunta. Deja intacta la cabecera (`formato`, `version`, `piso`): con ella la oficina sabe cómo leer el archivo (A104). Los campos marcados «opcional» pueden quedar como vienen; los demás son obligatorios. Si el proyecto va a tener agentes propios (`agentes_del_proyecto: true`), el tope `gasto.tope_mensual_usd` es obligatorio y lo fija el proyecto.
2. Copia el resto a las **mismas rutas** del proyecto (`ops/` y `.github/workflows/`) y reemplaza cada marcador `<<…>>` con lo que dice `parametros.yaml`. El valor tiene que ser el mismo en los dos lados (criterio OP6).
3. Si el proyecto ya publica con otra plataforma, se respeta la suya: cambia los comandos de `desplegar.sh` y `aplicar-migraciones.sh`, pero mantén la forma (ensayo antes de producción, verificación y vuelta atrás). Si no hay base de datos, quita los pasos de migraciones de `publicar.yml`.
4. No copies este `LEEME.md` al proyecto: lo que el proyecto necesita saber va en la bitácora de obra del PR.

Los marcadores son estos:

| Marcador | Sale de `parametros.yaml` |
|---|---|
| `RAMA_PRINCIPAL` | `plataforma.rama_principal` |
| `VERSION_NODE`, `VERSION_VERCEL_CLI`, `VERSION_SUPABASE_CLI` | `plataforma.herramientas` |
| `URL_PRODUCCION` | `entornos.produccion.url` |
| `COMANDO_INSTALAR`, `COMANDO_COMPILAR`, `COMANDO_PRUEBAS` | los `scripts` del `package.json` del proyecto (no van en los parámetros: ya están en el proyecto) |
| `DIAS_RESPALDO` | `respaldos.conservar_dias` |
| `CRON_VIGILANCIA`, `INTENTOS` | `vigilancia` |
| `ETIQUETA_ALERTA` | `alertas.etiqueta` |
| `RUTA_CRITICA`, `CODIGO` | los recorridos que nombró Juanse, en `ops/recorridos.txt` |

## Qué revisa el código (rúbrica `revision`, OP1 a OP5)

- **OP1:** todo trabajo que publica o migra en producción corre en el entorno `produccion` de GitHub y espera un ensayo verificado de la vuelta atrás.
- **OP2:** después de publicar en producción se verifica, y si falla se vuelve atrás solo (`if: failure()`).
- **OP3:** la vigilancia no se pisa (`concurrency:`) y busca un issue abierto antes de abrir otro.
- **OP4:** `ops/parametros.yaml` está completo y no queda ningún marcador. Lo revisa `3-claude/arnes/motor/parametros.py`, el mismo que usa `correr_fabrica.py --parametros` antes de gastar (A104).
- **OP5:** cada script tiene `set -euo pipefail` y `--ensayo`.

Además siguen valiendo CF1 a CF6: sin secretos, permisos mínimos y acciones con versión fija.

## Lo que hace Juanse, no los agentes

- Crear en GitHub los entornos `pruebas` y `produccion`. En `produccion`, ponerse como **revisor obligatorio**: esa es la aprobación de cada publicación. Solo Juanse aprueba producción, también en los repositorios de clientes; se acuerda por escrito con cada cliente antes de la primera obra (A104).
- Cargar los secretos de cada entorno (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `SUPABASE_DB_URL`). Los agentes nunca los ven (A96). Si `plataforma.base_de_datos` es `supabase`, `SUPABASE_DB_URL` tiene que estar en `secretos`, porque el flujo aplica las migraciones con ella; si falta, la obra no arranca. Cada nombre tiene un solo dueño: los de la aplicación los lista Backend, no esta ficha (A108).
- Apretar el botón de `volver-atras.yml` cuando haga falta.

Está en `../compartidos/montaje-inicial.md`.

## Límites que hay que conocer

- **Las migraciones no se deshacen solas.** La vuelta atrás devuelve el código, no la base. Por eso el ensayo publica la versión anterior sobre la base ya migrada: si no funciona, producción no sale. Una migración que borra datos va sola y en otra publicación (regla del piso).
- **Los respaldos se guardan como artefactos del flujo**, dentro del proyecto, durante `DIAS_RESPALDO` días. Si contienen datos personales, solo los ve quien tiene acceso al repositorio. La oficina nunca los recibe.
- **GitHub puede atrasar los flujos programados** unos minutos. La vigilancia sirve para enterarse, no para medir al segundo.
- **Por confirmar en el repositorio de prueba (parte 5):** las opciones exactas de `vercel rollback`, `vercel pull/build/deploy --prebuilt` y `supabase db dump/push` en las versiones que se fijen. La más dudosa, `vercel rollback`, está marcada con «VERIFICAR» en `desplegar.sh`.

## Historial

- **0.1.0** (2026-12-12): primera versión (decisión A101).
