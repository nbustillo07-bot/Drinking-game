#!/usr/bin/env python3
"""Genera el próximo video de TikTok de Drinking Wrapped, sin gastar créditos de IA.

Uso:
  python marketing/make_video.py                 # próximo guion sin usar
  python marketing/make_video.py --id dato-02-lata
  python marketing/make_video.py --publish       # además lo manda a Buffer (ver publish.py)
  python marketing/make_video.py --list          # ver guiones y cuáles ya salieron

Sale en marketing/out/<id>/: video.mp4, caption.txt y portada.jpg.
"""
import argparse
import datetime as dt
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "lib"))

import capture  # noqa: E402
import compose  # noqa: E402
import tts  # noqa: E402

CONTENT = HERE / "content" / "videos.json"
STATE = HERE / "content" / "state.json"
GAP = 0.18  # silencio entre frases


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


def with_cta(video, ctas):
    """Suma al final una frase que invita a probar la app (cambia según el video)."""
    if not ctas or video.get("no_cta"):
        return video
    cta = ctas[sum(map(ord, video["id"])) % len(ctas)]
    return {**video, "lines": video["lines"] + [{"text": cta, "screen": "wrapped_year"}]}


def build(video, engine="edge", voice="es-AR-TomasNeural"):
    out = HERE / "out" / video["id"]
    out.mkdir(parents=True, exist_ok=True)
    screens = sorted({ln["screen"] for ln in video["lines"]})
    print(f"▶ {video['id']}: capturando {', '.join(screens)}")
    shots = capture.capture(screens, out / "screens")

    print("▶ Voz")
    segments, wavs, t, used = [], [], 0.25, set()
    for i, ln in enumerate(video["lines"]):
        wav = out / f"voz_{i:02d}.wav"
        dur, eng = tts.say(ln["text"], wav, engine=engine, voice=voice)
        used.add(eng)
        segments.append({"text": ln["text"], "start": t, "dur": dur, "screen_png": shots[ln["screen"]]})
        wavs.append(wav)
        t += dur + GAP

    # Une las frases con silencios (y deja 0.25 s de aire al principio).
    voice_wav = out / "voz.wav"
    inputs, filt = [], []
    for i, w in enumerate(wavs):
        inputs += ["-i", str(w)]
        filt.append(f"[{i}]apad=pad_dur={GAP}[a{i}]")
    filt.append("".join(f"[a{i}]" for i in range(len(wavs))) + f"concat=n={len(wavs)}:v=0:a=1,adelay=250,"
                "loudnorm=I=-14:TP=-1.5[out]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filt),
                    "-map", "[out]", "-ar", "44100", str(voice_wav)], check=True)
    audio = voice_wav
    music = sorted((HERE / "assets" / "music").glob("*.mp3")) if (HERE / "assets" / "music").exists() else []
    if music:  # música libre de derechos opcional, muy bajita
        audio = out / "mezcla.wav"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(voice_wav), "-stream_loop", "-1",
                        "-i", str(music[hash(video["id"]) % len(music)]), "-filter_complex",
                        "[1]volume=0.08[m];[0][m]amix=inputs=2:duration=longest:dropout_transition=0[out]",
                        "-map", "[out]", "-t", str(t + 3), str(audio)], check=True)
    else:  # alarga con silencio para cubrir la placa final
        padded = out / "audio_final.wav"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(voice_wav), "-af",
                        f"apad=pad_dur={compose.END_CARD + 1}", str(padded)], check=True)
        audio = padded

    print("▶ Video")
    mp4, total = compose.render(video, segments, out / "video.mp4", audio)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "1", "-i", str(mp4), "-frames:v", "1",
                    str(out / "portada.jpg")], check=True)
    caption = f"{video['caption']} {' '.join(video['hashtags'][:5])}"
    (out / "caption.txt").write_text(caption + "\n")
    for w in wavs:
        w.unlink()
    print(f"✓ {mp4} ({total:.1f} s, voz: {'/'.join(sorted(used))})")
    return mp4, caption


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--id")
    ap.add_argument("--engine", default="edge", choices=["edge", "piper"])
    ap.add_argument("--voice", default="es-AR-TomasNeural", help="otra opción: es-AR-ElenaNeural")
    ap.add_argument("--publish", action="store_true", help="subir a Buffer después de generar")
    ap.add_argument("--draft", action="store_true", help="con --publish: dejarlo como borrador en Buffer")
    ap.add_argument("--now", action="store_true", help="con --publish: publicar ya, sin esperar la cola")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()

    data = json.loads(CONTENT.read_text())
    videos = data["videos"]
    state = load_state()
    if a.list:
        done = {d["id"]: d for d in state["done"]}
        for v in videos:
            mark = f"✓ {done[v['id']]['date']}" if v["id"] in done else "·"
            print(f"{mark:14} {v['id']:22} {v['hook']}")
        return

    video = pick(videos, state, a.id)
    mp4, caption = build(with_cta(video, data.get("ctas")), a.engine, a.voice)
    record = {"id": video["id"], "date": dt.date.today().isoformat()}
    if a.publish:
        import publish
        record["buffer_post"] = publish.publish(mp4, caption, draft=a.draft, now=a.now)
    if not a.id or a.publish:
        state["done"].append(record)
        STATE.write_text(json.dumps(state, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
