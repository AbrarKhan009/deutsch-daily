#!/usr/bin/env python3
"""Headless test of the offline dictionary (build/dict is copied from docs/app/dict by npm run build)."""
import asyncio
import functools
import http.server
import json
import pathlib
import threading

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), functools.partial(Q, directory=str(ROOT / "build")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
CASES = [  # query, expected first dictionary headword (lowercase compare), expected 'form of' base or "", section
    ("ging", "gehen", "gehen"), ("Häuser", "haus", "haus"), ("haeuser", "haus", "haus"), ("bin", "sein", "sein"),
    ("strasse", "straße", ""), ("Straße", "straße", ""), ("aß", "essen", "essen"), ("aufgestanden", "aufstehen", "aufstehen"),
    ("schönste", "schön", "schön"), ("Leiter", "leiter", ""), ("fährt", "fahren", "fahren"), ("Kinder", "kind", "kind"),
]
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)).new_page(); await pg.add_init_script("window.__noWelcome = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8765/index.html")
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light'}}))")
        await pg.reload()
        await pg.locator(".top55").wait_for(timeout=15000)   # five browsers starting at once can need 3 seconds
        check("Home shows dictionary search", await pg.locator(".top55 button[aria-label^=Search]").count() == 1)
        await pg.screenshot(path=str(SHOTS / "d0_home.png"))
        await pg.locator(".top55 button[aria-label^=Search]").click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "d1_empty.png"))
        for q, first, base in CASES:
            r = await pg.evaluate(f"dictSearch({json.dumps(q)}).then(r => r.de.slice(0,3).map(h => [h.r[0], h.how, h.r[1], JSON.stringify(h.r[2])]))")
            ok = bool(r) and r[0][0].lower() == first and (r[0][1] == base)
            check(f"{q} → {r[0][0] if r else None} {('(form of ' + r[0][1] + ')') if r and r[0][1] else ''} {r[0][3] if r else ''}", ok)
        en = await pg.evaluate("Promise.all(['house','to go','ladder','street','beautiful'].map(q => dictSearch(q).then(r => [q, r.en.slice(0,3).map(h=>h.r[0]), r.app.slice(0,2).map(w=>w.de)])))")
        for q, d, a in en: check(f"EN {q} → dict {d} · app {a}", bool(d) and bool(a))
        check("ging shows the app card for gehen", (await pg.evaluate("dictSearch('ging').then(r => r.app.map(w=>w.de))"))[:1] == ["gehen"])
        check("Häuser shows the app card for Haus", "Haus" in (await pg.evaluate("dictSearch('Häuser').then(r => r.app.map(w=>w.de))")))
        check("no English guess 'ginger' for ging", (await pg.evaluate("dictSearch('ging').then(r => r.en.length)")) == 0)
        check("app words first for 'Haus'", (await pg.evaluate("dictSearch('Haus').then(r => r.app[0] && r.app[0].de)")) == "Haus")
        # UI: type ging
        await pg.fill("#dq", "ging"); await pg.wait_for_timeout(600)
        check("UI shows 'is a form of gehen'", await pg.locator(".dcard .typ", has_text="is a form of").count() >= 1)
        await pg.screenshot(path=str(SHOTS / "d2_ging.png"))
        await pg.fill("#dq", "Haus"); await pg.wait_for_timeout(600)
        check("UI app card with Mark as learned", await pg.locator(".dApp .btn").first.inner_text() == "Mark as learned")
        await pg.locator(".dApp .btn").first.click(); await pg.wait_for_timeout(200)
        check("learned toggles", "Learned" in await pg.locator(".dApp .btn").first.inner_text() and await pg.evaluate("Object.keys(ST.learned).length") == 1)
        await pg.screenshot(path=str(SHOTS / "d3_haus.png"))
        await pg.fill("#dq", "Leiter"); await pg.wait_for_timeout(600); await pg.locator(".sec", has_text="Dictionary").scroll_into_view_if_needed()
        await pg.screenshot(path=str(SHOTS / "d4_leiter.png"))
        await pg.fill("#dq", "ladder"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=str(SHOTS / "d5_ladder.png"))
        await pg.fill("#dq", "xqzt"); await pg.wait_for_timeout(500)
        check("no-result message", await pg.locator(".empty", has_text="No results").count() == 1)
        # old APK (no dictLoad) shows update notice
        await pg.evaluate("window.native_backup = 1"); 
        t0 = await pg.evaluate("(()=>{ const s=performance.now(); return dictSearch('gehen').then(()=>performance.now()-s) })()")
        check(f"search speed {t0:.0f} ms (cached)", t0 < 300)
        check("no JS errors", not errs); errs and print(errs[:3])
        await b.close()
    print("FAILED:", fails) if fails else print("ALL PASSED")
    if fails:
        raise SystemExit(1)

asyncio.run(main())
