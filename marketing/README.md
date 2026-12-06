# TikTok de Drinking Wrapped (automático y casi gratis)

Videos verticales sin cara: capturas de la app con datos de ejemplo, voz IA en
español rioplatense, subtítulos grandes y placa final. Todo con Python, ffmpeg y
servicios gratis. **Ningún paso gasta créditos de Claude**: Claude solo hace falta
para escribir lotes nuevos de guiones en `content/videos.json` (cada 10 días más o menos).

## Cómo funciona

```
content/videos.json  →  make_video.py  →  out/<id>/video.mp4 + caption.txt  →  publish.py  →  Buffer  →  TikTok
   (guiones)            capturas (Playwright, datos falsos, sin internet)
                        voz (edge-tts gratis; si falla, Piper offline)
                        edición (Pillow + ffmpeg)
```

- **Automático:** `.github/workflows/tiktok.yml` corre todos los días a las 9:00 (hora
  argentina) en GitHub Actions, que es gratis porque el repo es público. Genera 2 videos y
  los deja en la cola de Buffer, que los publica en los horarios que elijas.
- **A mano:** en GitHub > Actions > "TikTok diario" > *Run workflow* generás uno cuando quieras.
- **Desde tu compu:** `python marketing/make_video.py --publish`.

## Qué tenés que hacer vos (una sola vez, ~20 min)

1. **Crear la cuenta de TikTok** con el mail de la app (drinkingapp3@gmail.com). Ponerle
   el link a drinking-wrapped.vercel.app en la bio y aclarar "+18".
2. **Crear cuenta gratis en [Buffer](https://buffer.com)** y conectar el TikTok (Channels >
   Connect TikTok). En la cola poné 2 horarios por día, por ejemplo 13:00 y 20:00.
3. **Sacar la API key de Buffer** (Settings > API) y cargarla en GitHub: repo > Settings >
   Secrets and variables > Actions > *New repository secret* → nombre `BUFFER_API_KEY`.
4. **Probar:** Actions > "TikTok diario" > *Run workflow* con `draft = true`. Mirá el borrador
   en Buffer. Si te gusta, desde ahí sale solo todos los días.
5. Opcional: para cambiar cuántos por día, creá la *variable* `TIKTOK_PER_DAY` (Settings >
   Secrets and variables > Actions > Variables).

## Usarlo en tu compu

```bash
pip install -r marketing/requirements.txt
python -m playwright install chromium        # una vez
# además necesitás ffmpeg (Mac: brew install ffmpeg)
python marketing/make_video.py --list        # ver guiones
python marketing/make_video.py               # genera el próximo
python marketing/make_video.py --id dato-01-higado --voice es-AR-ElenaNeural
cp marketing/.env.example marketing/.env     # poné la API key para usar --publish
```

## Por qué Buffer y no la API de TikTok directo

- La [Content Posting API](https://developers.tiktok.com/docs/en/content-posting-api-get-started)
  de TikTok publica directo, pero **mientras la app no pase la auditoría los videos quedan
  privados** (solo vos los ves), y la cuenta tiene que estar en privado.
- La auditoría está pensada para apps que usa mucha gente; según las
  [guías](https://developers.tiktok.com/doc/content-sharing-guidelines) **rechazan
  herramientas para subir a cuentas propias**. O sea, para nosotros no sale.
- La opción "subir como borrador" (`video.upload`) manda el video a la bandeja de TikTok y
  vos tocás Publicar. Sirve, pero no es automático y igual hay que crear la app de desarrollador.
- **Buffer ya está aprobado por TikTok**: publica en público. El plan gratis da 3 canales,
  10 posts en cola y API con 3000 pedidos por mes ([precios](https://buffer.com/pricing)).
  Si algún día Buffer cambia el plan, el plan B es pasar a borradores de TikTok.

## Reglas de TikTok que respetamos (importante)

- **Alcohol:** TikTok no deja promocionar ni vender alcohol, y el contenido que muestra
  consumo excesivo queda solo para +18 y **fuera del Para Ti**
  ([normas](https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities)).
  Por eso los guiones son de datos, mitos y cuidarse; nunca "tomá más", juegos de tomar ni
  gente tomando. Los datos de ejemplo de la app son moderados.
- **Menores:** nada que muestre o le hable a menores. Placa final con "+18 · Si tomaste, no manejes".
- **IA:** TikTok pide etiquetar el contenido generado con IA realista
  ([ayuda](https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content)).
  Cada caption dice "Voz generada con IA". Si querés, activá también la etiqueta de IA en la app.
- **Música:** no ponemos canciones con derechos. Podés dejar MP3 libres de derechos en
  `assets/music/` y se mezclan bajitos (Buffer manda como notificación los posts con música de TikTok).

## Qué contenido rinde (resumen de lo investigado)

- **Hook en el primer segundo:** el titular grande arriba es la miniatura y la primera frase
  abre una duda ("El café no te baja el alcohol"). Es lo que más pesa en la retención.
- **Subtítulos grandes**, 2 o 3 palabras por vez, palabra actual resaltada: mucha gente mira sin sonido.
- **Series numeradas** ("Dato #3", "Mito o verdad", "POV"): el algoritmo agrupa y la gente vuelve.
- **Duración** 20 a 40 segundos, sin intro, placa final corta.
- **Frecuencia:** 1 a 3 por día, constante durante semanas. No juzgar cuentas por 5 videos.
- **Comentarios:** preguntas al final ("¿Cuántos días sin tomar tuviste?") y responderlos.
- **No subir videos con marca de agua de otra red.**

Fuentes: [TikTok Content Posting API](https://developers.tiktok.com/docs/en/content-posting-api-get-started),
[guía de límites 2026](https://www.socialync.io/blog/tiktok-content-posting-api-guide-2026),
[Buffer + TikTok](https://support.buffer.com/articles/using-tiktok-with-buffer-oGEroY9Of2),
[Buffer API: subir media](https://developers.buffer.com/guides/hosting-media.md),
[patrones de videos sin cara](https://fluxnote.io/blog/how-to-make-faceless-ai-videos-go-viral)
(vende herramientas: tomar sus números con pinzas).

## Agregar guiones

Cada guion en `content/videos.json` tiene `id`, `tag`, `hook` (titular), `lines` (frase +
pantalla: `log`, `hist`, `groups`, `wrapped_month`, `wrapped_year`, `menu`), `caption` y
`hashtags` (máximo 5). Pedile a Claude "haceme 20 guiones nuevos para videos.json" y listo.
Chequeá que los datos de salud tengan fuente.
