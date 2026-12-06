"""Capturas de la app con datos de ejemplo (sin cuentas reales, sin internet).

Levanta la carpeta del repo con un servidor local, intercepta /api/api con
respuestas falsas y saca screenshots de cada pantalla. Así nunca aparece
info de usuarios reales en los videos.
"""
import datetime as dt
import functools
import http.server
import json
import os
import random
import threading
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
DEMO_ID = "a" * 24
DRINKS = [("Cerveza", 473), ("Vino", 150), ("Fernet con coca", 300), ("Gin tonic", 250), ("Agua", 0)]
PLACES = ["Casa", "Bar", "Pre", "Boliche"]

# Pantallas que sabemos capturar. Cada una es una lista de acciones JS.
SCREENS = {
    "log": [],
    "hist": ["document.querySelector('#t-hist').click()"],
    "groups": ["document.querySelector('#t-gr').click()"],
    "wrapped_month": ["document.querySelector('#t-wr').click()"],
    "wrapped_year": [
        "document.querySelector('#t-wr').click()",
        "document.querySelector('#wrMode [data-mode=year]')?.click()",
    ],
    "menu": ["document.querySelector('#menuBtn').click()"],
}


def demo_day():
    """Último día del mes pasado: así el resumen mensual y el calendario se ven completos."""
    return dt.date.today().replace(day=1) - dt.timedelta(days=1)


def demo_entries(seed=7, days=330):
    """Historial creíble y moderado (no glorifica excesos)."""
    rnd = random.Random(seed)
    today = demo_day()
    out, n = [], 0
    for d in range(days, -1, -1):
        day = today - dt.timedelta(days=d)
        weekend = day.weekday() >= 4
        if rnd.random() > (0.45 if weekend else 0.08):
            continue
        for _ in range(rnd.choice([1, 1, 2, 2, 3]) if weekend else 1):
            drink, ml = rnd.choice(DRINKS[:4])
            n += 1
            out.append({
                "id": 2000000000000 + n,
                "date": day.isoformat(),
                "time": f"{rnd.randint(19, 23):02d}:{rnd.choice(['00', '15', '30', '45'])}",
                "drink": drink, "qty": 1, "ml": ml, "place": rnd.choice(PLACES),
            })
    return out


def _mock(action, entries):
    if action == "me":
        return {"schema": 2, "shareEnabled": True, "entries": entries, "deleted": [], "isAdmin": False}
    if action == "myGroups":
        return {"groups": [{"code": "DEMO1", "name": "Amigos del club", "members": 5}]}
    if action == "companions":
        return {"people": [], "groups": []}
    return {"ok": True}


class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    handler = functools.partial(_Quiet, directory=str(REPO))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def capture(screens, out_dir, seed=7):
    """Devuelve {nombre: ruta_png}. Screens = lista de claves de SCREENS."""
    from playwright.sync_api import sync_playwright

    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    entries = demo_entries(seed)
    srv = serve()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
    me = {"id": DEMO_ID, "token": "demo", "name": "Vos", "email": "demo@ejemplo.com"}
    init = (
        f"localStorage.setItem('drinking-wrapped-me', {json.dumps(json.dumps(me))});"
        "localStorage.setItem('dw-welcome','1');"
        "Object.defineProperty(navigator,'serviceWorker',{get:()=>undefined});"
    )
    result = {}
    exe = os.environ.get("CHROMIUM_PATH")
    with sync_playwright() as p:
        browser = p.chromium.launch(**({"executable_path": exe} if exe else {}))
        for name in screens:
            ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                      locale="es-AR", color_scheme="dark", is_mobile=True, has_touch=True)
            ctx.add_init_script(init)

            def route(r):
                try:
                    action = json.loads(r.request.post_data or "{}").get("action")
                except ValueError:
                    action = None
                r.fulfill(status=200, content_type="application/json", body=json.dumps(_mock(action, entries)))

            ctx.route("**/api/api", route)
            page = ctx.new_page()
            page.clock.set_fixed_time(dt.datetime.combine(demo_day(), dt.time(21, 30)))
            page.goto(url)
            page.wait_for_timeout(1500)
            for js in SCREENS[name]:
                page.evaluate(js)
                page.wait_for_timeout(900)
            path = out_dir / f"{name}.png"
            page.screenshot(path=str(path))
            result[name] = path
            ctx.close()
        browser.close()
    srv.shutdown()
    return result


if __name__ == "__main__":
    import sys
    print(capture(sys.argv[1:] or list(SCREENS), REPO / "marketing" / "out" / "screens"))
