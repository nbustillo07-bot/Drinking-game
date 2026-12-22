"""Formato "chat del grupo": la conversación aparece mensaje a mensaje, como si
estuvieras mirando el celular de alguien. Sin voz: se lee (así se consumen estos
videos en TikTok), con música tranqui y los sonidos del celular.

Mejoras contra la versión vieja:
- desde el primer cuadro ya hay un mensaje y el titular: nada de pantalla vacía;
- "escribiendo..." antes de cada mensaje y los tuyos se tipean en la barra de abajo;
- la app aparece como una captura compartida en el chat, no como una publicidad;
- termina en el remate, sin placa final, para que el video se vuelva a ver solo.
"""
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from gfx import (FPS, H, W, Encoder, draw_line, ease_back, ease_out, emoji, font, layout, line_width,
                 paste_center, rounded, sticker)

ANTON = str(Path(__file__).resolve().parents[2] / "marketing" / "assets" / "fonts" / "Anton-Regular.ttf")

BG = (17, 15, 20)
HEADER = (26, 23, 30)
OTHER = (38, 34, 44)
MINE = (228, 56, 42)       # rojo de la app
TEXT = (244, 240, 236)
MUTED = (150, 142, 150)
PAPER = (255, 250, 240)
INK = (22, 17, 14)
YEL = (255, 210, 63)
NAME_COLORS = [(255, 170, 120), (130, 200, 255), (150, 230, 160), (235, 160, 255), (255, 214, 102),
               (120, 230, 220)]

TOP, BOTTOM = 470, 1500   # zona donde se ven los mensajes
SIDE = 46
MAXB = 760
FS = 50                   # tamaño de letra de los mensajes


def anton(size):
    return ImageFont.truetype(ANTON, size)


# ---------- piezas ----------

@lru_cache(maxsize=256)
def bubble(text, who, mine, color):
    fnt = font(FS)
    lines, widest = layout(text, fnt, MAXB - 60)
    name_h = 0 if (mine or not who) else 52
    lh = int(FS * 1.3)
    w = int(max(widest, 0 if mine or not who else font(34, "Bold").getlength(who))) + 60
    h = lh * len(lines) + 40 + name_h
    img = rounded((w, h), 36, (MINE if mine else OTHER) + (255,))
    d = ImageDraw.Draw(img)
    if name_h:
        d.text((30, 18), who, font=font(34, "Bold"), fill=color)
    for i, ln in enumerate(lines):
        draw_line(img, 30, 16 + name_h + i * lh, ln, fnt, TEXT)
    return img


@lru_cache(maxsize=32)
def system_pill(text):
    fnt = font(32, "SemiBold")
    lines, widest = layout(text, fnt, W - 120)
    img = rounded((int(widest) + 50, 42 * len(lines) + 20), 31, (44, 40, 50, 255))
    for i, ln in enumerate(lines):
        draw_line(img, (img.width - line_width(ln, fnt)) / 2, 11 + i * 42, ln, fnt, MUTED)
    return img


@lru_cache(maxsize=16)
def typing_bubble(phase):
    img = rounded((150, 84), 36, OTHER + (255,))
    d = ImageDraw.Draw(img)
    for k in range(3):
        up = 6 if k == phase % 3 else 0
        c = 200 if k == phase % 3 else 120
        d.ellipse([35 + k * 30 - 9, 42 - 9 - up, 35 + k * 30 + 9, 42 + 9 - up], fill=(c, c, c))
    return img


@lru_cache(maxsize=32)
def app_card(title, big, sub):
    """Captura de la app compartida en el chat (colores y letra de Drinking Wrapped)."""
    w = 600
    big_f = anton(140 if len(big) <= 8 else 104)
    bw = big_f.getlength(big)
    if bw > w - 70:
        big_f = anton(int(big_f.size * (w - 70) / bw))
    h = 120 + int(big_f.size * 1.2) + 70
    img = rounded((w, h), 34, PAPER + (255,))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, w - 1, 70], 34, fill=MINE)
    d.rectangle([0, 40, w - 1, 70], fill=MINE)
    d.text((32, 35), "DRINKING WRAPPED", font=anton(36), fill=PAPER, anchor="lm")
    d.text((32, 98), title, font=font(32, "SemiBold"), fill=(111, 98, 87), anchor="lm")
    d.text((30, 130), big, font=big_f, fill=INK)
    sf = font(30, "SemiBold")
    lines, _ = layout(sub, sf, w - 64)
    draw_line(img, 32, 128 + int(big_f.size * 1.2), lines[0], sf, (111, 98, 87))
    out = rounded((w + 12, h + 12), 40, OTHER + (255,))
    out.paste(img, (6, 6), img)
    return out


@lru_cache(maxsize=8)
def header(group, members):
    img = Image.new("RGBA", (W, 170), HEADER + (255,))
    d = ImageDraw.Draw(img)
    d.text((44, 98), "‹", font=font(80, "Regular"), fill=TEXT, anchor="lm")
    d.ellipse([104, 48, 204, 148], fill=(70, 46, 40))
    ics = [t for t in group if ord(t) > 0x2000]
    if ics:
        e = emoji(ics[0], 54)
        img.paste(e, (154 - e.width // 2, 98 - e.height // 2), e)
    name = "".join(t for t in group if ord(t) < 0x2000).strip()
    d.text((226, 74), name, font=font(42, "Bold"), fill=TEXT, anchor="lm")
    d.text((226, 124), members, font=font(30), fill=MUTED, anchor="lm")
    return img


def input_bar(text, cursor_on):
    img = Image.new("RGBA", (W, 130), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([36, 20, W - 160, 110], 45, fill=(38, 34, 44))
    fnt = font(40)
    shown = text if text else "Mensaje"
    while fnt.getlength(shown) > W - 280 and len(shown) > 4:
        shown = "…" + shown[2:]
    d.text((80, 65), shown, font=fnt, fill=TEXT if text else MUTED, anchor="lm")
    if text and cursor_on:
        x = 80 + fnt.getlength(shown) + 4
        d.rectangle([x, 42, x + 4, 88], fill=YEL)
    d.ellipse([W - 140, 20, W - 50, 110], fill=MINE)
    d.polygon([(W - 108, 46), (W - 108, 84), (W - 72, 65)], fill=(255, 255, 255))
    return img


# ---------- línea de tiempo ----------

def timeline(chat, people):
    """Calcula cuándo aparece cada mensaje. Devuelve items, eventos de sonido y duración."""
    me = chat.get("me", "yo")
    t = 0.0
    items, events = [], []
    for k, m in enumerate(chat["messages"]):
        kind = m.get("type", "text")
        mine = m.get("from") == me
        if kind == "react":
            t += 0.15
            items.append({"kind": "react", "emoji": m["emoji"], "at": t})
            events.append((t, "pop"))
            t += 0.55
            continue
        if kind == "system":
            t += m.get("pause", 0.2)
            items.append({"kind": "system", "text": m["text"], "at": t})
            events.append((t, "pop"))
            t += 1.1
            continue
        text = m.get("text", "")
        it = {"kind": kind, "mine": mine, "from": m.get("from"), "text": text, "m": m}
        first = k == 0
        if mine and kind == "text" and not first:
            type_dur = min(1.6, 0.25 + len(text) / 32)
            it["type_from"] = t
            n = int(type_dur * 9)
            events += [(t + i * type_dur / n, "key") for i in range(n)]
            t += type_dur + 0.1
            events.append((t, "send"))
        elif not first:
            it["dots_from"] = t
            t += 0.5 if kind == "text" else 0.7
            events.append((t, "msg"))
        it["at"] = t
        read = 0.55 + len(text) / 21 if kind == "text" else 2.2
        if first:
            read = max(read, 1.6)  # el primero tiene que leerse junto con el titular
        if kind == "card":
            events.append((t + 0.25, "ding"))
        t += read
        items.append(it)
    return items, events, t + 0.4


def _people_color(people, who):
    keys = sorted(people)
    return tuple(people[who].get("color") or NAME_COLORS[keys.index(who) % len(NAME_COLORS)])


def render(chat, people, out_dir, seed=0):
    import audio
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    items, events, total = timeline(chat, people)
    wav = audio.mix(total, events, "lofi", seed, out_path=out_dir / "audio.wav")
    me = chat.get("me", "yo")
    members = ", ".join(people[p]["name"] for p in people if p != me) + ", vos"
    head = header(chat["group"], members)
    hook = sticker(chat["hook"], 60, 1020, "white")
    HEAD_Y = 170
    hook_cy = HEAD_Y + 170 + 20 + hook.height / 2
    top = int(hook_cy + hook.height / 2 + 26)
    enc = Encoder(out_dir / "video.mp4", wav)

    # medidas de cada burbuja ya renderizada
    blocks = []
    for it in items:
        if it["kind"] == "text":
            who = people.get(it["from"], {}).get("name", "")
            img = bubble(it["text"], "" if it["mine"] else who, it["mine"],
                         _people_color(people, it["from"]) if it["from"] in people else MUTED)
        elif it["kind"] == "card":
            img = app_card(it["m"]["title"], it["m"]["big"], it["m"]["sub"])
        elif it["kind"] == "system":
            img = system_pill(it["text"])
        else:
            img = None
        blocks.append(img)

    scroll = 0.0
    for fi in range(int(total * FPS)):
        now = fi / FPS
        frame = Image.new("RGB", (W, H), BG)
        # mensajes visibles hasta ahora (y su altura total, para scrollear)
        shown, y, typing_text, dots = [], 0, "", False
        react_on = {}
        for idx, (it, img) in enumerate(zip(items, blocks)):
            if it["kind"] == "react":
                if now >= it["at"]:
                    react_on[max(j for j in range(idx) if blocks[j] is not None)] = (it["emoji"], now - it["at"])
                continue
            if now < it["at"]:
                if "type_from" in it and now >= it["type_from"]:
                    p = (now - it["type_from"]) / max(0.01, it["at"] - 0.1 - it["type_from"])
                    typing_text = it["text"][: int(len(it["text"]) * min(1, p))]
                if "dots_from" in it and now >= it["dots_from"]:
                    dots = it
                break
            shown.append((idx, it, img, y))
            y += img.height + (20 if it["kind"] != "system" else 26)
            if idx + 1 < len(items) and items[idx + 1]["kind"] == "react":
                y += 34
        content_h = y + (110 if dots else 0)
        target = max(0.0, content_h - (BOTTOM - top))
        scroll += (target - scroll) * 0.35
        for idx, it, img, by in shown:
            age = now - it["at"]
            yy = top + by - scroll
            if yy + img.height < top - 200:
                continue
            s = 0.85 + 0.15 * ease_back(age / 0.22)
            if it["kind"] == "system":
                cx = W / 2
            elif it.get("mine"):
                cx = W - SIDE - img.width / 2
            else:
                cx = SIDE + img.width / 2
            paste_center(frame, img, cx, yy + img.height / 2, s, min(1, age / 0.12 + 0.2))
            if idx in react_on:
                e, ra = react_on[idx]
                pill_ = rounded((92, 70), 35, (50, 46, 58, 255))
                ee = emoji(e, 44)
                pill_.paste(ee, (46 - ee.width // 2, 35 - ee.height // 2), ee)
                rx = cx + (img.width / 2 - 70 if not it.get("mine") else -img.width / 2 + 70)
                paste_center(frame, pill_, rx, yy + img.height + 14, ease_back(ra / 0.25))
        if dots:
            dy = top + content_h - 110 - scroll + 42
            paste_center(frame, typing_bubble(int(now * 6)), SIDE + 75, dy + 20)
        # tapa lo que se va para arriba, encabezado y titular
        frame.paste(Image.new("RGB", (W, top - 8), BG), (0, 0))
        frame.paste(head, (0, HEAD_Y), head)
        paste_center(frame, hook, W / 2, hook_cy)
        frame.paste(Image.new("RGB", (W, H - BOTTOM - 20), BG), (0, BOTTOM + 20))
        bar = input_bar(typing_text, int(now * 3) % 2 == 0)
        frame.paste(bar, (0, BOTTOM + 40), bar)
        enc.add(frame)
    enc.close()
    (out_dir / "audio.wav").unlink()
    return out_dir / "video.mp4", total
