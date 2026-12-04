[README.md](https://github.com/user-attachments/files/35843869/README.md)
# Drinking Wrapped

Web app (PWA) para registrar tragos, ver tu Wrapped mensual y anual y competir con grupos de amigos
(ranking semanal, mensual y anual, y gráficos de qué toma cada uno).

- `index.html`: toda la app (historial sin conexión y sincronización por cuenta).
- `api/api.js`: función de Vercel para grupos y rankings (guarda en Upstash Redis).

## Deploy en Vercel

1. En esta carpeta: `npx vercel` (te loguea y crea el proyecto), después `npx vercel --prod`.
2. En vercel.com: Proyecto → Storage → Create Database → Upstash (Redis), plan gratis, conectarla al proyecto.
3. `npx vercel --prod` de nuevo para que tome las variables de la base.

La función acepta `KV_REST_API_URL`/`KV_REST_API_TOKEN` o `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`.

## Fotos opcionales
Las fotos se comprimen a JPEG, se guardan en IndexedDB y se sincronizan de forma privada en Upstash. No aparecen en grupos. Los backups JSON incluyen las fotos disponibles en el dispositivo. El almacenamiento del dispositivo y de Upstash tiene límites; si falla un guardado, la app informa el error.

## Administradores de grupos
El propietario registrado (`owner`) puede nombrar varios administradores, quitarles el rol, expulsarlos o transferir la propiedad sin perder su rol de admin. Los demás admins pueden nombrar admins, expulsar integrantes comunes y permitirles volver; no pueden expulsar ni degradar a otros admins ni al propietario. Los permisos se validan en operaciones atómicas Redis. Al salir o ser expulsado se pierde el rol de admin. El propietario debe transferir la propiedad antes de salir si quedan integrantes. El último integrante elimina el grupo. Los grupos existentes mantienen su propietario registrado; no se requiere migración. Si el creador original ya había transferido la propiedad, se conserva el propietario actual. Desplegar frontend y API juntos.

### Wrapped mensual y anual
Desde Mi Wrapped se elige año y mes o resumen anual. Las historias se navegan con botones o deslizamiento horizontal. Las fotos del período aparecen al final, si existen, y se pueden ampliar.

## Sincronización offline (v18)
- Actualizar `index.html`, `sw.js` y `api/api.js` en el mismo commit. No borrar la base de datos.
- IndexedDB guarda cada cuenta y sus cambios pendientes; los registros anteriores de la cuenta activa se migran desde localStorage al abrir. Para iniciar sesión por primera vez o después de salir se necesita conexión.
- La app reintenta al recuperar conexión, al volver a primer plano y periódicamente mientras está abierta. No promete sincronizar con la app cerrada.
- Redis combina altas por ID y procesa borrados explícitos con marcas persistentes. Las fotos se guardan por separado y se entregan solo al dueño autenticado; los grupos siguen viendo únicamente sus resúmenes. Las versiones antiguas del cliente no pueden borrar registros por omisión, pero deben actualizarse para que sus borrados se sincronicen.
- El cierre de sesión conserva el historial privado local de la cuenta y los cambios pendientes. Para recuperarlos, volver a entrar con la misma cuenta en ese dispositivo. No borrar datos del navegador antes de sincronizar o exportar un backup. Un borrado confirmado en la nube prevalece sobre una copia antigua.
- La primera actualización debe probarse en dos dispositivos y con modo avión. Si el servidor antiguo ya sobrescribió datos, solo pueden recuperarse desde un dispositivo que aún los conserve o un backup. Revisar cuotas de almacenamiento y transferencia de Upstash por las fotos.


### v22 — Grupos
- Si el propietario sale, el integrante con mayor antigüedad registrada hereda la propiedad, aunque no sea admin. Los demás roles se conservan. Si queda vacío, se elimina el grupo.
- Los ingresos nuevos guardan un orden de ingreso en el servidor; los miembros anteriores a v22 no tenían ese dato y tienen prioridad sobre los nuevos, con desempate estable por ID. Salir o ser expulsado elimina la antigüedad.
- Propietario y admins pueden renombrar el grupo (hasta 30 caracteres); el código de invitación no cambia.
