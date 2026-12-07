"""Efectos de sonido y base musical generados con numpy: gratis y sin derechos de autor."""
import wave

import numpy as np

SR = 44100
rng = np.random.default_rng(3)


def _env(n, attack=0.005, decay=None):
    t = np.arange(n) / SR
    a = np.clip(t / attack, 0, 1)
    d = np.exp(-t / decay) if decay else 1
    return a * d


def whoosh(dur=0.35):
    n = int(SR * dur)
    noise = rng.standard_normal(n)
    # filtro pasabanda que barre de grave a agudo (aprox. con media móvil variable)
    out = np.zeros(n)
    acc = 0.0
    for i in range(n):
        k = 0.02 + 0.5 * (i / n) ** 2
        acc += k * (noise[i] - acc)
        out[i] = acc
    shape = np.sin(np.linspace(0, np.pi, n)) ** 1.5
    return 0.9 * out / (np.abs(out).max() + 1e-9) * shape


def pop(freq=900, dur=0.09):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = freq * (1 + 1.5 * np.exp(-t / 0.01))
    return 0.8 * np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.001, 0.025)


def tick():
    n = int(SR * 0.05)
    t = np.arange(n) / SR
    return 0.6 * np.sin(2 * np.pi * 2200 * t) * _env(n, 0.0005, 0.008)


def ding():
    n = int(SR * 0.9)
    t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1318.5, 1), (1975.5, 0.5), (2637, 0.25)))
    return 0.45 * s * _env(n, 0.002, 0.25)


def boom():
    n = int(SR * 0.6)
    t = np.arange(n) / SR
    f = 30 + 120 * np.exp(-t / 0.05)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.002, 0.18)
    hit = rng.standard_normal(n) * _env(n, 0.0005, 0.02) * 0.4
    return 0.95 * (body + hit)


SFX = {"whoosh": whoosh(), "pop": pop(), "tick": tick(), "ding": ding(), "boom": boom()}


def music(seconds, bpm=124):
    """Base tipo house minimal: bombo en negras, hi-hat a contratiempo, palmas y bajo."""
    beat = 60 / bpm
    n = int(SR * seconds)
    out = np.zeros(n)
    kick_n = int(SR * 0.35)
    tk = np.arange(kick_n) / SR
    kick = np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-tk / 0.03)) / SR) * _env(kick_n, 0.001, 0.12)
    hat_n = int(SR * 0.05)
    hat = rng.standard_normal(hat_n)
    hat = np.diff(np.concatenate([[0], hat])) * _env(hat_n, 0.0005, 0.012) * 0.25
    clap_n = int(SR * 0.18)
    clap = rng.standard_normal(clap_n) * _env(clap_n, 0.001, 0.05) * 0.35
    roots = [55.0, 43.65, 65.41, 49.0]  # La, Fa, Do, Sol
    i = 0
    t = 0.0
    while t < seconds:
        s = int(t * SR)
        bar = int(i // 4) % 4

        def add(sig, at):
            if at < n:
                m = min(len(sig), n - at)
                out[at:at + m] += sig[:m]

        add(kick, s)
        add(hat, s + int(beat / 2 * SR))
        if i % 2 == 1:
            add(clap, s)
        bn = int(SR * beat * 0.45)
        tb = np.arange(bn) / SR
        f = roots[bar]
        bass = (np.sin(2 * np.pi * f * tb) + 0.3 * np.sin(4 * np.pi * f * tb)) * _env(bn, 0.01, 0.15) * 0.5
        add(bass, s + int(beat / 2 * SR))
        i += 1
        t += beat
    return 0.5 * out / (np.abs(out).max() + 1e-9)


def write(path, sig):
    sig = np.clip(sig, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((sig * 32767).astype(np.int16).tobytes())


def sfx_track(events, seconds):
    """events: [(segundo, nombre)] -> pista de efectos."""
    n = int(SR * seconds) + SR
    out = np.zeros(n)
    for at, name in events:
        sig = SFX[name]
        s = int(at * SR)
        if 0 <= s < n:
            m = min(len(sig), n - s)
            out[s:s + m] += sig[:m]
    return out[: int(SR * seconds)]
