# Cuenta 2 de TikTok de Drinking Wrapped

Videos que parecen hechos con el celu, no publicidades. Sin voz IA, sin clips de stock.

| Formato | Qué es | Por qué funciona |
|---|---|---|
| `chat` | El grupo de amigos hablando, mensaje a mensaje, y alguien comparte una captura de la app | Las historias en chat son de lo más visto en TikTok y la app aparece sola, como parte del chiste |
| `wrapped` | Resumen del año en pantallas de colores, un dato por pantalla, al ritmo de la música | Es diciembre: todo el mundo está mirando su resumen anual. Es justo lo que hace la app |
| `notas` | Una lista que se escribe sola en una app de notas | Formato "cosas que…", se guarda y se manda a amigos |

Reglas de escritura: titular en minúscula y en primera persona, estructura viral (POV, "nadie:", "el grupo
el domingo"), remate al final, la app nunca en la primera pantalla. Tono fiestero pero dentro de las normas
de TikTok sobre alcohol: nada de retos, de incitar a tomar más ni de mostrar exceso.

Los guiones de fecha especial llevan `"desde"` y/o `"hasta"` (AAAA-MM-DD): fuera de esas fechas se saltean.
Se gastan 5 por día. Cuando se acaban, el workflow falla con "No quedan guiones nuevos": hay que agregar
más en `content/`.

```bash
pip install pillow numpy          # y ffmpeg
python tiktok2/make.py --list
python tiktok2/make.py --preview 6
python tiktok2/estado.py            # qué pasó en Buffer/TikTok con los últimos videos
```

En GitHub, el workflow con `estado=true` corre solo ese último chequeo, sin publicar nada.

Publicación: `.github/workflows/tiktok2.yml`, 5 por día (10, 13, 16, 19 y 22 h). Solo publica en el canal
de Buffer que diga la variable `TIKTOK2_CHANNEL`, con la clave del secreto `BUFFER2_API_KEY` (la cuenta de
Buffer de la cuenta 2, separada de la de la cuenta 1); si falta alguno, no hace nada.
