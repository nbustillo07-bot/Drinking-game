"""Formato "resumen del año": historias a pantalla completa, colores fuertes, un dato
por pantalla que entra con el bombo de la música. Es lo que la gente ya conoce de
diciembre (el resumen anual de música), pero con tragos, y es literalmente lo que
hace la app: el producto se muestra solo, sin decir "descargala".
"""
import math
import random
import re
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from gfx import FPS, H, W, Encoder, draw_line, ease_back, ease_out, font, layout, line_width, paste_center, sticker

ANTON = str(Path(__file__).resolve().parents[2] / "marketing" / "assets" / "fonts" / "Anton-Regular.ttf")

# (fondo arriba, fondo abajo, figura, texto, destacado)
PALETTES = [
    ((92, 36, 196), (40, 14, 110), (205, 245, 100), (255, 255, 255), (205, 245, 100)),
    ((255, 104, 52), (214, 32, 82), (255, 214, 64), (255, 255, 255), (30, 10, 20)),
    ((18, 160, 140), (8, 70, 90), (255, 120, 180), (255, 255, 255), (255, 230, 90)),
    ((228, 56, 42), (120, 20, 14), (255, 210, 63), (255, 250, 240), (255, 210, 63)),
    ((30, 60, 230), (10, 20, 90), (255, 140, 60), (255, 255, 255), (140, 230, 255)),
    ((245, 210, 60), (240, 150, 40), (220, 50, 120), (25, 15, 10), (25, 15, 10)),
]


def anton(size):
    return ImageFont.truetype(ANTON, int(size))


@lru_cache(maxsize=16)
def gradient(top, bottom):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(top, bottom)))
    return img


def shapes(frame, pal, lt, k):
    """Figuras grandes que se mueven despacio (cambian según la pantalla)."""
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    c = pal[2] + (255,)
    r = random.Random(k)
    kind = k % 3
    if kind == 0:
        for i in range(3):
            cx = r.randint(-100, W + 100) + 60 * math.sin(lt * 1.3 + i)
            cy = r.choice([r.randint(-200, 500), r.randint(1500, 2100)]) + 40 * math.cos(lt + i)
            rad = r.randint(180, 340) * (0.6 + 0.4 * ease_out(lt / 0.4))
            d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=c)
    elif kind == 1:
        y0 = 1520 + 30 * math.sin(lt * 2)
        for i in range(4):
            off = (lt * 160 + i * 260) % (W + 400) - 200
            d.rounded_rectangle([off, y0 + (i % 2) * 120, off + 220, y0 + (i % 2) * 120 + 220], 60, fill=c)
        d.pieslice([-300, -300, 400, 400], 0 + lt * 30, 270 + lt * 30, fill=c)
    else:
        for i in range(-2, 9):
            x = i * 160 + (lt * 90) % 160
            d.polygon([(x, H), (x + 70, H), (x + 70 + 500, H - 500), (x + 500, H - 500)], fill=c)
        d.ellipse([W - 330, 120 + 20 * math.sin(lt * 2), W + 130, 580 + 20 * math.sin(lt * 2)], fill=c)
    ov.putalpha(ov.split()[3].point(lambda v: int(v * 0.9)))
    frame.paste(ov, (0, 0), ov)


def count_up(text, p):
    m = re.search(r"\d+(?:[.,]\d+)?", text)
    if not m or p >= 1:
        return text
    raw = m.group(0)
    val = float(raw.replace(",", "."))
    dec = len(re.split(r"[.,]", raw)[1]) if re.search(r"[.,]", raw) else 0
    s = f"{val * ease_out(p):.{dec}f}".replace(".", ",")
    return text[: m.start()] + s + text[m.end():]


@lru_cache(maxsize=64)
def big_text(text, color, max_w=940):
    size = 300 if len(text) <= 4 else 230 if len(text) <= 7 else 170
    f = anton(size)
    while f.getlength(text) > max_w and size > 70:
        size -= 10
        f = anton(size)
    img = Image.new("RGBA", (int(f.getlength(text)) + 20, int(size * 1.35)), (0, 0, 0, 0))
    ImageDraw.Draw(img).text((10, 0), text, font=f, fill=color)
    box = img.getbbox()
    return img.crop(box) if box else img


@lru_cache(maxsize=64)
def text_img(text, size, weight, color, max_w=900):
    f = font(size, weight)
    lines, widest = layout(text, f, max_w)
    lh = int(size * 1.25)
    img = Image.new("RGBA", (int(widest) + 40, lh * len(lines) + 30), (0, 0, 0, 0))
    for i, ln in enumerate(lines):
        draw_line(img, (img.width - line_width(ln, f)) / 2, 10 + i * lh, ln, f, color)
    return img


def render(v, out_dir, seed=0):
    import audio
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    rnd = random.Random(seed)
    slides = v["slides"] + [{"end": True, "label": v.get("end_label", "¿y el tuyo?"),
                             "sub": v.get("end_sub", "lo saqué de Drinking Wrapped")}]
    bpm = 120
    beat = 60 / bpm
    durs = [s.get("beats", 4) * beat for s in slides]
    durs[0] += 0.6  # la primera dura un poco más: se lee el titular
    starts = [sum(durs[:i]) for i in range(len(durs))]
    total = sum(durs)
    events = []
    for i, st in enumerate(starts):
        events.append((max(0, st - 0.05), "whoosh" if i else "pop"))
        if not slides[i].get("end"):
            events.append((st + (0.0 if i == 0 else 0.35), "boom"))
    wav = audio.mix(total, events, "house", seed, music_gain=0.75, out_path=out_dir / "audio.wav")
    pal_order = list(range(len(PALETTES)))
    rnd.shuffle(pal_order)
    hook = sticker(v["hook"], 58, 960, "white")
    enc = Encoder(out_dir / "video.mp4", wav)
    for fi in range(int(total * FPS)):
        now = fi / FPS
        i = max(k for k in range(len(starts)) if starts[k] <= now)
        s, lt = slides[i], now - starts[i]
        pal = PALETTES[pal_order[i % len(pal_order)]]
        frame = gradient(pal[0], pal[1]).copy()
        shapes(frame, pal, lt, seed * 7 + i)
        d = ImageDraw.Draw(frame)
        # barritas de historia arriba
        n = len(slides)
        gap, x0, x1, y = 10, 50, W - 50, 236
        seg = (x1 - x0 - gap * (n - 1)) / n
        for k in range(n):
            a = x0 + k * (seg + gap)
            d.rounded_rectangle([a, y, a + seg, y + 8], 4, fill=(255, 255, 255, 90) if False else (190, 190, 190))
            fill = 1 if k < i else (min(1, lt / durs[i]) if k == i else 0)
            if fill > 0:
                d.rounded_rectangle([a, y, a + seg * fill, y + 8], 4, fill=(255, 255, 255))
        txt, hi = pal[3], pal[4]
        delay = 0.0 if i == 0 else 0.35
        if s.get("end"):
            t1 = text_img(s["label"], 110, "ExtraBold", txt, 900)
            paste_center(frame, t1, W / 2, 860, ease_back(lt / 0.3))
            t2 = text_img(s["sub"], 44, "SemiBold", txt, 860)
            paste_center(frame, t2, W / 2, 1010, 1, ease_out((lt - 0.4) / 0.3))
        else:
            lab = text_img(s["label"], 62, "Bold", txt, 900)
            paste_center(frame, lab, W / 2, 640, 1, 1 if i == 0 else ease_out(lt / 0.25))
            if lt >= delay - 0.02:
                bt = count_up(s["big"], (lt - delay) / 0.5) if s.get("count", True) and i > 0 else s["big"]
                big = big_text(bt.upper(), hi)
                pop = 1 + 0.12 * (1 - ease_out((lt - delay) / 0.25))
                grow = 1 if i == 0 else ease_back((lt - delay) / 0.22)
                paste_center(frame, big, W / 2, 900, grow * pop)
                if s.get("sub"):
                    sub = text_img(s["sub"], 50, "SemiBold", txt, 880)
                    paste_center(frame, sub, W / 2, 900 + big.height / 2 + 40 + sub.height / 2, 1,
                                 1 if i == 0 else ease_out((lt - delay - 0.35) / 0.3))
        if i == 0 or (i == 1 and lt < 0.3):
            a = 1 if i == 0 else 1 - lt / 0.3
            paste_center(frame, hook, W / 2, 400, 1, a)
        enc.add(frame)
    enc.close()
    (out_dir / "audio.wav").unlink()
    return out_dir / "video.mp4", total
