---
id: backend-apis/autenticacion
nombre: Autenticación y permisos
departamento: backend-apis
lider: lider-autenticacion
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Autenticación y permisos

Célula del piso Backend (arnés v1.1, sección 4). Cumple las cuatro condiciones: loop propio, datos propios (credenciales, sesiones y permisos), avanza en paralelo con el Núcleo y tiene dos especialistas propios. Propuesta de Claude, decisión P8.

**Se activa** solo si el proyecto tiene cuentas de usuario. Lo decide el Líder Backend en el plan.

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `lider-autenticacion` | Opus | Líder de célula | 1, 2, 7 |
| `ingeniero-autenticacion` | Sonnet | Escritura de código | 3 |
| `tester-backend` | Sonnet | Pruebas (compartido con el Núcleo) | 4 |
| `revisor-acceso` | Opus | Solo lectura | 5 |

El Tester Backend es transversal: se comparte entre las dos orquestaciones del piso.

## 2. Entrada

Del Líder Backend: el diagnóstico, el plan y la decisión de activar la célula.

## 3. Loop principal

1. **Requisitos de acceso.** El Líder de autenticación escribe `requisitos-acceso.md`: quién entra, cómo entra y qué puede ver cada tipo de usuario.
2. **Roles y permisos.** El Líder escribe `contrato-acceso.md`: los roles y quién puede llamar a cada endpoint. Lo entrega al Arquitecto de API para que lo incorpore al contrato.
3. **Construcción.** El Ingeniero de autenticación construye inicio de sesión, sesiones o tokens y las reglas de acceso en la base de datos, y escribe `cambios-ingeniero-autenticacion.md`.
4. **Pruebas de acceso indebido.** El Tester escribe y corre pruebas que intentan entrar o ver lo que no se debe, y escribe `reporte-pruebas-acceso.md`.
5. **Revisión de seguridad.** El Revisor de acceso escribe `reporte-revision-acceso.md`.
6. **Corrección.** Si algo falla, se activa el loop de la sección 5.
7. **Resumen.** El Líder de autenticación escribe `resumen-autenticacion.md`, compacto, para el Líder Backend.

## 4. Paralelo

Corre al mismo tiempo que el Núcleo, con sus propios documentos. Solo comparte dos cosas: `contrato-acceso.md` (paso 2) y `resumen-autenticacion.md` (paso 7). El Líder Backend recibe el resumen, no el material crudo.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Acceso indebido | Tester (una prueba de acceso indebido pasa) o Revisor de acceso | Ingeniero de autenticación | 3 vueltas | El Líder de autenticación escala al Líder Backend, y de ahí a Juanse |

## 6. Aprobación

No tiene aprobación propia. Su resultado va dentro de la única aprobación del piso, que presenta el Líder Backend.

## 7. Salida

`contrato-acceso.md` para el Arquitecto de API y `resumen-autenticacion.md` para el Líder Backend.

## 8. Topes

- 40.000 tokens por llamada a un agente.
- Comparte el tope del piso (680.000 tokens por trabajo).
- 3 vueltas, contadas por célula.

---
Historial: 0.1.0 (2026-11-04) borrador inicial desde el documento para sincronizar con Gemini y la decisión P8.
