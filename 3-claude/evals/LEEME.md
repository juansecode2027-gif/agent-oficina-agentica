# Evals

Aquí vive lo que permite **medir si la oficina mejora**: el historial de corridas y, más adelante, los casos de prueba y los experimentos
(E00–E05 del documento «Indicadores Evals»). Los indicadores y la teoría están en `Documentación/Evals/`; esta carpeta guarda los datos.

| Carpeta | Qué tiene | Estado |
|---|---|---|
| `historial/` | Un resumen limpio por corrida, versionado en Git | ✅ se escribe solo al terminar cada corrida |
| [`casos/`](casos/LEEME.md) | Casos de prueba por piso: el examen fijo de cada departamento (decisión A69) | ◐ 7 escritos sin correr (Frontend, AI Engineering) y 2 pendientes (Backend) |
| [`repos-de-prueba/`](repos-de-prueba/LEEME.md) | Los repositorios ficticios que sirven de punto de partida a los casos, y el script que los convierte en repositorios de Git (decisión A70) | ◐ Frontend listo (f01, f02, f03); AI Engineering y Backend por construir |
| `experimentos/` | Resultados de experimentos | ❌ aún no existe (candidato en `DECISIONES.md`) |
