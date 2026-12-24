#!/usr/bin/env python3
"""Content v36: home screen cards (word of the day, tip, exam) chosen in Settings or when creating an account; finished cards go away."""
import asyncio
import json
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
URL = (ROOT / "build" / "index.html").as_uri()
MOCK = "window.__noFun = 1; window.AndroidApp = { setDark(){}, appInfo(){ return '{\"versionName\":\"1.3.0\",\"versionCode\":6}'; }, checkUpdates(){}, reloadApp(){}, openUrl(){}, speak(){}, speakWith(){} };"
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(state=None, dark=False):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, color_scheme="dark" if dark else "light")
            await ctx.add_init_script(MOCK); pg = await ctx.new_page(); await pg.add_init_script("window.__noWelcome = 1"); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.evaluate("localStorage.clear()")
            if state: await pg.evaluate(f"localStorage.setItem('dd_state_v1', JSON.stringify({json.dumps(state)}))")
            await pg.reload(); await pg.wait_for_timeout(700); return pg, errs
        cards = lambda pg: pg.evaluate("({wotd: !!document.querySelector('.wotd'), tip: document.body.innerText.includes('TIPP DES TAGES') || document.body.innerText.includes('Tipp des Tages'), exam: document.body.innerText.includes('Exam preparation')})")
        # new learner: the three cards are off
        pg, errs = await phone(); J = pg.evaluate
        c = await cards(pg)
        check(f"new learner: no word of the day, tip or exam card ({c})", c == {"wotd": False, "tip": False, "exam": False})
        await J("navTo('settings')"); await pg.wait_for_timeout(300)
        t = await pg.locator("#app").inner_text()
        check("settings: Home screen section with three switches", "home screen" in t.lower() and "Word of the day" in t and "Tipp des Tages" in t and "Exam preparation" in t)
        check("word of the day level only shown when it's on", "Word of the day level" not in t)
        for k in ["hWotd", "hTip", "hExam"]: await pg.locator(f'button.sw[data-s="{k}"]').click(); await pg.wait_for_timeout(150)
        check("word of the day level appears when switched on", "Word of the day level" in await pg.locator("#app").inner_text())
        await pg.locator("text=Home screen").scroll_into_view_if_needed(); await pg.screenshot(path=str(SHOTS / "h1_settings.png"))
        await J("navTo('home')"); await pg.wait_for_timeout(300)
        await pg.locator(".extras55").click()
        c = await cards(pg)
        check(f"after switching on: all three cards in Daily extras ({c})", c == {"wotd": True, "tip": True, "exam": True})
        # word of the day goes away once learned
        await pg.locator(".wotd .btn").click(); await pg.wait_for_timeout(300)
        check("learned word of the day: card gone", await pg.locator(".wotd").count() == 0 and await J("isLearned(wotd().id)"))
        await J("location.reload()"); await pg.wait_for_timeout(700)
        await pg.locator(".extras55").click()
        check("…and stays gone after reopening the app", await pg.locator(".wotd").count() == 0)
        # sign-up form: choose the cards there
        pg2, errs2 = await phone()
        await pg2.evaluate("authSheet('up')"); await pg2.wait_for_timeout(400)
        check("create account: home screen choice, all unticked", await pg2.locator(".sheet [data-home]").count() == 3 and await pg2.locator(".sheet [data-home]:checked").count() == 0)
        await pg2.screenshot(path=str(SHOTS / "h2_signup.png"))
        await pg2.locator('.sheet [data-home="hWotd"]').check(); await pg2.locator('.sheet [data-home="hExam"]').check()
        await pg2.locator("#auGo").click(); await pg2.wait_for_timeout(300)   # name missing: error, but the choice is kept
        check("choice from the sign-up form saved", await pg2.evaluate("[S().hWotd, S().hTip, S().hExam]") == [True, False, True])
        # Google sign-up: the choice sits above the Google button and is saved when it's tapped
        pg4, errs4 = await phone()
        await pg4.evaluate("window.AndroidApp.googleSignIn = () => { window.__g = 1; }; authSheet('up')"); await pg4.wait_for_timeout(400)
        order = await pg4.evaluate("(() => { const h = document.querySelector('.sheet .hpick'), g = document.querySelector('.sheet .gbtn'); return !!(h && g && (h.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING)); })()")
        check("home choice is above the Google button", order)
        await pg4.screenshot(path=str(SHOTS / "h4_signup_google.png"))
        await pg4.locator('.sheet [data-home="hTip"]').check(); await pg4.locator(".sheet .gbtn").click(); await pg4.wait_for_timeout(300)
        check("Google sign-up saves the home choice", await pg4.evaluate("window.__g === 1 && [S().hWotd, S().hTip, S().hExam].join()") == "false,true,false")
        # people who already used the app keep the cards
        pg3, errs3 = await phone({"settings": {"theme": "dark"}, "days": [], "xp": {"base": 50, "days": {}}, "flags": {"lvl": 0}, "badges": {}})
        await pg3.locator(".extras55").click()
        c = await cards(pg3)
        check(f"existing learner: cards stay on ({c})", c == {"wotd": True, "tip": True, "exam": True})
        await pg3.screenshot(path=str(SHOTS / "h3_home_dark.png"))
        # finished weekly challenge is hidden
        await pg3.evaluate("navTo('me')")
        await pg3.evaluate("(() => { const s = wkState(); s.done = weekStart(); render(); })()"); await pg3.wait_for_timeout(300)
        check("weekly challenge done: hidden, level card stays", await pg3.locator(".funCard .wkCh").count() == 0 and await pg3.locator(".funCard .lvBadge").count() == 1)
        check("no JS errors", not (errs or errs2 or errs3 or errs4)); (errs or errs2 or errs3) and print(errs, errs2, errs3)
        await b.close()
    print("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails)); raise SystemExit(1 if fails else 0)
asyncio.run(main())
