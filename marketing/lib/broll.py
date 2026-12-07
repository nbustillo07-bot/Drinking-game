"""Clips de video de fondo gratis desde Pixabay o Pexels (licencias libres, sin atribución obligatoria).

Necesita PIXABAY_API_KEY (gratis en pixabay.com/api/docs) o PEXELS_API_KEY. Sin clave,
devuelve None y el video usa el fondo animado de siempre. Los clips quedan en caché.

Regla de licencia de Pexels: no mostrar personas reconocibles de forma negativa. Por eso
las búsquedas son de objetos y ambientes (vasos, barra, ciudad, reloj), nunca "borracho".
"""
import hashlib
import json
import os
import random
import urllib.parse
import urllib.request
from pathlib import Path

CACHE = Path(os.environ.get("DW_BROLL", Path(__file__).resolve().parents[1] / ".broll"))
API = "https://api.pexels.com/videos/search"
PIXABAY = "https://pixabay.com/api/videos/"


def enabled():
    return bool(os.environ.get("PIXABAY_API_KEY") or os.environ.get("PEXELS_API_KEY"))


def _get(url, auth=True):
    h = {"User-Agent": "drinking-wrapped-marketing"}
    if auth and os.environ.get("PEXELS_API_KEY") and "pexels" in url:
        h["Authorization"] = os.environ["PEXELS_API_KEY"]
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60) as r:
        return r.read()


def _pixabay(query, n):
    qs = urllib.parse.urlencode({"key": os.environ["PIXABAY_API_KEY"], "q": query, "per_page": 30,
                                 "safesearch": "true", "order": "popular", "video_type": "film"})
    data = json.loads(_get(f"{PIXABAY}?{qs}", auth=False))
    vertical, horizontal = [], []
    for h in data.get("hits", []):
        if h.get("duration", 0) < 4 or h.get("type", "film") != "film":  # sin animaciones ni dibujitos
            continue
        files = [f for f in h.get("videos", {}).values() if f.get("url") and f.get("height")]
        if not files:
            continue
        best = max(files, key=lambda f: min(f["height"], 1920) * (1 if f["height"] <= 2200 else 0.1))
        (vertical if best["height"] > best["width"] else horizontal).append([f"px{h['id']}", best["url"]])
    return (vertical + horizontal)[:n]  # primero los verticales; los horizontales se recortan al centro


def search(query, n=8):
    """Lista de (id, url) de videos para la búsqueda, con caché en disco."""
    CACHE.mkdir(parents=True, exist_ok=True)
    meta = CACHE / f"q2_{hashlib.md5(query.encode()).hexdigest()[:12]}.json"
    if meta.exists():
        return json.loads(meta.read_text())
    if os.environ.get("PIXABAY_API_KEY"):
        out = _pixabay(query, n)
        meta.write_text(json.dumps(out))
        return out
    qs = urllib.parse.urlencode({"query": query, "orientation": "portrait", "size": "medium", "per_page": 15})
    data = json.loads(_get(f"{API}?{qs}"))
    out = []
    for v in data.get("videos", []):
        if v.get("duration", 0) < 4:
            continue
        files = [f for f in v.get("video_files", []) if f.get("height") and f.get("width")
                 and f["height"] > f["width"] and f["height"] >= 1280 and f.get("file_type") == "video/mp4"]
        if not files:
            continue
        best = min(files, key=lambda f: abs(f["height"] - 1920))
        out.append([v["id"], best["link"]])
        if len(out) >= n:
            break
    meta.write_text(json.dumps(out))
    return out


def clip(query, rnd, avoid=()):
    """Devuelve la ruta local de un clip para la búsqueda (distinto de los ya usados si se puede)."""
    if not enabled():
        return None
    try:
        found = search(query)
    except Exception as e:  # noqa: BLE001
        print(f"  búsqueda de clips falló para '{query}': {type(e).__name__}")
        return None
    if not found:
        return None
    options = [f for f in found if str(CACHE / f"v_{f[0]}.mp4") not in avoid] or found
    vid, url = rnd.choice(options[:6])
    path = CACHE / f"v_{vid}.mp4"
    if not path.exists():
        try:
            path.write_bytes(_get(url))
        except Exception as e:  # noqa: BLE001
            print(f"  no pude bajar el clip {vid}: {type(e).__name__}")
            return None
    return str(path)


def plan_shots(scenes, seed=0, shot_len=1.7):
    """Parte cada escena en tomas de ~1,7 s, cada una con un clip distinto de sus búsquedas."""
    rnd = random.Random(seed)
    used = []
    for sc in scenes:
        queries = sc.get("broll") or []
        sc["shots"] = []
        if not queries or not enabled():
            continue
        n = max(1, round(sc["dur"] / shot_len))
        for k in range(n):
            path = clip(queries[k % len(queries)], rnd, avoid=used)
            if path:
                used.append(path)
                sc["shots"].append({"path": path, "start": sc["start"] + k * sc["dur"] / n,
                                    "dur": sc["dur"] / n, "seek": rnd.uniform(0.3, 2.5)})
