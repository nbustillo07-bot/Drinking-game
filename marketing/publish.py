#!/usr/bin/env python3
"""Publica un video en TikTok a través de Buffer (plan gratis: 3 canales, 10 posts en cola).

Por qué Buffer y no la API de TikTok directo: una app propia sin auditoría de
TikTok solo puede publicar videos PRIVADOS, y TikTok no aprueba herramientas
para subir a cuentas propias. Buffer ya está aprobado, así que sus posts salen
públicos, y su API gratis alcanza de sobra (3000 pedidos por mes).

Variables de entorno (o archivo marketing/.env, que NO se sube al repo):
  BUFFER_API_KEY     -> buffer.com > Settings > API
  BUFFER_CHANNEL_ID  -> opcional; si falta, usa el primer canal de TikTok
  BUFFER_ORG_ID      -> opcional; si falta, usa la primera organización

Uso suelto:  python marketing/publish.py marketing/out/<id>/video.mp4 "caption" [--draft] [--now]
"""
import argparse
import base64
import json
import os
import urllib.request
from pathlib import Path

API = "https://api.buffer.com"
UPLOADS = "https://uploads.buffer.com/uploads"


def _env():
    f = Path(__file__).resolve().parent / ".env"
    if f.exists():
        for line in f.read_text().splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())
    key = os.environ.get("BUFFER_API_KEY")
    if not key:
        raise SystemExit("Falta BUFFER_API_KEY (ver marketing/README.md).")
    return key


def _req(url, key, data=None, headers=None, method="POST"):
    h = {"Authorization": f"Bearer {key}", **(headers or {})}
    r = urllib.request.Request(url, data=data, headers=h, method=method)
    with urllib.request.urlopen(r, timeout=300) as resp:
        return json.loads(resp.read() or b"{}")


def gql(key, query, variables=None):
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    out = _req(API, key, body, {"Content-Type": "application/json"})
    if out.get("errors"):
        raise RuntimeError(f"Buffer: {out['errors']}")
    return out["data"]


def org_id(key):
    if os.environ.get("BUFFER_ORG_ID"):
        return os.environ["BUFFER_ORG_ID"]
    return gql(key, "query { account { organizations { id name } } }")["account"]["organizations"][0]["id"]


def tiktok_channel(key, org):
    if os.environ.get("BUFFER_CHANNEL_ID"):
        return os.environ["BUFFER_CHANNEL_ID"]
    q = "query { channels(input: {organizationId: %s}) { id name service } }" % json.dumps(org)
    chans = gql(key, q)["channels"]
    for c in chans:
        if c["service"].lower() == "tiktok":
            return c["id"]
    raise SystemExit("No hay ningún canal de TikTok conectado en Buffer.")


def upload(key, org, path):
    path = Path(path)
    meta = ",".join(f"{k} {base64.b64encode(v.encode()).decode()}"
                    for k, v in (("filename", path.name), ("organizationId", org)))
    data = path.read_bytes()
    asset = _req(UPLOADS, key, data, {
        "Tus-Resumable": "1.0.0", "Content-Type": "application/offset+octet-stream",
        "Upload-Length": str(len(data)), "Upload-Metadata": meta})
    return asset["id"]


def publish(video, caption, draft=False, now=False):
    key = _env()
    org = org_id(key)
    channel = tiktok_channel(key, org)
    asset = upload(key, org, video)
    inp = {
        "text": caption,
        "channelId": channel,
        "schedulingType": "automatic",  # publica solo, sin que tengas que tocar nada
        "mode": "shareNow" if now else "addToQueue",  # la cola usa los horarios que pongas en Buffer
        "assets": [{"video": {"id": asset, "metadata": {"thumbnailOffset": 1000}}}],
    }
    if draft:
        inp["saveToDraft"] = True
    m = """mutation($input: CreatePostInput!) { createPost(input: $input) {
      ... on PostActionSuccess { post { id } } ... on MutationError { message } } }"""
    res = gql(key, m, {"input": inp})["createPost"]
    if "message" in res:
        raise RuntimeError(f"Buffer rechazó el post: {res['message']}")
    pid = res["post"]["id"]
    print(f"✓ En Buffer ({'borrador' if draft else 'ahora' if now else 'en cola'}): post {pid}")
    return pid


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("caption")
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--now", action="store_true")
    a = ap.parse_args()
    publish(a.video, a.caption, a.draft, a.now)
