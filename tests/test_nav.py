#!/usr/bin/env python3
"""Navigation test: Back and switching sections bring you back to the same screen and scroll position."""
import asyncio
import functools
import http.server
import pathlib
import threading

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8771), functools.partial(Q, directory=str(ROOT / "build")))
threading.Thread(target=srv.serve_forever, daemon=True).start()

async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=1)).new_page(); await pg.add_init_script("window.__noWelcome = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8771/index.html")
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light'}})); location.reload()")
        await pg.wait_for_timeout(600)
        J = pg.evaluate
        async def scroll(y): await J(f"window.scrollTo(0,{y})"); await pg.wait_for_timeout(120)
        async def nav(i):
            if i == 0: await pg.locator(".nav button").first.click()
            else: await J(f"navTo('{['home','words','grammar','quizhub'][i]}')")
            await pg.wait_for_timeout(250)
        Y = lambda: J("window.scrollY")
        S = lambda: J("cur().s")

        # 1. Back keeps the scroll position: reading list → story → back
        await J("go('reading')"); await pg.wait_for_timeout(250); await scroll(1800); y0 = await Y()
        await pg.locator(".rdItem").nth(8).click(); await pg.wait_for_timeout(250)
        check("story opens at the top", await Y() == 0)
        y0 = await J("STACK[STACK.length-2].y"); check("list position was remembered", y0 > 500)
        await pg.locator(".hdr .iconBtn").click(); await pg.wait_for_timeout(250)
        check(f"back → reading list at the same place ({y0})", await S() == "reading" and abs(await Y() - y0) < 5)
        await J("appBack()"); await pg.wait_for_timeout(250)
        check("back again → home", await S() == "home")

        # 2. Switching sections keeps each section's place
        await nav(1); await J("go('category',{id:CATEGORIES[0].id})"); await pg.wait_for_timeout(250); await scroll(900); yw = await Y()
        await nav(2); check("Grammar opens", await S() == "grammar")
        await J("go('group',{id:GRAMMAR_GROUPS[0].id})"); await pg.wait_for_timeout(250); await scroll(300); yg = await Y()
        await nav(1)
        check(f"Words → back in the same category ({yw})", await S() == "category" and abs(await Y() - yw) < 5)
        await nav(2)
        check(f"Grammar → back in the same group ({yg})", await S() == "group" and abs(await Y() - yg) < 5)
        await J("appBack()"); await pg.wait_for_timeout(250)
        check("back inside Grammar → Grammar list", await S() == "grammar")
        await nav(1); await nav(1)
        check("tapping the open section again → its start", await S() == "words")

        # 3. Home keeps its place too (story with answers kept)
        await nav(0); await J("go('reading')"); await pg.wait_for_timeout(200); await J("go('story',{id:'t-jonas'})"); await pg.wait_for_timeout(200)
        await J("rdAns(0, 1)"); await pg.wait_for_timeout(150)
        await nav(3); await nav(0)
        check("Home → same story, answer still there", await S() == "story" and await J("cur().id") == "t-jonas" and await pg.locator(".rqWhy").count() == 1)

        # 4. Leaving a quiz returns to the same place in the quiz hub; a running quiz is not kept when switching
        await nav(3); await scroll(400); yq = await Y()
        await J("startQuiz('vocab')"); await pg.wait_for_timeout(250); await J("answer(0)"); await pg.wait_for_timeout(100)
        await J("STACK.pop(); restoreView()"); await pg.wait_for_timeout(200)
        check(f"leave quiz → quiz hub at the same place ({yq})", await S() == "quizhub" and abs(await Y() - yq) < 5)
        check("no JS errors", not errs); errs and print(errs[:3])
        await b.close()
    srv.shutdown()
    print("ALL PASSED" if not fails else f"FAILED: {fails}")

    if fails:
        raise SystemExit(1)

asyncio.run(main())
