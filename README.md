[README.md](https://github.com/user-attachments/files/35836737/README.md)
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
El creador registrado (`owner`) es el administrador, también en grupos existentes. Puede expulsar integrantes, permitirles volver a usar el código de invitación y transferir la administración. La expulsión bloquea nuevas entradas del mismo usuario y no borra sus registros personales. Los permisos y cambios de membresía se validan en Redis mediante operaciones atómicas. Para salir, un administrador debe transferir el rol si quedan otros integrantes; si está solo, elimina el grupo. Los grupos antiguos cuyo creador ya salió necesitan que el creador vuelva a entrar para administrar. Requiere desplegar conjuntamente el frontend y la API en Vercel.
