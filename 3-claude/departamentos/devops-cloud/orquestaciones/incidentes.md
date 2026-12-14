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

La arranca Juanse cuando quiere que la oficina mire un incidente de un proyecto: el flujo `vigilar.yml` del proyecto abrió un issue (A101). Termina en un diagnóstico con una propuesta que Juanse aprueba o rechaza; nadie arregla nada en producción desde aquí.

```
python -I 3-claude/agentes-sdk/correr_fabrica.py devops-cloud --orquestacion devops-cloud/incidentes \
    --encargo "Diagnostica el incidente del issue" --documento issue-12.md --repo <ruta del proyecto> --real
```

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `diagnosticador-incidentes` | Sonnet | Solo lectura | 1 |
| `lider-devops` | Opus | Líder general | 2 y escalamientos |

## 2. Entrada

- **El texto del issue**, que Juanse pasa con `--documento`: queda en `documentos/entrada/` de la corrida, de solo lectura. Dice qué recorrido falló, en qué entorno, desde cuándo y cuántas veces. Se escribe sin datos personales desde el origen (A101), por eso puede entrar a la oficina. En la traza queda solo su nombre y su tamaño (A100).
- Si Juanse los adjunta, otros documentos con el mismo cuidado: por ejemplo, el resumen del último despliegue que muestra GitHub Actions. Nunca registros completos de producción.
- El repositorio del proyecto, en la copia de trabajo: el kit de operación (`ops/`, flujos) y el historial de Git.

El disparo es manual, a propósito: el proyecto ya se protege solo con su vuelta atrás automática y su issue. Que el issue arranque el diagnóstico sin Juanse sería un diagnosticador propio del proyecto (aplazado, P64).

## 3. Loop principal

1. **Diagnóstico.** El Diagnosticador lee el issue y lo demás que llegó como documento de entrada, compara con el último despliegue y escribe `diagnostico-incidente.md`: qué pasó, desde cuándo, la causa más probable con su evidencia, y una propuesta: **volver atrás** (con el comando exacto) o **corregir** (y qué piso debe hacerlo).
2. **Resumen.** El Líder revisa que la propuesta tenga evidencia y escribe `resumen-aprobacion.md`. Si falta evidencia, lo dice al principio del resumen.
3. **Aprobación.** Juanse decide. Si vuelve atrás, corre él el comando. Si se corrige, el arnés abre un encargo al piso responsable.

## 4. Paralelo

Ninguno.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Rechazo | Juanse (también cuando el Líder marcó «falta evidencia») | Diagnosticador (paso 1) | 3 vueltas | Se cierra con el motivo |

## 6. Aprobación

Una, de Juanse, sobre la propuesta. Si la producción está caída, la vuelta atrás automática de `publicar.yml` ya actuó antes (A97 y A101): este diagnóstico explica por qué y qué sigue.

## 7. Salida

El diagnóstico aprobado vuelve al proyecto: Juanse lo pega como comentario del issue (A101). En la oficina queda solo el resumen en números de la corrida (A100). Si toca corregir, el encargo al piso responsable. El cierre del incidente (qué se aprendió) está aplazado (P63).

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 320.000 tokens por trabajo: (2 agentes + 6) × 40.000.
- 3 vueltas por loop de corrección.

---
Historial: 0.1.0 (2026-12-12) borrador inicial desde A96, A97 y A98 · 0.2.0 (2026-12-12) parte 3 (A101): se arranca a pedido con `--orquestacion` y recibe el issue con `--documento`.
