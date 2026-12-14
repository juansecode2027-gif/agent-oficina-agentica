# Piso DevOps · el proceso completo frente a lo que tenemos

**Estado:** propuesta de Claude, 2026-12-12, desde A96, A97 y A98. Identificador del piso: `devops-cloud` (no cambia).

## 1. Objetivo del piso

Que lo que otro piso terminó llegue a producción sin romper nada, que se sepa rápido si algo falla y que se pueda volver atrás. Todo lo que toca producción lo hace el kit de operación que el piso entrega al proyecto (A101), con la aprobación de Juanse; los agentes preparan, revisan y diagnostican.

## 2. Reglas de organización del piso

1. **Agentes para razonar, el kit para repetir.** Lo que siempre se hace igual (publicar, migrar, vigilar) lo hacen los flujos y los `ops/*.sh` del kit, en el proyecto; lo que pide criterio (planear, revisar, diagnosticar) es un agente.
2. **Ningún agente tiene credenciales de producción** (A96). Las variables y los secretos los carga Juanse en la plataforma (A97).
3. **Dos aprobaciones:** la del plan (al final de la orquestación) y la de producción (Juanse aprueba en el entorno `produccion` de GitHub).
4. **Primero el entorno de pruebas, siempre.** Producción no se toca sin el ensayo en pruebas de la misma versión, con la vuelta atrás incluida.
5. Lo que falte y no se construya queda en `DECISIONES.md` como aplazado (P63).

## 3. El paso a paso de un despliegue frente a lo que tenemos

Estado: **cubierto** (hay un agente o una pieza del kit que lo hace), **parcial** o **aplazado** (anotado en P63).

| # | Paso | Qué se hace normalmente | Quién lo hace | Estado |
|---|---|---|---|---|
| 1 | Entrada | Llega el cambio ya aprobado por el piso de origen | Arnés del proyecto | Cubierto |
| 2 | Diagnóstico de despliegue | Cómo se construye y se publica hoy el repositorio: tubería, plataforma, variables que usa, migraciones pendientes | Ingeniero de plataforma | Cubierto |
| 3 | Preguntas | Plataforma, dominio, entornos; lo que el repositorio no dice | Líder DevOps, una sola pregunta a Juanse | Cubierto |
| 4 | Montaje inicial | Crear el proyecto en Vercel, el dominio y el certificado (solo la primera vez) | Juanse, con la lista del Líder | Cubierto (A98) |
| 5 | Plan de despliegue | Orden de migraciones y código, pasos en pruebas y en producción, vuelta atrás, comandos exactos | Líder DevOps | Cubierto |
| 6 | Tubería de integración continua | Correr pruebas y compilar con cada cambio | Ingeniero de plataforma | Cubierto |
| 7 | Configuración de la plataforma | `vercel.json` u otro archivo de la plataforma | Ingeniero de plataforma | Cubierto |
| 8 | Variables de entorno | Lista de **nombres** que necesita la aplicación; Juanse carga los valores | Ingeniero de plataforma (lista) y Juanse (valores) | Cubierto (A97) |
| 9 | Revisión previa | Secretos, permisos, variables completas, orden de migraciones y vuelta atrás en el plan | Revisor de despliegue | Cubierto |
| 10 | Aprobación del plan | Juanse ve el plan y los cambios | Líder DevOps la presenta | Cubierto |
| 11 | Migraciones en pruebas | Respaldo, aplicar y comprobar | `publicar.yml` con `ops/aplicar-migraciones.sh` | Cubierto (A101) |
| 12 | Publicar en pruebas | Despliegue de vista previa | `publicar.yml` con `ops/desplegar.sh` | Cubierto (A101) |
| 13 | Ensayo de la vuelta atrás | La versión de producción, publicada en pruebas sobre la base ya migrada, y comprobada | `publicar.yml` con `desplegar.sh --version-anterior` | Cubierto (A97 y A101) |
| 14 | Comprobación en pruebas | Pruebas rápidas de lo principal | `ops/verificar-salud.sh` | Cubierto (A101) |
| 15 | Aprobación de producción | Juanse decide publicar | Entorno `produccion` de GitHub, con Juanse como revisor obligatorio | Cubierto (A101) |
| 16 | Migraciones y publicación en producción | Lo mismo que en pruebas, en producción | `publicar.yml` | Cubierto (A101) |
| 17 | Comprobación inmediata | Pruebas rápidas; si fallan, vuelve atrás solo | `publicar.yml` (`--volver-atras` si falla) | Cubierto (A97 y A101) |
| 18 | Vigilancia | Si responde, errores, lentitud, cada pocos minutos | `vigilar.yml` | Cubierto (A101) |
| 19 | Alertas | Dónde queda el aviso | Un issue en el proyecto, uno por problema (`ops/alertar.sh`); correo o mensaje después | Cubierto (A101) |
| 20 | Diagnóstico de incidentes | Qué pasó y qué hacer | Diagnosticador de incidentes | Cubierto |
| 21 | Versiones y notas de publicación | Qué versión está en producción y a cuál volver | La etiqueta `produccion` que mueve `publicar.yml`; las notas, no | Parcial (P63) |
| 22 | Respaldos periódicos | Copia de la base de datos sin depender de una migración | — | Aplazado (P63) |
| 23 | Cierre del incidente | Qué falló y devolverlo al piso que lo causó | — | Aplazado (P63) |
| 24 | Medición del piso | Cada cuánto se publica, cuánto tarda, cuánto falla, cuánto tarda en recuperarse; costo de la plataforma | — | Aplazado (P63, va con las evals) |
| 25 | LLMOps de producción | Calidad y costo de una aplicación con IA ya publicada | — | Aplazado (P52) |

## 4. Fuera del piso

- **Escribir migraciones:** Backend y Datos. Aquí solo se planea su orden; las aplica el kit del proyecto.
- **Revisión de seguridad del código y de las dependencias:** Ciberseguridad, que todavía no existe. La frontera con el Revisor de despliegue está pendiente en `DECISIONES.md`.
