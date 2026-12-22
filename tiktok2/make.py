#!/usr/bin/env python3
"""Videos de la cuenta 2 de TikTok de Drinking Wrapped (gratis, sin voz IA).

Formatos (ver lib/): chat del grupo, resumen del año ("wrapped") y nota del celu.
Los guiones están en content/*.json y se intercalan: nunca salen dos del mismo formato seguidos.

  python tiktok2/make.py --list                 # guiones y cuáles ya salieron
  python tiktok2/make.py --id chat-tome-dos     # genera uno
  python tiktok2/make.py --preview 6            # genera los próximos 6 sin publicar
  python tiktok2/make.py --publish --slot 1     # genera el próximo y lo programa en Buffer

Sale en tiktok2/out/<id>/: video.mp4, caption.txt y portada.jpg.
"""
import argparse
import datetime as dt
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "lib"))

CONTENT = HERE / "content"
STATE = CONTENT / "state.json"
SLOTS = [10, 13, 16, 19, 22]  # horarios (hora argentina): distintos a los de la cuenta 1


def load():
    chats = json.loads((CONTENT / "chats.json").read_text())
    wrapped = json.loads((CONTENT / "wrapped.json").read_text())
    notas = json.loads((CONTENT / "notas.json").read_text())
    lanes = [
        [dict(c, format="chat") for c in chats["chats"]],
        [dict(w, format="wrapped") for w in wrapped["videos"]],
        [dict(n, format="notas") for n in notas["videos"]],
    ]
    order = []
    while any(lanes):
        for lane in lanes:
            if lane:
                order.append(lane.pop(0))
    return order, chats["people"]


def load_state():
    return json.loads(STATE.read_text()) if STATE.exists() else {"done": []}


def hoy():
    return (dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=3)).date().isoformat()  # Argentina


def pendientes(videos, done, dia=None):
    """Guiones sin publicar que sirven ese día. Los de fecha especial (Navidad, Año Nuevo, Reyes)
    llevan "desde" y/o "hasta" (AAAA-MM-DD) para que no salgan antes ni después de tiempo."""
    dia = dia or hoy()
    return [v for v in videos if v["id"] not in done and v.get("desde", dia) <= dia <= v.get("hasta", dia)]


def seed_of(v):
    return sum(map(ord, v["id"]))


def build(v, people):
    out = HERE / "out" / v["id"]
    print(f"▶ {v['id']} ({v['format']})")
    if v["format"] == "chat":
        import fmt_chat
        ppl = {k: p for k, p in people.items() if k in {m.get("from") for m in v["messages"]} | {v.get("me", "yo")}}
        mp4, total = fmt_chat.render(v, ppl, out, seed_of(v))
    elif v["format"] == "wrapped":
        import fmt_wrapped
        mp4, total = fmt_wrapped.render(v, out, seed_of(v))
    else:
        import fmt_notas
        mp4, total = fmt_notas.render(v, out, seed_of(v))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "1.0", "-i", str(mp4), "-frames:v", "1",
                    str(out / "portada.jpg")], check=True)
    caption = f"{v['caption']} {' '.join(v['hashtags'][:5])}".strip()
    (out / "caption.txt").write_text(caption + "\n")
    print(f"✓ {mp4} ({total:.1f} s)")
    return mp4, caption


def due_for(slot):
    """Horario del slot de hoy en Argentina (UTC-3); si ya pasó, una hora después del anterior."""
    now = dt.datetime.now(dt.timezone.utc)
    art = now - dt.timedelta(hours=3)
    due = dt.datetime(art.year, art.month, art.day, SLOTS[(slot - 1) % len(SLOTS)], tzinfo=dt.timezone.utc)
    due += dt.timedelta(hours=3)
    if due < now + dt.timedelta(minutes=15):
        due = now + dt.timedelta(minutes=15 + 60 * slot)  # separados, no todos juntos
    return due.strftime("%Y-%m-%dT%H:%M:%S.000Z")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--id")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--preview", type=int, help="generar los próximos N sin publicar")
    ap.add_argument("--publish", action="store_true")
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--now", action="store_true")
    ap.add_argument("--slot", type=int)
    a = ap.parse_args()

    videos, people = load()
    state = load_state()
    done = {d["id"]: d for d in state["done"]}
    if a.list:
        for v in videos:
            mark = f"✓ {done[v['id']]['date']}" if v["id"] in done else "·"
            print(f"{mark:14} {v['format']:8} {v['id']:26} {v['hook']}")
        vivos = [v for v in videos if v["id"] not in done and v.get("hasta", hoy()) >= hoy()]
        print(f"\nQuedan {len(vivos)} sin publicar ({len(pendientes(videos, done))} sirven para hoy).")
        return
    if a.preview:
        for v in pendientes(videos, done)[: a.preview]:
            build(v, people)
        return
    if a.id:
        v = next(v for v in videos if v["id"] == a.id)
    else:
        left = pendientes(videos, done)
        if not left:
            raise SystemExit("No quedan guiones nuevos: pedile a Claude un lote nuevo para tiktok2/content/.")
        v = left[0]
    mp4, caption = build(v, people)
    if a.publish:
        import publish2
        due = due_for(a.slot) if a.slot and not a.now and not a.draft else None
        rec = {"id": v["id"], "date": dt.date.today().isoformat(),
               "buffer_post": publish2.publish(mp4, caption, draft=a.draft, now=a.now, due=due)}
        if a.slot:
            rec["auto"] = True
        state["done"].append(rec)
        STATE.write_text(json.dumps(state, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
