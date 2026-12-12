---
id: montaje-inicial
version: 0.1.0
estado: borrador
---
# Montaje inicial · Vercel con Supabase

Lo que se hace **una sola vez** por repositorio, antes del primer despliegue. Lo hace **Juanse a mano** (A98): los agentes no tienen credenciales. El Líder DevOps copia esta lista en `plan-despliegue.md`, marca lo que ya existe según el diagnóstico y completa los nombres concretos del repositorio.

Cada casilla se marca cuando está hecha. El plan no pasa a los scripts mientras quede una casilla de las secciones 1 a 4 sin marcar.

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
- [ ] Cargar en GitHub (Settings → Secrets) solo lo que la tubería necesita, con el mismo nombre que usa el flujo.

## 4. Dominio y certificado

- [ ] Agregar el dominio en Vercel (si lo hay).
- [ ] Crear los registros DNS que pide Vercel en el proveedor del dominio.
- [ ] Esperar a que Vercel emita el certificado y confirmar que el sitio abre con `https`.

## 5. Para los scripts de la oficina

- [ ] Iniciar sesión en la CLI de Vercel y en la de Supabase en la máquina de Juanse (las sesiones quedan fuera del repositorio).
- [ ] Anotar en la ficha del repositorio qué URL es la de pruebas y cuál la de producción: `verificar-salud` las necesita.

---
Historial: 0.1.0 (2026-12-12) primera versión (A98).
