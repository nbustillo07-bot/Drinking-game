"""Formato "nota del celu": una lista que se va escribiendo letra por letra en una
app de notas (diseño propio), con el ruidito del teclado. El remate va al final.
Es de los formatos más baratos y que más se guardan y se mandan a amigos.
"""
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw

from gfx import FPS, H, W, Encoder, draw_line, ease_out, font, layout, line_width, paste_center, sticker

BG = (252, 249, 242)
INK = (28, 24, 22)
MUTED = (150, 142, 132)
ACCENT = (228, 56, 42)
LINE = (232, 226, 214)

X0, MAXW = 70, W - 150
FS = 52


def items_timeline(note):
    """Tiempos de tipeo: cada renglón se escribe a ~26 letras por segundo y después pausa."""
    t = 0.0
    out, events = [], []
    for k, it in enumerate(note["items"]):
        txt = it if isinstance(it, str) else it["text"]
        speed = 26.0
        dur = len(txt) / speed
        if k == 0:  # el primero ya arranca medio escrito para que el primer cuadro no esté vacío
            out.append({"text": txt, "t0": -dur * 0.5, "t1": dur * 0.5})
            t = dur * 0.5
        else:
            out.append({"text": txt, "t0": t, "t1": t + dur})
            t += dur
        n = max(1, int(len(txt) / 2.2))
        a = max(0.0, out[-1]["t0"])
        events += [(a + (t - a) * i / n, "key") for i in range(n)]
        last = k == len(note["items"]) - 1
        t += (1.9 if last else 0.55 + min(0.6, len(txt) / 60))
    return out, events, t


@lru_cache(maxsize=4)
def top_bar(date_text):
    img = Image.new("RGBA", (W, 260), BG + (255,))
    d = ImageDraw.Draw(img)
    d.text((48, 80), "‹ Notas", font=font(44, "SemiBold"), fill=ACCENT, anchor="lm")
    d.text((W - 60, 80), "Listo", font=font(44, "Bold"), fill=ACCENT, anchor="rm")
    d.text((W / 2, 200), date_text, font=font(32), fill=MUTED, anchor="mm")
    return img


def render(note, out_dir, seed=0):
    import audio
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    items, events, total = items_timeline(note)
    wav = audio.mix(total, events, "lofi", seed, music_gain=0.5, out_path=out_dir / "audio.wav")
    hook = sticker(note["hook"], 58, 980, "dark")
    bar = top_bar(note.get("date", "domingo 11:47"))
    title_f = font(70, "ExtraBold")
    tl, _ = layout(note["title"], title_f, MAXW)
    f = font(FS)
    enc = Encoder(out_dir / "video.mp4", wav)
    num = note.get("numbered", True)
    for fi in range(int(total * FPS)):
        now = fi / FPS
        frame = Image.new("RGB", (W, H), BG)
        frame.paste(bar, (0, 120), bar)
        y = 430 + hook.height
        for ln in tl:
            draw_line(frame, X0, y, ln, title_f, INK)
            y += 88
        y += 30
        cursor = None
        for k, it in enumerate(items):
            if now < it["t0"]:
                break
            p = min(1.0, (now - it["t0"]) / max(0.01, it["t1"] - it["t0"]))
            shown = it["text"][: int(round(len(it["text"]) * p))]
            prefix = f"{k + 1}. " if num else "– "
            lines, _ = layout(prefix + shown if shown else prefix, f, MAXW)
            full, _ = layout(prefix + it["text"], f, MAXW)
            for j, ln in enumerate(lines):
                x_end = draw_line(frame, X0, y + j * 72, ln, f, INK)
                if p < 1 and j == len(lines) - 1:
                    cursor = (x_end + 3, y + j * 72)
            y += 72 * len(full) + 26
        if cursor is None:  # titilando al final del último renglón
            cursor = (X0, y) if int(now * 2.5) % 2 == 0 else None
        if cursor:
            ImageDraw.Draw(frame).rectangle([cursor[0], cursor[1] + 8, cursor[0] + 4, cursor[1] + 66], fill=ACCENT)
        paste_center(frame, hook, W / 2, 400 + hook.height / 2 - 20)
        enc.add(frame)
    enc.close()
    (out_dir / "audio.wav").unlink()
    return out_dir / "video.mp4", total
