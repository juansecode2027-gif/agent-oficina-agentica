---
id: devops-cloud/incidentes
nombre: Incidentes
departamento: devops-cloud
lider: lider-devops
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Incidentes

Se dispara cuando `verificar-salud` deja una alerta. Termina en un diagnóstico con una propuesta que Juanse aprueba o rechaza; nadie arregla nada en producción desde aquí.

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `diagnosticador-incidentes` | Sonnet | Solo lectura | 1 |
| `lider-devops` | Opus | Líder general | 2 y escalamientos |

## 2. Entrada

- La alerta que dejó `verificar-salud` (archivo y dashboard, A98): qué falló, en qué entorno, desde cuándo.
- Los registros de los scripts: el último despliegue, la última migración y las últimas comprobaciones. Llegan como documentos de la corrida, sin una herramienta aparte.
- El plan de despliegue vigente del repositorio.

Hoy el disparo es manual: Juanse ve la alerta y arranca la orquestación. El disparo automático desde el script queda para la parte 3 de la construcción.

## 3. Loop principal

1. **Diagnóstico.** El Diagnosticador lee la alerta y los registros, compara con el último despliegue y escribe `diagnostico-incidente.md`: qué pasó, desde cuándo, la causa más probable con su evidencia, y una propuesta: **volver atrás** (con el comando exacto) o **corregir** (y qué piso debe hacerlo).
2. **Resumen.** El Líder revisa que la propuesta tenga evidencia y escribe `resumen-aprobacion.md`. Si falta evidencia, lo dice al principio del resumen.
3. **Aprobación.** Juanse decide. Si vuelve atrás, corre él el comando. Si se corrige, el arnés abre un encargo al piso responsable.

## 4. Paralelo

Ninguno.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Rechazo | Juanse (también cuando el Líder marcó «falta evidencia») | Diagnosticador (paso 1) | 3 vueltas | Se cierra con el motivo |

## 6. Aprobación

Una, de Juanse, sobre la propuesta. Si la producción está caída, la vuelta atrás automática de `verificar-salud` ya actuó antes (A97): este diagnóstico explica por qué y qué sigue.

## 7. Salida

Al arnés del proyecto: el diagnóstico aprobado y, si toca, el encargo al piso responsable. El cierre del incidente (qué se aprendió) está aplazado (P63).

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 320.000 tokens por trabajo: (2 agentes + 6) × 40.000.
- 3 vueltas por loop de corrección.

---
Historial: 0.1.0 (2026-12-12) borrador inicial desde A96, A97 y A98.
