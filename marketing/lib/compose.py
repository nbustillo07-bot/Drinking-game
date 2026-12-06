"""Arma el video vertical 1080x1920 con Pillow + ffmpeg (sin servicios pagos).

Capas: fondo con colores de la app, titular fijo arriba (hook), captura del
celular con zoom/paneo lento, subtítulos grandes con la palabra actual
resaltada y placa final.
"""
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
ASSETS = Path(__file__).resolve().parents[1] / "assets"
FONT = str(ASSETS / "fonts" / "Anton-Regular.ttf")
BG_TOP, BG_BOT = (59, 23, 18), (24, 8, 6)
YELLOW, WHITE, RED = (255, 212, 59), (255, 255, 255), (230, 57, 40)
END_CARD = 2.2  # segundos de placa final


def font(size):
    return ImageFont.truetype(FONT, size)


def wrap(draw, text, fnt, max_w):
    lines, cur = [], ""
    for word in text.split():
        test = f"{cur} {word}".strip()
        if draw.textlength(test, font=fnt) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def background():
    bg = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(bg)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(BG_TOP, BG_BOT)))
    return bg


def header(bg, tag, hook):
    """Titular fijo: es lo que se ve en la miniatura y en el primer segundo."""
    d = ImageDraw.Draw(bg)
    y = 70
    if tag:
        f = font(46)
        tw = d.textlength(tag.upper(), font=f)
        d.rounded_rectangle([(W - tw) / 2 - 28, y, (W + tw) / 2 + 28, y + 76], 38, fill=YELLOW)
        d.text((W / 2, y + 38), tag.upper(), font=f, fill=BG_BOT, anchor="mm")
        y += 110
    size = 104
    while size > 60:
        f = font(size)
        lines = wrap(d, hook.upper(), f, W - 120)
        if len(lines) <= 3:
            break
        size -= 6
    for line in lines:
        d.text((W / 2, y), line, font=f, fill=WHITE, anchor="ma", stroke_width=4, stroke_fill=BG_BOT)
        y += int(size * 1.12)
    return y + 30


def phone(path, width):
    shot = Image.open(path).convert("RGB")
    h = int(shot.height * width / shot.width)
    shot = shot.resize((width, h), Image.LANCZOS)
    pad = 18
    frame = Image.new("RGBA", (width + pad * 2, h + pad * 2), (0, 0, 0, 0))
    m = Image.new("L", frame.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, frame.width - 1, frame.height - 1], 70, fill=255)
    frame.paste((10, 10, 10, 255), (0, 0), m)
    sm = Image.new("L", shot.size, 0)
    ImageDraw.Draw(sm).rounded_rectangle([0, 0, width - 1, h - 1], 54, fill=255)
    frame.paste(shot, (pad, pad), sm)
    return frame


def shadow(img, blur=40):
    s = Image.new("RGBA", (img.width + blur * 4, img.height + blur * 4), (0, 0, 0, 0))
    s.paste((0, 0, 0, 170), (blur * 2, blur * 2), img.split()[3])
    return s.filter(ImageFilter.GaussianBlur(blur))


def chunk_words(text, start, dur, per=3):
    """Parte una línea en grupos de ~3 palabras con tiempos proporcionales a las letras."""
    words = text.split()
    groups, cur = [], []
    for w in words:  # máx. 3 palabras y corta en cada signo de puntuación
        cur.append(w)
        if len(cur) == per or w[-1] in ".,;:?!":
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    total = sum(len(w) + 1 for w in words) or 1
    out, t = [], start
    for g in groups:
        word_times = []
        for w in g:
            wd = dur * (len(w) + 1) / total
            word_times.append((w, t, t + wd))
            t += wd
        out.append((word_times[0][1], word_times[-1][2], word_times))
    return out


def draw_caption(img, words, now, y):
    d = ImageDraw.Draw(img)
    f = font(92)
    text = " ".join(w for w, _, _ in words).upper()
    total = d.textlength(text, font=f)
    if total > W - 180:
        f = font(int(92 * (W - 180) / total))
        total = d.textlength(text, font=f)
    x = (W - total) / 2
    box = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([x - 36, y - 78, x + total + 36, y + 78], 34, fill=(20, 6, 4, 215))
    img.paste(box, (0, 0), box)
    d = ImageDraw.Draw(img)
    for w, a, b in words:
        word = w.upper()
        color = YELLOW if a <= now < b else WHITE
        d.text((x, y), word, font=f, fill=color, anchor="lm", stroke_width=7, stroke_fill=(0, 0, 0))
        x += d.textlength(word + " ", font=f)


def end_card(t):
    img = background()
    d = ImageDraw.Draw(img)
    pop = min(1.0, t / 0.25)
    d.text((W / 2, 760), "DRINKING", font=font(int(150 * pop) or 1), fill=YELLOW, anchor="mm")
    d.text((W / 2, 920), "WRAPPED", font=font(int(150 * pop) or 1), fill=YELLOW, anchor="mm")
    d.text((W / 2, 1100), "CONTÁ. MIRÁ. DECIDÍ.", font=font(64), fill=WHITE, anchor="mm")
    d.rounded_rectangle([170, 1180, W - 170, 1290], 55, fill=YELLOW)
    d.text((W / 2, 1235), "PROBALA GRATIS · LINK EN EL PERFIL", font=font(48), fill=BG_BOT, anchor="mm")
    d.text((W / 2, 1370), "drinking-wrapped.vercel.app", font=font(54), fill=WHITE, anchor="mm")
    d.text((W / 2, 1700), "+18 · SI TOMASTE, NO MANEJES", font=font(44), fill=(255, 255, 255), anchor="mm")
    return img


def render(video, segments, out_path, audio_path):
    """segments: [{text, start, dur, screen_png}] con tiempos del audio ya calculados."""
    base = background()
    top = header(base, video.get("tag", ""), video["hook"])
    phone_w = 820
    phones = {}
    for s in segments:
        if s["screen_png"] not in phones:
            p = phone(s["screen_png"], phone_w)
            phones[s["screen_png"]] = (p, shadow(p))
    speech_end = segments[-1]["start"] + segments[-1]["dur"]
    total = speech_end + 0.4 + END_CARD
    caps = []
    for s in segments:
        caps += chunk_words(s["text"], s["start"], s["dur"])

    out_path = Path(out_path)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-i", str(audio_path), "-c:v", "libx264", "-preset", "medium",
           "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest",
           "-movflags", "+faststart", str(out_path)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    frames = int(total * FPS)
    for i in range(frames):
        now = i / FPS
        if now >= speech_end + 0.4:
            frame = end_card(now - speech_end - 0.4)
        else:
            idx = max(k for k, s in enumerate(segments) if s["start"] <= now or k == 0)
            seg = segments[idx]
            local = (now - seg["start"]) / max(seg["dur"], 0.1)
            frame = base.copy()
            ph, sh = phones[seg["screen_png"]]
            punch = 1.0 + 0.04 * max(0.0, 1 - (now - seg["start"]) / 0.25)  # pequeño "golpe" al cambiar
            scale = (1.0 + 0.05 * local) * punch
            pw, phh = int(ph.width * scale), int(ph.height * scale)
            pim = ph.resize((pw, phh), Image.BILINEAR)
            x = (W - pw) // 2  # zoom lento anclado arriba (sin paneo: no se corta la app)
            y = top
            shs = sh.resize((int(sh.width * scale), int(sh.height * scale)), Image.BILINEAR)
            frame.paste(shs, (x - (shs.width - pw) // 2, y - (shs.height - phh) // 2 + 20), shs)
            frame.paste(pim, (x, y), pim)
            for a, b, words in caps:
                if a <= now < b + 0.05:
                    draw_caption(frame, words, now, int(H * 0.79))
                    break
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("ffmpeg falló")
    return out_path, total
