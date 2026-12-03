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
