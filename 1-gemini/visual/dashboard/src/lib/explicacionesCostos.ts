// Letreros de la página 6 · Costos (A116, pedido de Juanse el 2026-12-21): cada título explica, en palabras simples y con
// su término técnico, qué es, para qué sirve, por qué importa y qué se puede mejorar con esa información.
// Mismo formato que los indicadores del dashboard 21 (ExplicacionIndicador). Hechos por Claude; Gemini puede pulirlos.
import type { Explicacion } from '../components/common/ExplicacionIndicador';

type Mapa = Record<string, Explicacion>;

// Las 4 tarjetas de arriba (ids de los kpis de costos.json)
export const KPIS_COSTOS: Mapa = {
  tokens: {
    termino: 'Tokens consumidos',
    simple: 'Los pedacitos de texto que Claude leyó y escribió en todas las corridas. Un token es más o menos tres cuartos de una palabra.',
    para_que: 'Medir cuánto trabajo le pidió la oficina a Claude, en la misma unidad en que se cuentan los límites del plan.',
    por_que: 'El plan tiene un tope de uso; si los tokens crecen sin control, se acaba antes de tiempo y los agentes se detienen.',
    mejora: 'Ver qué agentes gastan más (tabla de abajo) y recortar contexto repetido, usar caché o un modelo más chico donde alcance.',
  },
  costo: {
    termino: 'Costo estimado (USD de referencia)',
    simple: 'Lo que costarían esos tokens si se pagaran por la API, en dólares. Con el plan no se paga por token: es una referencia.',
    para_que: 'Comparar en una sola moneda agentes, modelos y meses, aunque usen distintos precios por token.',
    por_que: 'Sirve para saber si convendría pasar a la API o quedarse en el plan, y para defender el presupuesto con un número entendible.',
    mejora: 'Bajar el costo por paso: Sonnet donde Opus sobra, menos vueltas de corrección y prompts más cortos.',
  },
  'por-corrida': {
    termino: 'Costo por corrida',
    simple: 'Lo que cuesta, en promedio, un trabajo completo de principio a fin. Una corrida es un trabajo que la oficina hace de una vez.',
    para_que: 'Saber cuánto cuesta mandarle un encargo a la oficina y cuántos encargos caben en el mes.',
    por_que: 'Es el número que importa para decidir: más que el gasto total, dice si cada trabajo vale lo que cuesta.',
    mejora: 'Compararlo con «Antes de correr» y «Después»: si sube sin razón, revisar las corridas más caras.',
  },
  tope: {
    termino: 'Uso del tope por trabajo',
    simple: 'Qué porcentaje del freno de seguridad usa una corrida. El freno corta un trabajo si gasta más de (agentes + 6) × 40.000 tokens.',
    para_que: 'Ver qué tan cerca están las corridas de ser cortadas a la mitad por el freno.',
    por_que: 'Una corrida cortada gasta y no entrega nada. Si el uso se acerca al 100 %, el freno está muy justo o el proceso se alargó.',
    mejora: 'Si pasa del 70–80 % seguido, revisar por qué (más vueltas, contexto enorme) antes de subir el tope.',
  },
};

// Títulos de la página
export const TITULOS_COSTOS: Mapa = {
  serie: {
    termino: 'Serie temporal de gasto',
    simple: 'Cuánto se gastó cada día, sumando todas las corridas, en dólares de referencia. Es lo ya gastado, no un pronóstico.',
    para_que: 'Ver si el gasto sube, baja o tiene picos, y relacionarlos con lo que se hizo ese día.',
    por_que: 'Un pico sin explicación es una alerta: una corrida que se alargó o un loop que dio más vueltas de las normales.',
    mejora: 'Cuando haya un pico, abrir las corridas de ese día (trazas) y buscar el paso que se disparó.',
  },
  por_agente: {
    termino: 'Gasto acumulado por agente',
    simple: 'Cuánto ha gastado cada agente sumando todas sus corridas, y qué parte del total le toca.',
    para_que: 'Encontrar los agentes que más consumen: ahí está la mayor parte del ahorro posible.',
    por_que: 'Normalmente unos pocos agentes concentran casi todo el gasto (regla del 80/20). Optimizar al resto casi no cambia nada.',
    mejora: 'Al agente más caro: acortar su contexto, revisar si necesita Opus y si repite trabajo que hizo otro.',
  },
  escenarios: {
    termino: 'Escenarios de ahorro por modelo',
    simple: 'Cuánto se ahorraría si ciertos pasos usaran un modelo más barato, en tres supuestos: bajo, medio y alto.',
    para_que: 'Estimar antes de cambiar nada cuánto valdría la pena pasar pasos de Opus a Sonnet o Haiku.',
    por_que: 'Bajar de modelo ahorra, pero puede bajar la calidad: el número ayuda a decidir si el ahorro compensa el riesgo.',
    mejora: 'Probar el cambio primero en sombra (el router lo anota sin aplicarlo) y comparar la calidad con los evals.',
  },
  por_repo: {
    termino: 'Costos por repositorio',
    simple: 'Cuánto ha costado trabajar en cada proyecto que se le dio a la oficina.',
    para_que: 'Saber qué proyecto se lleva más trabajo de los agentes.',
    por_que: 'Ayuda a repartir el plan entre proyectos y a cobrar o justificar el trabajo de cada uno.',
    mejora: 'Si un proyecto cuesta mucho por corrida, revisar su ficha de parámetros y el tamaño de los encargos.',
  },
};

// Columnas de la tabla por agente y por repositorio
export const COLUMNAS_COSTOS: Mapa = {
  agente: {
    termino: 'Agente',
    simple: 'El rol de IA que hizo el trabajo, por ejemplo el líder, el arquitecto o el evaluador. Cada uno tiene su ficha con modelo e instrucciones.',
    para_que: 'Saber a quién atribuir cada gasto.',
    por_que: 'Sin saber quién gasta, no se sabe dónde optimizar.',
    mejora: 'Comparar agentes con la misma tarea en distintos departamentos para copiar lo que funciona.',
  },
  tokens: {
    termino: 'Tokens consumidos',
    simple: 'Lo que leyó y escribió ese agente en todas sus corridas.',
    para_que: 'Medir su carga de trabajo en la unidad del plan.',
    por_que: 'Muchos tokens de entrada suelen ser contexto repetido; muchos de salida, respuestas demasiado largas.',
    mejora: 'Caché del contexto fijo y pedir respuestas más cortas o en formato estructurado.',
  },
  inversion: {
    termino: 'Inversión (USD de referencia)',
    simple: 'Lo que costarían sus tokens con el precio de su modelo. Opus cuesta varias veces más por token que Sonnet.',
    para_que: 'Comparar agentes que usan modelos distintos.',
    por_que: 'Dos agentes con los mismos tokens pueden costar muy distinto según el modelo.',
    mejora: 'Si un agente caro hace una tarea simple, probarlo con un modelo más chico.',
  },
  proporcion: {
    termino: 'Proporción del total',
    simple: 'Qué porcentaje de todo el gasto se lleva ese agente.',
    para_que: 'Ver de un vistazo quién pesa más en la cuenta.',
    por_que: 'Priorizar: optimizar al que se lleva el 30 % ahorra más que al que se lleva el 2 %.',
    mejora: 'Empezar siempre por la barra más larga.',
  },
  repositorio: {
    termino: 'Repositorio',
    simple: 'El proyecto de código sobre el que trabajó la oficina.',
    para_que: 'Separar el gasto por proyecto.',
    por_que: 'Cada proyecto tiene su tamaño y su complejidad; mezclarlos esconde cuál es caro.',
    mejora: 'Comparar proyectos parecidos para ver cuál tiene encargos mejor definidos.',
  },
  piso: {
    termino: 'Piso (departamento)',
    simple: 'El equipo de agentes que trabajó en ese proyecto.',
    para_que: 'Saber qué tipo de trabajo se hizo: frontend, backend, datos…',
    por_que: 'El costo depende mucho del tipo de trabajo.',
    mejora: 'Si un piso es caro en todos los proyectos, revisar su proceso, no el proyecto.',
  },
  corridas: {
    termino: 'Corridas',
    simple: 'Cuántos trabajos completos se hicieron.',
    para_que: 'Dividir el gasto entre la cantidad de trabajos.',
    por_que: 'Un total alto con muchas corridas puede ser normal; con pocas, es una alerta.',
    mejora: 'Mirar siempre el costo por corrida, no solo el total.',
  },
  costo_total: {
    termino: 'Costo total',
    simple: 'La suma de todo lo gastado en ese proyecto, en dólares de referencia.',
    para_que: 'Saber cuánto se ha invertido en cada proyecto.',
    por_que: 'Ayuda a decidir si seguir invirtiendo o cambiar el enfoque.',
    mejora: 'Ponerle un presupuesto por proyecto y compararlo con esta cifra.',
  },
};

// «Antes de correr» (A113)
export const ANTES_DE_CORRER: Mapa = {
  titulo: {
    termino: 'Pronóstico de gasto (estimación previa)',
    simple: 'Cuánto podría gastar un trabajo ANTES de mandarlo, sin gastar nada: se calcula recorriendo los pasos de cada departamento.',
    para_que: 'Decidir con información si vale la pena correr un trabajo y de qué tamaño.',
    por_que: 'Cada corrida real gasta del plan; saberlo antes evita sorpresas.',
    mejora: 'Con cada corrida real el pronóstico se compara y se ajusta solo (ver «Después»).',
  },
  minimo: {
    termino: 'Escenario mínimo',
    simple: 'Lo que gastaría si todo sale bien a la primera: cada paso una vez, sin correcciones ni opcionales.',
    para_que: 'Saber el piso: menos de esto no se puede gastar.',
    por_que: 'Si el mínimo ya es caro, el problema es el proceso, no la suerte.',
    mejora: 'Bajar el mínimo es acortar los pasos fijos o usar modelos más chicos en ellos.',
  },
  tipico: {
    termino: 'Escenario típico',
    simple: 'Lo más probable: los pasos opcionales que deja el tamaño del encargo y una vuelta de corrección de un revisor.',
    para_que: 'Es el número para planear: cuánto cuesta un trabajo normal.',
    por_que: 'Es el que más se mira, por eso se compara con lo real en «Después».',
    mejora: 'Si lo real se aleja mucho, el ajuste automático lo corrige con 5 corridas.',
  },
  maximo: {
    termino: 'Escenario máximo (con freno)',
    simple: 'El peor caso: todos los opcionales y todas las vueltas posibles, pero cortado por el freno de seguridad de cada departamento.',
    para_que: 'Saber cuánto es lo máximo que puede costar, pase lo que pase.',
    por_que: 'El freno garantiza que un trabajo nunca se pase de ese número.',
    mejora: 'Si el ⚠ aparece seguido, el proceso podría gastar mucho más: revisar cuántas vueltas permite.',
  },
  departamento: {
    termino: 'Departamento (orquestación)',
    simple: 'El equipo de agentes y el orden de pasos que sigue. Va en el orden en que un proyecto pasa por la oficina.',
    para_que: 'Ver cuánto aporta cada equipo al gasto de un proyecto completo.',
    por_que: 'Un proyecto pasa por varios departamentos; el total es la suma.',
    mejora: 'Si un proyecto no necesita un departamento, sacarlo de la ruta ahorra todo su gasto.',
  },
  agentes: {
    termino: 'Agentes',
    simple: 'Cuántos agentes tiene ese departamento.',
    para_que: 'Entender el tamaño del equipo y por qué su freno es más alto o más bajo.',
    por_que: 'El freno crece con los agentes: (agentes + 6) × 40.000 tokens.',
    mejora: 'Más agentes no siempre es mejor: cada uno agrega pasos y tokens.',
  },
};

// «Después» (A114)
export const DESPUES: Mapa = {
  titulo: {
    termino: 'Calibración del pronóstico',
    simple: 'Compara cada corrida real con el pronóstico que se mostró antes de lanzarla, para ver qué tan bien se adivinó.',
    para_que: 'Saber si se le puede creer a «Antes de correr».',
    por_que: 'Un pronóstico que no se compara nunca mejora; uno que se compara aprende.',
    mejora: 'Con 5 corridas de un departamento, su pronóstico se corrige solo.',
  },
  corridas_medidas: {
    termino: 'Corridas medidas (muestra)',
    simple: 'Cuántas corridas reales ya se compararon con su pronóstico.',
    para_que: 'Saber cuánto creerle a los demás números.',
    por_que: 'Con 1 o 2 corridas cualquier conclusión es frágil; con más, es confiable.',
    mejora: 'Correr más trabajos reales; las de prueba no cuentan.',
  },
  dentro_del_rango: {
    termino: 'Cobertura del intervalo',
    simple: 'Qué porcentaje de corridas cayó entre el mínimo y el máximo pronosticados.',
    para_que: 'Saber si el rango es confiable.',
    por_que: 'Si muchas caen fuera, el rango está mal calibrado: demasiado estrecho o corrido hacia un lado.',
    mejora: 'Si baja de 80 %, revisar los supuestos del mínimo y del máximo.',
  },
  brecha_tipica: {
    termino: 'Error típico (mediana del error absoluto)',
    simple: 'Cuánto se equivoca normalmente el pronóstico, en %, sin importar si fue por arriba o por abajo.',
    para_que: 'Tener un solo número de qué tan bueno es el pronóstico.',
    por_que: 'Dentro de 15 % se considera acertado para planear.',
    mejora: 'Debería bajar con el tiempo; si no baja, algo del proceso cambia en cada corrida.',
  },
  tendencia: {
    termino: 'Tendencia (convergencia)',
    simple: 'Si el error se achica con el tiempo: compara las primeras corridas con las últimas.',
    para_que: 'Comprobar que el pronóstico está aprendiendo.',
    por_que: 'Si sube, algo cambió en el proceso (un agente nuevo, otro modelo).',
    mejora: 'Cuando empeore, revisar qué se cambió entre las primeras y las últimas corridas.',
  },
  grafico: {
    termino: 'Brecha por corrida',
    simple: 'Una barra por corrida: hacia arriba si gastó más de lo pronosticado, hacia abajo si gastó menos. La franja verde es la zona buena (±15 %).',
    para_que: 'Ver de un vistazo si los errores se achican y si siempre fallan para el mismo lado.',
    por_que: 'Si casi todas las barras van hacia arriba, el pronóstico se queda corto de forma sistemática (sesgo).',
    mejora: 'Un sesgo constante es justo lo que corrige el ajuste automático.',
  },
  departamento: {
    termino: 'Departamento (orquestación)',
    simple: 'El equipo de agentes que hizo el trabajo.',
    para_que: 'Ver qué equipo se pronostica bien y cuál no.',
    por_que: 'Cada equipo tiene su forma de trabajar y su propio error.',
    mejora: 'Corregir primero el que más se equivoca.',
  },
  corridas: {
    termino: 'Corridas (tamaño de la muestra)',
    simple: 'Cuántos trabajos reales de ese equipo ya se compararon con su pronóstico.',
    para_que: 'Saber cuánto creerle a los demás números de la fila.',
    por_que: 'Con 5 o más se activa el ajuste automático.',
    mejora: 'Las corridas de prueba no cuentan: solo las reales.',
  },
  pronostico: {
    termino: 'Pronóstico típico guardado (mediana)',
    simple: 'Lo que se dijo ANTES de correr que gastaría un trabajo normal, tomado de lo que se guardó al lanzar cada corrida.',
    para_que: 'Es la vara contra la que se mide lo real.',
    por_que: 'Como quedó guardado al lanzar, nadie puede «acomodarlo» después.',
    mejora: 'Si se aleja de lo real, el factor de ajuste lo acerca.',
  },
  real: {
    termino: 'Real (mediana)',
    simple: 'Lo que de verdad gastó, tomando el valor del medio. La mediana no se deja arrastrar por una corrida rarísima, como el promedio.',
    para_que: 'Conocer el costo real de mandarle un trabajo a ese equipo.',
    por_que: 'Es el número para planear cuántos trabajos caben en el plan.',
    mejora: 'Bajarlo es optimizar el proceso del equipo.',
  },
  brecha: {
    termino: 'Brecha (error relativo)',
    simple: 'Cuánto se equivocó el pronóstico, en %: real ÷ pronóstico − 1. Positivo: gastó más de lo dicho; negativo: menos.',
    para_que: 'Detectar dónde falla el pronóstico.',
    por_que: 'Una brecha grande dice que hay que ajustarlo o que el proceso del equipo cambió.',
    mejora: 'Dentro de ±15 % está bien; fuera, revisar.',
  },
  rango: {
    termino: 'Dentro del rango (cobertura)',
    simple: 'Cuántas corridas de ese equipo cayeron entre el mínimo y el máximo pronosticados.',
    para_que: 'Saber si el rango del equipo es confiable.',
    por_que: 'Una corrida fuera del rango es una sorpresa: justo lo que el pronóstico debía evitar.',
    mejora: 'Si varias caen fuera, revisar sus supuestos.',
  },
  tendencia_col: {
    termino: 'Tendencia (convergencia)',
    simple: 'Si el error del equipo se achica: compara sus primeras corridas con las últimas.',
    para_que: 'Comprobar que el pronóstico de ese equipo aprende.',
    por_que: 'Si sube, algo cambió en su proceso.',
    mejora: 'Revisar qué se cambió en ese equipo entre esas corridas.',
  },
  ajuste: {
    termino: 'Factor de calibración',
    simple: 'La corrección automática. «×1,10 aplicado» = el pronóstico se sube 10 % porque ese equipo gastaba más de lo dicho.',
    para_que: 'Que «Antes de correr» muestre números cada vez más cercanos a la realidad.',
    por_que: 'Antes de 5 corridas no se toca, para no perseguir la suerte; se limita entre ×0,5 y ×2.',
    mejora: 'Si el factor queda en un límite, el pronóstico base está muy lejos: revisarlo a mano.',
  },
  de_cerca: {
    termino: 'Detalle de un caso',
    simple: 'La corrida más reciente puesta sobre la regla que se mostró antes de correrla: del mínimo al máximo, con una raya en el típico y una flecha donde cayó lo real.',
    para_que: 'Entender un caso concreto de un vistazo, frente a los promedios de arriba.',
    por_que: 'Si la flecha cae cerca de la raya, se acertó; si cae fuera de la regla, se salió del rango.',
    mejora: 'Cuando cae fuera, revisar qué pasó en esa corrida (su traza).',
  },
};
