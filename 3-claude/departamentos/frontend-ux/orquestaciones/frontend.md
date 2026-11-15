---
id: frontend-ux
nombre: Orquestación Frontend
departamento: frontend-ux
lider: lider-frontend
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Orquestación Frontend

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `lider-frontend` | Opus | Líder | 2, 3, 8 y escalamientos |
| `analista-interfaz` | Sonnet | Solo lectura | 1 |
| `disenador-ux-ui` | Sonnet | Diseño | 4 y loop de diseño |
| `ingeniero-componentes` | Sonnet | Escritura de código | 5 |
| `ingeniero-estado-datos` | Sonnet | Escritura de código | 5 |
| `tester-frontend` | Sonnet | Pruebas | 6 |
| `revisor-calidad` | Sonnet | Solo lectura | 6 |

## 2. Entrada

Desde Recepción y triaje, por el arnés del proyecto: la copia de trabajo del repositorio y su ficha de ruta.

## 3. Loop principal

1. **Diagnóstico.** El Analista revisa la copia y escribe `diagnostico.md`: stack detectado, páginas, componentes, problemas y lo que falta definir.
2. **Preguntas.** El Líder junta lo que falta del stack (de todos los agentes) en una sola pregunta para Juanse. El loop se pausa solo en la parte que depende de la respuesta.
3. **Objetivo y plan.** El Líder escribe `plan.md`: objetivo medible, tareas por agente y criterio de terminado.
4. **Maqueta (opcional).** El Diseñador escribe `maqueta.md` con el branding, las pantallas, sus estados y el recorrido. Corre solo si el Líder la activa en el plan.
5. **Construcción en paralelo.** El Ingeniero de componentes y el Ingeniero de estado y datos trabajan a la vez, y cada uno escribe su `cambios-<agente>.md`. El de estado y datos es opcional: corre si el Líder lo activa o si una revisión le devuelve trabajo.

**Router (decisión A63, en modo sombra):** el plan del Líder mide el tamaño del encargo (pequeño, mediano o grande). En un encargo pequeño no caben pasos opcionales; en uno mediano, el más importante que pida el Líder; en uno grande, todos. En modo sombra el router solo anota lo que haría; nadie baja de modelo.
6. **Revisión en paralelo.** El Tester escribe `reporte-pruebas.md` y el Revisor de calidad, `reporte-revision.md`.
7. **Corrección.** Si hay fallas, se activa el loop de calidad (sección 5).
8. **Aprobación.** El Líder escribe `resumen-aprobacion.md` y lo manda al arnés del proyecto.

## 4. Paralelo

- **Paso 5:** componentes y estado tocan partes distintas del código. Si los dos necesitan el mismo archivo, el Líder decide el orden antes de empezar.
- **Paso 6:** el Tester ejecuta pruebas y el Revisor solo lee, así que no se pisan.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Calidad | Tester o Revisor | Solo al ingeniero responsable de la falla | 3 vueltas | El Líder escala a Juanse con la explicación |
| Diseño | El Diseñador compara pantalla y maqueta | Ingeniero de componentes | 3 vueltas | El Líder decide si se acepta la diferencia o escala |

Cada vuelta re-revisa solo lo que cambió, y queda anotada con su número.

## 6. Aprobación

Juanse ve `resumen-aprobacion.md`: objetivo, qué cambió, evidencia (pruebas y revisión), qué quedó pendiente y riesgos. Hay una sola aprobación por piso. Si rechaza, el Líder registra el motivo y vuelve al paso 3 con ese motivo como nueva entrada; esa vuelta cuenta para el tope.

## 7. Salida

Al arnés del proyecto, nunca directo a otro piso:
- El resumen aprobado y los cambios.
- `necesidades-backend.md`: datos y endpoints que la interfaz necesita, para Datos y Backend.

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 520.000 tokens por trabajo del piso: (7 agentes + 6) × 40.000.
- 3 vueltas por loop de corrección.
- Tiempo máximo: por definir con el arnés.

---
Historial: 0.1.0 (2026-11-04) borrador inicial desde la planeación v1.9, sección 7.3.
