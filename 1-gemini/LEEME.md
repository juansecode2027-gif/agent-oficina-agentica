# 1-gemini — todo lo que se hace desde Gemini

**Aquí trabaja solo Gemini (Antigravity). Claude no edita en esta carpeta.**

## Qué va aquí

Solo la capa visual de la oficina: la torre, el entorno, los pisos, los personajes, la interfaz y las animaciones. Vive en `visual/`.

Cuando se sumen agentes de Gemini (candidato aplazado, ver `DECISIONES.md`), tendrán su propia carpeta aquí al lado: `agentes-gemini/`.

## Qué no va aquí

- Lógica de agentes, loops, cola, permisos ni memoria. Eso es de `3-claude/`.
- Cambios al contrato. Si hace falta un evento nuevo, se pide primero y se agrega en `2-contrato/` con aprobación de los dueños.

## Cómo se conecta con el resto

La parte visual **solo recibe datos y los dibuja**. Nunca decide qué pasa.

- La estructura (pisos, departamentos, puestos) sale de `2-contrato/estructura-edificio.json`. Los pisos no se escriben a mano en el dibujo.
- Los identificadores son por función (`ai-engineering`), no por número (`piso-03`).
- Los eventos llegan por la librería de `2-contrato/cliente/`. Mientras la lógica real no exista, se usa la versión simulada con los datos de `2-contrato/datos-ejemplo/`.

## Reglas de trabajo

- Empezar con **un solo piso** y datos de ejemplo.
- Guardar cada entrega como versión en `visual/versiones/`, con copia del original antes de reemplazar.
- Rama de trabajo: `gemini/<tema>`. Commits con la etiqueta `[gemini]`.
- Las reglas completas están en `reglas/gemini.md` (carpeta protegida).
- Las decisiones visuales ya tomadas están en `Documentación/Planeación del proyecto/`, secciones 6.4 y 6.9 de la planeación v1.9.
