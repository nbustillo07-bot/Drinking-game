"""Manda un video de la cuenta 2 a Buffer, siempre al canal de la cuenta 2.

Usa las mismas funciones que marketing/publish.py, pero NUNCA elige "el primer canal de
TikTok": si no sabe cuál es la cuenta 2, no publica. Así no se cruza con la cuenta 1.

  TIKTOK2_CHANNEL  -> id del canal en Buffer, o el nombre de la cuenta (ej. "drinkingwrapped2")
  BUFFER_API_KEY   -> la clave de la cuenta de Buffer de la cuenta 2 (en GitHub: secreto BUFFER2_API_KEY)

  python tiktok2/lib/publish2.py --channels      # lista los canales conectados en Buffer
"""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "marketing"))
import publish as base  # noqa: E402


def channel(key, org):
    want = os.environ.get("TIKTOK2_CHANNEL", "").strip().lstrip("@").lower()
    if not want:
        raise SystemExit("Falta TIKTOK2_CHANNEL: no publico para no mandar videos a la cuenta equivocada.")
    q = "query { channels(input: {organizationId: %s}) { id name service } }" % base.json.dumps(org)
    for c in base.gql(key, q)["channels"]:
        if c["service"].lower() == "tiktok" and want in (c["id"].lower(), c["name"].lstrip("@").lower()):
            return c["id"]
    raise SystemExit(f"No encontré en Buffer un canal de TikTok que se llame o tenga id '{want}'.")


def publish(video, caption, draft=False, now=False, due=None):
    key = base._env()
    org = base.org_id(key)
    ch = channel(key, org)
    asset = base.upload(key, org, video)
    inp = {
        "text": caption,
        "channelId": ch,
        "schedulingType": "automatic",
        "mode": "shareNow" if now else ("customScheduled" if due else "addToQueue"),
        "assets": [{"video": {"id": asset, "metadata": {"thumbnailOffset": 1000}}}],
    }
    if due:
        inp["dueAt"] = due
    if draft:
        inp["saveToDraft"] = True
    m = """mutation($input: CreatePostInput!) { createPost(input: $input) {
      ... on PostActionSuccess { post { id } } ... on MutationError { message } } }"""
    res = base.gql(key, m, {"input": inp})["createPost"]
    if "message" in res:
        raise RuntimeError(f"Buffer rechazó el post: {res['message']}")
    pid = res["post"]["id"]
    print(f"✓ Cuenta 2 en Buffer ({'borrador' if draft else 'ahora' if now else due or 'en cola'}): post {pid}")
    return pid


if __name__ == "__main__":
    if "--channels" in sys.argv:
        key = base._env()
        org = base.org_id(key)
        q = "query { channels(input: {organizationId: %s}) { id name service } }" % base.json.dumps(org)
        for c in base.gql(key, q)["channels"]:
            print(f"{c['service']:10} {c['name']:30} {c['id']}")
