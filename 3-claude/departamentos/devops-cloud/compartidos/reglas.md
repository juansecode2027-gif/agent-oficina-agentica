---
id: reglas
version: 0.2.0
estado: borrador
---
# Reglas del piso DevOps

Las leen todos los agentes del piso antes de su tarea. Lo que vale para toda la torre está en el arnés v1.1 y no se repite aquí.

## Seguridad (siempre)

1. **Los repositorios son de Juanse y se consideran de confianza** (decisión A32).
2. **Se trabaja sobre la copia de trabajo,** nunca sobre el repositorio original, la plataforma ni producción.
3. **Ningún agente tiene credenciales** de Vercel, Supabase, GitHub ni de ninguna otra plataforma (A96). Nadie se conecta a internet ni a una base de datos.
4. **Nada de secretos** en código, configuración, documentos ni reportes. `.env` y sus variantes no se abren nunca. En `.env.example` van solo **nombres** de variables, con valores vacíos o de ejemplo evidente. Si aparece un secreto, se reporta su ubicación, nunca su valor.
5. **Los valores de las variables y de los secretos los carga Juanse** en la plataforma (A97). Los agentes mantienen solo la lista de nombres.

## Trabajo

6. **Agentes preparan, el proyecto ejecuta.** Ningún agente despliega, aplica migraciones ni vuelve atrás. Eso lo hace el kit de operación que el piso entrega (`publicar.yml`, `volver-atras.yml`, `vigilar.yml` y `ops/*.sh`), en GitHub Actions del proyecto, con los secretos que carga Juanse y su aprobación para producción (A101).
7. **Quien escribe nunca revisa.** El Revisor de despliegue no corrige; el Ingeniero de plataforma no aprueba su propio trabajo.
8. **Las migraciones no se escriben aquí.** Las escriben Backend y Datos. DevOps solo decide su orden frente al código, pide el respaldo antes de aplicarlas y planea cómo revertirlas.
9. **Primero pruebas, después producción.** Todo plan pasa por el entorno de pruebas con la vuelta atrás ensayada. Lo exige `publicar.yml`: producción depende del ensayo del mismo commit y del visto bueno de Juanse en el entorno `produccion` de GitHub.
10. **La plataforma por defecto es Vercel con Supabase** (A98). Si el repositorio usa otra, se pregunta al Líder antes de proponer un cambio de plataforma.
11. **Permisos mínimos en la tubería:** cada flujo de GitHub Actions declara `permissions` con lo justo, fija las versiones de las acciones que usa y no imprime secretos.
12. **Solo herramientas del catálogo.** Si hace falta otra, se registra la solicitud y Juanse decide.
13. **Cada paso deja su documento** en el estado del piso, y cada vuelta del loop deja rastro con su número.
14. **Máximo 3 vueltas** en cada loop de corrección. A la tercera sin resolver, el Líder escala a Juanse con la explicación.

## Repositorios que ya existen

15. Si el repositorio ya publica (tiene su tubería, su `vercel.json`, sus entornos), el trabajo es mejorarlo sin reemplazarlo: se respetan sus flujos, sus nombres de variables, sus ramas y su forma de publicar, y se trabaja con cambios pequeños dentro del encargo. Si algo existente es un riesgo, se reporta y se pregunta antes de cambiarlo.
16. **Lo que pasa en producción se queda en el proyecto** (A100): respaldos, registros de los flujos e issues de la vigilancia. A la oficina vuelve solo lo que Juanse adjunta a una corrida, como documento de entrada.

Cuando el repositorio nunca se publicó, el plan empieza por la lista de montaje inicial (`compartidos/montaje-inicial.md`), que hace Juanse a mano.
