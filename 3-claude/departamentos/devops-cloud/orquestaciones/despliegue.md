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

Prepara todo para publicar un cambio ya aprobado por otro piso. Termina en un plan aprobado; la publicación la hacen los scripts que corre Juanse.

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
2. **Preguntas.** El Líder junta lo que el repositorio no dice (dominio, entornos, plataforma si no es Vercel) en una sola pregunta para Juanse.
3. **Respuestas.** Juanse responde; se pausa solo la parte que depende de la respuesta.
4. **Plan.** El Líder escribe `plan-despliegue.md`: si es la primera vez, la lista de montaje inicial; el orden de migraciones y código; los comandos exactos de los scripts en pruebas y en producción; el ensayo de la vuelta atrás y cómo revertir las migraciones.
5. **Plataforma.** El Ingeniero de plataforma ajusta la tubería (`.github/workflows/`), la configuración de la plataforma (`vercel.json`), la lista de nombres (`.env.example`) y que Git ignore `.env` (`.gitignore`), y lo explica en `cambios-ingeniero-plataforma.md`.
6. **Revisión.** El Revisor de despliegue califica el plan y los cambios con `rubricas/revision.md` y escribe `reporte-revision.md`.
7. **Resumen.** El Líder escribe `resumen-aprobacion.md` con los comandos exactos que correrá Juanse.
8. **Aprobación.** Juanse aprueba el plan.

Después, **fuera de la orquestación**, Juanse corre los scripts en este orden: `aplicar-migraciones --entorno pruebas`, `desplegar --entorno pruebas`, `desplegar --volver-atras --entorno pruebas` (ensayo), `verificar-salud --entorno pruebas`, y solo entonces lo mismo en producción. `desplegar --entorno produccion` pide confirmación y se niega sin el ensayo de la misma versión.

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
2. **La de producción,** cuando corre `desplegar --entorno produccion` y confirma.

## 7. Salida

Al arnés del proyecto: el plan aprobado, los cambios de configuración y los comandos. Los registros de los scripts quedan en el Archivador y alimentan la orquestación de incidentes.

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 360.000 tokens por trabajo: (3 agentes + 6) × 40.000.
- 3 vueltas por loop de corrección.
- Tiempo máximo: por definir con el arnés.

---
Historial: 0.1.0 (2026-12-12) borrador inicial desde A96, A97 y A98.
