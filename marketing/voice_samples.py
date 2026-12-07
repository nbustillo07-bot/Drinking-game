"""Genera muestras de audio de un guion con varias voces, para elegir la voz.

Uso: python marketing/voice_samples.py ID "voz@vel@tono,voz2,..." CARPETA
"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "lib"))
import tts  # noqa: E402

vid, voices, dst = sys.argv[1], sys.argv[2].split(","), Path(sys.argv[3])
dst.mkdir(parents=True, exist_ok=True)
v = next(x for x in json.loads((HERE / "content" / "videos.json").read_text())["videos"] if x["id"] == vid)
text = " ".join([v["say"]] + [b.get("say", "") + " " + b.get("reveal", "") for b in v.get("beats", [])]).strip()
for spec in voices:
    name, *opts = spec.split("@")
    wav = dst / f"{name}.wav"
    try:
        tts._EDGE_BROKEN = False
        d, eng, _ = tts.say(text, wav, engine="edge", voice=name, **dict(zip(["rate", "pitch"], opts)))
        if eng != "edge":
            raise RuntimeError("cayó a piper")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-b:a", "128k", str(dst / f"{name}.mp3")], check=True)
        print(f"✓ {name} ({d:.1f} s)")
    except Exception as e:  # noqa: BLE001
        print(f"✗ {name}: {e}")
    wav.unlink(missing_ok=True)
