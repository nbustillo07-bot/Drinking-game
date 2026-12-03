[README.md](https://github.com/user-attachments/files/35837284/README.md)
# Drinking Wrapped

Web app (PWA) para registrar tragos, ver tu Wrapped anual y competir con grupos de amigos
(ranking semanal, mensual y anual, y gráficos de qué toma cada uno).

- `index.html`: toda la app (los tragos se guardan en el teléfono).
- `api/api.js`: función de Vercel para grupos y rankings (guarda en Upstash Redis).

## Deploy en Vercel

1. En esta carpeta: `npx vercel` (te loguea y crea el proyecto), después `npx vercel --prod`.
2. En vercel.com: Proyecto → Storage → Create Database → Upstash (Redis), plan gratis, conectarla al proyecto.
3. `npx vercel --prod` de nuevo para que tome las variables de la base.

La función acepta `KV_REST_API_URL`/`KV_REST_API_TOKEN` o `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`.

## Fotos opcionales
Las fotos se comprimen a JPEG y se guardan localmente junto al registro. No se sincronizan con el servidor ni se comparten con grupos. Los backups JSON incluyen las fotos. Descargar un backup antes de cerrar sesión o borrar datos del navegador. El almacenamiento local tiene un límite; si no hay espacio, se puede quitar la foto y guardar el trago.

## Administradores de grupos
El propietario registrado (`owner`) puede nombrar varios administradores, quitarles el rol, expulsarlos o transferir la propiedad sin perder su rol de admin. Los demás admins pueden nombrar admins, expulsar integrantes comunes y permitirles volver; no pueden expulsar ni degradar a otros admins ni al propietario. Los permisos se validan en operaciones atómicas Redis. Al salir o ser expulsado se pierde el rol de admin. El propietario debe transferir la propiedad antes de salir si quedan integrantes. El último integrante elimina el grupo. Los grupos existentes mantienen su propietario registrado; no se requiere migración. Si el creador original ya había transferido la propiedad, se conserva el propietario actual. Desplegar frontend y API juntos.
