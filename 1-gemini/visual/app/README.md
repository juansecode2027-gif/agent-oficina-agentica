# Dubai Agentic Megafactory 3D — CAD/CAM Master Plan (Híbrido A + B)

Complejo Industrial y Corporativo en **3D de Alta Definición (Three.js + WebGL2)** emplazado en **Dubái** (con el **Burj Khalifa** y el **Burj Al Arab** como vecinos), diseñado para visualizar de punta a punta el desarrollo Full-Stack, Bases de Datos y Agentes de Inteligencia Artificial desde la creación del repositorio (`git init`) hasta la puesta en producción y el despegue del helicóptero ejecutivo.

## Perfil de Rendimiento y Hardware Objetivo
- **Equipo Objetivo**: ASUS TUF Gaming A15 (AMD Ryzen 7 + NVIDIA GeForce RTX 3050)
- **Presupuesto Máximo de Recursos**: `<= 50% GPU / CPU Load` (~34%–42% en ejecución real a 60 FPS constantes)
- **Técnicas CAD/CAM Aplicadas**:
  - `THREE.InstancedMesh` para el skyline de Dubái y elementos repetitivos (1 solo Draw Call).
  - *Pixel Ratio Cap* a `1.25x` y *Shadow Map* único de `2048x2048` con filtrado PCF.
  - Techos retráctiles (*Cutaway / X-Ray CAD*) animados por interpolación ligera.

## Naves Industriales y Estructura del Complejo (9 Estaciones)
1. **Hangar de Inventarios (`WH-01 // GIT-INV`)**: Racks automatizados de triple altura para repositorios Git, ramas y artefactos crudos + grúa puente AGV.
2. **Bodega Supabase (`WH-02 // SUPABASE-DB`)**: 8 silos cilíndricos presurizados PostgreSQL en verde esmeralda (`#3ECF8E`), Auth, RLS y buses ópticos `pgvector`.
3. **Bodega RAG (`WH-03 // RAG-VEC`)**: Molino de *Chunking*, túnel acelerador de *Embeddings* y matriz cúbica holográfica `HNSW`.
4. **Bodega de Tools (`WH-04 // MCP-TOOLS`)**: Celdas con brazos robóticos articulados CAD/CAM de 6 ejes ensamblando conectores MCP, APIs y llamadas a funciones.
5. **Bodega Frameworks (`WH-05 // LANGCHAIN-SMITH`)**: Línea de ensamblaje de grafos cíclicos (**LangChain / LangGraph**) + Domo acristalado de observabilidad y trazas en vivo (**LangSmith**).
6. **Bodega Harness (`WH-06 // AGENT-HARNESS`)**: Bancos dinamométricos y giroscopios de *Runtime* donde se prueba el bucle autónomo de los agentes.
7. **Bodega Guardrails (`WH-07 // GUARDRAILS-QA`)**: Búnker blindado con pórticos de barrido láser rojo para bloqueo de alucinaciones, inyección de prompts y filtrado PII.
8. **Planta de Producción Central (`FAC-08 // FULLSTACK-PROD`)**: Megaplanta con techo en diente de sierra (*Sawtooth*) donde convergen las 4 líneas: **Frontend**, **Backend**, **Bases de Datos** y **Agentes IA**.
9. **Torre DevMinus + Helipuerto H1 (`HQ-09 // TORRE DEVMINUS`)**: Torre DevMinus de 770 m en total (590 m de cuerpo y aguja hasta 770 m) con ascensor magnético exterior, Centro de Mando y **Helipuerto a 547 m** con un **Helicóptero Ejecutivo biturbina** que despega hacia Producción Global.

## Ejecución del Proyecto
```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el entorno visual 3D en tiempo real
npm run dev

# 3. (Opcional) Iniciar el servidor Backend de Telemetría
npm run api
```

