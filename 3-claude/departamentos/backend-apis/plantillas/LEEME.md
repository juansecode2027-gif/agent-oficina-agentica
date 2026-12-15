# Formulario de parámetros de Backend

Decisiones A104 y A106. Es lo único que la oficina necesita saber del backend de un proyecto antes de una obra. Vive en el repositorio del proyecto (`ops/parametros-backend.yaml`), no en la oficina. La plantilla es [parametros.yaml](parametros.yaml).

## Cómo se llena

1. El **Analista de backend** llena lo que ve en el repositorio (si hay `supabase/`, un `express` en el `package.json`, dónde está el contrato).
2. El **Líder Backend** le pregunta a Juanse **una sola vez** lo que falte. La respuesta queda guardada en el formulario: la siguiente corrida ya no lo pregunta.
3. Se revisa con `parametros.py`, el mismo revisor del lanzador, antes de gastar nada.

## Qué se pregunta y qué no

Con el perfil **`supabase-express`** (el estándar del piso) el stack ya decide el lenguaje, el framework, la carpeta de migraciones (`supabase/migrations`) y los nombres de los secretos de Supabase: no se preguntan. Solo se pregunta:

| Campo | Qué es |
|---|---|
| `stack.perfil` | `supabase-express`, u `otro` si el proyecto ya usa otra cosa (se respeta, regla 15) |
| `autenticacion.tipo` | `ninguna` o `supabase-auth` (con perfil `otro`, también `otra`) |
| `api.contrato` | dónde vive el contrato de la API |

Con perfil **`otro`** hay que escribir también `stack.lenguaje`, `stack.framework`, `rutas.migraciones` y `secretos` (solo nombres).

Opcionales, con su valor por defecto: `rutas.codigo` (detectar), `api.estilo` (rest), `api.version` (v1), `rendimiento.tiempo_maximo_ms` (500), `limites.por_minuto` (sin límite), `colas` (ninguna), `cache` (ninguna), `registros.formato` (json, sin datos personales).

Los comandos de prueba **no** son parámetros: salen de los `scripts` del `package.json` del proyecto.

## Nombres de secretos: un solo dueño (A108)

Cada nombre de secreto se escribe en **una sola** ficha:

- **Backend** lista los que usa la aplicación al correr. Con `supabase-express` los trae el perfil: `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`.
- **DevOps** lista los del flujo de publicación. `SUPABASE_DB_URL` es suya, porque con ella el flujo aplica las migraciones.
- Si el mismo nombre aparece en las dos fichas, la obra **se detiene** y dice cuál es. Se puede mostrar porque es el nombre, no el secreto.
- Si la aplicación usa `pg` directamente, también necesita la URL de la base al correr. No pasa nada: la lee de las variables del entorno de publicación, no de esta lista.

## Datos que se escriben una sola vez

La base de datos y la versión de Node ya están en la ficha de **DevOps** (`ops/parametros.yaml`), que es la fuente. El bloque `desde_devops` de este formulario es una **copia de solo lectura**:

- Nadie lo escribe: la oficina lo rellena sola al empezar la corrida.
- Antes de gastar, el revisor comprueba que coincida con DevOps. Si alguien lo tocó a mano, o DevOps declara otra base de datos que la que pide el perfil, la obra **se detiene** y dice qué campo no coincide (nunca el valor).
- Si la ficha de DevOps no está completa, no se confía en nada que venga de ella.

## Cómo se usa

```
python -I 3-claude/agentes-sdk/correr_fabrica.py backend-apis --repo ../crm-ventas \
    --parametros ../crm-ventas/ops/parametros-backend.yaml --parametros-fuente ../crm-ventas/ops/parametros.yaml --encargo "..."
```

## Cómo se califica (K5)

El Analista propone los valores en su diagnóstico, el Líder pregunta solo lo que falte y los pasa en el plan, y el Ingeniero de servicios escribe `ops/parametros-backend.yaml`. El Revisor lo califica con K5 (rúbrica `revision` 1.1.0): la misma revisión de `parametros.py`, y bloquea si falta algo o si la copia de DevOps no coincide.
