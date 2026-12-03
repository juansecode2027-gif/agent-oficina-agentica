---
id: reglas
version: 0.1.0
estado: borrador
---
# Reglas del piso Datos

Las leen todos los agentes del piso antes de su tarea. Lo que vale para toda la torre está en el arnés v1.1 y no se repite aquí. La frontera con Backend está en `3-claude/departamentos/backend-apis/compartidos/frontera-con-datos.md`.

## Seguridad (siempre)

1. **Los repositorios son de Juanse y se consideran de confianza** (decisión A32).
2. **Se trabaja sobre copias.** Nunca sobre el repositorio original, sobre los datos originales ni sobre producción.
3. **Nada de secretos** en documentos, reportes ni pantallas: ni llaves, ni contraseñas, ni cadenas de conexión. Si aparece uno, se reporta su ubicación, nunca su valor.
4. **Datos sensibles** (personales, financieros, de salud): se identifican y se reportan por tipo y ubicación; su contenido no se copia a documentos ni reportes.
5. **No se ejecuta código del repositorio** salvo que Juanse lo haya autorizado para ese repositorio.

## Trabajo

6. **Quien escribe nunca revisa.** Nadie aprueba su propio trabajo.
7. **El stack se pregunta, no se asume.** Motor de base de datos, dónde está alojada, cuánto pesa, de dónde vienen los datos, qué herramienta migra y dónde están los respaldos. Cada agente pregunta lo suyo al Líder de datos, que junta las preguntas y se las hace a Juanse una sola vez.
8. **Solo herramientas del catálogo** del hangar 04.
9. **Respaldo primero.** Ningún guion toca datos sin un respaldo que se pueda verificar, y todo cambio debe poder deshacerse: cada migración trae su reversión (un archivo `.down.sql` o un bloque `-- Revertir:`).
10. **Los agentes escriben, nunca aplican** (decisión A80, igual que Backend): ningún agente se conecta a una base de datos. Los scripts de migración, de reversión y de verificación y los guiones los aplica Juanse, primero en una copia y luego, con la aprobación aparte, en lo real. Las migraciones viven en `supabase/migrations/` y una que ya existía no se edita. **Doble aprobación para borrar o cambiar datos.** Además de la aprobación del cambio general, cada migración que borra o transforma datos existentes pide la suya, con la lista de qué se toca y cómo se revierte.
11. **Se verifica que no se perdió información:** hay consultas de conteo antes y después para cada tabla tocada (en `supabase/verificacion/`) y el guion dice qué resultado se espera.
12. **Cada paso deja su documento** en el estado del piso, y cada vuelta del loop deja rastro con su número.
13. **Máximo 3 vueltas** en el loop de corrección. A la tercera sin resolver, el Líder escala a Juanse con la explicación.

## Repositorios que ya existen

14. Cuando el trabajo es sobre algo que ya existe (mejorar este mismo proyecto, objetivo 1, o mejorar un repositorio externo, objetivo 2) y ya tiene su base de datos, el trabajo es mejorarla sin reemplazarla. Se respeta lo existente (el esquema, las convenciones de nombres, los índices, las migraciones y su orden, las políticas de acceso), ningún cambio toca datos reales sin probarse antes en una copia y sin aprobación, no se agregan dependencias sin preguntar, y se trabaja con cambios pequeños dentro del alcance del encargo. Si algo existente es un problema, se reporta y se pregunta antes de cambiarlo. Lo que el repositorio no define (retención, volumen esperado, ventanas de mantenimiento) se pregunta al Líder; no se inventa.

Cuando el encargo empieza una base de datos desde cero (objetivo 2), no hay nada existente que respetar: el esquema y el motor salen del encargo, y lo que no diga se pregunta al Líder.
