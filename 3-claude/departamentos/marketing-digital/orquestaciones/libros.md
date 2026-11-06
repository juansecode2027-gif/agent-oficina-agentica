---
id: marketing-digital/libros
nombre: Libros
departamento: marketing-digital
lider: lider-marketing-digital
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Libros

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `lider-marketing-digital` | Opus | Líder | 1 y 8 |
| `curador-contenido` | Sonnet | Solo lectura | 2 |
| `arquitecto-libros` | Opus | Diseño | 3 |
| `redactor-libros` | Sonnet | Escritura de contenido | 4 |
| `editor-libros` | Sonnet | Solo lectura | 5 |
| `revisor-cumplimiento` | Opus | Solo lectura | 6 |

## 2. Entrada

El encargo de Juanse: tema, lector y qué contenido suyo se puede usar.

## 3. Loop principal

1. **Encargo.** El Líder recibe el encargo de Juanse, lo valida y escribe `encargo.md`.
2. **Curaduría.** El Curador reúne el contenido confirmado y marca lo sensible en `material.md`.
3. **Plano.** El Arquitecto escribe `plano-libro.md`: promesa, lector, capítulos y extensión.
4. **Redacción.** El Redactor escribe `libro.md` y `ficha-venta.md`.
5. **Edición.** El Editor escribe `reporte-edicion.md`.
6. **Cumplimiento.** El Revisor de cumplimiento escribe `reporte-cumplimiento.md`.
7. **Aprobación de Juanse** del libro, con los dos reportes delante.
8. **Paquete.** El Líder arma `paquete-hotmart.md` (libro, portada e ideas, ficha). La primera subida la hace Juanse a mano.

## 4. Paralelo

No hay: cada paso necesita el anterior. Los dos revisores van uno después del otro.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Edición | Editor | Redactor | 3 vueltas | El Líder escala a Juanse |
| Cumplimiento | Revisor de cumplimiento | Redactor (o el Arquitecto si el problema es el plano) | 3 vueltas | El Líder escala a Juanse |

## 6. Aprobación

Juanse ve el libro, la ficha y los dos reportes. Si rechaza, el Líder registra el motivo y vuelve al paso 3 o 4.

## 7. Salida

El libro aprobado pasa a la orquestación de Videos por el arnés del proyecto, y el paquete queda listo para Hotmart.

## 8. Topes

40.000 tokens por llamada; 480.000 por libro: (6 agentes + 6) × 40.000. Máximo 3 vueltas por loop.

---
Historial: 0.1.0 (2026-11-06) borrador inicial, desde el flujo aprobado por Juanse.
