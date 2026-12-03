# Plantilla de un departamento

Este es el molde. Para crear un piso nuevo se copia esta estructura y se llena; no se inventan secciones nuevas ni se cambian de orden, así los 54 agentes se leen igual.

```
<id-departamento>/
├── LEEME.md            Qué hace el piso, equipo, de dónde recibe y a quién entrega
├── proceso.md          Pasos del departamento y su estado (lo que muestra la pantalla gigante)
├── orquestaciones/     Un archivo por orquestación  →  plantilla: orquestacion.md
├── agentes/            Un archivo por agente        →  plantilla: agente.md
└── compartidos/
    └── reglas.md       Lo que leen todos los agentes del piso (con encabezado `id: reglas`, `version: x.y.z`, `estado`: no llega al agente, A91; igual cualquier otro documento de `compartidos/`, con su nombre como `id`)
```

## Reglas para llenarla

1. **Nombres por función, nunca por número:** `lider-frontend.md`, no `agente-1.md`. El `id` del encabezado es el nombre del archivo sin `.md` y no cambia una vez fijado.
2. **Un agente vive en un solo archivo,** aunque participe en varias orquestaciones. La orquestación lo nombra por su `id`; no se copia el perfil.
3. **Lo que se repite va en `compartidos/reglas.md`,** no en cada perfil. Lo que vale para todos los pisos ya está en el arnés (`Documentación/Planeación del proyecto/v1.1_2026-11-03_arnes-compartido-oficina-devminus.md`) y no se repite aquí.
4. **El modelo es un parámetro del perfil:** `opus` para líderes, arquitectos y el revisor de seguridad; `sonnet` para quienes escriben y quienes revisan; `haiku` para tareas mecánicas.
5. **Tope por defecto:** 40.000 tokens por llamada a un agente. Tope por trabajo de un piso: (agentes del piso + 6) × 40.000. Costos propone ajustes y Juanse aprueba.
6. **Estado `borrador`** hasta que Juanse apruebe el perfil; entonces `aprobado` y versión `1.0.0`. Cada cambio posterior sube la versión y se anota en el historial al pie del archivo.
7. **Nada de secretos** en estos archivos: ni llaves, ni contraseñas, ni datos de clientes.
8. **Trazas encendidas desde el primer agente:** toda orquestación nueva corre con su registro de trazas y declara su oficina y su orquestación (decisión A37). No existe una orquestación sin traza.
9. **Permisos por rol antes de correr con agentes reales:** el piso necesita su `3-claude/arnes/permisos-por-rol/<piso>.json` (herramientas, rutas y paquetes de cada agente). Sin él, el ejecutor se niega a correr (`faltan permisos por rol`) y el lanzador avisa que el piso no está listo. Los pisos nuevos se construyen con sus permisos escritos y validados por `permisos.py`, no después. Hoy los tienen AI Engineering y Frontend; faltan Backend, Datos, Marketing digital y Recepción.
10. **Manejo de errores:** hoy un paso que falla (tiempo agotado, Claude Code caído, tope de turnos) termina la corrida como `fallida` y se retoma a mano con `correr_fabrica.py --reanudar <corrida>` (A68), sin repetir lo ya hecho. **No hay reintento automático** (P37, aplazado): al diseñar el arnés de un piso con integraciones externas, declarar qué errores son del entorno y cuáles del agente.
