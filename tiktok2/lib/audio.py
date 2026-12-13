"""Música y sonidos hechos con numpy: gratis, sin derechos de autor y distintos en cada video.

Dos estilos de base: "lofi" (tranqui, para leer chats y notas) y "house" (más arriba,
para el resumen del año). Los sonidos imitan los de un celular: mensaje que llega,
teclado, "ding" al revelar un dato.
"""
import subprocess
import wave

import numpy as np

SR = 44100


def _lp(x, cutoff):
    """Pasabajos de un polo (vectorizado por bloques, alcanza para esto)."""
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    # bucle en bloques chicos para que no tarde: usamos lfilter casero con cumsum aproximado
    b = 1 - a
    for i in range(len(x)):
        acc = b * x[i] + a * acc
        y[i] = acc
    return y


def _smooth(x, n):
    if n <= 1:
        return x
    return np.convolve(x, np.ones(n) / n, mode="same")


def _hp(x, n):
    return x - _smooth(x, n)


def _env(n, attack=0.004, decay=0.2):
    t = np.arange(n) / SR
    return np.clip(t / attack, 0, 1) * np.exp(-t / decay)


def note_hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def epiano(freq, dur, vel=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t / 0.4)
         + 0.12 * np.sin(2 * np.pi * 3.01 * freq * t) * np.exp(-t / 0.15))
    s *= 1 + 0.15 * np.sin(2 * np.pi * 4.5 * t)  # trémolo suave
    return vel * s * _env(n, 0.006, 0.9)


def pluck(freq, dur, vel=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    saw = 2 * ((freq * t) % 1) - 1
    saw2 = 2 * ((freq * 1.006 * t) % 1) - 1
    s = _smooth(0.5 * (saw + saw2), 9)
    return vel * s * _env(n, 0.003, 0.16)


def kick(soft=False):
    n = int(SR * 0.32)
    t = np.arange(n) / SR
    f = 46 + 90 * np.exp(-t / 0.035)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.16 if soft else 0.22))
    click = np.random.default_rng(1).standard_normal(n) * np.exp(-t / 0.003) * 0.15
    return (s + click) * (0.8 if soft else 1.0)


def clap(rng, soft=False):
    n = int(SR * 0.22)
    t = np.arange(n) / SR
    noise = _hp(rng.standard_normal(n), 6)
    env = np.exp(-t / 0.07)
    for k in (0.0, 0.011, 0.022):  # tres golpecitos, como un aplauso
        env += 0.6 * np.exp(-np.clip(t - k, 0, None) / 0.008) * (t >= k)
    return noise * env * (0.32 if soft else 0.45)


def hat(rng, open_=False):
    n = int(SR * (0.18 if open_ else 0.05))
    t = np.arange(n) / SR
    noise = _hp(rng.standard_normal(n), 2)
    return noise * np.exp(-t / (0.06 if open_ else 0.012)) * 0.18


PROGS = [
    [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 64]],  # Am7 Fmaj7 Cmaj7 G6
    [[50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 55, 58], [53, 57, 60, 64]],  # Dm7 Gm7 C7 Fmaj7
    [[52, 55, 59, 62], [48, 52, 55, 59], [50, 54, 57, 60], [47, 50, 54, 57]],  # Em7 Cmaj7 D7 Bm7
]


def music(total, style="lofi", seed=0):
    rng = np.random.default_rng(seed)
    bpm = {"lofi": 84 + rng.integers(0, 10), "house": 118 + rng.integers(0, 6)}[style]
    beat = 60 / bpm
    prog = PROGS[seed % len(PROGS)]
    transpose = int(rng.integers(-2, 3))
    n = int(SR * (total + 2))
    out = np.zeros(n)

    def put(sig, at, gain=1.0):
        s = int(at * SR)
        if s >= n:
            return
        m = min(len(sig), n - s)
        out[s:s + m] += gain * sig[:m]

    bars = int(total / (4 * beat)) + 2
    kk, kk_soft = kick(), kick(True)
    for b in range(bars):
        t0 = b * 4 * beat
        chord = [x + transpose for x in prog[b % 4]]
        if style == "lofi":
            for i, m in enumerate(chord):  # acorde arpegiado apenas
                put(epiano(note_hz(m), 4 * beat), t0 + i * 0.012, 0.16)
            put(epiano(note_hz(chord[-1] + 12), 1.2 * beat), t0 + 2.5 * beat, 0.05)
            root = note_hz(chord[0] - 12)
            for at, ln in ((0, 1.6), (2.5, 1.2)):
                nn = int(SR * ln * beat)
                tt = np.arange(nn) / SR
                put(np.tanh(1.5 * np.sin(2 * np.pi * root * tt)) * _env(nn, 0.01, 0.5), t0 + at * beat, 0.22)
            swing = 0.08 * beat
            for k in range(8):
                put(hat(rng), t0 + k * beat / 2 + (swing if k % 2 else 0), 0.7 if k % 2 else 1.0)
            put(kk_soft, t0, 0.8)
            put(kk_soft, t0 + 2.5 * beat, 0.6)
            put(clap(rng, True), t0 + beat, 0.8)
            put(clap(rng, True), t0 + 3 * beat, 0.8)
        else:
            for k in range(4):
                put(kk, t0 + k * beat, 0.9)
                put(hat(rng, open_=True), t0 + k * beat + beat / 2, 0.8)
            put(clap(rng), t0 + beat, 0.9)
            put(clap(rng), t0 + 3 * beat, 0.9)
            for k in range(8):  # acorde cortito en los contratiempos
                if k % 2 or k == 6:
                    for m in chord:
                        put(pluck(note_hz(m + 12), 0.3), t0 + k * beat / 2, 0.06)
            root = note_hz(chord[0] - 24)
            for k in range(8):
                if k % 2:
                    nn = int(SR * beat / 2)
                    tt = np.arange(nn) / SR
                    put(np.tanh(2 * np.sin(2 * np.pi * root * tt)) * _env(nn, 0.005, 0.12), t0 + k * beat / 2, 0.3)
    if style == "lofi":  # ruidito de disco
        crack = (rng.random(n) > 0.9993) * rng.standard_normal(n) * 0.25
        out += _smooth(crack, 3) + 0.004 * _smooth(rng.standard_normal(n), 40)
    # bombeo: la música respira con el bombo
    pump = np.ones(n)
    step = beat
    for k in range(int(total / step) + 4):
        s = int(k * step * SR)
        m = min(int(0.18 * SR), n - s)
        if m > 0:
            pump[s:s + m] = 1 - 0.35 * np.exp(-np.arange(m) / (0.05 * SR))
    out *= pump
    fade = int(0.04 * SR)
    out[:fade] *= np.linspace(0, 1, fade)
    return out[: int(SR * total)] / (np.abs(out).max() + 1e-9)


# ---------- sonidos ----------

def sfx(kind, seed=0):
    rng = np.random.default_rng(seed)
    if kind == "msg":  # mensaje que llega: dos notitas
        out = []
        for f, d in ((1320, 0.06), (1760, 0.09)):
            nn = int(SR * d)
            t = np.arange(nn) / SR
            out.append(np.sin(2 * np.pi * f * t) * _env(nn, 0.002, 0.03))
        return np.concatenate(out) * 0.5
    if kind == "send":
        nn = int(SR * 0.12)
        t = np.arange(nn) / SR
        f = 500 + 2500 * t / 0.12
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(nn, 0.002, 0.04) * 0.35
    if kind == "key":
        nn = int(SR * 0.03)
        t = np.arange(nn) / SR
        return _hp(rng.standard_normal(nn), 3) * np.exp(-t / 0.004) * 0.35
    if kind == "ding":
        nn = int(SR * 0.7)
        t = np.arange(nn) / SR
        return (np.sin(2 * np.pi * 1568 * t) + 0.6 * np.sin(2 * np.pi * 2093 * t)) * _env(nn, 0.002, 0.22) * 0.32
    if kind == "whoosh":
        nn = int(SR * 0.3)
        sig = _hp(rng.standard_normal(nn), 4)
        return sig * np.sin(np.linspace(0, np.pi, nn)) ** 2 * 0.25
    if kind == "pop":
        nn = int(SR * 0.08)
        t = np.arange(nn) / SR
        f = 700 * (1 + 1.2 * np.exp(-t / 0.01))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(nn, 0.001, 0.025) * 0.5
    if kind == "boom":  # golpe grave para el número grande
        return kick() * 0.9
    raise ValueError(kind)


def mix(total, events, style="lofi", seed=0, music_gain=0.55, out_path=None):
    """events: [(segundos, tipo)]. Devuelve la ruta del wav final normalizado (-14 LUFS)."""
    n = int(SR * total)
    track = music(total, style, seed) * music_gain
    fx = np.zeros(n)
    for k, (at, kind) in enumerate(events):
        sig = sfx(kind, seed + k)
        s = int(at * SR)
        if s >= n:
            continue
        m = min(len(sig), n - s)
        fx[s:s + m] += sig[:m]
    end = int(min(0.5, total * 0.1) * SR)  # que termine suave (para que el loop no corte feo)
    out = track + fx
    out[-end:] *= np.linspace(1, 0.35, end)
    out = out / (np.abs(out).max() + 1e-9) * 0.9
    raw = str(out_path) + ".raw.wav"
    with wave.open(raw, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.2",
                    "-ar", "44100", "-ac", "2", str(out_path)], check=True)
    import os
    os.remove(raw)
    return out_path
