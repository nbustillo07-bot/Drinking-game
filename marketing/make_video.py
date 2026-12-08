#!/usr/bin/env python3
"""Genera el próximo video de TikTok de Drinking Wrapped, sin gastar créditos de IA.

Uso:
  python marketing/make_video.py                 # próximo guion sin usar
  python marketing/make_video.py --id quiz-lata-vino-shot
  python marketing/make_video.py --publish       # además lo manda a Buffer (ver publish.py)
  python marketing/make_video.py --publish --now # lo publica ya, sin esperar la cola
  python marketing/make_video.py --list          # ver guiones y cuáles ya salieron

Sale en marketing/out/<id>/: video.mp4, caption.txt y portada.jpg.
"""
import argparse
import datetime as dt
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "lib"))

import broll  # noqa: E402
import capture  # noqa: E402
import compose  # noqa: E402
import sound  # noqa: E402
import tts  # noqa: E402

CONTENT = HERE / "content" / "videos.json"
STATE = HERE / "content" / "state.json"
GAP = 0.06        # aire entre frases (ritmo rápido)
COUNT = 1.8       # duración de la cuenta regresiva del quiz
TAIL = 0.8        # la placa final queda un ratito después de la última palabra


def load_state():
    return json.loads(STATE.read_text()) if STATE.exists() else {"done": []}


def pick(videos, state, vid_id=None):
    if vid_id:
        return next(v for v in videos if v["id"] == vid_id)
    done = {d["id"] for d in state["done"]}
    for v in videos:
        if v["id"] not in done:
            return v
    raise SystemExit("No quedan guiones nuevos. Pedile a Claude un lote nuevo para content/videos.json.")


def plan(video, ctas):
    """Convierte el guion en escenas (con lo que hay que decir en cada una)."""
    scenes = [{"type": "hook", "say": video["say"], "hook": video["hook"], "emoji": video.get("emoji"),
               "tag": video.get("tag"), "broll": video.get("broll")}]
    for b in video["beats"]:
        if b["type"] == "quiz":
            q = {k: b[k] for k in ("q", "options", "answer")}
            bq = b.get("broll")
            scenes += [{"type": "quiz", "say": b["say"], "quiz": q, "broll": bq},
                       {"type": "count", "say": None, "quiz": q, "broll": bq},
                       {"type": "reveal", "say": b["reveal"], "quiz": q, "broll": bq}]
        else:
            scenes.append(dict(b))
    if not video.get("no_cta") and ctas:
        line = video.get("cta") or ctas[sum(map(ord, video["id"])) % len(ctas)]
        scenes.append({"type": "cta", "say": line, "screen": "wrapped_year", "broll": ["city night lights", "phone screen night"]})
    return scenes


def read_wav(path):
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768


STRICT = False
DEFAULT_VOICE = "es-ES-AlvaroNeural@+12%@+0Hz"  # elegida por Nico (7/12)


def build(video, ctas, engine="edge", voice=DEFAULT_VOICE):
    out = HERE / "out" / video["id"]
    out.mkdir(parents=True, exist_ok=True)
    scenes = plan(video, ctas)
    screens = sorted({s["screen"] for s in scenes if s.get("screen")})
    print(f"▶ {video['id']}: capturando {', '.join(screens) or '-'}")
    shots = capture.capture(screens, out / "screens") if screens else {}

    print("▶ Voz")
    t, words, clips, used, sfx = 0.15, [], [], set(), []
    for i, sc in enumerate(scenes):
        if sc.get("screen"):
            sc["screen_png"] = shots[sc["screen"]]
        sc["start"] = t
        if sc["type"] == "count":
            sc["dur"] = COUNT
            sfx += [(t + k * COUNT / 3, "tick") for k in range(3)]
        else:
            wav = out / f"voz_{i:02d}.wav"
            vname, *vopts = voice.split("@")  # "voz@velocidad@tono", ej. es-MX-JorgeNeural@+12%@+0Hz
            kw = dict(zip(["rate", "pitch"], vopts))
            dur, eng, ws = tts.say(sc["say"], wav, engine=engine, voice=vname, **kw)
            if STRICT and eng != engine:
                sys.exit(f"La voz {voice} no anduvo con {engine}")
            used.add(eng)
            clips.append((t, read_wav(wav)))
            wav.unlink()
            words += [[w, t + a, t + b] for w, a, b in ws]
            sc["dur"] = dur + GAP
        sfx.append((max(0.0, t - 0.12), "boom" if sc["type"] == "hook" else
                    "ding" if sc["type"] == "reveal" else "whoosh"))
        if sc["type"] in ("big", "hook") or sc.get("emoji"):
            sfx.append((t + 0.15, "pop"))
        t += sc["dur"]
    total = t + TAIL
    if broll.enabled():
        print("▶ Clips de fondo (Pexels)")
        broll.plan_shots(scenes, seed=sum(map(ord, video["id"])))

    print("▶ Sonido")
    n = int(sound.SR * total)
    voice_tr = np.zeros(n)
    for start, sig in clips:
        s = int(start * sound.SR)
        m = min(len(sig), n - s)
        voice_tr[s:s + m] += sig[:m]
    voice_tr *= 0.5 / (np.abs(voice_tr).max() + 1e-9)
    # la música baja cuando hay voz
    env = np.convolve((np.abs(voice_tr) > 0.02).astype(float), np.ones(4410) / 4410, mode="same")
    duck = 0.30 - 0.20 * np.clip(env * 3, 0, 1)
    mix = voice_tr + sound.music(total)[:n] * duck + 0.35 * sound.sfx_track(sfx, total)
    raw = out / "mezcla_cruda.wav"
    sound.write(raw, mix / (np.abs(mix).max() + 1e-9) * 0.9)
    audio = out / "audio.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.2",
                    "-ar", "44100", str(audio)], check=True)
    raw.unlink()

    print("▶ Video")
    mp4 = compose.render(scenes, words, total, out / "video.mp4", audio, seed=sum(map(ord, video["id"])))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "0.4", "-i", str(mp4), "-frames:v", "1",
                    str(out / "portada.jpg")], check=True)
    contact_sheet(mp4, total, out / "sheet.jpg")
    cta = "" if video.get("no_cta") or "perfil" in video["caption"].lower() else " 👉 Probala gratis, link en el perfil."
    caption = f"{video['caption']}{cta} {' '.join(video['hashtags'][:5])}"
    (out / "caption.txt").write_text(caption + "\n")
    print(f"✓ {mp4} ({total:.1f} s, voz: {'/'.join(sorted(used))})")
    return mp4, caption


def contact_sheet(mp4, total, dst, n=8):
    """Tira de cuadros para revisar el video sin abrirlo."""
    from PIL import Image
    ims = []
    for k in range(n):
        t = 0.3 + (total - 0.6) * k / (n - 1)
        png = dst.with_name(f"_f{k}.png")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(mp4), "-frames:v", "1",
                        "-vf", "scale=270:480", str(png)], check=True)
        ims.append(Image.open(png).copy())
        png.unlink()
    sheet = Image.new("RGB", (270 * n, 480))
    for k, im in enumerate(ims):
        sheet.paste(im, (270 * k, 0))
    sheet.save(dst, quality=85)


SLOTS = [11, 14, 17, 20, 23]  # horarios de publicación (hora argentina)


def due_for(slot):
    """Horario del slot de hoy en Argentina (UTC-3); si ya pasó, en unos minutos."""
    now = dt.datetime.now(dt.timezone.utc)
    art = now - dt.timedelta(hours=3)
    due = dt.datetime(art.year, art.month, art.day, SLOTS[(slot - 1) % len(SLOTS)], tzinfo=dt.timezone.utc)
    due += dt.timedelta(hours=3)
    if due < now + dt.timedelta(minutes=15):
        due = now + dt.timedelta(minutes=15 + 20 * slot)
    return due.strftime("%Y-%m-%dT%H:%M:%S.000Z")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--id")
    ap.add_argument("--engine", default="edge", choices=["edge", "piper"])
    ap.add_argument("--voice", default=DEFAULT_VOICE, help="voz@velocidad@tono")
    ap.add_argument("--publish", action="store_true", help="subir a Buffer después de generar")
    ap.add_argument("--draft", action="store_true", help="con --publish: dejarlo como borrador en Buffer")
    ap.add_argument("--now", action="store_true", help="con --publish: publicar ya, sin esperar la cola")
    ap.add_argument("--slot", type=int, help="con --publish: programarlo en el horario N del día (1-5)")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--strict", action="store_true", help="fallar si la voz pedida no anda (no caer a piper)")
    a = ap.parse_args()

    data = json.loads(CONTENT.read_text())
    import generated
    gen = generated.videos()
    videos = []
    for k, v in enumerate(data["videos"]):  # intercala un quiz automático cada 3 guiones
        videos.append(v)
        if k % 3 == 2 and gen:
            videos.append(gen.pop(0))
    videos += gen
    state = load_state()
    if a.list:
        done = {d["id"]: d for d in state["done"]}
        for v in videos:
            mark = f"✓ {done[v['id']]['date']}" if v["id"] in done else "·"
            print(f"{mark:14} {v['id']:28} {v['hook']}")
        return

    global STRICT
    STRICT = a.strict
    video = pick(videos, state, a.id)
    mp4, caption = build(video, data.get("ctas"), a.engine, a.voice)
    record = {"id": video["id"], "date": dt.date.today().isoformat()}
    if a.slot:
        record["auto"] = True
    if a.publish:
        import publish
        due = due_for(a.slot) if a.slot and not a.now and not a.draft else None
        record["buffer_post"] = publish.publish(mp4, caption, draft=a.draft, now=a.now, due=due)
    if not a.id or a.publish:
        state["done"].append(record)
        STATE.write_text(json.dumps(state, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
