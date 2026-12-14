---
id: montaje-inicial
version: 0.2.0
estado: borrador
---
# Montaje inicial · Vercel con Supabase

Lo que se hace **una sola vez** por repositorio, antes del primer despliegue. Lo hace **Juanse a mano** (A98): los agentes no tienen credenciales. El Líder DevOps copia esta lista en `plan-despliegue.md`, marca lo que ya existe según el diagnóstico y completa los nombres concretos del repositorio.

Cada casilla se marca cuando está hecha. El kit de operación no se entrega mientras quede una casilla de las secciones 1 a 5 sin marcar.

## 1. Supabase

- [ ] Crear el proyecto de **pruebas** (`<repo>-pruebas`) y anotar su referencia.
- [ ] Crear el proyecto de **producción** (`<repo>`) y anotar su referencia.
- [ ] Activar las copias de seguridad de producción que permita el plan contratado.
- [ ] Confirmar que las migraciones del repositorio están en `supabase/migrations/`.

## 2. Vercel

- [ ] Importar el repositorio de GitHub en Vercel.
- [ ] Confirmar el directorio raíz, el comando de compilación y la carpeta de salida (el diagnóstico dice cuáles).
- [ ] Dejar la rama principal como producción y las demás como vista previa (pruebas).

## 3. Variables de entorno

- [ ] Abrir la lista de nombres del plan (sale de `.env.example`).
- [ ] Cargar cada valor en Vercel, separado por entorno: **Preview** con el proyecto de pruebas de Supabase y **Production** con el de producción.
- [ ] Guardar las llaves de servicio de Supabase solo en el servidor, nunca en variables públicas (`NEXT_PUBLIC_`, `VITE_`).
- [ ] Las llaves que usa la tubería van en GitHub, por entorno (sección 5), no en el repositorio.

## 4. Dominio y certificado

- [ ] Agregar el dominio en Vercel (si lo hay).
- [ ] Crear los registros DNS que pide Vercel en el proveedor del dominio.
- [ ] Esperar a que Vercel emita el certificado y confirmar que el sitio abre con `https`.

## 5. GitHub, para el kit de operación

- [ ] Crear los entornos `pruebas` y `produccion` (Settings → Environments).
- [ ] En `produccion`, agregarse como **revisor obligatorio** y limitarlo a la rama principal: esa es la aprobación de cada publicación.
- [ ] Cargar los secretos **en cada entorno**, con los nombres de `ops/parametros.yaml` (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `SUPABASE_DB_URL`): en `pruebas` los del proyecto de pruebas y en `produccion` los de producción.
- [ ] Confirmar que GitHub Actions puede abrir issues en el repositorio (lo usa `vigilar.yml`).

## 6. Parámetros

- [ ] Responder las preguntas del Líder que llenan `ops/parametros.yaml`: URL de pruebas y de producción, recorridos críticos, cada cuánto vigilar, cuántos días guardar los respaldos y en cuánto tiempo tiene que poder deshacerse una publicación. Reemplaza la antigua «ficha del repositorio».

---
Historial: 0.2.0 (2026-12-12) los scripts de la oficina pasan a ser el kit de operación del proyecto (A101): entornos de GitHub con aprobación, secretos por entorno y `ops/parametros.yaml`. 0.1.0 (2026-12-12) primera versión (A98).
