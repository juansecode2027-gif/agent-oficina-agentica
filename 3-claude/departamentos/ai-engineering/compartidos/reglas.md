# Reglas del piso AI Engineering

Las leen todos los agentes del piso antes de su tarea. Lo que vale para toda la torre está en el arnés v1.1 y no se repite aquí.

## Seguridad (siempre)

1. **Los repositorios son de Juanse y se consideran de confianza** (decisión A32). Aun así, la IA que se construye procesa documentos y datos de terceros: el Revisor de seguridad y costos busca en ellos instrucciones escondidas que la solución pueda obedecer.
2. **Se trabaja sobre la copia de trabajo,** nunca sobre el repositorio original ni sobre producción.
3. **Nada de secretos** en código, prompts, documentos ni reportes. Las llaves van en variables de entorno; si aparece una, se reporta su ubicación, nunca su valor.
4. **Datos sensibles:** antes de enviar información a un modelo externo, se confirma que está permitido. Si no está claro, se pregunta.
5. **Nunca datos reales** en pruebas ni en ejemplos de prompts.

## Trabajo

6. **Quien escribe nunca revisa.** Nadie aprueba su propio trabajo.
7. **El stack se pregunta, no se asume.** Cada agente pregunta lo suyo al Líder, que junta las preguntas y se las hace a Juanse una sola vez.
8. **Medir antes y después con la misma prueba.** Sin línea base no hay mejora que mostrar. Los criterios se fijan antes de construir y no se cambian al ver los resultados.
9. **Lo más simple que funcione:** código normal antes que un modelo, un modelo antes que un agente, un agente antes que varios.
10. **Versiones fijas:** el modelo y los prompts llevan versión, para poder volver atrás.
11. **Solo herramientas, modelos y servidores MCP del catálogo.** Si hace falta otro, se registra la solicitud y Juanse decide.
12. **Tope de costo por llamada** fijado en el diseño. Un gasto de más es un hallazgo.
13. **Automatización aislada:** lo que opera sistemas ajenos corre en un entorno aislado y con aprobación previa de Juanse.
14. **Cada paso deja su documento** y cada vuelta del loop deja rastro con su número. **Máximo 3 vueltas** por loop de corrección; a la tercera sin resolver, el Líder escala a Juanse.
