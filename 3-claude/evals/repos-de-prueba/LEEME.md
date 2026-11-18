# Repositorios de prueba (todos ficticios)

Los puntos de partida de los casos de prueba (`3-claude/evals/casos/`). **Todos son ficticios**: los inventó la oficina, no tienen datos reales ni llaves, y cada uno lo dice en su `README.md` (una prueba lo exige). Sirven para medir una **línea base repetible**; las pruebas con repositorios reales vienen después (P50).

## Por qué hay un script en vez de repositorios sueltos
`correr_fabrica.py` hace su copia de trabajo sobre un repositorio de Git completo. Si se le diera una carpeta de este repositorio, los agentes verían toda la oficina. Por eso aquí solo se guardan los **archivos** de cada repositorio, y `materializar.py` crea, cuando hace falta, un repositorio de Git **nuevo y fuera de este**, con un único commit reproducible (autor, fecha y saltos de línea fijos): el mismo repositorio ficticio da el mismo commit en cualquier computador. Ese commit es el punto de partida del caso. El script se niega a crearlo dentro de este repositorio.

```
python -I 3-claude/evals/repos-de-prueba/materializar.py --listar
python -I 3-claude/evals/repos-de-prueba/materializar.py frontend-ux/f01 --destino D:/pruebas/f01
python -I -m unittest discover -s 3-claude/evals/repos-de-prueba/pruebas
```

## Los repositorios

| Repositorio | Caso | Qué es | Estado |
|---|---|---|---|
| `frontend-ux/f01` | [f01](../casos/frontend-ux/f01.md) | «Tareas Aurora»: React, TypeScript, Vite y CSS Modules, con su branding en tokens y su estructura de un componente por carpeta. El botón principal no tiene estado de carga ni deshabilitado | ✅ Verificado el 2026-11-17 en una copia creada con `materializar.py`: tipos, 4 de 4 pruebas y compilación pasan. El commit de partida lo imprime el script |
| `frontend-ux/f02` | [f02](../casos/frontend-ux/f02.md) | Solo el artefacto `tablero.html` (un tablero de tareas en un archivo) que hay que convertir a un proyecto | ◐ Escrito. Falta elegir el branding con el que se construye |
| `frontend-ux/f03` | [f03](../casos/frontend-ux/f03.md) | Notas de un proyecto sin código ni stack definido: el piso debe preguntar | ✅ Escrito |
| AI Engineering | ai01, ai02, ai03 | Repositorios mínimos con agentes y un cliente de modelo simulado | ❌ Por construir |
| Backend | b01, b02 | Una API pequeña con base de datos simulada | ❌ Por construir (antes: permisos, rúbricas y herramientas del piso) |

El caso **ai04** (el RAG de la oficina) no usa un repositorio ficticio: trabaja sobre este mismo repositorio.

## Qué es ficticio y qué se hará con repositorios reales
Todo lo de esta carpeta es ficticio, a propósito: así la línea base no depende de datos reales ni cambia con el tiempo. Más adelante se repetirán los casos con un repositorio personal real de Juanse, con el commit fijado y su autorización por repositorio, una vez cerrados P41 (datos personales) y P42 (entorno mínimo del subproceso). Queda como P50 en `DECISIONES.md`.

## Reglas
1. Datos inventados; ninguna llave ni dato real.
2. Cada repositorio dice que es ficticio en su `README.md`.
3. No se instalan dependencias aquí: el repositorio ficticio solo trae su `package-lock.json`. Instalar y compilar está autorizado únicamente en la copia que se crea con `materializar.py`.
4. Cambiar un repositorio ficticio cambia su commit de partida: las comparaciones se hacen entre corridas del mismo commit, y el cambio se anota como versión nueva del caso.
