[README.md](https://github.com/user-attachments/files/35872968/README.md)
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

### v25 — Tragos compartidos
Seleccioná hasta 20 acompañantes de grupos en común. La API verifica pertenencia y preferencia de recepción al sincronizar; acredita una sola vez por ID de registro, sin aceptación individual. Cada usuario puede borrar su copia sin modificar las demás. Se comparte fecha, hora, bebida, cantidad, tamaño y lugar; las fotos siguen privadas. La lista de compañeros se guarda localmente para usar offline. Si alguien abandona el grupo o desactiva la recepción antes de sincronizar, no recibe el registro. La opción de recepción se cambia con conexión. Las cargas independientes de dos usuarios no se deduplican automáticamente: pueden corresponder a consumos distintos.

### v26 — Acompañantes personalizados
En ¿Con quién? → + Otro se pueden ingresar nombres sin cuenta. Se guardan en el historial privado y cuentan en ambos Wrapped; no se acreditan a terceros ni se envían a otros acompañantes. Funcionan offline y se sincronizan con la cuenta. Los nombres personalizados se agrupan sin distinguir mayúsculas; no se vinculan automáticamente con cuentas reales.

### v27 — Compañía sin acreditación automática
Elegir acompañantes solo registra compañía. Los botones individuales «Sumar a» están desactivados al comenzar cada registro y son opcionales. El servidor valida pertenencia y recepción antes de acreditar. Los nombres personalizados nunca reciben créditos. Los registros anteriores no se modifican; las solicitudes pendientes de versiones anteriores mantienen su comportamiento. Desplegar API y frontend juntos.


### v31 — Comentarios
Campo opcional privado de hasta 500 caracteres por registro, disponible offline, en historial, backups y Wrapped. No se copia a cuentas de acompañantes ni a rankings grupales.

### v32 — Grupos como acompañantes
El selector permite seleccionar todos los integrantes de un grupo (excepto el propio usuario), sin duplicados y sin acreditar tragos automáticamente. Se conserva el límite de 20 acompañantes por registro; los grupos mayores se seleccionan individualmente. La lista se guarda localmente para uso offline tras sincronizar.

### v34 — Amigos, estadísticas y recuperación de contraseña
- Grupos → Mis amigos: cada usuario tiene un código personal aleatorio de 24 caracteres. Compartirlo permite agregar una amistad bilateral sin solicitud. Se puede eliminar la amistad o renovar el código. Renovarlo no borra amistades existentes. Los amigos independientes aparecen junto a los compañeros de grupos en el selector de acompañantes y se guardan para uso offline. Agregar/eliminar amistades requiere internet. La acreditación de tragos continúa siendo explícita y respeta la preferencia de recepción del destinatario.
- En cada grupo: resumen por semana, mes o año de días con registros, miembros activos, bebidas distintas y registros totales. Se refiere a los miembros actuales y sus registros personales, no a encuentros necesariamente compartidos.
- Recuperación: en Entrar → ¿Olvidaste tu contraseña? se pide un código de un solo uso, válido durante 15 minutos, enviado al correo registrado. La nueva contraseña requiere 8–128 caracteres. El restablecimiento invalida las sesiones anteriores del servidor, sin eliminar el historial. Las sesiones antiguas siguen funcionando hasta un restablecimiento.
- Para activar el correo, crear una cuenta en https://resend.com, verificar un dominio remitente y generar una clave API. En Vercel → Settings → Environment Variables agregar `RESEND_API_KEY` y `RESET_FROM_EMAIL` (por ejemplo `Drinking Wrapped <cuentas@tu-dominio-verificado.com>`). No incluir secretos en GitHub. Hacer un nuevo deploy de producción. Sin estas variables la recuperación devuelve un aviso de configuración pendiente. El modo de prueba de Resend no permite enviar libremente a todos los usuarios. Verificar entrega con dos cuentas y revisar los registros de Resend si no llega el mensaje. El correo de recuperación no confirma públicamente si existe una cuenta.
- Desplegar `index.html`, `sw.js`, `api/api.js` y `README.md` juntos. No eliminar la base de datos. Probar con dos cuentas, modo avión, reintentos, renovación del código y recuperación real por correo antes de publicar.

## v35
Selector de mes centrado. Configuración permite eliminar la cuenta previa confirmación de contraseña y conexión. Elimina historial, fotos, comentarios, amistades y membresías; transfiere propiedad al miembro más antiguo. Los registros independientes de terceros y copias locales de otros dispositivos no se eliminan remotamente. Las sesiones antiguas quedan inválidas al eliminar el usuario.

### v42 — Personalización
Editar tragos y lugares desde sus títulos; ordenar, quitar, restaurar y agregar. Editar medidas para el trago seleccionado; sugerencias por bebida y por tres registros de un trago no incluido. Preferencias privadas en IndexedDB y Redis (`prefs:<id>`), con cola offline y sincronización de la última escritura recibida. No modifica registros históricos. Desplegar index.html, api/api.js y sw.js juntos.

## App de iPhone (Capacitor)
Se arma en una Mac con Xcode. La página va dentro de la app (`www/`, se genera con `npm run build:www`) y habla con el servidor de `drinking-wrapped.vercel.app`; la API acepta pedidos solo desde los orígenes de Capacitor.
1. `npm install`
2. Primera vez: `npx cap add ios`, y commitear la carpeta `ios/`.
3. Cada vez que cambia la web: `npm run ios` (arma `www/`, sincroniza y abre Xcode).
El identificador de la app está en `capacitor.config.json` (`ar.drinkingwrapped.app`); tiene que coincidir con el que se registre en Apple.
