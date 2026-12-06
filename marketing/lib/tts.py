"""Texto a voz gratis.

- "edge": voces neuronales de Microsoft Edge (es-AR-TomasNeural / es-AR-ElenaNeural).
  Gratis y suenan muy bien, pero es un servicio no oficial: puede dejar de andar.
- "piper": 100% local y offline. Suena más robótico. Se baja la voz una vez (~60 MB).
Si edge falla, cae solo a piper.
"""
import asyncio
import os
import subprocess
import tarfile
import urllib.request
import wave
from pathlib import Path

CACHE = Path(os.environ.get("DW_CACHE", Path.home() / ".cache" / "drinking-wrapped-marketing"))
PIPER_URL = "https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-es-mls_10246-low.tar.gz"


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "default=nw=1:nk=1", str(path)], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def _to_wav(src, dst, squeeze=False):
    trim = "silenceremove=start_periods=1:start_threshold=-45dB"  # saca silencios al principio y al final
    af = f"{trim},areverse,{trim},areverse"
    if squeeze:  # Piper mete pausas largas en el medio: las acorta a 0.15 s
        af += ",silenceremove=stop_periods=-1:stop_duration=0.2:stop_threshold=-45dB:stop_silence=0.15"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af", af,
                    "-ar", "44100", "-ac", "1", str(dst)], check=True)


def _edge(text, dst, voice, rate):
    import edge_tts

    tmp = Path(dst).with_suffix(".mp3")

    async def run():
        kw = {"proxy": os.environ.get("HTTPS_PROXY")} if os.environ.get("HTTPS_PROXY") else {}
        await edge_tts.Communicate(text, voice, rate=rate, **kw).save(str(tmp))

    try:
        asyncio.run(run())
        if not tmp.exists() or tmp.stat().st_size == 0:
            raise RuntimeError("edge-tts no devolvió audio")
    except Exception:
        tmp.unlink(missing_ok=True)
        raise
    _to_wav(tmp, dst)
    tmp.unlink()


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


def _piper(text, dst, length_scale=0.92):
    tmp = Path(dst).with_suffix(".raw.wav")
    subprocess.run(["python3", "-m", "piper", "-m", str(_piper_model()), "-f", str(tmp),
                    "--length-scale", str(length_scale)], input=text, text=True, check=True, capture_output=True)
    _to_wav(tmp, dst)
    tmp.unlink()


_EDGE_BROKEN = False


def say(text, dst, engine="edge", voice="es-AR-TomasNeural", rate="+8%"):
    """Genera dst (.wav) y devuelve (duración_seg, motor_usado)."""
    global _EDGE_BROKEN
    if engine == "edge" and not _EDGE_BROKEN:
        try:
            _edge(text, dst, voice, rate)
            return duration(dst), "edge"
        except Exception as e:  # noqa: BLE001 - cualquier falla cae a piper
            _EDGE_BROKEN = True
            print(f"  edge-tts falló ({type(e).__name__}); uso piper")
    _piper(text, dst)
    return duration(dst), "piper"
