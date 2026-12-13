"""Piezas gráficas comunes: fuentes, texto con emojis, el cartel de texto "nativo"
de TikTok (caja blanca con letra negra) y el codificador de video.

La idea general de la cuenta 2: que los videos parezcan hechos por una persona con el
celular, no una publicidad. Nada de letras gigantes con sacudones: tipografía limpia,
texto en minúscula, interfaces que todos conocen (chat, notas, resumen del año).
"""
import re
import subprocess
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "assets" / "fonts"
EMOJI_DIR = ROOT.parent / "marketing" / "assets" / "emoji"
EMOJI_TTF = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"

EMOJI_RE = re.compile(
    "([\U0001F000-\U0001FAFF☀-➿⬀-⯿⌀-⏿][️‍"
    "\U0001F000-\U0001FAFF☀-➿\U0001F3FB-\U0001F3FF]*)")


@lru_cache(maxsize=64)
def font(size, weight="Regular"):
    return ImageFont.truetype(str(FONTS / f"Inter-{weight}.otf"), max(8, int(size)))


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_back(x, c=1.6):
    x = min(max(x, 0.0), 1.0)
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


@lru_cache(maxsize=128)
def emoji(ch, size):
    cps = "-".join(f"{ord(c):x}" for c in ch if ord(c) != 0xFE0F)
    png = EMOJI_DIR / f"{cps}.png"
    if png.exists():
        im = Image.open(png).convert("RGBA")
    else:
        f = ImageFont.truetype(EMOJI_TTF, 109)
        im = Image.new("RGBA", (220, 220), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((110, 110), ch, font=f, embedded_color=True, anchor="mm")
        box = im.getbbox()
        im = im.crop(box) if box else im
    return im.resize((size, max(1, int(im.height * size / im.width))), Image.LANCZOS)


# ---------- texto con emojis y saltos de línea ----------

def _tokens(text):
    out = []
    for part in EMOJI_RE.split(text):
        if not part:
            continue
        if EMOJI_RE.fullmatch(part):
            out.append(("e", part))
            continue
        for i, w in enumerate(part.split(" ")):
            if i:
                out.append(("s", " "))
            if w:
                out.append(("w", w))
    return out


_probe = ImageDraw.Draw(Image.new("L", (1, 1)))


def _tw(tok, fnt):
    k, v = tok
    if k == "e":
        return int(fnt.size * 1.2)
    return _probe.textlength(v, font=fnt)


def layout(text, fnt, max_w):
    """Parte el texto en líneas (respeta \\n). Devuelve [[tokens], ...] y ancho máximo."""
    lines = []
    for para in text.split("\n"):
        cur, cw = [], 0.0
        for tok in _tokens(para):
            w = _tw(tok, fnt)
            if tok[0] == "s" and not cur:
                continue
            if cur and tok[0] != "s" and cw + w > max_w:
                while cur and cur[-1][0] == "s":
                    cw -= _tw(cur.pop(), fnt)
                lines.append(cur)
                cur, cw = [], 0.0
            cur.append(tok)
            cw += w
        while cur and cur[-1][0] == "s":
            cur.pop()
        lines.append(cur)
    widest = max((sum(_tw(t, fnt) for t in ln) for ln in lines), default=0)
    return lines, widest


def draw_line(img, x, y, line, fnt, fill):
    """Dibuja una línea de tokens con la esquina sup. izq. en (x, y)."""
    d = ImageDraw.Draw(img)
    for tok in line:
        k, v = tok
        if k == "e":
            e = emoji(v, int(fnt.size * 1.05))
            img.paste(e, (int(x + fnt.size * 0.07), int(y + fnt.size * 0.12)), e)
        else:
            d.text((x, y), v, font=fnt, fill=fill)
        x += _tw(tok, fnt)
    return x


def line_width(line, fnt):
    return sum(_tw(t, fnt) for t in line)


# ---------- el cartel nativo de TikTok ----------

@lru_cache(maxsize=64)
def sticker(text, size=58, max_w=900, style="white"):
    """Texto con fondo de caja redondeada por línea, como el texto de la app de TikTok.
    style: white (caja blanca, letra negra), dark (caja negra, letra blanca),
    plain (letra blanca con sombra, sin caja)."""
    fnt = font(size, "SemiBold")
    lines, _ = layout(text, fnt, max_w - 2 * int(size * 0.42))
    padx, pady = int(size * 0.42), int(size * 0.20)
    lh = int(size * 1.32)
    widths = [line_width(ln, fnt) for ln in lines]
    bw = int(max(widths) + 2 * padx) + 20
    bh = lh * len(lines) + 2 * pady + 20
    img = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    box, ink = {"white": ((255, 255, 255, 255), (12, 12, 12)), "dark": ((0, 0, 0, 230), (255, 255, 255)),
                "plain": (None, (255, 255, 255))}[style]
    for i, (ln, w) in enumerate(zip(lines, widths)):
        x0 = (bw - w) / 2 - padx
        y0 = 10 + i * lh
        if box:
            d.rounded_rectangle([x0, y0, x0 + w + 2 * padx, y0 + lh + 2 * pady - 4], int(size * 0.32), fill=box)
    if style == "plain":
        sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
        for i, (ln, w) in enumerate(zip(lines, widths)):
            draw_line(sh, (bw - w) / 2, 10 + pady + i * lh - size * 0.08, ln, fnt, (0, 0, 0, 200))
        img = Image.alpha_composite(img, sh.filter(ImageFilter.GaussianBlur(6)))
    for i, (ln, w) in enumerate(zip(lines, widths)):
        draw_line(img, (bw - w) / 2, 10 + pady + i * lh - size * 0.08, ln, fnt, ink)
    return img


def paste_center(frame, img, cx, cy, scale=1.0, alpha=1.0):
    if scale <= 0.01 or alpha <= 0.01:
        return
    im = img
    if abs(scale - 1) > 0.005:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BILINEAR)
    if alpha < 0.99:
        im = im.copy()
        im.putalpha(im.split()[3].point(lambda v: int(v * alpha)))
    frame.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2)), im)


def rounded(size, radius, fill):
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    ImageDraw.Draw(img).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius, fill=fill)
    return img


# ---------- codificador ----------

class Encoder:
    def __init__(self, out_path, audio_path):
        self.out = Path(out_path)
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
               "-r", str(FPS), "-i", "-", "-i", str(audio_path), "-c:v", "libx264", "-preset", "medium",
               "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest",
               "-movflags", "+faststart", str(out_path)]
        self.proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    def add(self, frame):
        self.proc.stdin.write(frame.convert("RGB").tobytes())

    def close(self):
        self.proc.stdin.close()
        if self.proc.wait() != 0:
            raise RuntimeError("ffmpeg falló")
        return self.out
