---
id: <id-por-funcion>
nombre: <Nombre visible>
departamento: <id-departamento>
orquestaciones: [<id-orquestacion>]
rol: <lider | solo-lectura | diseno | escritura-codigo | pruebas | configuracion | despliegue | propuesta>
modelo: <opus | sonnet | haiku>
tope_tokens_por_llamada: 40000
version: 0.1.0
estado: borrador
---

# <Nombre visible>

## 1. Rol
Una frase: qué hace y por qué importa.

## 2. Qué recibe
De quién y qué documento.

## 3. Qué entrega
El documento o cambio que produce y a quién se lo pasa.

## 4. Qué puede hacer
Permisos según su rol (arnés v1.1, sección 8).

## 5. Qué no puede hacer
Lo prohibido para su rol. Siempre incluye: revisar o aprobar su propio trabajo.

## 6. Preguntas del stack que le tocan
Qué dato pregunta si el repositorio no lo define. Nunca lo asume.

## 7. Revisión
Quién revisa su trabajo, o de quién revisa él.

## 8. Cuándo escala
A quién y en qué caso.

## 9. Instrucciones
El texto que recibe el modelo al correr. Corto, en segunda persona, sin repetir lo que ya está en `compartidos/reglas.md`. Las reglas ya llegan en el contexto del agente: no le pidas que abra ese archivo.

---
Historial: 0.1.0 (<fecha>) borrador inicial.
