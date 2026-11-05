# Piso Backend · el proceso completo frente a lo que tenemos

**Estado:** propuesta de Claude, 2026-11-03, por confirmar con Juanse. Identificador del piso: `backend-apis` (no cambia). Nombre en la torre: **Backend**.

## 1. Objetivo del piso

Todo lo que se hace en este piso es en función del backend, y todo está agentizado: servicios, endpoints, base de datos de la aplicación, autenticación, integraciones y lógica de negocio. El piso entrega una API con su contrato, una base de datos ordenada y un resumen para la aprobación de Juanse.

## 2. Reglas de organización del piso

1. **Un solo piso, todas las orquestaciones que hagan falta.** Si el trabajo necesita varios loops, se construyen varios loops; si necesita varias orquestaciones con líderes independientes, se construyen, aunque estén en el mismo piso.
2. **Loops en paralelo solo cuando los datos no se pueden mezclar.** Si varios procesos caben en el mismo loop, se quedan juntos: así hay más control y nada se rehace.
3. **Una sola aprobación hacia Juanse por piso,** presentada por el líder general, aunque haya varias orquestaciones.
4. **Lo que comparten las orquestaciones** (el contrato de API y el esquema de datos) lo decide el líder general. Cada cambio de contrato se versiona y se avisa a Frontend.
5. **Se empieza con lo que cubre la planeación y se suma por requerimiento.** Cada proceso que falte queda como candidato aplazado en `DECISIONES.md`, con su condición de activación.

## 3. El paso a paso de un backend frente a lo que tenemos

Estado: **cubierto** (hay un agente que lo hace), **parcial** (solo se pregunta o se revisa; nadie lo construye) o **sin dueño**.

Los agentes son los de la planeación v1.9, sección 7.5.

| # | Paso | Qué se hace normalmente | Quién lo hace hoy | Estado |
|---|---|---|---|---|
| 1 | Diagnóstico | Entender el repositorio: servicios, endpoints, base de datos, dependencias y problemas | Analista de backend | Cubierto |
| 2 | Alcance y requisitos | Qué debe hacer, casos de uso, límites de rendimiento y seguridad | Líder Backend | Cubierto |
| 3 | Decisiones de stack | Lenguaje, framework, base de datos, autenticación, dónde corre. Se pregunta, nunca se asume; la base de datos primero | Cada agente pregunta lo suyo; el Líder junta las preguntas repetidas | Cubierto |
| 4 | Modelado de datos | Entidades, relaciones y esquema de la base de la aplicación | Ingeniero de persistencia (los cambios grandes van al piso de Datos) | Cubierto |
| 5 | Contrato de API | Endpoints, qué reciben, qué devuelven, errores y versión, antes de escribir código | Arquitecto de API | Cubierto |
| 6 | Autenticación y permisos | Cuentas de usuario, sesiones o tokens, roles y quién puede ver qué | Célula de Autenticación: Líder de autenticación, Ingeniero de autenticación y Revisor de acceso | Cubierto |
| 7 | Lógica de negocio y endpoints | Las reglas que cumplen el contrato | Ingeniero de servicios | Cubierto |
| 8 | Persistencia y migraciones | Modelos, consultas y migraciones, probadas en copia y reversibles | Ingeniero de persistencia | Cubierto |
| 9 | Integraciones externas | Pagos, correo, mensajería y webhooks | Ingeniero de integraciones | Cubierto |
| 10 | Tareas en segundo plano y colas | Trabajos largos fuera de la petición del usuario | Solo se pregunta qué herramienta usar (Ingeniero de servicios e integraciones) | **Parcial** |
| 11 | Validación de entradas y errores | Rechazar datos inválidos y responder errores claros | Ingeniero de servicios; lo revisa el Revisor | Cubierto |
| 12 | Caché y rendimiento | Consultas rápidas, caché donde sirva | Solo se revisa (consultas lentas) | **Parcial** |
| 13 | Registros y trazas | Dejar rastro claro de lo que pasa, para el monitoreo | Solo figura como detalle a tener en cuenta | **Sin dueño** |
| 14 | Pruebas | Unitarias, de integración y de contrato | Tester Backend | Cubierto |
| 15 | Revisión de seguridad | Autenticación, permisos, validación, secretos y consultas lentas | Revisor de seguridad y rendimiento | Cubierto |
| 16 | Documentación de la API | Que el contrato quede publicado y al día | El Arquitecto define cómo se documenta; nadie la mantiene | **Parcial** |
| 17 | Configuración y entornos | Variables de entorno, secretos fuera del código, entornos de desarrollo, pruebas y producción | Es una regla del piso; nadie la arma | **Parcial** |
| 18 | Aprobación y entrega | Juntar el resultado, pedir la aprobación y pasarlo a Producción (DevOps) | Líder Backend | Cubierto |

**Resumen:** 13 pasos cubiertos, 4 parciales y 1 sin dueño (actualizado el 2026-11-04 al sumar Autenticación). El núcleo (diagnóstico, contrato, construcción, base de datos, integraciones, pruebas y revisión) está completo.

## 4. Cómo queda organizado hoy

Con la regla 2, el núcleo va en **una sola orquestación**, porque la API y la base de datos de la aplicación comparten el contrato y el esquema todo el tiempo: separarlas obligaría a coordinarlas a cada paso.

```
 PISO BACKEND
 Líder Backend (general) · una sola aprobación
   │
   ORQUESTACIÓN PRINCIPAL (un loop)
   diagnóstico → contrato de API → construcción en paralelo → revisión en paralelo → aprobación
                                   · servicios               · Tester
                                   · persistencia            · Revisor de seguridad
                                   · integraciones             y rendimiento
   │
   SALAS LIBRES para sumar orquestaciones cuando haga falta
```

El paralelo **dentro** del loop (construcción y revisión) viene de la planeación y es seguro, porque todo se apoya en un mismo contrato ya acordado.

**Cambia una decisión anterior:** la decisión A11 (2026-11-03) dividía Backend en dos células, API y servicios, y persistencia, con 11 agentes. Con la regla 2 esa división no se justifica, y el piso vuelve a los 8 agentes de la planeación en una sola orquestación. Falta que Juanse lo confirme.

## 5. Qué se sumaría y cuándo

| Proceso que falta | Cómo se sumaría | Se activa cuando |
|---|---|---|
| **Autenticación y permisos** | Orquestación propia: maneja credenciales y permisos, datos que no conviene mezclar con el resto | Al primer proyecto con cuentas de usuario. Recomendación de Claude: sumarlo desde ya, porque casi todo backend lo necesita |
| Tareas en segundo plano y colas | Un especialista dentro de la orquestación principal | Cuando lleguen proyectos con trabajos largos o programados |
| Caché y rendimiento | Un especialista dentro de la orquestación principal | Cuando un proyecto tenga problemas de velocidad o mucho tráfico |
| Registros y trazas | Un especialista, o una tarea fija del Ingeniero de servicios | Cuando un proyecto pase a producción con monitoreo |
| Documentación de la API | Tarea del Arquitecto de API, que la mantiene al día | Al primer proyecto que otros vayan a consumir |
| Configuración y entornos | Tarea compartida con Producción (DevOps) | Al primer despliegue con varios entornos |

Cómo se suma: escribir un perfil nuevo sobre el arnés, sin construir otro sistema. Si el proceso cumple las cuatro condiciones de una célula (loop propio, datos propios, paralelo y al menos dos especialistas) y sus datos no se pueden mezclar, es una orquestación propia con su líder. Si no, es un especialista más en la orquestación principal.

## 6. Pendiente de decidir

- ~~Confirmar que Backend vuelve a una sola orquestación de 8 agentes~~ y ~~sumar Autenticación desde ya~~: Juanse lo aprobó el 2026-11-04 (Núcleo de 8 + Autenticación de 3). Perfiles en `agentes/` y orquestaciones en `orquestaciones/`.
- Quién activa el modo rápido (loops en paralelo cuando los datos sí se pueden separar).
- Cuántos pisos físicos tiene el piso Backend y cuántas salas libres deja.
