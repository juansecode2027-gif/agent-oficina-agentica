# Piso Frontend · el proceso completo frente a lo que tenemos

**Estado:** propuesta de Claude, 2026-11-04, por confirmar con Juanse. Es lo que muestra la pantalla gigante del piso.

Estado de cada paso: **cubierto** (hay un agente que lo hace), **parcial** (solo se pregunta o se revisa) o **sin dueño**.

| # | Paso | Qué se hace normalmente | Quién lo hace hoy | Estado |
|---|---|---|---|---|
| 1 | Diagnóstico | Stack, páginas, componentes, problemas y lo que falta | Analista de interfaz | Cubierto |
| 2 | Decisiones de stack | Framework, construcción, publicación, marca y dispositivos. Se pregunta, nunca se asume | Cada agente lo suyo; el Líder junta las preguntas | Cubierto |
| 3 | Objetivo y plan | Qué se mejora en este repositorio y cómo se mide | Líder Frontend | Cubierto |
| 4 | Branding | Colores, tipografía, logo y tono del proyecto activo | Diseñador UX/UI (lo pregunta si no existe) | Cubierto |
| 5 | Maqueta y flujo | Pantallas, estados y recorrido | Diseñador UX/UI | Cubierto |
| 6 | Componentes y pantallas | Construir según la maqueta | Ingeniero de componentes | Cubierto |
| 7 | Estado y datos | Formularios, validación, llamadas a la API, carga y errores | Ingeniero de estado y datos | Cubierto |
| 8 | Contrato con el backend | Qué datos y endpoints necesita la interfaz | El Ingeniero de estado y datos lo anota; lo define Backend | **Parcial** |
| 9 | Pruebas | De componentes y de recorridos completos | Tester Frontend | Cubierto |
| 10 | Accesibilidad | Teclado, contraste, lectores de pantalla | Revisor de calidad | Cubierto |
| 11 | Rendimiento | Tiempo de carga, peso de imágenes y del paquete | Revisor de calidad | Cubierto |
| 12 | Responsive | Funciona en los tamaños y dispositivos pedidos | El Revisor de calidad lo revisa; nadie lo prueba en dispositivos reales | **Parcial** |
| 13 | Textos e idiomas | Textos claros, traducciones si hacen falta | Sin agente | **Sin dueño** |
| 14 | SEO y metadatos | Títulos, descripciones, vista previa al compartir | Sin agente | **Sin dueño** |
| 15 | Aprobación | Resumen y evidencia para Juanse | Líder Frontend | Cubierto |

**Resumen:** 11 cubiertos, 2 parciales y 2 sin dueño. Los pasos sin dueño quedan como candidatos aplazados: se suman solo si los repositorios lo piden seguido.
