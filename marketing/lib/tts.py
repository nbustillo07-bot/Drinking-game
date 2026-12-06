"""Texto a voz gratis, con tiempos por palabra para los subtítulos.

- "edge": voces neuronales de Microsoft Edge (es-AR-TomasNeural / es-AR-ElenaNeural).
  Gratis y suenan bien, pero es un servicio no oficial: puede dejar de andar.
- "piper": 100% local y offline. Suena más robótico. Se baja la voz una vez (~60 MB).
Si edge falla, cae solo a piper.
"""
import asyncio
import os
import subprocess
import tarfile
import urllib.request
from pathlib import Path

CACHE = Path(os.environ.get("DW_CACHE", Path.home() / ".cache" / "drinking-wrapped-marketing"))
PIPER_URL = "https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-es-mls_10246-low.tar.gz"
_EDGE_BROKEN = False


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "default=nw=1:nk=1", str(path)], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def _ffmpeg(src, dst, af=None):
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src)]
    if af:
        cmd += ["-af", af]
    subprocess.run(cmd + ["-ar", "44100", "-ac", "1", str(dst)], check=True)


def _edge(text, dst, voice, rate, pitch):
    import edge_tts

    tmp = Path(dst).with_suffix(".mp3")
    words = []

    async def run():
        kw = {"proxy": os.environ.get("HTTPS_PROXY")} if os.environ.get("HTTPS_PROXY") else {}
        com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary", **kw)
        with open(tmp, "wb") as f:
            async for chunk in com.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    a = chunk["offset"] / 1e7
                    words.append([chunk["text"], a, a + chunk["duration"] / 1e7])

    try:
        asyncio.run(run())
        if not tmp.exists() or tmp.stat().st_size == 0:
            raise RuntimeError("edge-tts no devolvió audio")
    except Exception:
        tmp.unlink(missing_ok=True)
        raise
    # Solo recorta el silencio del final, así los tiempos de las palabras siguen valiendo.
    trim = "silenceremove=start_periods=1:start_threshold=-45dB"
    _ffmpeg(tmp, dst, f"areverse,{trim},areverse")
    tmp.unlink()
    return words


def _piper_model():
    d = CACHE / "piper"
    model = d / "es-mls_10246-low.onnx"
    if not model.exists():
        d.mkdir(parents=True, exist_ok=True)
        tgz = d / "voice.tgz"
        urllib.request.urlretrieve(PIPER_URL, tgz)
        with tarfile.open(tgz) as t:
            t.extractall(d, filter="data")
        tgz.unlink()
    return model


def _piper(text, dst, length_scale=0.85):
    tmp = Path(dst).with_suffix(".raw.wav")
    subprocess.run(["python3", "-m", "piper", "-m", str(_piper_model()), "-f", str(tmp),
                    "--length-scale", str(length_scale)], input=text, text=True, check=True, capture_output=True)
    trim = "silenceremove=start_periods=1:start_threshold=-45dB"
    squeeze = "silenceremove=stop_periods=-1:stop_duration=0.2:stop_threshold=-45dB:stop_silence=0.12"
    _ffmpeg(tmp, dst, f"{trim},areverse,{trim},areverse,{squeeze}")
    tmp.unlink()


def _guess_words(text, dur):
    """Sin tiempos reales (Piper): reparte la duración según las letras de cada palabra."""
    ws = text.split()
    total = sum(len(w) + 1 for w in ws) or 1
    out, t = [], 0.0
    for w in ws:
        d = dur * (len(w) + 1) / total
        out.append([w, t, t + d])
        t += d
    return out


def _attach_punct(text, words):
    """edge devuelve palabras sin signos; les vuelve a pegar la puntuación del texto original."""
    toks = text.split()
    if len(toks) != len(words):
        return words
    return [[tok, a, b] for tok, (_, a, b) in zip(toks, words)]


def say(text, dst, engine="edge", voice="es-AR-TomasNeural", rate="+22%", pitch="+2Hz"):
    """Genera dst (.wav). Devuelve (duración, motor, palabras[[texto, inicio, fin], ...])."""
    global _EDGE_BROKEN
    if engine == "edge" and not _EDGE_BROKEN:
        try:
            words = _edge(text, dst, voice, rate, pitch)
            d = duration(dst)
            return d, "edge", (_attach_punct(text, words) if words else _guess_words(text, d))
        except Exception as e:  # noqa: BLE001 - cualquier falla cae a piper
            _EDGE_BROKEN = True
            print(f"  edge-tts falló ({type(e).__name__}); uso piper")
    _piper(text, dst)
    d = duration(dst)
    return d, "piper", _guess_words(text, d)
