# Prompt para Gemini: dos diseños para la oficina de Frontend (lujo de Dubái y minimalista)

> Redactado por Claude el 2026-11-17 a pedido de Juanse. Solo visual: no cambia el contrato ni los datos de la oficina.

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta la captura de la oficina de Frontend tal como está hoy (`?concept=oficina-frontend`), para que Gemini vea la distribución que se conserva.
2. Pega todo lo que está dentro del bloque.
3. Cuando elijas un diseño, se lo dices a Gemini y él lo deja como predeterminado.

## Prompt

~~~~markdown
# Oficina de Frontend: dos propuestas de diseño para escoger (lujo de Dubái y minimalista)

## Qué te pido
Crea **dos diseños completamente distintos** de la oficina de Frontend (`?concept=oficina-frontend`) para que Juanse escoja uno. Cada diseño es una **variante seleccionable** de la misma oficina:
- `?concept=oficina-frontend&diseno=lujo`
- `?concept=oficina-frontend&diseno=minimal`

Deja también **un artefacto de revisión por diseño**, con sus capturas y un recorrido corto, para compararlos lado a lado. Mientras Juanse no elija, la oficina sin `&diseno=` se queda como está hoy.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime cuál recomiendas y por qué.

## Lo que se conserva (igual en los dos diseños)
- **La misma distribución:** los 7 escritorios de los agentes en sus mismas posiciones y zonas, el puesto de Juanse al centro, el Líder, la pantalla gigante, el panel de agentes y los servidores. Cambia el diseño, no la ubicación de los espacios.
- **Todo lo que funciona:** las etiquetas de los agentes, los monitores, la barra superior, la barra inferior (Entregable, Arnés, Orquestación, Bucle, Repositorio, Métricas…), la barra lateral, el flujo de pasos y los modos Mediodía, Atardecer dorado y Noche.
- **Los datos de la oficina** (`frontend_ux_data.js`): no se tocan.
- **Las otras oficinas** (`oficina-ai`, `oficina-backend`): se ven exactamente igual que antes. Haz los cambios en el tema de Frontend (`frontend_ux_theme.js` o un módulo de decoración propio de esta oficina), nunca en lo que comparten las tres.

## Lo que llevan los dos diseños
1. **Un pequeño acuario**, con peces animados de bajo costo y agua y vidrio que se vean bien sin hundir el rendimiento.
2. **Un ventanal con vista al Burj Khalifa** y al skyline de Dubái, que cambie con la hora del día: de día con cielo claro, al atardecer dorado y de noche con las luces de la ciudad encendidas.
3. **Calidad HD aprovechando la tarjeta gráfica:** materiales físicos (PBR), sombras suaves, mapeo de tonos y antialiasing, con la resolución de pantalla de la máquina (hasta 2×).
4. **Piso, escritorios, paredes, iluminación y decoración nuevos.** Nada debe verse como la oficina de AI Engineering.
5. **Colores distintos entre los dos diseños.**

## Diseño 1 · «Lujo de Dubái» (`&diseno=lujo`)
- **Acabados en oro:** marcos, patas, bordes y detalles en dorado (metal pulido con reflejos, no amarillo plano).
- **Escritorios de cuero fino**, con cubierta de cuero y costuras visibles, sobre madera oscura.
- **Un tapete de lujo** bajo la zona central de Juanse, con patrón geométrico de inspiración árabe.
- **Piso de mármol** con vetas y juntas en dorado.
- **Paleta:** negro, mármol claro, oro y un acento profundo (por ejemplo, esmeralda o azul noche).
- **Luz cálida:** lámparas colgantes y luz indirecta en paredes y techo.

## Diseño 2 · «Minimalista» (`&diseno=minimal`)
- **Líneas limpias y pocos objetos:** cada cosa tiene un lugar y nada sobra.
- **Una buena combinación de colores:** una base clara y cálida con dos o tres colores que combinen (por ejemplo, blanco hueso, verde salvia, terracota y madera clara). Explica la paleta que elijas.
- **Escritorios de madera clara** con superficies mate y sin adornos.
- **Piso continuo y mate** (microcemento o madera clara).
- **Luz natural:** el ventanal manda; de noche, luz suave y uniforme.

## Corrige de paso (restos de AI Engineering en esta oficina)
- La pantalla gigante dice «DEVMINUS · AI ENGINEERING · PANTALLA DE ENTREGABLE Y PROCESO» y el letrero de la derecha dice «AI ENGINEERING». Deben decir **Frontend & UX**.
- La píldora de arriba dice «Pasos 14–15 de 17». Frontend tiene **12 pasos** (ver `3-claude/arnes/grafo/frontend-ux.json`). Que la cuenta salga de los datos de la oficina, no escrita a mano.

## Recursos y licencias
- Prefiere **geometría y texturas generadas por código.** Si usas un modelo 3D, una textura o un HDRI externo, que sea de licencia libre (por ejemplo, CC0) y deja anotado de dónde salió.
- Nada de logos ni marcas registradas.

## Rendimiento (medido, no a ojo)
- Mide los **cuadros por segundo** en la máquina de Juanse, en los dos diseños y a las tres horas del día. Meta: fluido, de 50 a 60 cuadros por segundo.
- Reutiliza geometrías y materiales (instancias) y no subas el número de llamadas de dibujo sin necesidad.
- Libera la memoria de la escena (texturas y geometrías) al cambiar de oficina o de diseño.

## Calidad
- `npm run build` sin errores y la consola limpia.
- `oficina-ai` y `oficina-backend` iguales que antes (captura antes y después).
- Las etiquetas de los agentes se leen sobre los dos fondos.

## Entrega
1. **Los dos artefactos de revisión**, con capturas de cada diseño a mediodía, al atardecer y de noche, y un recorrido corto.
2. **Una tabla:** diseño, cuadros por segundo a cada hora, llamadas de dibujo y peso de las texturas.
3. **La paleta** de cada diseño, con sus colores.
4. **Los archivos que tocaste** y de dónde salió cada recurso externo, si usaste alguno.
5. **Cuál recomiendas y por qué**, y lo que cambiarías.
~~~~
