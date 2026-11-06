---
id: marketing-digital/videos
nombre: Videos y canal
departamento: marketing-digital
lider: lider-marketing-digital
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Videos y canal

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `lider-marketing-digital` | Opus | Líder | 1 |
| `estratega-contenido` | Opus | Diseño | 2 |
| `guionista` | Sonnet | Escritura de contenido | 3 |
| `revisor-guion` | Opus | Solo lectura | 4 |
| `productor-video` | Sonnet | Producción | 5 |
| `revisor-video` | Sonnet | Solo lectura | 6 |
| `publicador-promotor` | Sonnet | Publicación con aprobación | 8 |
| `analista-rendimiento` | Sonnet | Solo lectura | 9 |

## 2. Entrada

Un libro aprobado (por el arnés del proyecto) y, si existe, el último informe del Analista.

## 3. Loop principal

1. **Encargo de la serie.** El Líder abre la serie del libro aprobado.
2. **Plan.** El Estratega escribe `plan-serie.md`: ángulos de necesidad real y objetivo de cada video, distintos entre sí, usando lo que aprendió el Analista.
3. **Guion.** El Guionista escribe `guion.md`: conversación de 1 a 3 minutos con gancho, problema, avance y la presentación abierta del libro.
4. **Revisión del guion.** El Revisor de guion escribe `reporte-guion.md`.
5. **Producción.** El Productor arma el video y la miniatura con herramientas del catálogo, y escribe `produccion.md`.
6. **Revisión del video.** El Revisor de video escribe `reporte-video.md`.
7. **Aprobación de Juanse** del video, con título, descripción y horario.
8. **Publicación y promoción.** El Publicador programa el video con el enlace al libro y el aviso de promoción, y prepara la promoción orgánica. El primer video lo sube Juanse a mano.
9. **Análisis.** El Analista escribe `informe-rendimiento.md`, que entra al paso 2 de la siguiente serie.

## 4. Paralelo

No hay dentro de un video. Varias series pueden correr una tras otra; el aprendizaje pasa de una a la siguiente por el informe del Analista.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Guion | Revisor de guion | Guionista | 3 vueltas | El Líder escala a Juanse |
| Video | Revisor de video | Productor de video | 3 vueltas | El Líder escala a Juanse |

## 6. Aprobación

Juanse ve el video, el título, la descripción con el enlace y el aviso, y el horario. Nada se publica sin esta aprobación. Si rechaza, vuelve al guion o a la producción con su motivo.

## 7. Salida

El video publicado, su promoción y el informe de rendimiento.

## 8. Topes

40.000 tokens por llamada; 560.000 por video: (8 agentes + 6) × 40.000. Máximo 3 vueltas por loop.

---
Historial: 0.1.0 (2026-11-06) borrador inicial, desde el flujo aprobado por Juanse.
