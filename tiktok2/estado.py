#!/usr/bin/env python3
"""Muestra qué pasó de verdad con los últimos videos de una cuenta: publicado, programado o con error.

Que el workflow termine bien solo dice que Buffer aceptó el video; TikTok lo puede rechazar después.
No publica ni cambia nada.

  python tiktok2/estado.py             # cuenta 2 (mismas variables que lib/publish2.py)
  python tiktok2/estado.py --cuenta1   # cuenta 1 (mismas variables que marketing/publish.py)
"""
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "lib"))
import publish2  # noqa: E402

QUERY = """query($org: OrganizationId!, $ch: ChannelId!) {
  posts(first: 50, input: {organizationId: $org, filter: {channelIds: [$ch]},
                           sort: [{field: dueAt, direction: desc}]}) {
    edges { node { id status dueAt sentAt externalLink text error { message } } }
  }
}"""


def main():
    base = publish2.base
    key = base._env()
    org = base.org_id(key)
    channel = base.tiktok_channel(key, org) if "--cuenta1" in sys.argv else publish2.channel(key, org)
    data = base.gql(key, QUERY, {"org": org, "ch": channel})
    posts = [e["node"] for e in data["posts"]["edges"]]
    for p in posts:
        error = f" · ERROR: {p['error']['message']}" if p.get("error") else ""
        print(f"{p['status']:10} {p.get('sentAt') or p.get('dueAt')} {p['text'][:50]!r} {p.get('externalLink') or ''}{error}")
    print("Resumen:", dict(Counter(p["status"] for p in posts)))


if __name__ == "__main__":
    main()
