---
id: devops-cloud
nombre: Despliegue
departamento: devops-cloud
lider: lider-devops
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Despliegue

Prepara todo para publicar un cambio ya aprobado por otro piso. Termina en un plan aprobado y el kit de operación adaptado; la publicación la hace `publicar.yml` en el proyecto, con la aprobación de Juanse (A101).

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `lider-devops` | Opus | Líder general | 2, 4, 7 y escalamientos |
| `ingeniero-plataforma` | Sonnet | Configuración | 1 y 5 |
| `revisor-despliegue` | Opus | Solo lectura | 6 |

El cuarto agente del piso, `diagnosticador-incidentes`, no entra aquí: tiene su propia orquestación (`incidentes.md`).

## 2. Entrada

Por el arnés del proyecto: la copia de trabajo, la ficha de ruta y el resumen aprobado del piso que construyó el cambio (con sus migraciones nuevas, si las hay).

## 3. Loop principal

1. **Diagnóstico.** El Ingeniero de plataforma lee, sin cambiar nada, cómo se compila y se publica hoy: `package.json`, `vercel.json`, `.github/workflows/`, `supabase/migrations/` y las variables de entorno que usa el código. Escribe `diagnostico-despliegue.md`, que dice además si el repositorio ya se publicó alguna vez.
2. **Preguntas.** El Líder junta lo que el repositorio no dice (dominio, entornos, plataforma si no es Vercel y los parámetros del kit) en una sola pregunta para Juanse.
3. **Respuestas.** Juanse responde; se pausa solo la parte que depende de la respuesta.
4. **Plan.** El Líder escribe `plan-despliegue.md`: si es la primera vez, la lista de montaje inicial; el orden de migraciones y código; cómo corre `publicar.yml` en pruebas y en producción; el ensayo de la vuelta atrás, cómo revertir las migraciones y los parámetros que respondió Juanse.
5. **Plataforma.** El Ingeniero de plataforma ajusta la tubería (`.github/workflows/`), la configuración de la plataforma (`vercel.json`), la lista de nombres (`.env.example`) y que Git ignore `.env` (`.gitignore`), y adapta el kit de operación desde las plantillas que recibe en `documentos/entrada/plantillas/` (`ops/` y los flujos `publicar`, `volver-atras` y `vigilar`). Lo explica en `cambios-ingeniero-plataforma.md`.
6. **Revisión.** El Revisor de despliegue califica el plan y los cambios con `rubricas/revision.md` y escribe `reporte-revision.md`.
7. **Resumen.** El Líder escribe `resumen-aprobacion.md` con lo que aprobará Juanse en GitHub y en qué orden.
8. **Aprobación.** Juanse aprueba el plan.

Después, **fuera de la orquestación y dentro del proyecto**, el cambio llega como PR. Al unirlo, `publicar.yml` corre en este orden sobre el mismo commit: pruebas y compilación, migraciones con respaldo en pruebas, publicación y verificación en pruebas, ensayo de la vuelta atrás (la versión de producción publicada en pruebas sobre la base ya migrada), **aprobación de Juanse** en el entorno `produccion`, migraciones con respaldo y publicación en producción, verificación y vuelta atrás automática si falla.

## 4. Paralelo

No hay pasos en paralelo: el piso es corto y cada paso depende del anterior.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Configuración | Revisor | Ingeniero de plataforma (paso 5) | 3 vueltas | El Líder escala a Juanse |
| Plan | Revisor | Líder (paso 4) | 3 vueltas | El Líder escala a Juanse |
| Rechazo | Juanse en la aprobación | Líder (paso 4) | 3 vueltas | Se cierra el trabajo con el motivo |

## 6. Aprobación

Dos aprobaciones, las dos de Juanse:
1. **La del plan,** al final de esta orquestación: ve el plan, los cambios, el reporte de revisión y los comandos.
2. **La de producción,** en GitHub, cuando `publicar.yml` llega al entorno `produccion` (Juanse es su revisor obligatorio desde el montaje inicial).

## 7. Salida

Al arnés del proyecto: el plan aprobado, los cambios de configuración y el kit adaptado, como PR. Lo que el kit produce cuando opera (registros de los flujos, respaldos, issues) queda en el proyecto (A100); a la orquestación de incidentes llega solo el issue que Juanse adjunta.

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 360.000 tokens por trabajo: (3 agentes + 6) × 40.000.
- 3 vueltas por loop de corrección.
- Tiempo máximo: por definir con el arnés.

---
Historial: 0.2.0 (2026-12-12) la publicación la hace el kit de operación del proyecto con la aprobación de Juanse en GitHub, en vez de scripts que corre Juanse (A101). 0.1.0 (2026-12-12) borrador inicial desde A96, A97 y A98.
