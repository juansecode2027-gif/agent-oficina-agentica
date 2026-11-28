# Referencia · Dashboard MLOps

> Copiado el 2026-11-27 de https://claude.ai/artifact/1NCiYSSzQrZUKxu71UwTnm (tablero v1.2, artefacto `1795831287-b1ea`).
> Es referencia: no describe lo construido. Se omiten los modelos, valores, tendencias, eventos y excepciones de ejemplo, los ejemplos de cada herramienta y el prompt de creación.
> La explicación completa de cada práctica y herramienta está en el documento MLOps de esta carpeta. Las herramientas que nombra no significan que la oficina las use.

## Qué muestra el tablero

1. Qué es MLOps y cuándo se usa.
2. Selector de modelo y 6 indicadores resumen.
3. Cómo leer los resultados.
4. Ciclo de construcción.
5. Indicadores por familia con filtros, tendencia y pestañas: Pregunta y decisión · Qué significa · Dónde se construye · Mover el resultado · Guía paso a paso.
6. Dónde optimizar (capas del ciclo), excepciones, registro de decisiones, leyenda y las 16 herramientas en orden de uso.

**No hace falta MLOps** cuando el agente usa un modelo por API: ahí aplican LLMOps y AgentOps. Tampoco en una prueba de concepto de una sola vez.

## Ciclo de construcción

Datos (versionar, validar, dividir) → Línea base (modelo simple y experimentos) → Evaluación y registro (métrica, segmentos, ficha) → Despliegue (pipeline, servicio, reversión) → Monitoreo (deriva y precisión real) → Reentrenamiento (disparadores automáticos)

## Estados y cálculo

- **Cumple**, **Advertencia** (dentro del margen, avisa), **Falla** (aplica la decisión), **Excepción**, **No aplica** y **Dato vencido** (más de 14 días; no cuenta como cumplido).
- **Puntaje:** obligatoria 3, recomendada 2, según el proyecto 1. Cumple = 1, advertencia = 0,5, falla o vencido = 0. Excluye excepciones y «no aplica».
- **Orden para optimizar:** la capa con más rojos y, dentro de ella: datos → etiquetado → características → hiperparámetros → modelo.

## Reglas iniciales

Se calibran con la línea base de cada modelo.

| N° | Indicador | Regla | Decisión |
|---|---|---|---|
| 1 | `Dataset lineage coverage` | 100 % | bloquear la promoción del modelo |
| 2 | `Data quality pass rate` | 100 % de las críticas; ≥ 95 % del resto | bloquear el entrenamiento si falla una crítica |
| 3 | `Train-test overlap rate` | 0 % | bloquear el entrenamiento |
| 4 | `Inter-annotator agreement (Cohen's kappa)` | ≥ 0,8 | advertir y revisar la guía |
| 5 | `Experiment tracking coverage` | 100 % | advertir |
| 6 | `Reproduction delta` | ≤ 1 punto | advertir |
| 7 | `Lift over baseline` | Mejora mínima acordada (por ejemplo +5 puntos) | no promover si no la supera |
| 8 | `Generalization gap` | ≤ 5 puntos | advertir |
| 9 | `Primary metric vs threshold` | Umbral acordado con el negocio | bloquear la promoción si no lo alcanza |
| 10 | `Worst-slice performance gap` | ≤ 10 puntos | advertir |
| 11 | `Registry coverage` | 100 % | bloquear el despliegue |
| 12 | `Challenger delta` | ≥ 0 (o mejora mínima) | no promover si es negativa |
| 13 | `Training pipeline success rate` | ≥ 95 % | advertir |
| 14 | `Training-serving skew` | Sin diferencias significativas | bloquear el despliegue si es grande |
| 15 | `p95 inference latency / cost per 1k predictions` | Tope acordado por servicio | alertar |
| 16 | `Rollback time` | ≤ 15 min | advertir |
| 17 | `Population Stability Index (PSI)` | < 0,1 estable; 0,1–0,25 vigilar | alertar y evaluar reentrenamiento si ≥ 0,25 |
| 18 | `Live accuracy` | No más de 5 puntos bajo la de prueba | disparar reentrenamiento |
| 19 | `Model staleness` | ≤ periodo acordado (por ejemplo 90 días) | advertir |
| 20 | `Human override rate` | ≤ 10 % | advertir |

## Datos

### 1. Versiona los datos de entrenamiento

- **Término:** Data versioning · **Prioridad:** Obligatoria
- **Indicador:** `Dataset lineage coverage` (cobertura de linaje de datos), en %
- **Medición:** % de modelos registrados con versión de datos asociada
- **Pregunta:** ¿Puedo repetir y explicar este modelo?
- **Si no se cumple:** Si un modelo no tiene su versión de datos, se bloquea su promoción: no entra al registro ni a producción hasta tenerla.
- **Qué significa:** Imagina que cada modelo es un pastel y los datos son los ingredientes. Este indicador dice cuántos pasteles tienen anotada la receta exacta, es decir, con qué versión de los datos se entrenaron (linaje de datos, data lineage). Hoy [valor] de cada 100 modelos la tienen. Si un modelo no la tiene, nadie puede repetirlo ni explicar por qué predice lo que predice.
- **Dónde se construye:** DVC · registro de modelos
   1. Ve al repositorio del proyecto e inicializa DVC (dvc init), para que los datos tengan control de versiones como Git lo hace con el código.
   2. Conecta un almacenamiento remoto (S3 o Supabase Storage) donde DVC guarde los archivos; en Git solo queda su huella (hash).
   3. En el script de entrenamiento, guarda ese hash como parámetro de cada ejecución en MLflow.
   4. En MLflow Model Registry, cuenta cuántos modelos registrados tienen el hash: ese porcentaje es el indicador.
- **Mover el resultado:** El resultado sube cuando ningún modelo puede entrar al registro sin su versión de datos. Hay que trabajar en dos lugares: el script de entrenamiento, para que siempre guarde el hash, y el pipeline, para que rechace el registro si falta. Completar el dato a mano después no sirve.
- **Guía paso a paso:**
   1. Ve al registro de modelos (MLflow Model Registry) y haz la lista de los modelos que no tienen versión de datos.
   2. Para cada uno, busca en Git o en DVC qué datos se usaron; si no se puede saber, márcalo para reentrenar con datos versionados.
   3. Abre el script de entrenamiento y agrega el registro automático del hash de DVC en cada ejecución.
   4. En el pipeline (GitHub Actions), agrega una regla que bloquee registrar un modelo sin ese campo.
   5. Reentrena o vuelve a registrar los modelos marcados. Cuando todos tengan su versión de datos, el indicador llega a 100 % y se mantiene, porque ya no puede entrar un modelo sin ella.
- **Herramientas:** DVC o lakeFS (directo), S3, Google Cloud Storage, Postgres o Supabase (indirecto)
- **Capas:** Datos, Registro de modelos

### 2. Valida la calidad de los datos antes de entrenar

- **Término:** Data validation · **Prioridad:** Obligatoria
- **Indicador:** `Data quality pass rate` (tasa de datos que pasan la validación), en %
- **Medición:** % de reglas de calidad que pasan en cada lote
- **Pregunta:** ¿Son confiables los datos con los que voy a entrenar?
- **Si no se cumple:** Si falla una regla crítica, se bloquea el entrenamiento. Si fallan solo reglas no críticas, se avisa y se corrige la fuente.
- **Qué significa:** Antes de entrenar, los datos pasan por un control de calidad, como la revisión técnica de un carro. Cada regla revisa algo: que no falten columnas, que no haya vacíos donde no debe, que un precio no sea negativo (validación de datos, data validation). Hoy pasaron [valor] de cada 100 reglas. Las críticas deben pasar todas, porque entrenar con datos malos produce un modelo que aprende errores.
- **Dónde se construye:** Pandera o Great Expectations en el pipeline
   1. Ve al código del pipeline de datos y escribe un esquema con Pandera o Great Expectations: columnas, tipos, rangos y vacíos permitidos.
   2. Marca cada regla como crítica (bloquea) o no crítica (solo avisa).
   3. Haz que la validación corra justo antes del entrenamiento, como un paso del pipeline.
   4. Guarda el resultado de cada corrida: reglas que pasaron ÷ reglas totales × 100 es el indicador.
- **Mover el resultado:** El resultado sube corrigiendo la fuente de los datos malos, no aflojando las reglas. Revisa qué regla falla más, encuentra de qué sistema vienen esos datos (una base de datos, una API, un archivo manual) y corrige la extracción o la limpieza ahí.
- **Guía paso a paso:**
   1. Abre el reporte de validación de la última corrida y ordena las reglas que fallan, de más a menos registros afectados.
   2. Toma la regla que más falla y mira algunos registros malos para entender el patrón (por ejemplo, teléfonos vacíos o fechas con otro formato).
   3. Ve a la fuente de esos datos (la consulta al sistema de origen) y corrige la extracción, o agrega un paso de limpieza en el pipeline.
   4. Si la regla estaba mal definida y rechaza datos que sí son válidos, ajústala con el equipo y deja escrito por qué.
   5. Vuelve a correr la validación. Con la fuente corregida, esas reglas pasan y el indicador sube a 98 % o más.
- **Herramientas:** Pandera o Great Expectations (directo)
- **Capas:** Datos, Pipeline

### 3. Separa entrenamiento, validación y prueba sin fugas

- **Término:** Data leakage prevention · **Prioridad:** Obligatoria
- **Indicador:** `Train-test overlap rate` (solapamiento entre entrenamiento y prueba), en %
- **Medición:** % de registros de prueba que también aparecen en entrenamiento
- **Pregunta:** ¿La nota del modelo es real o está inflada?
- **Si no se cumple:** Con cualquier solapamiento, se bloquea el entrenamiento y la aprobación hasta corregir la división de los datos.
- **Qué significa:** Para saber si un modelo sirve, se le hace un examen con datos que nunca vio (conjunto de prueba, test set). Este indicador dice qué parte del examen ya estaba en lo que estudió (fuga de datos, data leakage). Hoy es [valor] %. Si es mayor que 0, la nota del modelo es falsa: es como un estudiante que vio las respuestas antes del examen.
- **Dónde se construye:** Código de división de datos · validación
   1. Ve al código que divide los datos en entrenamiento, validación y prueba.
   2. Define una llave única por registro (por ejemplo, el identificador del caso) y quita duplicados antes de dividir.
   3. Agrega en Pandera una regla que cruce las llaves de entrenamiento con las de prueba.
   4. El indicador es: registros de prueba que también están en entrenamiento ÷ registros de prueba × 100.
- **Mover el resultado:** El resultado baja a 0 cambiando la forma de dividir: por fecha (entrenar con el pasado y probar con lo más reciente) o por grupo (cada grupo va completo a un solo lado). Después hay que volver a evaluar, porque la nota real del modelo casi siempre baja.
- **Guía paso a paso:**
   1. Lista los registros que están a la vez en entrenamiento y en prueba, y busca por qué se repiten (duplicados, el mismo grupo en varias filas).
   2. Ve al código de preparación y elimina los duplicados exactos antes de dividir.
   3. Cambia la división al azar por una división por fecha o por grupo (por ejemplo, usuario u origen).
   4. Agrega la regla de cruce en la validación, para que bloquee el entrenamiento si vuelve a aparecer solapamiento.
   5. Reentrena y evalúa de nuevo. El indicador queda en 0 % y la métrica de prueba que obtengas ahora sí es confiable, aunque sea más baja.
- **Herramientas:** Pandera o Great Expectations (directo)
- **Capas:** Datos, Código de entrenamiento

### 4. Etiquetado consistente y revisado

- **Término:** Labeling quality · **Prioridad:** Según el proyecto
- **Indicador:** `Inter-annotator agreement (Cohen's kappa)` (acuerdo entre etiquetadores), en kappa
- **Medición:** Acuerdo entre dos personas sobre una muestra común (kappa de 0 a 1)
- **Pregunta:** ¿Las personas que etiquetan entienden la guía de la misma forma?
- **Si no se cumple:** Se avisa y se revisa la guía con ejemplos. No bloquea, pero las etiquetas inconsistentes no deben usarse para entrenar.
- **Qué significa:** Cuando las personas ponen las etiquetas (por ejemplo, «este texto es una queja»), dos personas pueden no estar de acuerdo. El kappa de Cohen mide cuánto coinciden, descontando lo que coincidirían por pura suerte (acuerdo entre etiquetadores, inter-annotator agreement). Hoy es [valor]. Cerca de 1 es acuerdo total; por debajo de 0,7 la guía es confusa y el modelo aprende de etiquetas contradictorias.
- **Dónde se construye:** Label Studio o Argilla
   1. Ve a Label Studio o Argilla y crea el proyecto de etiquetado con la guía escrita y ejemplos.
   2. Configura que una muestra de casos (por ejemplo, el 10 %) la etiqueten dos personas sin ver la respuesta de la otra.
   3. Exporta esas etiquetas dobles.
   4. Calcula el kappa de Cohen con scikit-learn (cohen_kappa_score): ese es el indicador.
- **Mover el resultado:** El resultado sube aclarando la guía, no cambiando a las personas. Hay que ver en qué categorías no coinciden, escribir reglas para esos casos dudosos y calibrar al equipo.
- **Guía paso a paso:**
   1. Saca la matriz de desacuerdos: qué pares de categorías se confunden más (por ejemplo, «queja» contra «reclamo»).
   2. Reúne a quienes etiquetan y revisen juntos 10 o 20 casos de esa confusión.
   3. Escribe en la guía una regla clara para cada caso dudoso, con un ejemplo de cada lado.
   4. Si una categoría sigue siendo ambigua, considera unirla con otra o dividirla.
   5. Vuelve a etiquetar una muestra doble con la guía nueva. El kappa sube a 0,8 o más y las etiquetas del dataset se vuelven consistentes.
- **Herramientas:** Label Studio o Argilla (directo)
- **Capas:** Etiquetado, Documentación

## Entrenamiento y experimentos

### 5. Registra cada experimento

- **Término:** Experiment tracking · **Prioridad:** Obligatoria
- **Indicador:** `Experiment tracking coverage` (cobertura de registro de experimentos), en %
- **Medición:** % de entrenamientos con parámetros, datos, código y métricas registrados
- **Pregunta:** ¿Puedo comparar y repetir todo lo que entrené?
- **Si no se cumple:** Se avisa y se cierra el hueco: los entrenamientos sin registro no se pueden usar para promover un modelo.
- **Qué significa:** Cada vez que se entrena un modelo es un experimento: se prueba una configuración y sale un resultado. Este indicador dice cuántos entrenamientos quedaron anotados en la bitácora con sus parámetros, métricas y archivos (registro de experimentos, experiment tracking). Hoy [valor] de cada 100. Lo que no se anota se pierde: no se puede comparar ni repetir.
- **Dónde se construye:** MLflow Tracking
   1. Ve al servidor de MLflow (o Weights & Biases) y crea un experimento por proyecto.
   2. En el script de entrenamiento, abre una ejecución (run) al inicio y registra parámetros, métricas y el modelo.
   3. Etiqueta cada ejecución con la versión del código (commit) y la de los datos.
   4. Compara los entrenamientos lanzados contra las ejecuciones registradas: ese porcentaje es el indicador.
- **Mover el resultado:** El resultado sube cuando es imposible entrenar sin registrar. En vez de depender de la memoria de cada persona, el registro va dentro del script y del pipeline, y los notebooks de exploración no se usan para modelos que se vayan a publicar.
- **Guía paso a paso:**
   1. Identifica qué entrenamientos no quedaron registrados y quién los corrió (un notebook, un script viejo, otra máquina).
   2. Pasa ese código a un único script de entrenamiento que llame a MLflow desde la primera línea.
   3. Activa el registro automático de MLflow para la librería que usas (autolog), así los parámetros se anotan solos.
   4. Haz que el pipeline solo acepte modelos que tengan una ejecución registrada.
   5. Entrena de nuevo desde el script. Todos los entrenamientos quedan anotados y el indicador llega a 100 %.
- **Herramientas:** MLflow Tracking o Weights & Biases (directo)
- **Capas:** Código de entrenamiento

### 6. Entrenamiento reproducible

- **Término:** Reproducibility · **Prioridad:** Recomendada
- **Indicador:** `Reproduction delta` (diferencia al reproducir), en puntos
- **Medición:** Diferencia en la métrica principal al reentrenar con la misma configuración
- **Pregunta:** ¿El resultado es del modelo o del azar?
- **Si no se cumple:** Se avisa y se fijan semillas, versiones y datos. Mientras no sea reproducible, no se confía en una mejora pequeña.
- **Qué significa:** Si alguien repite exactamente el mismo entrenamiento, debería obtener el mismo resultado. Este indicador mide cuánto cambia la métrica al repetirlo (reproducibilidad, reproducibility). Hoy cambia [valor] puntos. Si cambia mucho, no se sabe si una mejora vino de tu cambio o del azar.
- **Dónde se construye:** Docker + MLflow (repetir el entrenamiento)
   1. Ve a la configuración del entrenamiento y fija la semilla aleatoria (random seed) en todas las librerías.
   2. Fija las versiones de librerías con uv (archivo de bloqueo) y empaca el entorno en Docker.
   3. Toma una ejecución registrada en MLflow y vuelve a correrla con el mismo código, los mismos datos (hash de DVC) y los mismos parámetros.
   4. Resta las dos métricas: la diferencia en puntos es el indicador.
- **Mover el resultado:** El resultado baja eliminando las fuentes de azar y las diferencias de entorno: semillas, versiones, orden de los datos y hardware. Se revisa una por una hasta que dos corridas den lo mismo.
- **Guía paso a paso:**
   1. Corre el mismo entrenamiento dos veces en la misma máquina. Si los resultados difieren, el problema es el azar: fija todas las semillas.
   2. Córrelo en otra máquina con el mismo Docker. Si difiere, revisa las versiones de librerías y el hardware (CPU contra GPU).
   3. Verifica que los datos se carguen siempre en el mismo orden y con la misma versión de DVC.
   4. Guarda en MLflow la semilla, la imagen de Docker y el hash de datos de cada ejecución.
   5. Repite la prueba. Cuando dos corridas difieran 1 punto o menos, el indicador está en verde y cualquier mejora que veas es real.
- **Herramientas:** uv y Docker (directo), DVC o lakeFS (indirecto), Feast (indirecto), MLflow Tracking o Weights & Biases (indirecto)
- **Capas:** Código de entrenamiento, Serving / infraestructura

### 7. Empieza con un modelo base simple

- **Término:** Baseline model · **Prioridad:** Recomendada
- **Indicador:** `Lift over baseline` (mejora sobre la línea base), en puntos
- **Medición:** Diferencia entre la métrica del modelo y la del modelo base
- **Pregunta:** ¿Vale la pena la complejidad frente a un modelo simple?
- **Si no se cumple:** Si no supera al modelo base por el margen acordado, no se promueve: se queda el modelo simple.
- **Qué significa:** Antes de construir un modelo sofisticado se hace uno muy simple, como «predecir siempre lo más común» o una regresión básica (modelo base, baseline). Este indicador dice cuántos puntos mejor es tu modelo que ese modelo simple (mejora sobre la línea base, lift). Hoy son [valor] puntos. Si la mejora es pequeña, la complejidad extra no vale lo que cuesta mantenerla.
- **Dónde se construye:** Código de entrenamiento · MLflow
   1. Ve al código de entrenamiento y crea el modelo base (por ejemplo, una regresión logística o la regla que hoy usa el negocio).
   2. Evalúa el modelo base y el nuevo con el mismo conjunto de prueba y la misma métrica.
   3. Registra las dos métricas en MLflow.
   4. Resta: métrica del modelo nuevo − métrica del modelo base = el indicador.
- **Mover el resultado:** El resultado sube mejorando lo que el modelo puede aprender: mejores variables (features) que capturen el comportamiento real del negocio, más datos o datos más limpios. Cambiar a un algoritmo más complejo suele mover poco.
- **Guía paso a paso:**
   1. Revisa en MLflow qué variables pesan más en el modelo (importancia de variables, feature importance).
   2. Habla con el negocio y anota qué señales usan las personas para decidir (las pistas que miran antes de decidir).
   3. Convierte esas señales en variables nuevas en el código de preparación.
   4. Reentrena y ajusta hiperparámetros con Optuna, registrando todo en MLflow.
   5. Compara contra el modelo base con la misma prueba. Si las variables nuevas capturan algo real, la mejora sube a 5 puntos o más; si no, quédate con el modelo simple.
- **Herramientas:** Python con pandas, scikit-learn, XGBoost o PyTorch (directo), Optuna (indirecto), MLflow Tracking o Weights & Biases (indirecto)
- **Capas:** Modelo / arquitectura, Características

### 8. Controla el sobreajuste

- **Término:** Overfitting control / hyperparameter tuning · **Prioridad:** Según el proyecto
- **Indicador:** `Generalization gap` (brecha de generalización), en puntos
- **Medición:** Diferencia entre la métrica en entrenamiento y en validación
- **Pregunta:** ¿El modelo aprendió la regla o memorizó los ejemplos?
- **Si no se cumple:** Se avisa y se reduce la complejidad (regularización, parada temprana, más datos) antes de seguir.
- **Qué significa:** El modelo tiene una nota con los datos que estudió (entrenamiento) y otra con datos nuevos (validación). La diferencia es la brecha de generalización (generalization gap). Hoy es [valor] puntos. Una brecha grande significa sobreajuste (overfitting): el modelo memorizó los ejemplos en vez de aprender la regla, como un estudiante que se aprende las respuestas pero no entiende el tema.
- **Dónde se construye:** Código de entrenamiento · MLflow
   1. Ve al código de entrenamiento y separa un conjunto de validación que el modelo no usa para aprender.
   2. Calcula la métrica principal en entrenamiento y en validación al final de cada entrenamiento.
   3. Registra las dos en MLflow.
   4. Resta: métrica de entrenamiento − métrica de validación = el indicador.
- **Mover el resultado:** El resultado baja haciendo que el modelo no pueda memorizar: más regularización, árboles menos profundos, parada temprana (early stopping) o más datos. Optuna ayuda a encontrar la combinación que mejor generaliza.
- **Guía paso a paso:**
   1. Mira en MLflow la curva de entrenamiento: si la validación empeora mientras el entrenamiento sigue mejorando, hay sobreajuste.
   2. Ve a los hiperparámetros y reduce la complejidad: menos profundidad, menos árboles o más regularización.
   3. Activa la parada temprana para cortar el entrenamiento cuando la validación deje de mejorar.
   4. Corre una búsqueda con Optuna que optimice la métrica de validación, no la de entrenamiento.
   5. Elige la mejor configuración y reentrena. La brecha baja a 5 puntos o menos y el modelo se comporta parecido con datos nuevos.
- **Herramientas:** Python con pandas, scikit-learn, XGBoost o PyTorch (directo), Hugging Face Transformers con PEFT (LoRA) (directo), Optuna (directo)
- **Capas:** Hiperparámetros, Datos

## Evaluación y registro

### 9. Métrica principal alineada al negocio, con umbral

- **Término:** Model evaluation · **Prioridad:** Obligatoria
- **Indicador:** `Primary metric vs threshold` (métrica principal frente al umbral), en %
- **Medición:** Métrica principal en el conjunto de prueba
- **Pregunta:** ¿El modelo sirve para lo que el negocio necesita?
- **Si no se cumple:** Si no alcanza el umbral acordado con el negocio, se bloquea su promoción.
- **Qué significa:** Es la nota principal del modelo, elegida con el negocio según lo que más importa (métrica principal, primary metric). Si importa no perder casos positivos, se mide cuántos de ellos detecta el modelo (recall) o un balance entre aciertos y falsas alarmas (F1). Hoy está en [valor] %. Si no llega al umbral acordado, el modelo no se aprueba.
- **Dónde se construye:** Evaluación sobre el conjunto de prueba
   1. Reúnete con el negocio, elijan una sola métrica principal y su umbral mínimo, y déjenlos escritos en la ficha del modelo.
   2. Ve al código de evaluación y calcula esa métrica sobre el conjunto de prueba.
   3. Registra el resultado en MLflow junto al umbral.
   4. Compara: si la métrica es menor que el umbral, el pipeline no deja registrar el modelo como candidato.
- **Mover el resultado:** El resultado sube trabajando en este orden: datos (calidad y cantidad), variables y, por último, el tipo de modelo. También conviene revisar el umbral de decisión (a partir de qué probabilidad el modelo dice «sí»), que cambia mucho la métrica sin reentrenar.
- **Guía paso a paso:**
   1. Revisa los errores del modelo en la prueba: separa los falsos positivos de los falsos negativos y busca qué tienen en común.
   2. Ve a los datos: corrige etiquetas equivocadas y consigue más ejemplos del tipo de caso en que más se equivoca.
   3. Ve a las variables: agrega las que expliquen esos errores.
   4. Ajusta el umbral de decisión según lo que más le cuesta al negocio (un falso negativo o un falso positivo).
   5. Reentrena y evalúa con la misma prueba. Si corregiste la causa de los errores, la métrica pasa el umbral y el modelo queda aprobado.
- **Herramientas:** Python con pandas, scikit-learn, XGBoost o PyTorch (directo), Hugging Face Transformers con PEFT (LoRA) (directo), Optuna (indirecto)
- **Capas:** Datos, Características, Modelo / arquitectura

### 10. Evalúa por segmentos

- **Término:** Slice-based evaluation · **Prioridad:** Recomendada
- **Indicador:** `Worst-slice performance gap` (brecha del peor segmento), en puntos
- **Medición:** Diferencia entre la métrica global y la del peor segmento
- **Pregunta:** ¿El modelo sirve parejo para todos los grupos o hay alguno desatendido?
- **Si no se cumple:** Se avisa y se trabaja el segmento débil. Si hay una excepción aprobada, queda con responsable y fecha.
- **Qué significa:** El promedio puede esconder grupos donde el modelo funciona mal. Este indicador parte los datos en segmentos (por origen, categoría o tamaño) y mide cuántos puntos por debajo del promedio está el peor (evaluación por segmentos, slice-based evaluation). Hoy son [valor] puntos. Si la brecha es grande, hay grupos o casos a los que el modelo les sirve poco.
- **Dónde se construye:** Evaluación por segmentos
   1. Define con el negocio los segmentos importantes (canal, ciudad, tipo de proyecto).
   2. En el código de evaluación, calcula la métrica principal para cada segmento con suficientes casos.
   3. Registra la tabla de segmentos en MLflow.
   4. Resta: métrica promedio − métrica del peor segmento = el indicador.
- **Mover el resultado:** El resultado baja dándole al modelo con qué aprender sobre el segmento débil: más ejemplos de ese grupo, variables que lo describan o, si es muy distinto, un modelo aparte para él.
- **Guía paso a paso:**
   1. Identifica el peor segmento y cuántos ejemplos tiene en los datos de entrenamiento.
   2. Si tiene pocos, consigue más datos de ese segmento o dale más peso en el entrenamiento.
   3. Revisa si le faltan variables que lo describan (un dato que ese segmento no traiga).
   4. Reentrena y vuelve a calcular la tabla de segmentos; si el segmento sigue muy por debajo, evalúa un modelo separado.
   5. Cuando el peor segmento quede a 10 puntos o menos del promedio, el indicador pasa a verde y el modelo sirve parejo a todos los grupos.
- **Herramientas:** Python con pandas, scikit-learn, XGBoost o PyTorch (directo)
- **Capas:** Datos, Características

### 11. Registro de modelos con etapas y ficha

- **Término:** Model registry + model card · **Prioridad:** Obligatoria
- **Indicador:** `Registry coverage` (cobertura del registro), en %
- **Medición:** % de modelos en producción registrados con ficha completa
- **Pregunta:** ¿Sé qué modelo está en uso, de dónde salió y cómo volver al anterior?
- **Si no se cumple:** Si el modelo no está en el registro, se bloquea el despliegue.
- **Qué significa:** El registro de modelos es el archivo oficial: cada modelo tiene versión, ficha (para qué sirve, con qué datos, sus límites) y etapa (prueba, producción, retirado) (registro de modelos, model registry). Hoy [valor] de cada 100 modelos en uso están ahí. De un modelo fuera del registro nadie sabe de dónde salió ni cómo volver a la versión anterior.
- **Dónde se construye:** MLflow Model Registry
   1. Ve a MLflow Model Registry y crea un modelo registrado por cada caso de uso.
   2. Define la plantilla de ficha (model card): objetivo, datos, métrica, límites y responsable.
   3. Haz que el pipeline registre cada modelo nuevo con su ficha y su etapa.
   4. Compara los modelos que responden en producción contra los del registro: ese porcentaje es el indicador.
- **Mover el resultado:** El resultado sube cuando la única forma de llegar a producción es pasar por el registro. El servicio debe cargar el modelo desde el registro (por su etapa o alias), nunca desde un archivo suelto.
- **Guía paso a paso:**
   1. Haz el inventario de todos los modelos que responden en producción y de dónde los carga cada servicio.
   2. Registra en MLflow los que faltan, con su ficha completa.
   3. Cambia el servicio (FastAPI) para que cargue el modelo desde el registro por su alias «producción».
   4. Bloquea en el pipeline cualquier despliegue que no venga del registro.
   5. Vuelve a contar. Con todos los modelos cargados desde el registro, el indicador llega a 100 % y cualquier cambio queda trazado.
- **Herramientas:** MLflow Model Registry (directo), DVC o lakeFS (indirecto)
- **Capas:** Registro de modelos, Documentación

### 12. Compara contra el modelo actual antes de publicar

- **Término:** Champion / challenger · **Prioridad:** Recomendada
- **Indicador:** `Challenger delta` (diferencia contra el campeón), en puntos
- **Medición:** Métrica del modelo nuevo − métrica del modelo en producción
- **Pregunta:** ¿El modelo nuevo es mejor que el actual?
- **Si no se cumple:** Si es peor que el campeón, no se promueve: el modelo actual se queda en producción.
- **Qué significa:** El modelo que está en producción es el campeón (champion); el nuevo es el retador (challenger). Antes de publicar, se comparan con la misma prueba. Este indicador dice cuántos puntos mejor, o peor, es el retador (champion/challenger). Hoy es [valor] puntos. Si es negativo, publicarlo empeoraría el servicio.
- **Dónde se construye:** Registro + pipeline
   1. Ve al registro y ubica el modelo campeón (etapa o alias «producción»).
   2. Prepara un conjunto de prueba fijo y reciente que sirva para los dos modelos.
   3. En el pipeline, evalúa campeón y retador con la misma métrica y registra ambos resultados en MLflow.
   4. Resta: métrica del retador − métrica del campeón = el indicador.
- **Mover el resultado:** Si el retador no gana, no se publica. El resultado se mejora mejorando al retador (datos recientes, variables nuevas), no cambiando la prueba para que gane. Revisa también que la prueba sea reciente: una prueba vieja puede favorecer al campeón.
- **Guía paso a paso:**
   1. Compara en MLflow los dos modelos por segmento, para ver dónde pierde el retador.
   2. Revisa qué cambió entre ambos: datos, variables o hiperparámetros.
   3. Corrige la causa (por ejemplo, el retador se entrenó con menos meses de datos).
   4. Reentrena el retador y repite la comparación automática en el pipeline.
   5. Cuando el retador iguale o supere al campeón, el indicador queda en 0 o positivo y se puede publicar con seguridad.
- **Herramientas:** MLflow Model Registry (directo), Prefect, Airflow o Dagster, y GitHub Actions (indirecto)
- **Capas:** Registro de modelos, Pipeline

## Despliegue y servicio

### 13. Pipeline automatizado de entrenamiento y despliegue

- **Término:** Continuous training and delivery (CT/CD) · **Prioridad:** Recomendada
- **Indicador:** `Training pipeline success rate` (tasa de éxito del pipeline), en %
- **Medición:** % de ejecuciones del pipeline que terminan sin error
- **Pregunta:** ¿El ciclo automático de reentrenamiento funciona solo?
- **Si no se cumple:** Se avisa por correo o Slack y se corrige el paso que falla. Mientras falle, el modelo no se actualiza.
- **Qué significa:** El pipeline es la cadena automática que toma datos, entrena, evalúa y registra el modelo sin que alguien lo haga a mano (entrenamiento y entrega continuos, CT/CD). Este indicador dice cuántas ejecuciones terminaron bien. Hoy [valor] de cada 100. Cuando falla, el modelo se queda sin actualizar, y nadie se entera si no hay alertas.
- **Dónde se construye:** Orquestador (Prefect, Airflow) · GitHub Actions
   1. Ve al orquestador (Prefect, Airflow o Dagster) y define el flujo: datos → validación → entrenamiento → evaluación → registro.
   2. Programa el flujo (por calendario o por evento) y configura reintentos por paso.
   3. Activa alertas al correo o a Slack cuando una ejecución falle.
   4. Cuenta ejecuciones exitosas ÷ ejecuciones totales × 100: ese es el indicador.
- **Mover el resultado:** El resultado sube atacando el paso que más falla. Casi siempre es la extracción de datos (una fuente caída o lenta) o la falta de recursos para entrenar; se arregla con reintentos, tiempos de espera y alertas.
- **Guía paso a paso:**
   1. Abre el historial del orquestador y cuenta en qué paso falla cada ejecución.
   2. Toma el paso que más falla y lee el error (fuente caída, memoria insuficiente, dato inválido).
   3. Corrige la causa: reintentos con espera para fuentes inestables, más memoria o una máquina en la nube para entrenar.
   4. Agrega una alerta en ese paso para enterarte en minutos si vuelve a fallar.
   5. Deja correr el pipeline una o dos semanas. Con el paso corregido, la tasa sube a 95 % o más.
- **Herramientas:** Prefect, Airflow o Dagster, y GitHub Actions (directo), uv y Docker (indirecto), Cómputo en la nube (Modal, RunPod, SageMaker, Vertex AI, Azure ML) (indirecto)
- **Capas:** Pipeline

### 14. Mismas transformaciones en entrenamiento y producción

- **Término:** Training-serving skew prevention · **Prioridad:** Obligatoria
- **Indicador:** `Training-serving skew` (diferencia entre entrenamiento y producción), en % variables
- **Medición:** Diferencia de distribución de cada característica entre entrenamiento y producción
- **Pregunta:** ¿El modelo recibe los datos en producción igual que los vio al entrenar?
- **Si no se cumple:** Si la diferencia es grande, se bloquea el despliegue hasta unificar el código de preparación.
- **Qué significa:** El modelo aprende con variables calculadas de cierta forma. Si en producción se calculan diferente (otra unidad, otro redondeo, otro orden), el modelo recibe datos que no conoce (diferencia entre entrenamiento y producción, training-serving skew). Hoy el [valor] % de las variables difiere. Es un error silencioso: el modelo responde, pero se equivoca más.
- **Dónde se construye:** Validación en producción · feature store
   1. Ve al código de preparación de variables y lista cada variable que usa el modelo.
   2. Guarda una muestra de las variables de entrenamiento y otra de las que llegan al servicio en producción.
   3. Compara cada variable (rangos, promedios, nulos) con Pandera o Evidently.
   4. Variables con diferencia significativa ÷ variables totales × 100 = el indicador.
- **Mover el resultado:** El resultado baja a 0 usando un solo código para preparar las variables en los dos lados: una función compartida en el repositorio o un almacén de variables (feature store) como Feast.
- **Guía paso a paso:**
   1. Identifica qué variables difieren y compara cómo se calculan en el script de entrenamiento y en el servicio.
   2. Mueve ese cálculo a una sola función o módulo que importen los dos.
   3. Si muchas variables se comparten entre modelos, evalúa pasarlas a Feast.
   4. Agrega una prueba automática que compare una muestra de producción contra la de entrenamiento en cada despliegue.
   5. Despliega el servicio con el código compartido. Las diferencias desaparecen y el indicador queda en 0 %.
- **Herramientas:** Feast (directo), uv y Docker (indirecto), Pandera o Great Expectations (indirecto), FastAPI, BentoML o vLLM (indirecto)
- **Capas:** Características, Serving / infraestructura

### 15. Latencia y costo de inferencia

- **Término:** Inference SLO · **Prioridad:** Recomendada
- **Indicador:** `p95 inference latency / cost per 1k predictions` (latencia y costo de inferencia), en ms
- **Medición:** Tiempo p95 por predicción y costo por mil predicciones
- **Pregunta:** ¿El modelo responde lo bastante rápido y a un costo razonable?
- **Si no se cumple:** Se alerta cuando supera el tope y se revisa el tamaño del modelo, la máquina y el uso de caché.
- **Qué significa:** Mide cuánto tarda el modelo en responder. Se usa el percentil 95 (p95): el tiempo dentro del cual responde el 95 % de las peticiones, para que las lentas no se escondan detrás del promedio (latencia de inferencia). Hoy es [valor] ms. Si supera el tope, la aplicación se siente lenta o se cae por tiempos de espera.
- **Dónde se construye:** Servicio (FastAPI) · Prometheus
   1. Ve al servicio (FastAPI o BentoML) y expón métricas de tiempo por petición.
   2. Conecta Prometheus para que recoja esas métricas cada pocos segundos.
   3. Crea en Grafana un panel con el p95 y una alerta cuando pase el tope.
   4. El valor del p95 en la semana es el indicador.
- **Mover el resultado:** El resultado baja reduciendo el trabajo de cada petición: un modelo más pequeño o comprimido, una máquina adecuada, variables preparadas de antemano (caché) o predicciones por lotes cuando no se necesitan al instante.
- **Guía paso a paso:**
   1. Mira en Grafana en qué momentos sube la latencia (horas pico, peticiones grandes).
   2. Mide por separado el tiempo de preparar las variables y el de la predicción, para saber cuál es el lento.
   3. Si es la preparación, guarda en caché lo que se repite; si es el modelo, prueba uno más pequeño o cuantizado.
   4. Ajusta la máquina o el número de réplicas del servicio según la carga.
   5. Despliega y observa una semana en Grafana. Con el cuello de botella resuelto, el p95 baja de 200 ms.
- **Herramientas:** FastAPI, BentoML o vLLM (directo), Prometheus y Grafana (directo), Hugging Face Transformers con PEFT (LoRA) (indirecto)
- **Capas:** Serving / infraestructura, Modelo / arquitectura

### 16. Despliegue gradual y reversión

- **Término:** Shadow / canary deployment · **Prioridad:** Según el proyecto
- **Indicador:** `Rollback time` (tiempo de reversión), en min
- **Medición:** Minutos para volver al modelo anterior
- **Pregunta:** ¿Cuánto tardo en volver al modelo anterior si el nuevo falla?
- **Si no se cumple:** Se avisa y se automatiza la reversión; se repite el simulacro hasta cumplir el tiempo acordado.
- **Qué significa:** Si un modelo nuevo falla en producción, hay que volver al anterior. Este indicador mide cuántos minutos toma esa vuelta atrás (tiempo de reversión, rollback time). Hoy son [valor] minutos. Mientras más tarde, más predicciones malas reciben los usuarios.
- **Dónde se construye:** Registro + servicio (simulacro)
   1. Ve al registro de modelos y confirma que la versión anterior sigue disponible con su alias.
   2. En el servicio, haz que el modelo se cargue por alias, para que revertir sea solo cambiar el alias.
   3. Escribe el procedimiento de reversión y quién lo ejecuta.
   4. Haz un simulacro y cronometra desde la decisión hasta que el modelo anterior responde: ese tiempo es el indicador.
- **Mover el resultado:** El resultado baja automatizando la reversión: un solo comando o botón que cambie el alias en el registro y recargue el servicio, más despliegues graduales (canary) que detecten el fallo antes de que llegue a todos.
- **Guía paso a paso:**
   1. Haz un simulacro y anota cuánto tarda cada paso de la reversión.
   2. Elimina los pasos manuales: crea un comando o un flujo en GitHub Actions que cambie el alias y recargue el servicio.
   3. Configura el despliegue gradual: el modelo nuevo atiende primero una parte pequeña del tráfico.
   4. Conecta una alerta de Grafana o Evidently que avise cuándo revertir.
   5. Repite el simulacro. Con la reversión automatizada, el tiempo baja a 15 minutos o menos.
- **Herramientas:** FastAPI, BentoML o vLLM (directo), MLflow Model Registry (indirecto), Prometheus y Grafana (indirecto)
- **Capas:** Serving / infraestructura, Registro de modelos

## Monitoreo y reentrenamiento

### 17. Monitorea la deriva de los datos

- **Término:** Data drift monitoring · **Prioridad:** Obligatoria
- **Indicador:** `Population Stability Index (PSI)` (índice de estabilidad de la población), en PSI
- **Medición:** PSI de las características principales frente al entrenamiento
- **Pregunta:** ¿Los datos de hoy se parecen a los del entrenamiento?
- **Si no se cumple:** Entre 0,10 y 0,25 se vigila; desde 0,25 se alerta y se evalúa reentrenar con datos recientes.
- **Qué significa:** Compara cómo son los datos que llegan hoy con los datos con que se entrenó el modelo. El índice de estabilidad de la población (PSI) lo resume en un número: menos de 0,10, los datos se parecen; entre 0,10 y 0,25, empiezan a cambiar; desde 0,25, cambiaron mucho (deriva de datos, data drift). Hoy es [valor]. Si empiezan a llegar casos de un origen nuevo, el modelo está viendo un mundo distinto al que conoce.
- **Dónde se construye:** Evidently sobre las entradas de producción
   1. Guarda una muestra de referencia de los datos de entrenamiento en el almacenamiento.
   2. Guarda las entradas que recibe el modelo en producción (base de datos o almacenamiento).
   3. Programa Evidently para comparar cada semana las dos muestras, variable por variable.
   4. El PSI de las variables principales es el indicador.
- **Mover el resultado:** La deriva no se arregla tocando el monitor: se arregla actualizando el modelo con datos que representen el mundo actual. Primero se confirma qué variable cambió y si eso bajó la precisión; si bajó, se reentrena con datos recientes.
- **Guía paso a paso:**
   1. Abre el reporte de Evidently y busca qué variable tiene el PSI más alto.
   2. Averigua con el negocio qué cambió (un canal nuevo, una campaña, un cambio de precios).
   3. Revisa si la precisión en producción también bajó; si no bajó, vigila y documenta.
   4. Si bajó, reentrena con datos recientes que incluyan el cambio y compara contra el campeón.
   5. Publica el retador si gana y actualiza la muestra de referencia. El PSI vuelve a menos de 0,10, porque el modelo ya conoce los datos actuales.
- **Herramientas:** Evidently (directo), S3, Google Cloud Storage, Postgres o Supabase (indirecto)
- **Capas:** Monitoreo, Datos

### 18. Monitorea el desempeño real

- **Término:** Performance monitoring (concept drift) · **Prioridad:** Recomendada
- **Indicador:** `Live accuracy` (precisión en producción), en %
- **Medición:** Métrica principal calculada con las etiquetas reales que llegan después
- **Pregunta:** ¿El modelo sigue acertando en la vida real?
- **Si no se cumple:** Si cae más de lo acordado frente a la prueba, se dispara el reentrenamiento.
- **Qué significa:** Es la nota real del modelo en producción: cada predicción se compara con lo que pasó después (el resultado real). Ese «lo que pasó» se llama resultado real (ground truth) y la nota, precisión en producción (live accuracy). Hoy acierta [valor] de cada 100. En la prueba acertaba 88; si cae más de 5 puntos, el modelo envejeció (deriva de concepto, concept drift).
- **Dónde se construye:** Evidently + resultados reales guardados
   1. Guarda cada predicción con su ID, fecha y versión del modelo en la base de datos.
   2. Cuando llegue el resultado real (del sistema de origen), únelo con la predicción por ID.
   3. Programa Evidently o una consulta semanal que calcule la precisión con esos pares.
   4. El porcentaje de aciertos de la semana es el indicador.
- **Mover el resultado:** El resultado sube reentrenando con datos recientes que incluyan los resultados reales nuevos. Si después de reentrenar sigue bajo, cambió el problema: hay que revisar las variables con el negocio.
- **Guía paso a paso:**
   1. Revisa en qué segmentos y desde qué semana bajó la precisión.
   2. Cruza con el reporte de deriva para ver si coincide con un cambio en los datos.
   3. Arma un dataset con los meses más recientes, incluyendo los resultados reales nuevos.
   4. Reentrena, compara contra el campeón con datos recientes y publica si gana.
   5. Mide de nuevo una o dos semanas después. Con el modelo actualizado, la precisión vuelve a 83 % o más.
- **Herramientas:** Evidently (directo), S3, Google Cloud Storage, Postgres o Supabase (indirecto)
- **Capas:** Monitoreo, Datos

### 19. Reentrenamiento con disparadores

- **Término:** Continuous training · **Prioridad:** Recomendada
- **Indicador:** `Model staleness` (antigüedad del modelo), en días
- **Medición:** Días desde el último entrenamiento del modelo en producción
- **Pregunta:** ¿El modelo es demasiado viejo?
- **Si no se cumple:** Se avisa y se agenda el reentrenamiento antes de que venza el periodo acordado.
- **Qué significa:** Cuenta los días desde el último entrenamiento del modelo que está en producción (antigüedad del modelo, model staleness). Hoy son [valor] días. Un modelo es como un mapa: mientras más viejo, más se aleja de las calles reales. El límite depende de qué tan rápido cambia el negocio.
- **Dónde se construye:** Registro (fecha del último entrenamiento)
   1. Ve al registro de modelos y toma la fecha de entrenamiento del modelo en producción.
   2. Acuerda con el negocio el periodo máximo (por ejemplo, 90 días).
   3. Programa el cálculo diario: hoy − fecha de entrenamiento.
   4. Ese número de días es el indicador; se muestra junto al límite.
- **Mover el resultado:** El resultado baja automatizando el reentrenamiento: por calendario (cada mes o trimestre) o por señal (cuando la deriva o la caída de precisión lo piden). Así el modelo no depende de que alguien se acuerde.
- **Guía paso a paso:**
   1. Revisa por qué no se reentrenó a tiempo (nadie lo agendó, el pipeline falla, faltan datos nuevos).
   2. Ve al orquestador y programa el reentrenamiento con el periodo acordado.
   3. Agrega un disparador por alerta: si el PSI pasa de 0,25 o la precisión cae, se lanza el reentrenamiento.
   4. Haz que el pipeline compare contra el campeón y publique solo si gana.
   5. Corre el primer reentrenamiento automático. Al publicarse, el contador vuelve a cero y se mantiene bajo el límite.
- **Herramientas:** Prefect, Airflow o Dagster, y GitHub Actions (directo), Cómputo en la nube (Modal, RunPod, SageMaker, Vertex AI, Azure ML) (indirecto), Evidently (indirecto)
- **Capas:** Pipeline, Datos

### 20. Retroalimentación humana

- **Término:** Human feedback loop · **Prioridad:** Según el proyecto
- **Indicador:** `Human override rate` (tasa de corrección humana), en %
- **Medición:** % de predicciones que una persona cambia
- **Pregunta:** ¿Las personas confían en lo que predice el modelo?
- **Si no se cumple:** Se avisa y se revisan los casos corregidos: pasan a etiquetas para el próximo entrenamiento.
- **Qué significa:** Cuando una persona revisa una predicción y la cambia (por ejemplo, cambia la categoría que puso el modelo), eso es una corrección humana (human override). Este indicador dice cuántas de cada 100 predicciones corrigen las personas. Hoy son [valor]. Pocas correcciones indican confianza; muchas, que el modelo no está sirviendo o que las personas no confían en él.
- **Dónde se construye:** Herramienta de etiquetado · registro de correcciones
   1. Ve a la aplicación donde las personas ven la predicción y agrega una forma de corregirla (un botón o un campo).
   2. Guarda cada corrección con la predicción original, la nueva y quién la hizo.
   3. Envía las correcciones a Label Studio o Argilla como etiquetas candidatas.
   4. Correcciones ÷ predicciones revisadas × 100 = el indicador.
- **Mover el resultado:** El resultado baja cuando las correcciones se convierten en aprendizaje: se revisan, se vuelven etiquetas y entran al próximo entrenamiento. También hay que preguntar a las personas por qué corrigen, porque a veces falta una variable que ellas sí ven.
- **Guía paso a paso:**
   1. Agrupa las correcciones del periodo por tipo (qué predijo el modelo y qué pusieron las personas).
   2. Habla con dos o tres de las personas que más corrigen y anota qué información usan para decidir.
   3. Pasa las correcciones validadas a la herramienta de etiquetado y agrégalas al dataset.
   4. Si hay una señal que las personas usan y el modelo no, conviértela en variable.
   5. Reentrena y publica. Cuando el modelo aprende de esos casos, las personas corrigen menos y el indicador baja a 10 % o menos.
- **Herramientas:** Label Studio o Argilla (directo)
- **Capas:** Etiquetado, Monitoreo

## Herramientas en orden de uso

| N° | Herramienta | Etapa | Cuándo se usa |
|---|---|---|---|
| 1 | uv y Docker | Preparación del proyecto | Siempre |
| 2 | S3, Google Cloud Storage, Postgres o Supabase | Preparación del proyecto | Siempre |
| 3 | DVC o lakeFS | Datos | Siempre |
| 4 | Pandera o Great Expectations | Datos | Siempre |
| 5 | Label Studio o Argilla | Datos | Si las etiquetas las ponen personas |
| 6 | Python con pandas, scikit-learn, XGBoost o PyTorch | Entrenamiento | Siempre |
| 7 | Hugging Face Transformers con PEFT (LoRA) | Entrenamiento | Solo si se ajusta un LLM |
| 8 | Feast | Entrenamiento | Solo con muchas características compartidas |
| 9 | Optuna | Entrenamiento | Recomendado |
| 10 | Cómputo en la nube (Modal, RunPod, SageMaker, Vertex AI, Azure ML) | Entrenamiento | Según el tamaño del modelo |
| 11 | MLflow Tracking o Weights & Biases | Seguimiento y registro | Siempre |
| 12 | MLflow Model Registry | Seguimiento y registro | Siempre |
| 13 | Prefect, Airflow o Dagster, y GitHub Actions | Automatización y despliegue | Recomendado |
| 14 | FastAPI, BentoML o vLLM | Automatización y despliegue | Siempre que se despliega |
| 15 | Evidently | Vigilancia en producción | Siempre en producción |
| 16 | Prometheus y Grafana | Vigilancia en producción | Siempre en producción |
