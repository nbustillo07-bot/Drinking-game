"""Videos tipo "chat del grupo": la conversación aparece mensaje a mensaje, cada
personaje con su propia voz, con reacciones, sonidos y una tarjeta de la app.

Gratis: voces de edge-tts (cae a Piper si edge no anda), sonidos con numpy y
edición con Pillow + ffmpeg. Los guiones están en content/chats.json.

  python marketing/chat_video.py --id chat-tome-dos          # genera uno
  python marketing/chat_video.py --list                      # lista los guiones
"""
import argparse
import json
import re
import subprocess
import sys
import wave
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from lib import sound, tts  # noqa: E402

W, H, FPS = 1080, 1920, 30
ASSETS = ROOT / "assets"
INTER = ASSETS / "fonts" / "inter"
ANTON = str(ASSETS / "fonts" / "Anton-Regular.ttf")
EMOJI_TTF = str(ASSETS / "emoji" / "NotoColorEmoji.ttf")
CONTENT = ROOT / "content" / "chats.json"
OUT = ROOT / "out"

# Colores propios (chat oscuro, no copia de ninguna app).
BG = (16, 14, 22)
PANEL = (28, 25, 38)
OTHER = (40, 36, 54)
MINE = (233, 84, 50)
TEXT = (242, 240, 247)
MUTED = (150, 145, 168)
YELLOW = (255, 212, 59)
CARD = (255, 212, 59)
INK = (20, 6, 4)

CHAT_TOP, CHAT_BOTTOM = 420, 1470
BAR_H = 150
SIDE = 40
MAX_BUBBLE = 880
EMOJI_RE = re.compile(
    "([\U0001F000-\U0001FAFF☀-➿⬀-⯿⌀-⏿][️‍"
    "\U0001F000-\U0001FAFF☀-➿]*)")


@lru_cache(maxsize=32)
def inter(size, weight="Regular"):
    return ImageFont.truetype(str(INTER / f"Inter-{weight}.otf"), size)


@lru_cache(maxsize=8)
def anton(size):
    return ImageFont.truetype(ANTON, size)


@lru_cache(maxsize=64)
def emoji(ch, size):
    png = ASSETS / "emoji" / ("-".join(f"{ord(c):x}" for c in ch if ord(c) != 0xFE0F) + ".png")
    if png.exists():
        im = Image.open(png).convert("RGBA")
    else:
        f = ImageFont.truetype(EMOJI_TTF, 109)
        im = Image.new("RGBA", (200, 200), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((100, 100), ch, font=f, embedded_color=True, anchor="mm")
        box = im.getbbox()
        im = im.crop(box) if box else im
    return im.resize((size, max(1, int(im.height * size / im.width))), Image.LANCZOS)


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_back(x):
    x = min(max(x, 0.0), 1.0)
    c = 1.7
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


# ---------- texto con emojis ----------

def tokens(text):
    """Parte el texto en palabras y emojis sueltos."""
    out = []
    for part in EMOJI_RE.split(text):
        if not part:
            continue
        if EMOJI_RE.fullmatch(part):
            out.append(("e", part))
        else:
            for i, w in enumerate(part.split(" ")):
                if i:
                    out.append(("s", " "))
                if w:
                    out.append(("w", w))
    return out


def layout(text, fnt, max_w):
    """Devuelve líneas de tokens y el tamaño total."""
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    es = int(fnt.size * 1.15)

    def width(tok):
        k, v = tok
        return es if k == "e" else d.textlength(v, font=fnt)

    lines, cur, cw = [], [], 0
    for tok in tokens(text):
        w = width(tok)
        if tok[0] == "s":
            if cur:
                cur.append(tok)
                cw += w
            continue
        if cw + w > max_w and cur:
            while cur and cur[-1][0] == "s":
                cw -= width(cur.pop())
            lines.append((cur, cw))
            cur, cw = [], 0
        cur.append(tok)
        cw += w
    if cur:
        lines.append((cur, cw))
    lh = int(fnt.size * 1.32)
    return lines, max((w for _, w in lines), default=0), lh * len(lines), lh


def draw_rich(img, xy, lines, fnt, lh, color):
    d = ImageDraw.Draw(img)
    x0, y = xy
    es = int(fnt.size * 1.15)
    for toks, _ in lines:
        x = x0
        for k, v in toks:
            if k == "e":
                em = emoji(v, es)
                img.alpha_composite(em, (int(x), int(y + (lh - em.height) / 2)))
                x += es
            else:
                d.text((x, y + (lh - fnt.size) / 2 - 4), v, font=fnt, fill=color)
                x += d.textlength(v, font=fnt)
        y += lh


# ---------- piezas del chat ----------

def rounded(size, radius, fill):
    im = Image.new("RGBA", size, (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius, fill=fill)
    return im


def bubble(msg, people, mine):
    """Imagen RGBA de un mensaje (sin posicionar)."""
    kind = msg.get("type", "text")
    if kind == "system":
        fnt = inter(36, "SemiBold")
        lines, tw, th, lh = layout(msg["text"], fnt, 820)
        im = rounded((int(tw) + 56, th + 28), 26, (255, 255, 255, 28))
        draw_rich(im, (28, 14), lines, fnt, lh, MUTED)
        return im
    if kind == "card":
        return app_card(msg, people)
    fnt = inter(54)
    lines, tw, th, lh = layout(msg["text"], fnt, MAX_BUBBLE - 64)
    who = people[msg["from"]]
    name_h = 0 if mine else 58
    w = max(int(tw) + 64, 0 if mine else int(ImageDraw.Draw(Image.new("L", (1, 1))).textlength(who["name"], font=inter(36, "Bold"))) + 64)
    h = th + 40 + name_h
    im = rounded((w, h), 40, MINE if mine else OTHER)
    if not mine:
        ImageDraw.Draw(im).text((32, 20), who["name"], font=inter(36, "Bold"), fill=tuple(who["color"]))
    draw_rich(im, (32, 20 + name_h), lines, fnt, lh, (255, 255, 255) if mine else TEXT)
    return im


def app_card(msg, people):
    """Tarjeta "compartido desde Drinking Wrapped" con un número grande."""
    w = 820
    title = msg.get("title", "")
    big = msg.get("big", "")
    sub = msg.get("sub", "")
    lines, _, th, lh = layout(sub, inter(36, "SemiBold"), w - 80) if sub else ([], 0, 0, 0)
    h = 120 + 215 + th + 50
    im = rounded((w, h), 34, CARD)
    d = ImageDraw.Draw(im)
    d.text((40, 34), "DRINKING WRAPPED", font=inter(28, "ExtraBold"), fill=INK)
    d.text((40, 76), title, font=inter(36, "Bold"), fill=INK)
    d.text((40, 120), big, font=anton(170), fill=INK)
    if lines:
        draw_rich(im, (40, 120 + 215), lines, inter(36, "SemiBold"), lh, INK)
    return im


def typing_dots(name, t, color):
    im = rounded((250, 96), 34, OTHER)
    d = ImageDraw.Draw(im)
    d.text((32, 14), name, font=inter(26, "Bold"), fill=color)
    for i in range(3):
        a = 0.35 + 0.65 * max(0.0, np.sin((t * 6 - i * 0.7)))
        c = tuple(int(v * a) for v in TEXT)
        d.ellipse((34 + i * 34, 56, 56 + i * 34, 78), fill=c)
    return im


def header(chat):
    im = Image.new("RGBA", (W, 130), PANEL + (255,))
    d = ImageDraw.Draw(im)
    d.ellipse((SIDE, 25, SIDE + 80, 105), fill=(233, 84, 50))
    gi = chat.get("group_emoji", "🍻")
    em = emoji(gi, 50)
    im.alpha_composite(em, (SIDE + 40 - em.width // 2, 65 - em.height // 2))
    title = chat["group"]
    lines, _, _, lh = layout(title, inter(40, "Bold"), 700)
    draw_rich(im, (SIDE + 110, 18), lines[:1], inter(40, "Bold"), lh, TEXT)
    names = ", ".join(p["name"] for k, p in chat["people"].items() if k != chat["me"]) + ", vos"
    d.text((SIDE + 110, 76), names, font=inter(28), fill=MUTED)
    return im


def hook_card(text):
    fnt = anton(84)
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = f"{cur} {w}".strip()
        if d.textlength(t, font=fnt) <= W - 120 or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    lines = lines[:3]
    h = 96 * len(lines) + 40
    im = Image.new("RGBA", (W, h), (0, 0, 0, 0))
    dd = ImageDraw.Draw(im)
    y = 20
    for i, ln in enumerate(lines):
        dd.text((W // 2, y + 48), ln, font=fnt, anchor="mm", fill=YELLOW if i == len(lines) - 1 else (255, 255, 255),
                stroke_width=7, stroke_fill=(0, 0, 0))
        y += 96
    return im


def input_bar():
    im = Image.new("RGBA", (W, BAR_H), PANEL + (255,))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((SIDE, 40, W - 160, 130), 45, fill=OTHER)
    d.text((SIDE + 40, 64), "Escribí un mensaje", font=inter(36), fill=MUTED)
    d.ellipse((W - 135, 40, W - 45, 130), fill=MINE)
    return im


def background():
    im = Image.new("RGBA", (W, H), BG + (255,))
    dots = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(dots)
    for y in range(CHAT_TOP, CHAT_BOTTOM, 90):  # patrón suave de puntos
        for x in range(45 + (y // 90 % 2) * 45, W, 90):
            d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=(255, 255, 255, 14))
    im.alpha_composite(dots)
    # abajo queda el texto del video de TikTok: franja lisa
    ImageDraw.Draw(im).rectangle((0, CHAT_BOTTOM + BAR_H, W, H), fill=PANEL + (255,))
    return im


# ---------- armado ----------

def clean_for_voice(text):
    t = EMOJI_RE.sub(" ", text)
    t = t.replace("jaja", "ja ja").replace("JAJA", "ja ja")
    return re.sub(r"\s+", " ", t).strip()


def load_wav(path):
    with wave.open(str(path)) as w:
        sr = w.getframerate()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32767
        if w.getnchannels() == 2:
            data = data.reshape(-1, 2).mean(axis=1)
    if sr != sound.SR:
        idx = np.linspace(0, len(data) - 1, int(len(data) * sound.SR / sr))
        data = np.interp(idx, np.arange(len(data)), data)
    return data


def build(chat, workdir):
    people, me = chat["people"], chat["me"]
    workdir.mkdir(parents=True, exist_ok=True)
    events, voice = [], []  # events: (t_aparece, msg, img); voice: (t, wav)
    sfx = []
    t = 0.6
    for i, msg in enumerate(chat["messages"]):
        kind = msg.get("type", "text")
        if kind == "react":
            events.append({"t": t, "react": msg["emoji"], "target": msg.get("on", -1)})
            sfx.append((t, "pop"))
            t += msg.get("pause", 0.45)
            continue
        sender = msg.get("from")
        mine = sender == me
        typing = 0.0
        if kind in ("text", "card") and not mine:
            typing = msg.get("typing", 0.55)
        ev = {"t": t + typing, "typing_from": t if typing else None, "msg": msg, "mine": mine,
              "img": bubble(msg, people, mine)}
        events.append(ev)
        sfx.append((ev["t"], "tick" if mine else "pop"))
        t = ev["t"] + 0.15
        speak = msg.get("say", msg.get("text") if kind == "text" else msg.get("say"))
        if speak and kind != "system":
            who = people[sender]
            dst = workdir / f"v{i:02d}.wav"
            dur, engine, _ = tts.say(clean_for_voice(speak), dst, voice=who["voice"],
                                     rate=who.get("rate", "+10%"), pitch=who.get("pitch", "+0Hz"))
            voice.append((t, dst))
            t += dur + msg.get("pause", 0.25)
        else:
            t += msg.get("pause", 0.9 if kind == "system" else 0.6)
    total = t + chat.get("tail", 1.6)
    return events, voice, sfx, total


def place(events):
    """Calcula y (en coordenadas del chat) de cada burbuja y el scroll necesario."""
    y = 0
    for ev in events:
        if "img" not in ev:
            continue
        ev["y"] = y
        ev["h"] = ev["img"].height
        y += ev["h"] + 22
        ev["bottom"] = y
    return y


def render(chat, out_path, workdir):
    events, voice, sfx_events, total = build(chat, workdir)
    place(events)
    view_h = CHAT_BOTTOM - CHAT_TOP - 30
    bg = background()
    hdr = header(chat)
    hook = hook_card(chat["hook"])
    bar = input_bar()
    bubbles = [e for e in events if "img" in e]
    reacts = [e for e in events if "react" in e]
    for r in reacts:  # a qué burbuja se pega la reacción (por defecto, la anterior)
        prev = [b for b in bubbles if b["t"] <= r["t"]]
        r["bubble"] = prev[r["target"]] if prev else None

    n = int(total * FPS)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
                           "-crf", "20", "-pix_fmt", "yuv420p", str(workdir / "silent.mp4")], stdin=subprocess.PIPE)
    scroll = 0.0
    for f in range(n):
        now = f / FPS
        frame = bg.copy()
        shown = [b for b in bubbles if b["t"] <= now]
        typing = next((b for b in bubbles if b.get("typing_from") is not None and b["typing_from"] <= now < b["t"]), None)
        content_bottom = shown[-1]["bottom"] if shown else 0
        if typing:
            content_bottom += 96 + 22
        target = max(0.0, content_bottom - view_h)
        scroll += (target - scroll) * 0.28
        layer = Image.new("RGBA", (W, CHAT_BOTTOM - CHAT_TOP), (0, 0, 0, 0))
        for b in shown:
            p = ease_back((now - b["t"]) / 0.22)
            img = b["img"]
            if p < 1:
                s = max(0.2, 0.6 + 0.4 * p)
                img = img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))))
            kind = b["msg"].get("type", "text")
            if kind == "system":
                x = (W - img.width) // 2
            elif b["mine"]:
                x = W - SIDE - img.width
            else:
                x = SIDE
            y = int(b["y"] - scroll + 15 + (b["h"] - img.height) / 2)
            if y + img.height < 0 or y > layer.height:
                continue
            layer.alpha_composite(img, (x, y))
            for r in reacts:
                if r.get("bubble") is b and r["t"] <= now:
                    q = ease_back((now - r["t"]) / 0.25)
                    em = emoji(r["react"], max(8, int(76 * max(q, 0.1))))
                    pill = rounded((em.width + 30, em.height + 18), 30, PANEL + (255,))
                    pill.alpha_composite(em, (15, 9))
                    rx = x + b["img"].width - pill.width + 10 if not b["mine"] else x - 10
                    ry = y + b["img"].height - 24
                    if 0 <= ry < layer.height - pill.height:
                        layer.alpha_composite(pill, (max(0, int(rx)), int(ry)))
        if typing:
            who = chat["people"][typing["msg"]["from"]]
            dots = typing_dots(who["name"], now, tuple(who["color"]))
            layer.alpha_composite(dots, (SIDE, int(content_bottom - 96 - 22 - scroll + 15)))
        frame.alpha_composite(layer, (0, CHAT_TOP))
        frame.alpha_composite(hdr, (0, CHAT_TOP - 130))
        frame.alpha_composite(bar, (0, CHAT_BOTTOM))
        hp = ease_back(now / 0.35)
        hk = hook if hp >= 1 else hook.resize((W, max(1, int(hook.height * max(hp, 0.05)))))
        frame.alpha_composite(hk, (0, int((CHAT_TOP - 130 - hook.height) / 2)))
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close()
    ff.wait()

    # audio: voces + efectos + base musical bajita
    mix = np.zeros(int(total * sound.SR) + sound.SR)
    for at, path in voice:
        data = load_wav(path)
        s = int(at * sound.SR)
        m = min(len(data), len(mix) - s)
        mix[s:s + m] += data[:m] * 0.95
    mix[: int(total * sound.SR)] += sound.sfx_track(sfx_events, total) * 0.35
    mix[: int(total * sound.SR)] += sound.music(total, bpm=chat.get("bpm", 112))[: int(total * sound.SR)] * 0.10
    sound.write(workdir / "mix.wav", mix[: int(total * sound.SR)])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(workdir / "silent.mp4"), "-i", str(workdir / "mix.wav"),
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", str(out_path)], check=True)
    return total


def sheet(video, dst, cols=4):
    dur = tts.duration(video)
    frames = []
    for i in range(cols * 2):
        t = dur * (i + 0.5) / (cols * 2)
        p = dst.parent / f"_f{i}.jpg"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1",
                        "-vf", "scale=270:480", str(p)], check=True)
        frames.append(Image.open(p).copy())
        p.unlink()
    im = Image.new("RGB", (270 * cols, 480 * 2))
    for i, fr in enumerate(frames):
        im.paste(fr, ((i % cols) * 270, (i // cols) * 480))
    im.save(dst, quality=85)


def caption(chat):
    tags = chat.get("tags", ["#amigos", "#previa", "#humor", "#argentina", "#fyp"])
    return f"{chat.get('caption', chat['hook'])} {' '.join(tags)}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--id")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    data = json.loads(CONTENT.read_text())
    chats = {c["id"]: c for c in data["chats"]}
    if a.list or not a.id:
        print("\n".join(chats))
        return
    chat = dict(chats[a.id])
    chat["people"] = {**data["people"], **chat.get("people", {})}
    chat.setdefault("me", data.get("me", "tomi"))
    out = OUT / a.id
    out.mkdir(parents=True, exist_ok=True)
    total = render(chat, out / "video.mp4", out / "work")
    sheet(out / "video.mp4", out / "sheet.jpg")
    (out / "caption.txt").write_text(caption(chat))
    print(f"{a.id}: {total:.1f} s -> {out / 'video.mp4'}")


if __name__ == "__main__":
    main()
