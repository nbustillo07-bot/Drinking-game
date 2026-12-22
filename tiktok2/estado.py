#!/usr/bin/env python3
"""Muestra qué pasó de verdad con los últimos videos de la cuenta 2: publicado, programado o con error.

Que el workflow termine bien solo dice que Buffer aceptó el video; TikTok lo puede rechazar después.
No publica ni cambia nada. Usa las mismas variables que lib/publish2.py.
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
    data = base.gql(key, QUERY, {"org": org, "ch": publish2.channel(key, org)})
    posts = [e["node"] for e in data["posts"]["edges"]]
    for p in posts:
        error = f" · ERROR: {p['error']['message']}" if p.get("error") else ""
        print(f"{p['status']:10} {p.get('sentAt') or p.get('dueAt')} {p['text'][:50]!r} {p.get('externalLink') or ''}{error}")
    print("Resumen:", dict(Counter(p["status"] for p in posts)))


if __name__ == "__main__":
    main()
