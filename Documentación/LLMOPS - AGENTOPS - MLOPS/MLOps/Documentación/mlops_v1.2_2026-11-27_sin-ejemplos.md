# MLOps

Qué es, cuándo se usa, sus indicadores, las 20 prácticas para entrenar, publicar y mantener modelos propios, y las herramientas para el entrenamiento

**Copia sin ejemplos ni anexo** del artefacto «MLOps» v1.2 (https://claude.ai/artifact/AfnJ3oaJ9KpMkoGFSGyiVK, versión 1795807638-a61e), hecha el 2026-11-27. Es referencia: no describe lo construido en la oficina.

Versión 1.2 2026-11-27

## 1. Introducción y cómo leer este documento

Este documento define **MLOps**: qué es, cuándo se usa y cuándo no, en qué indicadores se basa, las prácticas para entrenar, publicar y mantener modelos propios, y las herramientas necesarias para el entrenamiento. Está escrito con palabras simples y con el término técnico al lado, con la misma estructura que los documentos «Buenas prácticas de LLMOps» y «AgentOps».

Cada práctica lleva:
- **Herramientas** del indicador, como etiquetas que llevan a la explicación de cada una en la sección 6.
- **Término técnico** entre paréntesis después del nombre, por ejemplo `(Data versioning)`.
- **Prioridad:** Obligatoria 8 prácticas, Recomendada 8 y Según el proyecto 4.
- **Por qué**, **dónde se guarda** y **memoria**, como en los otros documentos.
- **Indicador:** su nombre técnico, la *medición*, la *regla inicial* y la *decisión*.
- **Cómo se implementa:** 5 pasos: capturar el dato, calcular el indicador, fijar el umbral, conectar la decisión y comprobar que funciona.
- **Si sale mal, dónde optimizar:** la capa del ciclo a la que hay que ir y qué cambiar.

Los umbrales son iniciales y se calibran con la línea base de cada modelo. Los nombres de herramientas, funciones y servicios conviene confirmarlos en su documentación oficial antes de implementar.

## 2. Qué es MLOps y cuándo se usa

**Definición:** MLOps es el conjunto de prácticas para llevar a producción y mantener modelos de aprendizaje automático que tú mismo entrenas con tus datos. Cuida todo el ciclo: datos → entrenamiento → evaluación → registro → despliegue → monitoreo → reentrenamiento.

La diferencia clave: en LLMOps y AgentOps usas un modelo ajeno por API (Claude, GPT) y controlas el prompt, las herramientas y el arnés. En MLOps **el modelo es tuyo**: si los datos cambian, el modelo envejece y hay que reentrenarlo.

| Disciplina | Qué cuida | Pregunta que responde |
|---|---|---|
| **MLOps** | Modelos que tú entrenas | ¿El modelo sigue acertando con datos nuevos? |
| **LLMOps** | Aplicaciones con un modelo de lenguaje | ¿Las respuestas son buenas, seguras y económicas? |
| **AgentOps** | Agentes que deciden y actúan | ¿Qué hizo el agente, por qué, y tenía permiso? |

**Las etapas del ciclo:**
1. **Datos** (data management): recolección, limpieza, versionado y validación de calidad.
2. **Características** (feature engineering): las variables que alimentan el modelo.
3. **Entrenamiento** (training): experimentos registrados con sus parámetros y resultados.
4. **Evaluación** (evaluation): métricas contra un conjunto de prueba y comparación con el modelo actual.
5. **Registro** (model registry): cada versión del modelo con sus datos, código, métricas y ficha.
6. **Despliegue** (serving): servir el modelo por API o en lote.
7. **Monitoreo** (monitoring): deriva de datos, caída de precisión, latencia y costo.
8. **Reentrenamiento** (continuous training): manual o automático cuando el monitoreo lo indica.

### 2.1 Cuándo es necesario y cuándo no

| Situación | ¿Necesitas MLOps? | Por qué |
|---|---|---|
| Usas modelos por API con prompts, RAG o agentes | **No**: basta LLMOps y AgentOps | El modelo no es tuyo; no lo entrenas ni lo reentrenas. |
| Usas un modelo ya hecho sin reentrenarlo | **Poco**: solo monitoreo | Vigilas desempeño y latencia, pero no hay ciclo de entrenamiento. |
| Entrenas un modelo propio (clasificar, predecir, detectar anomalías, visión) | **Sí** | Los datos cambian y el modelo envejece. |
| Haces *fine-tuning* de un LLM con datos propios | **Sí**, junto con LLMOps | Versionas datos de ajuste, registras experimentos y comparas versiones del modelo ajustado. |
| El modelo toma decisiones importantes con datos que cambian (precios, temporadas, usuarios) | **Sí, completo** | Monitoreo y reentrenamiento son obligatorios. |

**En proyectos con modelos por API:** en la mayoría de proyectos (agentes con modelos por API), MLOps hoy no aplica o aplica muy poco. Este documento queda listo para el primer proyecto que entrene un modelo propio.

## 3. Práctica e indicador: en qué se diferencian

| | Buena práctica | Indicador | Optimización |
|---|---|---|---|
| **Qué es** | La regla: lo que se debe hacer | El número que dice si la regla se cumple | Lo que se toca cuando el número sale mal |
| **Término técnico** | *Practice* / control | *Metric* / KPI | *Remediation* |
| **Cómo se ve** | Se cumple o no | Cambia con el tiempo y tiene un umbral | Una capa del ciclo |

**Regla para leer el documento:** práctica = *qué hacer*; indicador = *cómo sabes que funciona*; optimización = *qué tocar cuando no funciona*.

La diferencia con AgentOps: en MLOps el indicador puede **disparar el reentrenamiento**. Si la deriva o la caída de precisión superan el umbral, el pipeline reentrena y compara con el modelo actual antes de publicar.

## 4. Indicadores: la base de la construcción

Cada práctica se construye sobre un indicador. Todos siguen la misma lógica: una **medición**, una **regla** y una **decisión** (bloquear, advertir, permitir o reentrenar). Los grupos son los mismos que los de las prácticas; haz clic en un grupo para ir a sus prácticas.

| Grupo | Indicadores | Prácticas |
|---|---|---|
| **Datos** | `Dataset lineage coverage`, `Data quality pass rate`, `Train-test overlap rate`, `Inter-annotator agreement (Cohen's kappa)` | 1, 2, 3, 4 |
| **Entrenamiento y experimentos** | `Experiment tracking coverage`, `Reproduction delta`, `Lift over baseline`, `Generalization gap` | 5, 6, 7, 8 |
| **Evaluación y registro** | `Primary metric vs threshold`, `Worst-slice performance gap`, `Registry coverage`, `Challenger delta` | 9, 10, 11, 12 |
| **Despliegue y servicio** | `Training pipeline success rate`, `Training-serving skew`, `p95 inference latency / cost per 1k predictions`, `Rollback time` | 13, 14, 15, 16 |
| **Monitoreo y reentrenamiento** | `Population Stability Index (PSI)`, `Live accuracy`, `Model staleness`, `Human override rate` | 17, 18, 19, 20 |

## 5. Las 20 prácticas de MLOps

Cada práctica lleva su término técnico, prioridad, razón, dónde se guarda, memoria, indicador, cómo se implementa y dónde optimizar.

### 5.1 Datos
1. Obligatoria **Versiona los datos de entrenamiento** `(Data versioning)` Cada modelo sabe con qué versión exacta de datos se entrenó.

**Por qué:** Sin la versión de los datos no puedes reproducir ni explicar un modelo: es lo que te deja ciego.

**Dónde se guarda:** 📍 Repositorio (DVC) 📍 Almacenamiento (S3 o GCS) Los archivos viven en el almacenamiento y el repositorio guarda su huella con DVC.

**Memoria:** 🧠 Semántica 🧠 Episódica Qué es y por qué → semántica. Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Dataset lineage coverage` (cobertura de linaje de datos). *Medición* → % de modelos registrados con versión de datos asociada; *regla inicial* → 100 %; *decisión* → bloquear la promoción del modelo.

**Herramientas para este indicador:** 🛠️ DVC / lakeFS 🛠️ S3 / Supabase

**Cómo se implementa** `Dataset lineage coverage`
   1. **Capturar el dato:** Inicializa DVC en el repositorio y conecta el almacenamiento remoto.
   2. **Calcular el indicador:** % = modelos del registro con versión de datos ÷ modelos registrados × 100.
   3. **Fijar el umbral:** 100 %: un modelo sin linaje no se puede auditar.
   4. **Conectar la decisión:** El pipeline rechaza registrar un modelo sin ese campo.
   5. **Comprobar que funciona:** Intenta registrar un modelo sin versión de datos y confirma que se rechaza.

**Si sale mal, dónde optimizar:** 🔧 Datos 🔧 Registro de modelos Asocia la versión de datos (hash de DVC) a cada ejecución de entrenamiento y exige ese campo para registrar el modelo.
2. Obligatoria **Valida la calidad de los datos antes de entrenar** `(Data validation)` Esquema, nulos, rangos y duplicados se revisan de forma automática.

**Por qué:** Datos malos producen modelos malos que parecen buenos: el error se descubre tarde y caro.

**Dónde se guarda:** 📍 Código (repositorio) 📍 Pipeline CI/CD Reglas de validación (Pandera o Great Expectations) que corren en el pipeline.

**Memoria:** 🧠 Semántica 🧠 Procedimental Qué es y por qué → semántica. Cómo se ejecuta o se aplica → procedimental.

**Indicador:** `Data quality pass rate` (tasa de datos que pasan la validación). *Medición* → % de reglas de calidad que pasan en cada lote; *regla inicial* → 100 % de las críticas; ≥ 95 % del resto; *decisión* → bloquear el entrenamiento si falla una crítica.

**Herramientas para este indicador:** 🛠️ Pandera / Great Expectations

**Cómo se implementa** `Data quality pass rate`
   1. **Capturar el dato:** Escribe las reglas de esquema, nulos, rangos y duplicados.
   2. **Calcular el indicador:** % = reglas aprobadas ÷ reglas evaluadas, separando críticas del resto.
   3. **Fijar el umbral:** Críticas 100 %; resto según la línea base.
   4. **Conectar la decisión:** El paso de validación detiene el pipeline antes de entrenar.
   5. **Comprobar que funciona:** Mete un lote con nulos en una columna crítica y confirma que se detiene.

**Si sale mal, dónde optimizar:** 🔧 Datos 🔧 Pipeline Corrige la fuente de datos o la transformación que introduce el error, y agrega la regla que lo habría detectado.
3. Obligatoria **Separa entrenamiento, validación y prueba sin fugas** `(Data leakage prevention)` Ningún dato de prueba ni información del futuro entra al entrenamiento.

**Por qué:** Una fuga hace que el modelo parezca excelente en pruebas y falle en producción.

**Dónde se guarda:** 📍 Código (repositorio) Función de división de datos y pruebas automáticas de fuga.

**Memoria:** 🧠 Semántica 🧠 Procedimental Qué es y por qué → semántica. Cómo se ejecuta o se aplica → procedimental.

**Indicador:** `Train-test overlap rate` (solapamiento entre entrenamiento y prueba). *Medición* → % de registros de prueba que también aparecen en entrenamiento; *regla inicial* → 0 %; *decisión* → bloquear el entrenamiento.

**Herramientas para este indicador:** 🛠️ Pandera / Great Expectations

**Cómo se implementa** `Train-test overlap rate`
   1. **Capturar el dato:** Define la división: por fecha, por grupo o estratificada.
   2. **Calcular el indicador:** % = registros de prueba con identificador presente en entrenamiento ÷ registros de prueba.
   3. **Fijar el umbral:** 0 %.
   4. **Conectar la decisión:** Una prueba automática bloquea el entrenamiento si encuentra solapamiento.
   5. **Comprobar que funciona:** Duplica a propósito registros en ambos conjuntos y confirma que la prueba falla.

**Si sale mal, dónde optimizar:** 🔧 Datos 🔧 Código de entrenamiento Divide por tiempo o por grupo (no al azar) y elimina variables que no existirían en el momento de predecir.
4. Según el proyecto **Etiquetado consistente y revisado** `(Labeling quality)` Guía de etiquetado escrita y revisión cruzada entre personas.

**Por qué:** Si dos personas etiquetan distinto, el modelo aprende ruido. Aplica cuando las etiquetas las ponen personas.

**Dónde se guarda:** 📍 Herramienta de etiquetado 📍 Documentación del equipo Label Studio o Argilla, con la guía escrita.

**Memoria:** 🧠 Semántica 🧠 Episódica Qué es y por qué → semántica. Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Inter-annotator agreement (Cohen's kappa)` (acuerdo entre etiquetadores). *Medición* → Acuerdo entre dos personas sobre una muestra común (kappa de 0 a 1); *regla inicial* → ≥ 0,8; *decisión* → advertir y revisar la guía.

**Herramientas para este indicador:** 🛠️ Label Studio / Argilla

**Cómo se implementa** `Inter-annotator agreement (Cohen's kappa)`
   1. **Capturar el dato:** Escribe la guía y elige una muestra común para dos personas.
   2. **Calcular el indicador:** Calcula kappa de Cohen sobre esa muestra.
   3. **Fijar el umbral:** ≥ 0,8 (acuerdo alto).
   4. **Conectar la decisión:** Si baja, se advierte y se revisa la guía antes de seguir.
   5. **Comprobar que funciona:** Etiqueta con una guía ambigua y confirma que el acuerdo baja.

**Si sale mal, dónde optimizar:** 🔧 Etiquetado 🔧 Documentación Aclara la guía de etiquetado con ejemplos de los casos en desacuerdo y vuelve a etiquetar esa muestra.

### 5.2 Entrenamiento y experimentos
5. Obligatoria **Registra cada experimento** `(Experiment tracking)` Parámetros, versión de datos, código, métricas y artefactos de cada entrenamiento.

**Por qué:** Sin registro no sabes qué cambio produjo qué resultado, ni puedes volver al mejor modelo.

**Dónde se guarda:** 📍 Seguimiento de experimentos (MLflow o W&B) Servidor de MLflow o proyecto de Weights & Biases.

**Memoria:** 🧠 Episódica Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Experiment tracking coverage` (cobertura de registro de experimentos). *Medición* → % de entrenamientos con parámetros, datos, código y métricas registrados; *regla inicial* → 100 %; *decisión* → advertir.

**Herramientas para este indicador:** 🛠️ MLflow Tracking / W&B

**Cómo se implementa** `Experiment tracking coverage`
   1. **Capturar el dato:** Instala MLflow o W&B y activa el registro automático en el script.
   2. **Calcular el indicador:** % = ejecuciones con los cuatro campos ÷ ejecuciones totales.
   3. **Fijar el umbral:** 100 %.
   4. **Conectar la decisión:** Si falta un campo, se advierte y la ejecución no puede promoverse.
   5. **Comprobar que funciona:** Entrena sin pasar la versión de datos y confirma que queda marcado.

**Si sale mal, dónde optimizar:** 🔧 Código de entrenamiento Envuelve el script de entrenamiento con el registro automático y exige el commit de código y la versión de datos.
6. Recomendada **Entrenamiento reproducible** `(Reproducibility)` Semilla fija, entorno fijado (uv, Docker) y mismo código y datos.

**Por qué:** Si al reentrenar con lo mismo sale otro resultado, no puedes saber si un cambio mejoró o fue azar.

**Dónde se guarda:** 📍 Repositorio 📍 Docker Archivo de bloqueo de dependencias, imagen Docker y semilla en la configuración.

**Memoria:** 🧠 Procedimental Cómo se ejecuta o se aplica → procedimental.

**Indicador:** `Reproduction delta` (diferencia al reproducir). *Medición* → Diferencia en la métrica principal al reentrenar con la misma configuración; *regla inicial* → ≤ 1 punto; *decisión* → advertir.

**Herramientas para este indicador:** 🛠️ uv y Docker 🛠️ DVC / lakeFS 🛠️ Feast 🛠️ MLflow Tracking / W&B

**Cómo se implementa** `Reproduction delta`
   1. **Capturar el dato:** Fija la semilla y bloquea dependencias (uv.lock) dentro de una imagen Docker.
   2. **Calcular el indicador:** Reentrena con la misma configuración y resta las métricas.
   3. **Fijar el umbral:** ≤ 1 punto.
   4. **Conectar la decisión:** Si la diferencia es mayor, se advierte antes de comparar modelos.
   5. **Comprobar que funciona:** Quita la semilla y confirma que la diferencia crece.

**Si sale mal, dónde optimizar:** 🔧 Código de entrenamiento 🔧 Serving / infraestructura Fija semillas en todas las librerías, congela dependencias y entrena dentro de la imagen Docker.
7. Recomendada **Empieza con un modelo base simple** `(Baseline model)` Una regla o modelo sencillo contra el cual comparar.

**Por qué:** Si un modelo complejo no supera a uno simple, no vale su costo ni su mantenimiento.

**Dónde se guarda:** 📍 Seguimiento de experimentos Experimento de línea base registrado.

**Memoria:** 🧠 Semántica 🧠 Episódica Qué es y por qué → semántica. Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Lift over baseline` (mejora sobre la línea base). *Medición* → Diferencia entre la métrica del modelo y la del modelo base; *regla inicial* → Mejora mínima acordada (por ejemplo +5 puntos); *decisión* → no promover si no la supera.

**Herramientas para este indicador:** 🛠️ Python (scikit-learn, XGBoost, PyTorch) 🛠️ Optuna 🛠️ MLflow Tracking / W&B

**Cómo se implementa** `Lift over baseline`
   1. **Capturar el dato:** Entrena una línea base (regla, regresión logística).
   2. **Calcular el indicador:** Mejora = métrica del modelo − métrica de la base.
   3. **Fijar el umbral:** Mejora mínima acordada con el negocio.
   4. **Conectar la decisión:** El pipeline no promueve un modelo que no la supere.
   5. **Comprobar que funciona:** Compara un modelo complejo mal ajustado y confirma que no se promueve.

**Si sale mal, dónde optimizar:** 🔧 Modelo / arquitectura 🔧 Características Antes de complicar el modelo, mejora las características o los datos; si no hay mejora, quédate con el simple.
8. Según el proyecto **Controla el sobreajuste** `(Overfitting control / hyperparameter tuning)` Ajuste sistemático de hiperparámetros con validación cruzada.

**Por qué:** Un modelo que memoriza el entrenamiento falla con datos nuevos. Aplica cuando hay ajuste de hiperparámetros.

**Dónde se guarda:** 📍 Código (repositorio) 📍 Seguimiento de experimentos Búsqueda con Optuna registrada en MLflow.

**Memoria:** 🧠 Episódica 🧠 Procedimental Mediciones y ejecuciones con fecha → episódica. Cómo se ejecuta o se aplica → procedimental.

**Indicador:** `Generalization gap` (brecha de generalización). *Medición* → Diferencia entre la métrica en entrenamiento y en validación; *regla inicial* → ≤ 5 puntos; *decisión* → advertir.

**Herramientas para este indicador:** 🛠️ Python (scikit-learn, XGBoost, PyTorch) 🛠️ Hugging Face + LoRA 🛠️ Optuna

**Cómo se implementa** `Generalization gap`
   1. **Capturar el dato:** Define el espacio de búsqueda y la validación cruzada (Optuna).
   2. **Calcular el indicador:** Brecha = métrica de entrenamiento − métrica de validación.
   3. **Fijar el umbral:** ≤ 5 puntos.
   4. **Conectar la decisión:** Se advierte si la brecha supera el umbral.
   5. **Comprobar que funciona:** Entrena sin regularización y confirma que la brecha crece.

**Si sale mal, dónde optimizar:** 🔧 Hiperparámetros 🔧 Datos Aumenta la regularización, reduce la complejidad o consigue más datos; vuelve a buscar hiperparámetros.

### 5.3 Evaluación y registro
9. Obligatoria **Métrica principal alineada al negocio, con umbral** `(Model evaluation)` Una métrica elegida con el negocio (F1, MAE…) y un mínimo para publicar.

**Por qué:** Una métrica equivocada optimiza lo que no importa. Sin umbral, se publica cualquier cosa.

**Dónde se guarda:** 📍 Pipeline CI/CD 📍 Seguimiento de experimentos Paso de evaluación sobre el conjunto de prueba.

**Memoria:** 🧠 Semántica 🧠 Episódica Qué es y por qué → semántica. Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Primary metric vs threshold` (métrica principal frente al umbral). *Medición* → Métrica principal en el conjunto de prueba; *regla inicial* → Umbral acordado con el negocio; *decisión* → bloquear la promoción si no lo alcanza.

**Herramientas para este indicador:** 🛠️ Python (scikit-learn, XGBoost, PyTorch) 🛠️ Hugging Face + LoRA 🛠️ Optuna

**Cómo se implementa** `Primary metric vs threshold`
   1. **Capturar el dato:** Elige la métrica con el negocio y escribe el umbral.
   2. **Calcular el indicador:** Calcula la métrica sobre el conjunto de prueba fijo.
   3. **Fijar el umbral:** Umbral acordado (por ejemplo F1 ≥ 0,80).
   4. **Conectar la decisión:** El pipeline bloquea la promoción si no se alcanza.
   5. **Comprobar que funciona:** Entrena con datos reducidos y confirma que se bloquea.

**Si sale mal, dónde optimizar:** 🔧 Datos 🔧 Características 🔧 Modelo / arquitectura Revisa primero los datos y las características; luego el modelo. Si el umbral era irreal, recalíbralo con el negocio por escrito.
10. Recomendada **Evalúa por segmentos** `(Slice-based evaluation)` Métricas por grupo: origen, categoría, canal.

**Por qué:** Un buen promedio puede esconder un grupo donde el modelo falla gravemente.

**Dónde se guarda:** 📍 Pipeline CI/CD Reporte de evaluación por segmentos.

**Memoria:** 🧠 Episódica Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Worst-slice performance gap` (brecha del peor segmento). *Medición* → Diferencia entre la métrica global y la del peor segmento; *regla inicial* → ≤ 10 puntos; *decisión* → advertir.

**Herramientas para este indicador:** 🛠️ Python (scikit-learn, XGBoost, PyTorch)

**Cómo se implementa** `Worst-slice performance gap`
   1. **Capturar el dato:** Define los segmentos que importan al negocio.
   2. **Calcular el indicador:** Brecha = métrica global − métrica del peor segmento.
   3. **Fijar el umbral:** ≤ 10 puntos.
   4. **Conectar la decisión:** Se advierte y se reporta el segmento.
   5. **Comprobar que funciona:** Quita casi todos los datos de un segmento y confirma la alerta.

**Si sale mal, dónde optimizar:** 🔧 Datos 🔧 Características Consigue más datos del segmento débil o agrega características que lo describan.
11. Obligatoria **Registro de modelos con etapas y ficha** `(Model registry + model card)` Cada versión con su ficha: datos, métricas, uso previsto y límites.

**Por qué:** Sin registro no se sabe qué modelo está en producción ni cómo volver al anterior.

**Dónde se guarda:** 📍 Registro de modelos (MLflow) Model Registry con etapas o alias (staging, production).

**Memoria:** 🧠 Semántica 🧠 Episódica Qué es y por qué → semántica. Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Registry coverage` (cobertura del registro). *Medición* → % de modelos en producción registrados con ficha completa; *regla inicial* → 100 %; *decisión* → bloquear el despliegue.

**Herramientas para este indicador:** 🛠️ MLflow Model Registry 🛠️ DVC / lakeFS

**Cómo se implementa** `Registry coverage`
   1. **Capturar el dato:** Activa el registro de modelos y define las etapas o alias.
   2. **Calcular el indicador:** % = modelos en producción con ficha completa ÷ modelos en producción.
   3. **Fijar el umbral:** 100 %.
   4. **Conectar la decisión:** El despliegue solo toma modelos del registro con ficha.
   5. **Comprobar que funciona:** Intenta desplegar un archivo suelto y confirma que se rechaza.

**Si sale mal, dónde optimizar:** 🔧 Registro de modelos 🔧 Documentación Registra el modelo con su ficha antes de desplegar; el despliegue solo acepta modelos del registro.
12. Recomendada **Compara contra el modelo actual antes de publicar** `(Champion / challenger)` El modelo nuevo debe superar al que está en producción.

**Por qué:** Publicar un modelo «nuevo» que es peor que el actual es una regresión.

**Dónde se guarda:** 📍 Pipeline CI/CD 📍 Registro de modelos Comparación automática en el mismo conjunto de prueba.

**Memoria:** 🧠 Episódica Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Challenger delta` (diferencia contra el campeón). *Medición* → Métrica del modelo nuevo − métrica del modelo en producción; *regla inicial* → ≥ 0 (o mejora mínima); *decisión* → no promover si es negativa.

**Herramientas para este indicador:** 🛠️ MLflow Model Registry 🛠️ Orquestador + GitHub Actions

**Cómo se implementa** `Challenger delta`
   1. **Capturar el dato:** Toma el campeón del registro y el retador recién entrenado.
   2. **Calcular el indicador:** Diferencia de la métrica sobre el mismo conjunto de prueba.
   3. **Fijar el umbral:** ≥ 0.
   4. **Conectar la decisión:** El pipeline solo promueve si el retador gana.
   5. **Comprobar que funciona:** Entrena un retador peor y confirma que no se promueve.

**Si sale mal, dónde optimizar:** 🔧 Registro de modelos 🔧 Pipeline Mantén el campeón y analiza por qué el retador es peor (datos, características, fuga).

### 5.4 Despliegue y servicio
13. Recomendada **Pipeline automatizado de entrenamiento y despliegue** `(Continuous training and delivery (CT/CD))` Datos → validación → entrenamiento → evaluación → registro → despliegue, sin pasos manuales.

**Por qué:** Los pasos manuales se olvidan y no se repiten igual.

**Dónde se guarda:** 📍 Orquestador (Prefect, Airflow) 📍 Pipeline CI/CD Flujo del orquestador más GitHub Actions.

**Memoria:** 🧠 Procedimental Cómo se ejecuta o se aplica → procedimental.

**Indicador:** `Training pipeline success rate` (tasa de éxito del pipeline). *Medición* → % de ejecuciones del pipeline que terminan sin error; *regla inicial* → ≥ 95 %; *decisión* → advertir.

**Herramientas para este indicador:** 🛠️ Orquestador + GitHub Actions 🛠️ uv y Docker 🛠️ Cómputo en la nube

**Cómo se implementa** `Training pipeline success rate`
   1. **Capturar el dato:** Define el flujo en el orquestador con cada etapa como tarea.
   2. **Calcular el indicador:** % = ejecuciones exitosas ÷ ejecuciones totales.
   3. **Fijar el umbral:** ≥ 95 %.
   4. **Conectar la decisión:** Se advierte y se notifica el paso fallido.
   5. **Comprobar que funciona:** Rompe una dependencia y confirma la notificación.

**Si sale mal, dónde optimizar:** 🔧 Pipeline Revisa el paso que más falla (suele ser datos o dependencias) y agrega reintentos o validación previa.
14. Obligatoria **Mismas transformaciones en entrenamiento y producción** `(Training-serving skew prevention)` Un solo código de preparación de datos para entrenar y para predecir.

**Por qué:** Si se prepara distinto, el modelo recibe en producción datos que nunca vio.

**Dónde se guarda:** 📍 Código (repositorio) 📍 Feature store (opcional) Transformaciones compartidas (pipeline de scikit-learn o feature store).

**Memoria:** 🧠 Procedimental Cómo se ejecuta o se aplica → procedimental.

**Indicador:** `Training-serving skew` (diferencia entre entrenamiento y producción). *Medición* → Diferencia de distribución de cada característica entre entrenamiento y producción; *regla inicial* → Sin diferencias significativas; *decisión* → bloquear el despliegue si es grande.

**Herramientas para este indicador:** 🛠️ Feast 🛠️ uv y Docker 🛠️ Pandera / Great Expectations 🛠️ FastAPI / BentoML / vLLM

**Cómo se implementa** `Training-serving skew`
   1. **Capturar el dato:** Empaqueta preprocesamiento y modelo en un solo objeto.
   2. **Calcular el indicador:** Compara la distribución de cada característica en entrenamiento y en producción.
   3. **Fijar el umbral:** Sin diferencias relevantes.
   4. **Conectar la decisión:** Se bloquea el despliegue si la diferencia es grande.
   5. **Comprobar que funciona:** Cambia una unidad (pesos a miles) en producción y confirma la alerta.

**Si sale mal, dónde optimizar:** 🔧 Características 🔧 Serving / infraestructura Empaqueta las transformaciones junto con el modelo o usa un feature store; nunca las reescribas en el servicio.
15. Recomendada **Latencia y costo de inferencia** `(Inference SLO)` Tiempo de respuesta y costo por predicción dentro de lo acordado.

**Por qué:** Un modelo preciso pero lento o caro no sirve en producción.

**Dónde se guarda:** 📍 Serving / infraestructura 📍 Monitoreo Métricas del servicio (Prometheus y Grafana).

**Memoria:** 🧠 Episódica Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `p95 inference latency / cost per 1k predictions` (latencia y costo de inferencia). *Medición* → Tiempo p95 por predicción y costo por mil predicciones; *regla inicial* → Tope acordado por servicio; *decisión* → alertar.

**Herramientas para este indicador:** 🛠️ FastAPI / BentoML / vLLM 🛠️ Prometheus + Grafana 🛠️ Hugging Face + LoRA

**Cómo se implementa** `p95 inference latency / cost per 1k predictions`
   1. **Capturar el dato:** Expón métricas de tiempo y conteo en el servicio.
   2. **Calcular el indicador:** p95 de latencia y costo de infraestructura ÷ predicciones × 1000.
   3. **Fijar el umbral:** Tope acordado.
   4. **Conectar la decisión:** Alerta si se supera.
   5. **Comprobar que funciona:** Envía carga alta en staging y confirma la alerta.

**Si sale mal, dónde optimizar:** 🔧 Serving / infraestructura 🔧 Modelo / arquitectura Usa procesamiento por lotes, un modelo más pequeño o cuantizado, o más réplicas.
16. Según el proyecto **Despliegue gradual y reversión** `(Shadow / canary deployment)` El modelo nuevo corre primero en sombra o con poco tráfico.

**Por qué:** Limita el daño si el modelo falla con datos reales. Aplica con tráfico suficiente.

**Dónde se guarda:** 📍 Serving / infraestructura 📍 Registro de modelos Rutas de tráfico y alias del registro.

**Memoria:** 🧠 Procedimental Cómo se ejecuta o se aplica → procedimental.

**Indicador:** `Rollback time` (tiempo de reversión). *Medición* → Minutos para volver al modelo anterior; *regla inicial* → ≤ 15 min; *decisión* → advertir.

**Herramientas para este indicador:** 🛠️ FastAPI / BentoML / vLLM 🛠️ MLflow Model Registry 🛠️ Prometheus + Grafana

**Cómo se implementa** `Rollback time`
   1. **Capturar el dato:** Despliega el modelo por alias del registro.
   2. **Calcular el indicador:** Mide el tiempo desde la orden de reversión hasta servir el modelo anterior.
   3. **Fijar el umbral:** ≤ 15 minutos.
   4. **Conectar la decisión:** Se advierte si la reversión tarda más.
   5. **Comprobar que funciona:** Ensaya una reversión en staging y cronométrala.

**Si sale mal, dónde optimizar:** 🔧 Serving / infraestructura 🔧 Registro de modelos Despliega por alias del registro para que revertir sea cambiar el alias.

### 5.5 Monitoreo y reentrenamiento
17. Obligatoria **Monitorea la deriva de los datos** `(Data drift monitoring)` Compara los datos que llegan con los de entrenamiento.

**Por qué:** Cuando el mundo cambia, el modelo envejece sin avisar.

**Dónde se guarda:** 📍 Monitoreo (Evidently) Reporte de deriva programado.

**Memoria:** 🧠 Episódica Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Population Stability Index (PSI)` (índice de estabilidad de la población). *Medición* → PSI de las características principales frente al entrenamiento; *regla inicial* → < 0,1 estable; 0,1–0,25 vigilar; *decisión* → alertar y evaluar reentrenamiento si ≥ 0,25.

**Herramientas para este indicador:** 🛠️ Evidently 🛠️ S3 / Supabase

**Cómo se implementa** `Population Stability Index (PSI)`
   1. **Capturar el dato:** Guarda una muestra de referencia de entrenamiento y registra las entradas de producción.
   2. **Calcular el indicador:** Calcula el PSI por característica (Evidently).
   3. **Fijar el umbral:** < 0,1 estable; ≥ 0,25 deriva fuerte.
   4. **Conectar la decisión:** Alerta y abre la evaluación de reentrenamiento.
   5. **Comprobar que funciona:** Inyecta datos de otra distribución y confirma la alerta.

**Si sale mal, dónde optimizar:** 🔧 Monitoreo 🔧 Datos Investiga qué cambió en los datos y reentrena con datos recientes si la precisión también bajó.
18. Recomendada **Monitorea el desempeño real** `(Performance monitoring (concept drift))` Compara predicciones con el resultado real cuando llega.

**Por qué:** La deriva de datos avisa; la caída de precisión confirma que el modelo ya no sirve.

**Dónde se guarda:** 📍 Monitoreo 📍 Base de datos Unión de predicciones con resultados reales.

**Memoria:** 🧠 Episódica Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Live accuracy` (precisión en producción). *Medición* → Métrica principal calculada con las etiquetas reales que llegan después; *regla inicial* → No más de 5 puntos bajo la de prueba; *decisión* → disparar reentrenamiento.

**Herramientas para este indicador:** 🛠️ Evidently 🛠️ S3 / Supabase

**Cómo se implementa** `Live accuracy`
   1. **Capturar el dato:** Guarda cada predicción con su identificador.
   2. **Calcular el indicador:** Une con el resultado real cuando llega y calcula la métrica.
   3. **Fijar el umbral:** No más de 5 puntos bajo la métrica de prueba.
   4. **Conectar la decisión:** Dispara el pipeline de reentrenamiento.
   5. **Comprobar que funciona:** Simula resultados reales opuestos y confirma el disparo.

**Si sale mal, dónde optimizar:** 🔧 Monitoreo 🔧 Datos Reentrena con los datos y etiquetas recientes y compáralo con el campeón.
19. Recomendada **Reentrenamiento con disparadores** `(Continuous training)` Reentrenar por calendario o cuando la deriva o la precisión lo pidan.

**Por qué:** Un modelo que nunca se reentrena se vuelve obsoleto.

**Dónde se guarda:** 📍 Orquestador Programación y disparadores del orquestador.

**Memoria:** 🧠 Procedimental Cómo se ejecuta o se aplica → procedimental.

**Indicador:** `Model staleness` (antigüedad del modelo). *Medición* → Días desde el último entrenamiento del modelo en producción; *regla inicial* → ≤ periodo acordado (por ejemplo 90 días); *decisión* → advertir.

**Herramientas para este indicador:** 🛠️ Orquestador + GitHub Actions 🛠️ Cómputo en la nube 🛠️ Evidently

**Cómo se implementa** `Model staleness`
   1. **Capturar el dato:** Define el calendario y los disparadores en el orquestador.
   2. **Calcular el indicador:** Días = hoy − fecha de entrenamiento del modelo en producción.
   3. **Fijar el umbral:** Periodo acordado.
   4. **Conectar la decisión:** Se advierte al superarlo.
   5. **Comprobar que funciona:** Adelanta la fecha en pruebas y confirma la alerta.

**Si sale mal, dónde optimizar:** 🔧 Pipeline 🔧 Datos Programa el reentrenamiento y conecta los disparadores de deriva y desempeño.
20. Según el proyecto **Retroalimentación humana** `(Human feedback loop)` Las correcciones de las personas vuelven como datos etiquetados.

**Por qué:** Cuando las personas corrigen mucho al modelo, es señal de que falla. Aplica si hay revisión humana.

**Dónde se guarda:** 📍 Aplicación 📍 Herramienta de etiquetado Registro de correcciones y su paso al etiquetado.

**Memoria:** 🧠 Episódica Mediciones y ejecuciones con fecha → episódica.

**Indicador:** `Human override rate` (tasa de corrección humana). *Medición* → % de predicciones que una persona cambia; *regla inicial* → ≤ 10 %; *decisión* → advertir.

**Herramientas para este indicador:** 🛠️ Label Studio / Argilla

**Cómo se implementa** `Human override rate`
   1. **Capturar el dato:** Registra cada corrección con la predicción original.
   2. **Calcular el indicador:** % = predicciones corregidas ÷ predicciones revisadas.
   3. **Fijar el umbral:** ≤ 10 %.
   4. **Conectar la decisión:** Se advierte y se envían las correcciones al etiquetado.
   5. **Comprobar que funciona:** Corrige varias en pruebas y confirma que llegan al etiquetado.

**Si sale mal, dónde optimizar:** 🔧 Etiquetado 🔧 Monitoreo Analiza las correcciones, pásalas al conjunto etiquetado y reentrena.

## 6. Herramientas

Las 16 herramientas para construir el ciclo de MLOps, con énfasis en el entrenamiento. No hacen falta todas: cada una dice cuándo se usa.

### 6.1 Cómo leer esta sección

Cada herramienta tiene una tarea concreta en el ciclo. Están **numeradas en el orden en que se usan**: la preparación primero y la vigilancia al final. Cada una explica qué hace en palabras simples, cómo funciona en términos técnicos, cuándo se usa y qué indicadores construye.

**Cómo leer las etiquetas:**
- Directo la herramienta produce el número del indicador o lo calcula.
- Indirecto la herramienta no calcula el número, pero influye en él o deja el dato que otra herramienta necesita.
- 5 · Experiment tracking coverage es el número de la práctica y el nombre técnico de su indicador. Al tocarla, lleva a esa práctica en la sección 5.

Desde la versión 1.2, cada indicador de la sección 5 y del mapa de la sección 8 muestra sus herramientas como etiquetas ( 🛠️ DVC / lakeFS verde si la herramienta lo construye o calcula, 🛠️ uv y Docker naranja si solo lo afecta). Al tocar una etiqueta, llega a la explicación de esa herramienta aquí.

Ninguna herramienta cubre todo. MLflow es la que más abarca (registro de experimentos y de modelos), pero no versiona datos, no valida, no entrena ni vigila la deriva.

### 6.2 Preparación del proyecto
1. **uv y Docker** `(Reproducible environment / containerization)`

**Qué hace, en palabras simples:** Es como empacar el proyecto en una caja cerrada con todo lo que necesita, para que funcione igual en un portátil, en otro equipo o en un servidor.

**Cómo funciona (técnico):** uv fija las versiones exactas de las librerías de Python (archivo de bloqueo); Docker crea una imagen con el sistema, las librerías y el código.

**Cuándo se usa:** Siempre

**Indicadores que construye o afecta:**
   - Directo 6 · Reproduction delta Si el entorno es idéntico, repetir el entrenamiento da el mismo resultado.
   - Indirecto 13 · Training pipeline success rate El pipeline falla menos cuando cada paso corre en la misma imagen.
   - Indirecto 14 · Training-serving skew Entrenar y servir con la misma imagen evita diferencias de librerías.

2. **S3, Google Cloud Storage, Postgres o Supabase** `(Object storage / prediction store)`

**Qué hace, en palabras simples:** Es la bodega: guarda los datos, los modelos y cada predicción junto con lo que pasó en la realidad.

**Cómo funciona (técnico):** Almacenamiento de objetos para archivos grandes y una base de datos para registrar predicciones y resultados reales (ground truth).

**Cuándo se usa:** Siempre

**Indicadores que construye o afecta:**
   - Indirecto 1 · Dataset lineage coverage DVC guarda aquí las versiones de los datos.
   - Indirecto 17 · Population Stability Index (PSI) Sin las entradas de producción guardadas no hay con qué comparar la deriva.
   - Indirecto 18 · Live accuracy Sin el resultado real junto a cada predicción no se puede medir si el modelo acierta.

### 6.3 Datos
3. **DVC o lakeFS** `(Data versioning)`

**Qué hace, en palabras simples:** Es el historial de cambios de los datos, como el de un documento: sabes qué versión de datos usó cada modelo y puedes volver a ella.

**Cómo funciona (técnico):** Guarda una huella (hash) de cada versión de los datos en Git y el archivo real en el almacenamiento.

**Cuándo se usa:** Siempre

**Indicadores que construye o afecta:**
   - Directo 1 · Dataset lineage coverage Es la herramienta que deja el linaje: cada modelo queda ligado a su versión de datos.
   - Indirecto 6 · Reproduction delta Para reproducir un entrenamiento hay que recuperar exactamente los mismos datos.
   - Indirecto 11 · Registry coverage La ficha del modelo en el registro apunta a esta versión de datos.

4. **Pandera o Great Expectations** `(Data validation)`

**Qué hace, en palabras simples:** Es el control de calidad en la puerta: revisa los datos antes de entrenar y para el proceso si algo viene mal.

**Cómo funciona (técnico):** Define reglas de esquema, nulos, rangos y duplicados, y las ejecuta como prueba automática en el pipeline.

**Cuándo se usa:** Siempre

**Indicadores que construye o afecta:**
   - Directo 2 · Data quality pass rate Cada regla que pasa o falla es el dato con el que se calcula la tasa.
   - Directo 3 · Train-test overlap rate Con una regla «ningún registro en entrenamiento y prueba a la vez» mide el solapamiento.
   - Indirecto 14 · Training-serving skew Las mismas reglas aplicadas en producción detectan datos distintos a los de entrenamiento.

5. **Label Studio o Argilla** `(Data labeling / annotation)`

**Qué hace, en palabras simples:** Es la mesa de trabajo donde las personas ponen la respuesta correcta a cada ejemplo, siguiendo una guía común.

**Cómo funciona (técnico):** Plataforma de anotación que asigna ejemplos a varios etiquetadores y exporta sus etiquetas para comparar acuerdos.

**Cuándo se usa:** Si las etiquetas las ponen personas

**Indicadores que construye o afecta:**
   - Directo 4 · Inter-annotator agreement (Cohen's kappa) Al tener dos personas etiquetando lo mismo, permite calcular el acuerdo (kappa).
   - Directo 20 · Human override rate Registra cuando una persona corrige al modelo, que es lo que cuenta este indicador.

### 6.4 Entrenamiento
6. **Python con pandas, scikit-learn, XGBoost o PyTorch** `(Model training)`

**Qué hace, en palabras simples:** Es el taller donde se construye el modelo: se preparan los datos y el modelo aprende de los ejemplos.

**Cómo funciona (técnico):** Librerías de modelado: scikit-learn y XGBoost para modelos tabulares de negocio, PyTorch para redes neuronales.

**Cuándo se usa:** Siempre

**Indicadores que construye o afecta:**
   - Directo 7 · Lift over baseline Aquí se entrena el modelo simple y el mejorado, y se calcula cuánto mejora uno sobre otro.
   - Directo 8 · Generalization gap Calcula el desempeño en entrenamiento y en validación, cuya diferencia es la brecha.
   - Directo 9 · Primary metric vs threshold Calcula la métrica principal sobre el conjunto de prueba.
   - Directo 10 · Worst-slice performance gap Calcula la métrica por segmento para encontrar el peor.

7. **Hugging Face Transformers con PEFT (LoRA)** `(Fine-tuning)`

**Qué hace, en palabras simples:** Es la forma de enseñarle a un modelo de lenguaje ya existente a hablar como se necesita, sin entrenarlo desde cero.

**Cómo funciona (técnico):** Ajuste fino eficiente: LoRA entrena solo unas capas pequeñas añadidas al modelo base, con poco cómputo.

**Cuándo se usa:** Solo si se ajusta un LLM

**Indicadores que construye o afecta:**
   - Directo 8 · Generalization gap Mide la pérdida en entrenamiento y validación del modelo ajustado.
   - Directo 9 · Primary metric vs threshold Evalúa el modelo ajustado contra el umbral acordado.
   - Indirecto 15 · p95 inference latency / cost per 1k predictions El tamaño del modelo elegido cambia la latencia y el costo al servirlo.

8. **Feast** `(Feature store)`

**Qué hace, en palabras simples:** Es un recetario compartido: las variables se calculan una sola vez y se usan igual al entrenar y al responder en producción.

**Cómo funciona (técnico):** Almacén de características con una vista para entrenamiento (offline) y otra para inferencia (online).

**Cuándo se usa:** Solo con muchas características compartidas

**Indicadores que construye o afecta:**
   - Directo 14 · Training-serving skew Al usar la misma definición en los dos lados, elimina la diferencia entre entrenamiento y producción.
   - Indirecto 6 · Reproduction delta Las características quedan versionadas y se pueden recalcular igual.

9. **Optuna** `(Hyperparameter optimization)`

**Qué hace, en palabras simples:** Es un buscador ordenado: prueba muchas configuraciones del modelo y se queda con la que mejor generaliza.

**Cómo funciona (técnico):** Búsqueda bayesiana de hiperparámetros con poda de pruebas malas.

**Cuándo se usa:** Recomendado

**Indicadores que construye o afecta:**
   - Directo 8 · Generalization gap Elige la configuración que reduce la diferencia entre entrenamiento y validación.
   - Indirecto 7 · Lift over baseline Una mejor configuración sube la mejora sobre la línea base.
   - Indirecto 9 · Primary metric vs threshold Una mejor configuración acerca la métrica al umbral.

10. **Cómputo en la nube (Modal, RunPod, SageMaker, Vertex AI, Azure ML)** `(Training compute)`

**Qué hace, en palabras simples:** Es alquilar una máquina potente por horas cuando el portátil no alcanza para entrenar.

**Cómo funciona (técnico):** GPU o CPU bajo demanda, o servicios gestionados que corren el trabajo de entrenamiento.

**Cuándo se usa:** Según el tamaño del modelo

**Indicadores que construye o afecta:**
   - Indirecto 13 · Training pipeline success rate Si no hay cómputo disponible, el pipeline de entrenamiento falla o se atrasa.
   - Indirecto 19 · Model staleness Entrenar más rápido permite reentrenar a tiempo y bajar la antigüedad del modelo.

### 6.5 Seguimiento y registro
11. **MLflow Tracking o Weights & Biases** `(Experiment tracking)`

**Qué hace, en palabras simples:** Es la bitácora del laboratorio: anota cada entrenamiento con su configuración, sus resultados y sus archivos.

**Cómo funciona (técnico):** Registra parámetros, métricas, artefactos, versión del código y de los datos de cada ejecución (run).

**Cuándo se usa:** Siempre

**Indicadores que construye o afecta:**
   - Directo 5 · Experiment tracking coverage Cada entrenamiento anotado suma a la cobertura; uno sin anotar la baja.
   - Indirecto 6 · Reproduction delta Guarda la semilla y los parámetros que se necesitan para repetir el entrenamiento.
   - Indirecto 7 · Lift over baseline Guarda los resultados del modelo base y del nuevo para compararlos.

12. **MLflow Model Registry** `(Model registry)`

**Qué hace, en palabras simples:** Es el archivo oficial de modelos: cada versión tiene su ficha, su etapa (prueba, producción, retirado) y quién la aprobó.

**Cómo funciona (técnico):** Repositorio de modelos versionados con etapas o alias, ficha (model card) y vínculo al experimento que lo creó.

**Cuándo se usa:** Siempre

**Indicadores que construye o afecta:**
   - Directo 11 · Registry coverage Cuenta cuántos modelos en uso tienen versión y ficha en el registro.
   - Directo 12 · Challenger delta Guarda las métricas del modelo actual (campeón) y del candidato para compararlos.
   - Indirecto 16 · Rollback time Tener la versión anterior lista permite revertir en minutos.

### 6.6 Automatización y despliegue
13. **Prefect, Airflow o Dagster, y GitHub Actions** `(Orchestration / CT-CD)`

**Qué hace, en palabras simples:** Es el director de orquesta: encadena los pasos (datos, entrenamiento, evaluación, registro) y los ejecuta solos cuando toca.

**Cómo funciona (técnico):** Orquestador de flujos con programación y reintentos; GitHub Actions corre las pruebas y el despliegue en cada cambio.

**Cuándo se usa:** Recomendado

**Indicadores que construye o afecta:**
   - Directo 13 · Training pipeline success rate Cada ejecución exitosa o fallida del flujo es lo que mide la tasa de éxito.
   - Directo 19 · Model staleness Programa o dispara el reentrenamiento, lo que controla la antigüedad del modelo.
   - Indirecto 12 · Challenger delta Puede correr la comparación campeón vs. candidato antes de publicar.

14. **FastAPI, BentoML o vLLM** `(Model serving)`

**Qué hace, en palabras simples:** Es la ventanilla de atención: publica el modelo para que la aplicación le pregunte y reciba una respuesta.

**Cómo funciona (técnico):** Expone el modelo como API; vLLM está optimizado para servir LLM con baja latencia.

**Cuándo se usa:** Siempre que se despliega

**Indicadores que construye o afecta:**
   - Directo 15 · p95 inference latency / cost per 1k predictions La forma de servir define cuánto tarda cada respuesta y cuánto cuesta.
   - Directo 16 · Rollback time Permite cambiar de versión del modelo y volver atrás rápido.
   - Indirecto 14 · Training-serving skew Si aplica las mismas transformaciones que el entrenamiento, no hay diferencia.

### 6.7 Vigilancia en producción
15. **Evidently** `(Data drift & performance monitoring)`

**Qué hace, en palabras simples:** Es el chequeo médico del modelo: compara los datos de hoy con los de entrenamiento y avisa si el modelo dejó de acertar.

**Cómo funciona (técnico):** Calcula pruebas estadísticas de deriva (como el PSI) y métricas de desempeño con datos reales, en reportes o alertas.

**Cuándo se usa:** Siempre en producción

**Indicadores que construye o afecta:**
   - Directo 17 · Population Stability Index (PSI) Calcula el índice de estabilidad de la población directamente.
   - Directo 18 · Live accuracy Calcula la precisión en producción al cruzar predicciones con resultados reales.
   - Indirecto 19 · Model staleness Sus alertas son el disparador para reentrenar.

16. **Prometheus y Grafana** `(Service metrics & dashboards)`

**Qué hace, en palabras simples:** Es el velocímetro del servicio: muestra qué tan rápido responde el modelo y avisa si se pone lento.

**Cómo funciona (técnico):** Prometheus recoge métricas del servicio en series de tiempo; Grafana las grafica y dispara alertas.

**Cuándo se usa:** Siempre en producción

**Indicadores que construye o afecta:**
   - Directo 15 · p95 inference latency / cost per 1k predictions Mide el percentil 95 de latencia de las respuestas.
   - Indirecto 16 · Rollback time Una alerta de latencia o error es la señal para revertir.

### 6.8 Stack mínimo

**Stack mínimo recomendado para empezar:** Python con scikit-learn o XGBoost, uv y Docker, DVC, Pandera, MLflow (seguimiento y registro), GitHub Actions, FastAPI y Evidently. Con eso cubres las 8 prácticas obligatorias.

**Importante:** los nombres y capacidades de estas herramientas cambian con el tiempo. Confírmalos en su documentación oficial antes de elegirlas.

**Indicadores que dependen del equipo, no solo de una herramienta:**
- 16 · Rollback time la herramienta permite revertir, pero el tiempo real depende de que el equipo practique la reversión.
- 20 · Human override rate la herramienta guarda las correcciones, pero alguien tiene que registrar cada una.

## 7. Dónde optimizar: las capas del ciclo

Cuando un indicador sale mal, casi nunca se arregla «cambiando de modelo»: primero se revisan los datos. Estas son las capas del ciclo y dónde se cambia cada una:

| Capa | Qué es, en palabras simples | Dónde se cambia |
|---|---|---|
| 🔧 Datos | Fuentes, limpieza, versiones y división de los datos. | Pipeline de datos y DVC. |
| 🔧 Etiquetado | Las etiquetas correctas que el modelo debe aprender. | Herramienta de etiquetado y guía. |
| 🔧 Características | Las variables que el modelo usa. | Código de preparación o feature store. |
| 🔧 Código de entrenamiento | El script que entrena, con semillas y registro. | Repositorio. |
| 🔧 Hiperparámetros | La configuración del entrenamiento. | Configuración y Optuna. |
| 🔧 Modelo / arquitectura | El tipo de modelo elegido. | Código de entrenamiento. |
| 🔧 Registro de modelos | Versiones, fichas y etapas. | MLflow Model Registry. |
| 🔧 Pipeline | La automatización de punta a punta. | Orquestador y GitHub Actions. |
| 🔧 Serving / infraestructura | Cómo se sirve el modelo y dónde corre. | Servicio, Docker y nube. |
| 🔧 Monitoreo | La vigilancia en producción. | Evidently, Prometheus y Grafana. |
| 🔧 Documentación | Acuerdos, guías y fichas. | Documentación del equipo. |

**Orden recomendado para optimizar:** datos → etiquetado → características → hiperparámetros → modelo. En MLOps, la mayoría de las mejoras vienen de mejores datos, no de modelos más complejos.

## 8. Mapa indicador → capa

Vista rápida: si un indicador sale mal, a qué capa ir primero y qué herramienta lo construye o lo afecta.

| N.º | Práctica (término técnico) | Indicador (término técnico) | Dónde optimizar | Herramientas |
|---|---|---|---|---|
| 1 | Versiona los datos de entrenamiento `(Data versioning)` | `Dataset lineage coverage` cobertura de linaje de datos | 🔧 Datos 🔧 Registro de modelos | 🛠️ DVC / lakeFS 🛠️ S3 / Supabase |
| 2 | Valida la calidad de los datos antes de entrenar `(Data validation)` | `Data quality pass rate` tasa de datos que pasan la validación | 🔧 Datos 🔧 Pipeline | 🛠️ Pandera / Great Expectations |
| 3 | Separa entrenamiento, validación y prueba sin fugas `(Data leakage prevention)` | `Train-test overlap rate` solapamiento entre entrenamiento y prueba | 🔧 Datos 🔧 Código de entrenamiento | 🛠️ Pandera / Great Expectations |
| 4 | Etiquetado consistente y revisado `(Labeling quality)` | `Inter-annotator agreement (Cohen's kappa)` acuerdo entre etiquetadores | 🔧 Etiquetado 🔧 Documentación | 🛠️ Label Studio / Argilla |
| 5 | Registra cada experimento `(Experiment tracking)` | `Experiment tracking coverage` cobertura de registro de experimentos | 🔧 Código de entrenamiento | 🛠️ MLflow Tracking / W&B |
| 6 | Entrenamiento reproducible `(Reproducibility)` | `Reproduction delta` diferencia al reproducir | 🔧 Código de entrenamiento 🔧 Serving / infraestructura | 🛠️ uv y Docker 🛠️ DVC / lakeFS 🛠️ Feast 🛠️ MLflow Tracking / W&B |
| 7 | Empieza con un modelo base simple `(Baseline model)` | `Lift over baseline` mejora sobre la línea base | 🔧 Modelo / arquitectura 🔧 Características | 🛠️ Python (scikit-learn, XGBoost, PyTorch) 🛠️ Optuna 🛠️ MLflow Tracking / W&B |
| 8 | Controla el sobreajuste `(Overfitting control / hyperparameter tuning)` | `Generalization gap` brecha de generalización | 🔧 Hiperparámetros 🔧 Datos | 🛠️ Python (scikit-learn, XGBoost, PyTorch) 🛠️ Hugging Face + LoRA 🛠️ Optuna |
| 9 | Métrica principal alineada al negocio, con umbral `(Model evaluation)` | `Primary metric vs threshold` métrica principal frente al umbral | 🔧 Datos 🔧 Características 🔧 Modelo / arquitectura | 🛠️ Python (scikit-learn, XGBoost, PyTorch) 🛠️ Hugging Face + LoRA 🛠️ Optuna |
| 10 | Evalúa por segmentos `(Slice-based evaluation)` | `Worst-slice performance gap` brecha del peor segmento | 🔧 Datos 🔧 Características | 🛠️ Python (scikit-learn, XGBoost, PyTorch) |
| 11 | Registro de modelos con etapas y ficha `(Model registry + model card)` | `Registry coverage` cobertura del registro | 🔧 Registro de modelos 🔧 Documentación | 🛠️ MLflow Model Registry 🛠️ DVC / lakeFS |
| 12 | Compara contra el modelo actual antes de publicar `(Champion / challenger)` | `Challenger delta` diferencia contra el campeón | 🔧 Registro de modelos 🔧 Pipeline | 🛠️ MLflow Model Registry 🛠️ Orquestador + GitHub Actions |
| 13 | Pipeline automatizado de entrenamiento y despliegue `(Continuous training and delivery (CT/CD))` | `Training pipeline success rate` tasa de éxito del pipeline | 🔧 Pipeline | 🛠️ Orquestador + GitHub Actions 🛠️ uv y Docker 🛠️ Cómputo en la nube |
| 14 | Mismas transformaciones en entrenamiento y producción `(Training-serving skew prevention)` | `Training-serving skew` diferencia entre entrenamiento y producción | 🔧 Características 🔧 Serving / infraestructura | 🛠️ Feast 🛠️ uv y Docker 🛠️ Pandera / Great Expectations 🛠️ FastAPI / BentoML / vLLM |
| 15 | Latencia y costo de inferencia `(Inference SLO)` | `p95 inference latency / cost per 1k predictions` latencia y costo de inferencia | 🔧 Serving / infraestructura 🔧 Modelo / arquitectura | 🛠️ FastAPI / BentoML / vLLM 🛠️ Prometheus + Grafana 🛠️ Hugging Face + LoRA |
| 16 | Despliegue gradual y reversión `(Shadow / canary deployment)` | `Rollback time` tiempo de reversión | 🔧 Serving / infraestructura 🔧 Registro de modelos | 🛠️ FastAPI / BentoML / vLLM 🛠️ MLflow Model Registry 🛠️ Prometheus + Grafana |
| 17 | Monitorea la deriva de los datos `(Data drift monitoring)` | `Population Stability Index (PSI)` índice de estabilidad de la población | 🔧 Monitoreo 🔧 Datos | 🛠️ Evidently 🛠️ S3 / Supabase |
| 18 | Monitorea el desempeño real `(Performance monitoring (concept drift))` | `Live accuracy` precisión en producción | 🔧 Monitoreo 🔧 Datos | 🛠️ Evidently 🛠️ S3 / Supabase |
| 19 | Reentrenamiento con disparadores `(Continuous training)` | `Model staleness` antigüedad del modelo | 🔧 Pipeline 🔧 Datos | 🛠️ Orquestador + GitHub Actions 🛠️ Cómputo en la nube 🛠️ Evidently |
| 20 | Retroalimentación humana `(Human feedback loop)` | `Human override rate` tasa de corrección humana | 🔧 Etiquetado 🔧 Monitoreo | 🛠️ Label Studio / Argilla |

## 9. Cómo construirlo de punta a punta

Se construye siguiendo el ciclo de vida del modelo:
1. **Datos primero.** Versiona y valida los datos, y define la división sin fugas. Prácticas 1 a 4.
2. **Línea base y experimentos.** Entrena un modelo simple, registra cada experimento y fija la reproducibilidad. Prácticas 5 a 8.
3. **Evaluación y registro.** Elige la métrica con el negocio, evalúa por segmentos, registra el modelo con su ficha y compáralo con el actual. Prácticas 9 a 12.
4. **Despliegue.** Automatiza el pipeline, comparte las transformaciones, mide latencia y costo y prepara la reversión. Prácticas 13 a 16.
5. **Monitoreo y reentrenamiento.** Vigila deriva y desempeño, y conecta los disparadores de reentrenamiento y la retroalimentación humana. Prácticas 17 a 20.
6. **Dashboard y mejora.** Muestra los indicadores por modelo con su frescura, igual que en los dashboards de LLMOps y AgentOps.

**Error común:** empezar por el modelo más complejo o por la infraestructura. Sin datos versionados y validados, todo lo demás se construye sobre arena.

**Cómo se integra con lo ya construido:** el pipeline CI/CD agrega las etapas de entrenamiento y evaluación; el escáner revisa estas prácticas como las demás; y el dashboard las muestra en una familia «MLOps».

## 10. Resumen de las 20 prácticas

Vista rápida para usar como lista de comprobación.

| N.º | Prioridad | Práctica (término técnico) | Indicador | Regla inicial |
|---|---|---|---|---|
| 1 | Obligatoria | Versiona los datos de entrenamiento `(Data versioning)` | `Dataset lineage coverage` | 100 % |
| 2 | Obligatoria | Valida la calidad de los datos antes de entrenar `(Data validation)` | `Data quality pass rate` | 100 % de las críticas; ≥ 95 % del resto |
| 3 | Obligatoria | Separa entrenamiento, validación y prueba sin fugas `(Data leakage prevention)` | `Train-test overlap rate` | 0 % |
| 4 | Según el proyecto | Etiquetado consistente y revisado `(Labeling quality)` | `Inter-annotator agreement (Cohen's kappa)` | ≥ 0,8 |
| 5 | Obligatoria | Registra cada experimento `(Experiment tracking)` | `Experiment tracking coverage` | 100 % |
| 6 | Recomendada | Entrenamiento reproducible `(Reproducibility)` | `Reproduction delta` | ≤ 1 punto |
| 7 | Recomendada | Empieza con un modelo base simple `(Baseline model)` | `Lift over baseline` | Mejora mínima acordada (por ejemplo +5 puntos) |
| 8 | Según el proyecto | Controla el sobreajuste `(Overfitting control / hyperparameter tuning)` | `Generalization gap` | ≤ 5 puntos |
| 9 | Obligatoria | Métrica principal alineada al negocio, con umbral `(Model evaluation)` | `Primary metric vs threshold` | Umbral acordado con el negocio |
| 10 | Recomendada | Evalúa por segmentos `(Slice-based evaluation)` | `Worst-slice performance gap` | ≤ 10 puntos |
| 11 | Obligatoria | Registro de modelos con etapas y ficha `(Model registry + model card)` | `Registry coverage` | 100 % |
| 12 | Recomendada | Compara contra el modelo actual antes de publicar `(Champion / challenger)` | `Challenger delta` | ≥ 0 (o mejora mínima) |
| 13 | Recomendada | Pipeline automatizado de entrenamiento y despliegue `(Continuous training and delivery (CT/CD))` | `Training pipeline success rate` | ≥ 95 % |
| 14 | Obligatoria | Mismas transformaciones en entrenamiento y producción `(Training-serving skew prevention)` | `Training-serving skew` | Sin diferencias significativas |
| 15 | Recomendada | Latencia y costo de inferencia `(Inference SLO)` | `p95 inference latency / cost per 1k predictions` | Tope acordado por servicio |
| 16 | Según el proyecto | Despliegue gradual y reversión `(Shadow / canary deployment)` | `Rollback time` | ≤ 15 min |
| 17 | Obligatoria | Monitorea la deriva de los datos `(Data drift monitoring)` | `Population Stability Index (PSI)` | < 0,1 estable; 0,1–0,25 vigilar |
| 18 | Recomendada | Monitorea el desempeño real `(Performance monitoring (concept drift))` | `Live accuracy` | No más de 5 puntos bajo la de prueba |
| 19 | Recomendada | Reentrenamiento con disparadores `(Continuous training)` | `Model staleness` | ≤ periodo acordado (por ejemplo 90 días) |
| 20 | Según el proyecto | Retroalimentación humana `(Human feedback loop)` | `Human override rate` | ≤ 10 % |

MLOps · Versión 1.2 · 2026-11-27
