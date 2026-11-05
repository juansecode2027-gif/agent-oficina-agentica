---
id: backend-apis
nombre: Núcleo de Backend
departamento: backend-apis
lider: lider-backend
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Núcleo de Backend

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `lider-backend` | Opus | Líder general | 2, 3, 9 y escalamientos |
| `analista-backend` | Sonnet | Solo lectura | 1 |
| `arquitecto-api` | Opus | Diseño | 4 y loop de contrato |
| `ingeniero-servicios` | Sonnet | Escritura de código | 5 |
| `ingeniero-persistencia` | Sonnet | Código y migraciones | 5 |
| `ingeniero-integraciones` | Sonnet | Escritura de código | 5, solo si hace falta |
| `tester-backend` | Sonnet | Pruebas | 6 |
| `revisor-seguridad-rendimiento` | Opus | Solo lectura | 6 |

## 2. Entrada

Por el arnés del proyecto: la copia de trabajo, la ficha de ruta y `necesidades-backend.md` del piso Frontend. Si Datos hizo cambios grandes antes, también su entrega.

## 3. Loop principal

1. **Diagnóstico.** El Analista escribe `diagnostico.md`: servicios, endpoints, base de datos, dependencias, problemas y lo que falta definir.
2. **Preguntas.** El Líder junta las preguntas de todos (la base de datos primero) en una sola para Juanse. Se pausa solo la parte que depende de la respuesta.
3. **Objetivo y plan.** El Líder escribe `plan.md`: objetivo medible, tareas por agente, criterio de terminado y si se activa Autenticación (solo si el proyecto tiene cuentas de usuario).
4. **Contrato de API.** El Arquitecto escribe `contrato-api.md` (con versión) antes de que nadie escriba código. Si Autenticación está activa, incorpora el contrato de acceso que ella entrega.
5. **Construcción en paralelo.** Servicios, persistencia y, si hace falta, integraciones, cada uno en su parte del contrato y con su `cambios-<agente>.md`.
6. **Revisión en paralelo.** El Tester escribe `reporte-pruebas.md` (unitarias, de integración y de contrato) y el Revisor, `reporte-revision.md`.
7. **Corrección.** Si hay fallas, se activan los loops de la sección 5.
8. **Integración con Autenticación.** Si está activa, el Líder recibe el resumen del Líder de autenticación.
9. **Aprobación.** El Líder escribe `resumen-aprobacion.md` con todo el piso y lo manda al arnés del proyecto.

## 4. Paralelo

- **Paso 5:** los tres ingenieros trabajan sobre el mismo contrato ya acordado, cada uno en su capa. Si dos necesitan el mismo archivo, el Líder decide el orden antes de empezar.
- **Paso 6:** el Tester ejecuta pruebas y el Revisor solo lee.
- **Con Autenticación:** corre al mismo tiempo desde el paso 3, con sus propios datos; solo comparte con el Núcleo el contrato de acceso y el resumen final.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Calidad | Tester o Revisor | Solo al ingeniero responsable | 3 vueltas | El Líder escala a Juanse |
| Contrato | Tester (prueba de contrato) o un ingeniero | El Arquitecto decide si se corrige el código o el contrato | 3 vueltas | El Líder escala; si el contrato cambia, sube de versión y se avisa a Frontend |
| Migraciones | Ingeniero de persistencia al probar en la copia | Ingeniero de persistencia | 3 vueltas | El Líder escala. Las que borran o cambian datos piden aprobación aparte de Juanse |

## 6. Aprobación

Juanse ve `resumen-aprobacion.md`: objetivo, contrato y su versión, qué cambió, migraciones (marcando las que borran o cambian datos), evidencia de pruebas y revisión, resultado de Autenticación, pendientes y riesgos. Es la única aprobación del piso. Si rechaza, el Líder registra el motivo y vuelve al paso 3; esa vuelta cuenta para el tope.

## 7. Salida

Al arnés del proyecto, nunca directo a otro piso:
- El resumen aprobado, los cambios y el contrato de API versionado.
- Aviso a Frontend si el contrato cambió.
- El paso a Producción, que tiene su propia aprobación.

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 680.000 tokens por trabajo del piso completo: (11 agentes + 6) × 40.000, compartidos con Autenticación.
- 3 vueltas por loop de corrección.
- Tiempo máximo: por definir con el arnés.

---
Historial: 0.1.0 (2026-11-04) borrador inicial desde la planeación v1.9, sección 7.5, y `proceso.md` del piso.
