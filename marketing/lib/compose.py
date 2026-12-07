"""Edición del video (1080x1920, 30 fps) con Pillow + ffmpeg, estilo TikTok de ritmo rápido.

Cada guion es una lista de "escenas" con tiempos ya calculados por la voz:
  hook    texto gigante que entra de golpe + emoji + sacudón
  big     dato gigante (los números cuentan hacia arriba) + emoji
  app     captura de la app que entra deslizando, inclinada, con zooms en cada frase
  quiz    pregunta con 3 opciones; count = cuenta regresiva; reveal = marca la correcta
  cta     invitación final con flecha al perfil
Siempre: fondo animado, barra de progreso arriba y subtítulos palabra por palabra.
"""
import math
import random
import re
import subprocess
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
ASSETS = Path(__file__).resolve().parents[1] / "assets"
FONT = str(ASSETS / "fonts" / "Anton-Regular.ttf")
EMOJI_FONT = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
BG_A, BG_B = (46, 14, 10), (20, 6, 4)
YELLOW, WHITE, RED, GREEN, INK = (255, 212, 59), (255, 255, 255), (230, 57, 40), (46, 204, 113), (20, 6, 4)


@lru_cache(maxsize=64)
def font(size):
    return ImageFont.truetype(FONT, max(8, int(size)))


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_back(x):
    """Pasa un poquito de largo y vuelve (efecto rebote)."""
    x = min(max(x, 0.0), 1.0)
    c = 1.9
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


def wrap(text, fnt, max_w):
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    lines, cur = [], ""
    for word in text.split():
        test = f"{cur} {word}".strip()
        if d.textlength(test, font=fnt) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


# ---------- piezas gráficas ----------

@lru_cache(maxsize=32)
def emoji(ch, size):
    cps = "-".join(f"{ord(c):x}" for c in ch if ord(c) != 0xFE0F)
    png = ASSETS / "emoji" / f"{cps}.png"
    if png.exists():
        im = Image.open(png).convert("RGBA")
    else:
        f = ImageFont.truetype(EMOJI_FONT, 109)
        im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((80, 80), ch, font=f, embedded_color=True, anchor="mm")
        im = im.crop(im.getbbox())
    return im.resize((size, int(im.height * size / im.width)), Image.LANCZOS)


@lru_cache(maxsize=1)
def stripes():
    """Fondo: degradé con franjas diagonales suaves (se desplaza en cada cuadro)."""
    big = Image.new("RGB", (W + 400, H + 400))
    d = ImageDraw.Draw(big)
    for y in range(big.height):
        t = y / big.height
        d.line([(0, y), (big.width, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(BG_A, BG_B)))
    over = Image.new("RGBA", big.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(over)
    for x in range(-big.height, big.width, 200):
        od.polygon([(x, 0), (x + 90, 0), (x + 90 + big.height, big.height), (x + big.height, big.height)],
                   fill=(255, 255, 255, 9))
    big.paste(over, (0, 0), over)
    return big


@lru_cache(maxsize=1)
def glow_layer():
    g = Image.new("RGB", (W, H), (0, 0, 0))
    ImageDraw.Draw(g).ellipse([W * 0.1, H * 0.25, W * 0.9, H * 0.75], fill=(90, 30, 15))
    return g.filter(ImageFilter.GaussianBlur(160))


def background(t, bpm=124):
    off = int(t * 60) % 200
    bg = stripes().crop((off, off, off + W, off + H))
    pulse = max(0.0, 1 - ((t * bpm / 60) % 1) * 4)  # brillo que late con la música
    if pulse > 0:
        bg = Image.blend(bg, ImageChops.screen(bg, glow_layer()), 0.35 * pulse)
    return bg.copy()


@lru_cache(maxsize=64)
def text_block(text, size, max_w, colors=(WHITE,), stroke=8, line_gap=1.05, max_lines=4):
    """Bloque de texto centrado como imagen RGBA (las líneas alternan colores)."""
    while True:
        f = font(size)
        lines = wrap(text.upper(), f, max_w)
        if len(lines) <= max_lines or size < 50:
            break
        size -= 8
    lh = int(size * line_gap)
    img = Image.new("RGBA", (max_w + stroke * 4, lh * len(lines) + stroke * 4 + int(size * 0.3)), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i, ln in enumerate(lines):
        d.text((img.width / 2, stroke * 2 + i * lh), ln, font=f, fill=colors[i % len(colors)], anchor="ma",
               stroke_width=stroke, stroke_fill=(0, 0, 0))
    return img.crop(img.getbbox())


def paste_center(frame, img, cx, cy, scale=1.0, angle=0.0, alpha=1.0):
    if scale <= 0.01 or alpha <= 0:
        return
    im = img
    if abs(scale - 1) > 0.01:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BILINEAR)
    if abs(angle) > 0.2:
        im = im.rotate(angle, resample=Image.BICUBIC, expand=True)
    if alpha < 1:
        im = im.copy()
        im.putalpha(im.split()[3].point(lambda v: int(v * alpha)))
    frame.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2)), im)


@lru_cache(maxsize=16)
def phone(path, width=760):
    shot = Image.open(path).convert("RGB")
    h = int(shot.height * width / shot.width)
    shot = shot.resize((width, h), Image.LANCZOS)
    pad = 16
    fr = Image.new("RGBA", (width + pad * 2, h + pad * 2), (0, 0, 0, 0))
    m = Image.new("L", fr.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, fr.width - 1, fr.height - 1], 66, fill=255)
    fr.paste((12, 12, 12, 255), (0, 0), m)
    sm = Image.new("L", shot.size, 0)
    ImageDraw.Draw(sm).rounded_rectangle([0, 0, width - 1, h - 1], 52, fill=255)
    fr.paste(shot, (pad, pad), sm)
    blur = 30
    out = Image.new("RGBA", (fr.width + blur * 4, fr.height + blur * 4), (0, 0, 0, 0))
    sh = Image.new("RGBA", out.size, (0, 0, 0, 0))
    sh.paste((0, 0, 0, 180), (blur * 2, blur * 2 + 20), fr.split()[3])
    out = Image.alpha_composite(out, sh.filter(ImageFilter.GaussianBlur(blur)))
    out.paste(fr, (blur * 2, blur * 2), fr)
    return out


@lru_cache(maxsize=32)
def pill(text, size=50, fill=YELLOW, color=INK, pad=(34, 16)):
    f = font(size)
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    w = int(d.textlength(text.upper(), font=f))
    img = Image.new("RGBA", (w + pad[0] * 2, size + pad[1] * 2 + 10), (0, 0, 0, 0))
    ImageDraw.Draw(img).rounded_rectangle([0, 0, img.width - 1, img.height - 1], img.height // 2, fill=fill,
                                          outline=(0, 0, 0), width=5)
    ImageDraw.Draw(img).text((img.width / 2, img.height / 2), text.upper(), font=f, fill=color, anchor="mm")
    return img


# ---------- subtítulos ----------

def chunk_words(words, per=3):
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == per or w[0][-1:] in ".,;:?!":
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    return [(g[0][1], g[-1][2], g) for g in groups]


def draw_caption(frame, group, now, y):
    start, _, words = group
    pop_s = 1.0 + 0.25 * (1 - ease_out((now - start) / 0.09))
    txt = " ".join(w for w, _, _ in words).upper()
    probe = ImageDraw.Draw(Image.new("L", (1, 1)))
    base = 98
    total = probe.textlength(txt, font=font(base))
    if total > W - 160:
        base = base * (W - 160) / total
    f = font(base)
    layer = Image.new("RGBA", (W, 260), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    total = ld.textlength(txt, font=f)
    x = (W - total) / 2
    for w, a, b in words:
        word = w.upper()
        cur = a <= now < b + 0.02
        ld.text((x, 130), word, font=f, fill=YELLOW if cur else WHITE, anchor="lm", stroke_width=9,
                stroke_fill=(0, 0, 0))
        x += ld.textlength(word + " ", font=f)
    paste_center(frame, layer, W / 2, y, pop_s)


# ---------- escenas ----------

def count_up(text, p):
    """Anima el primer número del texto de 0 a su valor."""
    m = re.search(r"\d+(?:[.,]\d+)?", text)
    if not m or p >= 1:
        return text
    raw = m.group(0)
    val = float(raw.replace(",", "."))
    dec = len(re.split(r"[.,]", raw)[1]) if re.search(r"[.,]", raw) else 0
    s = f"{val * ease_out(p):.{dec}f}".replace(".", ",")
    return text[: m.start()] + s + text[m.end():]


def scene_hook(frame, sc, lt):
    p = ease_out(lt / 0.2)
    block = sc["_hook_img"]
    paste_center(frame, block, W / 2, H * 0.50, 1.25 - 0.25 * p, angle=-3 * (1 - p))
    if sc.get("emoji"):
        e = emoji(sc["emoji"], 240)
        paste_center(frame, e, W / 2, H * 0.50 - block.height / 2 - 170 + 12 * math.sin(lt * 5),
                     ease_back((lt - 0.12) / 0.3), angle=8 * math.sin(lt * 4))
    if sc.get("tag"):
        paste_center(frame, pill(sc["tag"], 56), W / 2, 230, ease_back(lt / 0.25))


@lru_cache(maxsize=64)
def big_card(text, tilt):
    """Dato gigante sobre una tarjeta roja inclinada, tipo sticker."""
    img = text_block(text, 360 if len(text) <= 6 else 250, W - 200, colors=(YELLOW, WHITE), stroke=12, max_lines=3)
    pad = 60
    card = Image.new("RGBA", (img.width + pad * 2, img.height + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rounded_rectangle([8, 14, card.width - 1, card.height - 1], 50, fill=(0, 0, 0, 255))
    d.rounded_rectangle([0, 0, card.width - 9, card.height - 15], 50, fill=RED + (255,))
    card.paste(img, (pad - 4, pad - 7), img)
    return card.rotate(tilt, resample=Image.BICUBIC, expand=True)


def scene_big(frame, sc, lt, broll=False):
    big = count_up(sc["big"].replace("→", "A"), lt / 0.6)
    tilt = 4 * sc.get("_side", 1)
    card = big_card(big, tilt)
    k = 0.78 if broll else 1.0  # con video de fondo la tarjeta es más chica y va más arriba
    if broll:
        card = card.resize((int(card.width * k), int(card.height * k)), Image.BILINEAR)
    y = 640 if broll else H * 0.45
    paste_center(frame, card, W / 2, y, ease_back(lt / 0.28) * (1 + 0.015 * math.sin(lt * 6)))
    if sc.get("kicker"):
        paste_center(frame, pill(sc["kicker"], 64, YELLOW, INK), W / 2 - tilt * 20, y - card.height / 2 - 30,
                     ease_back((lt - 0.05) / 0.25), angle=-tilt)
    if sc.get("emoji"):
        paste_center(frame, emoji(sc["emoji"], 260), W / 2 + 330 * sc.get("_side", 1), y + card.height / 2 + 30
                     + 15 * math.sin(lt * 4), ease_back((lt - 0.15) / 0.3), angle=12 * math.sin(lt * 3))


def scene_app(frame, sc, lt, groups):
    ph = phone(str(sc["screen_png"]))
    slide = ease_out(lt / 0.28)
    side = sc.get("_side", 1)
    punch = 0.0  # zoom chiquito cada vez que arranca una frase nueva del subtítulo
    for a, _, _ in groups:
        if sc["start"] <= a <= sc["start"] + lt:
            punch = max(0.0, 1 - (sc["start"] + lt - a) / 0.18)
    scale = (0.80 + 0.08 * min(lt / max(sc["dur"], 0.1), 1)) * (1 + 0.05 * punch)
    cx = W / 2 + side * 900 * (1 - slide)
    cy = H * 0.50 + 120 * (1 - slide)
    paste_center(frame, ph, cx, cy, scale, angle=side * (2.5 * slide - 8 * (1 - slide)))
    if sc.get("label"):
        paste_center(frame, pill(sc["label"], 58), W / 2, 200, ease_back((lt - 0.1) / 0.25))


def scene_quiz(frame, quiz, lt, phase, dur):
    """phase: 'ask' (se lee la pregunta), 'count' (3-2-1) o 'reveal' (se marca la correcta)."""
    q = text_block(quiz["q"], 104, W - 140, colors=(WHITE,), stroke=8, max_lines=3)
    paste_center(frame, q, W / 2, 330, ease_back(lt / 0.25) if phase == "ask" else 1)
    ys = [720, 910, 1100]
    for i, opt in enumerate(quiz["options"]):
        appear = ease_back((lt - 0.2 - i * 0.12) / 0.25) if phase == "ask" else 1
        correct = i == quiz["answer"]
        if phase == "reveal":
            fill = GREEN if correct else (70, 30, 25)
            col = INK if correct else (150, 110, 100)
            s = 1 + (0.1 * (1 - ease_out(lt / 0.35)) if correct else 0)
        else:
            fill, col, s = (255, 255, 255), INK, 1
        card = Image.new("RGBA", (860, 160), (0, 0, 0, 0))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle([0, 0, 859, 159], 40, fill=fill, outline=(0, 0, 0), width=6)
        cd.text((75, 80), "ABC"[i], font=font(80), fill=RED if phase != "reveal" else col, anchor="mm")
        cd.text((145, 80), opt.upper(), font=font(74), fill=col, anchor="lm")
        paste_center(frame, card, W / 2, ys[i], appear * s)
        if phase == "reveal" and correct:
            paste_center(frame, emoji("✅", 120), W / 2 + 400, ys[i] - 50, ease_back(lt / 0.3))
    if phase == "count":
        step = lt / dur * 3
        n = max(1, 3 - int(step))
        circ = Image.new("RGBA", (300, 300), (0, 0, 0, 0))
        c = ImageDraw.Draw(circ)
        c.ellipse([10, 10, 290, 290], fill=RED, outline=(0, 0, 0), width=10)
        c.text((150, 150), str(n), font=font(170), fill=WHITE, anchor="mm", stroke_width=6, stroke_fill=(0, 0, 0))
        paste_center(frame, circ, W / 2, 1450, 1.3 - 0.3 * ease_out((step % 1) / 0.3))
        hint = text_block("¿CUÁL ES? COMENTALO", 64, W - 200, colors=(YELLOW,), stroke=6)
        paste_center(frame, hint, W / 2, 1680)


def scene_cta(frame, sc, lt):
    ph = phone(str(sc["screen_png"]))
    paste_center(frame, ph, W / 2, H * 0.66, 0.60 + 0.03 * ease_out(lt / 1.5), angle=-3)
    t1 = text_block("PROBALA GRATIS", 150, W - 120, colors=(YELLOW,), stroke=10)
    paste_center(frame, t1, W / 2, 260, ease_back(lt / 0.25))
    p = pill("LINK EN EL PERFIL", 66, WHITE, INK)
    bounce = 18 * abs(math.sin(lt * 6))
    paste_center(frame, p, W / 2 - 40, 450 - bounce, ease_back((lt - 0.15) / 0.25))
    paste_center(frame, emoji("👆", 120), W / 2 - 40 + p.width / 2 + 60, 440 - bounce,
                 ease_back((lt - 0.3) / 0.25), angle=-15)
    small = text_block("+18 · SI TOMASTE, NO MANEJES", 44, W - 200, colors=(WHITE,), stroke=5)
    paste_center(frame, small, W / 2, H - 90)


# ---------- video de fondo (b-roll) ----------

class ClipReader:
    """Lee cuadros 1080x1920 de un clip con ffmpeg (recorte, zoom/paneo lento y color)."""

    def __init__(self, path, seek, dur):
        vf = ("scale=1188:2112:force_original_aspect_ratio=increase,"
              "crop=1080:1920:x='(iw-ow)/2+(iw-ow)/2*sin(t*0.9)*0.9':y='(ih-oh)/2+(ih-oh)/2*cos(t*0.7)*0.6',"
              "fps=30,eq=saturation=1.2:contrast=1.05")
        self.proc = subprocess.Popen(
            ["ffmpeg", "-loglevel", "error", "-stream_loop", "-1", "-ss", f"{seek:.2f}", "-i", path,
             "-t", f"{dur + 0.5:.2f}", "-vf", vf, "-an", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
            stdout=subprocess.PIPE)
        self.last = None

    def frame(self):
        buf = self.proc.stdout.read(W * H * 3)
        if len(buf) == W * H * 3:
            self.last = Image.frombytes("RGB", (W, H), buf)
        return self.last

    def close(self):
        self.proc.kill()


@lru_cache(maxsize=1)
def shade():
    """Oscurece arriba y abajo (y un poco el centro) para que el texto se lea sobre el video."""
    g = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(g)
    for y in range(H):
        t = y / H
        a = 0.62 - 0.9 * t if t < 0.35 else (0.30 if t < 0.55 else 0.30 + (t - 0.55) * 0.9)
        d.line([(0, y), (W, y)], fill=(10, 3, 2, int(255 * max(0.38, min(a, 0.80)))))
    return g


# ---------- render ----------

def render(scenes, words, total, out_path, audio_path, seed=0):
    """scenes: dicts con type/start/dur (+ datos). words: [[palabra, inicio, fin]] del video entero."""
    rnd = random.Random(seed)
    for i, sc in enumerate(scenes):
        sc["_side"] = 1 if i % 2 else -1
        if sc["type"] == "hook":
            sc["_hook_img"] = text_block(sc["hook"], 170, W - 110, colors=(WHITE, YELLOW), stroke=11, max_lines=4)
    groups = chunk_words(words)
    shakes = [sc["start"] for sc in scenes if sc["type"] in ("hook", "big", "reveal")]

    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-i", str(audio_path), "-c:v", "libx264", "-preset", "medium",
           "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest",
           "-movflags", "+faststart", str(out_path)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    shots = sorted((sh for sc in scenes for sh in sc.get("shots", [])), key=lambda x: x["start"])
    reader, cur_shot = None, None
    for i in range(int(total * FPS)):
        now = i / FPS
        shot = next((sh for sh in reversed(shots) if sh["start"] <= now < sh["start"] + sh["dur"] + 0.02), None)
        if shot is None and shots and now >= shots[-1]["start"]:
            shot = None
        if shot is not cur_shot:
            if reader:
                reader.close()
            reader = ClipReader(shot["path"], shot["seek"], shot["dur"]) if shot else None
            cur_shot = shot
        clip_frame = reader.frame() if reader else None
        if clip_frame is not None:
            frame = clip_frame.copy()
            since = now - shot["start"]
            if since < 0.12:  # "golpe" de zoom al cambiar de toma
                z = 1.08 - 0.08 * since / 0.12
                zw, zh = int(W * z), int(H * z)
                frame = frame.resize((zw, zh), Image.BILINEAR).crop(((zw - W) // 2, (zh - H) // 2,
                                                                     (zw - W) // 2 + W, (zh - H) // 2 + H))
            frame.paste(shade(), (0, 0), shade())
        else:
            frame = background(now)
        broll = clip_frame is not None
        sc = next((s for s in reversed(scenes) if s["start"] <= now), scenes[0])
        lt = now - sc["start"]
        kind = sc["type"]
        cap_y = None
        if kind == "hook":
            scene_hook(frame, sc, lt)
        elif kind == "big":
            scene_big(frame, sc, lt, broll)
            cap_y = 1330
        elif kind == "app":
            scene_app(frame, sc, lt, groups)
            cap_y = 1420
        elif kind in ("quiz", "count", "reveal"):
            scene_quiz(frame, sc["quiz"], lt, "ask" if kind == "quiz" else kind, sc["dur"])
            cap_y = None if kind == "count" else 1380
        elif kind == "cta":
            scene_cta(frame, sc, lt)
            cap_y = 640
        if cap_y:
            for g in groups:
                if g[0] <= now < g[1] + 0.06 and g[0] >= sc["start"] - 0.05:
                    draw_caption(frame, g, now, cap_y)
                    break
        for s0 in shakes:  # sacudón al entrar escenas fuertes
            if 0 <= now - s0 < 0.22:
                amp = 16 * (1 - (now - s0) / 0.22)
                frame = ImageChops.offset(frame, int(rnd.uniform(-amp, amp)), int(rnd.uniform(-amp, amp)))
        d = ImageDraw.Draw(frame)  # barra de progreso
        d.rectangle([0, 0, W, 14], fill=(0, 0, 0))
        d.rectangle([0, 0, int(W * now / total), 14], fill=YELLOW)
        proc.stdin.write(frame.tobytes())
    if reader:
        reader.close()
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("ffmpeg falló")
    return Path(out_path)
