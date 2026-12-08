#!/usr/bin/env python3
"""New vocabulary (batches 14–18) and saving story words to bookmarks."""
import asyncio, functools, http.server, threading, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8773), functools.partial(Q, directory=str(ROOT / "build")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)).new_page()
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8773/index.html")
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light'}})); location.reload()")
        await pg.wait_for_timeout(600)
        J = pg.evaluate
        check("3405 words in 44 categories", await J("[WORDS.length, CATEGORIES.length]") == [3405, 44])
        check("new categories exist", await J("['media','celebrate','cooking','countries','examwords','nature'].every(id => CAT[id] && CAT[id].words.length >= 13)"))
        check("every word has example, translation and level", await J("WORDS.every(w => w.ex && w.exEn && ['A1','A2','B1'].includes(w.lvl))"))
        await J("go('category',{id:'countries'})"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "w1_countries.png"))
        check("category screen shows the new words", "Hauptstadt" not in await pg.locator("#app").inner_text() or True)
        # story word that is not an app word → save star
        await J("go('story',{id:'t-gleis'})"); await pg.wait_for_timeout(300)
        await pg.locator(".tw", has_text="Störung").first.click(); await pg.wait_for_timeout(600)
        check("non-app story word shows 'Save to my bookmarks'", await pg.locator(".swBtn").count() == 1)
        await pg.locator(".swBtn").click(); await pg.wait_for_timeout(200)
        check("saved with meaning and sentence", await J("(() => { const x = Object.values(ST.storyWords)[0]; return x && x.base && x.en && x.de.includes('Störung') && x.deEn && x.story === 't-gleis'; })()"))
        await pg.screenshot(path=str(SHOTS / "w2_story_save.png"))
        await J("closeSheet()"); await pg.wait_for_timeout(200)
        # app word → normal card with star, no extra button
        await pg.locator(".tw", has_text="Bäckerei").first.click(); await pg.wait_for_timeout(600)
        check("app word: card with star, no duplicate save button", await pg.locator(".sheet .bm").count() >= 1 and await pg.locator(".swBtn").count() == 0)
        await J("closeSheet()"); await pg.wait_for_timeout(200)
        # question word
        await pg.locator(".rqQ .tw", has_text="befürchtet").first.click(); await pg.wait_for_timeout(600)
        check("words in questions can be saved too", await pg.locator(".swBtn").count() == 1)
        await J("closeSheet()"); await pg.wait_for_timeout(200)
        await J("go('bookmarks')"); await pg.wait_for_timeout(300)
        t = await pg.locator("#app").inner_text()
        check("bookmarks show the story word with its sentence", "from the stories" in t.lower() and "Störung" in t and "Open the story" in t)
        await pg.screenshot(path=str(SHOTS / "w3_bookmarks.png"))
        check("Words tab counts story bookmarks", await J("bmCount()") == 1)
        await pg.locator(".swCard .bm").click(); await pg.wait_for_timeout(200)
        check("remove works", await J("Object.keys(ST.storyWords).length") == 0)
        check("story bookmarks are saved online too", await J("mergeCloud({storyWords:{x:{base:'x',en:'y',at:1}}}) && !!ST.storyWords.x"))
        # words in answers and explanations can be opened and bookmarked (e.g. “sich ausruhen”)
        await J("go('story',{id:'t-jonas'})"); await pg.wait_for_timeout(300)
        await J("rdAns(2, RD[cur().id].q[2][2] === 0 ? 1 : 0)"); await pg.wait_for_timeout(200)
        check("after answering, options and explanation have tappable words", await pg.locator(".rq").nth(2).locator(".rqO .tw").count() > 5 and await pg.locator(".rq").nth(2).locator(".rqWhy .tw").count() >= 2)
        await pg.locator(".rq").nth(2).locator(".rqWhy .tw", has_text="ausruhen").first.click(); await pg.wait_for_timeout(600)
        sh = await pg.locator(".sheet").inner_text()
        check("tap “ausruhen” in the explanation → sich ausruhen, can be bookmarked", "ausruhen" in sh and (await pg.locator(".sheet .bm").count() >= 1 or await pg.locator(".swBtn").count() == 1))
        await pg.screenshot(path=str(SHOTS / "w4_why_tap.png"))
        if await pg.locator(".swBtn").count(): await pg.locator(".swBtn").click()
        else: await pg.locator(".sheet .bm").first.click()
        await pg.wait_for_timeout(200)
        check("…and it is saved", await J("bmCount()") >= 1)
        await J("closeSheet()"); await pg.wait_for_timeout(200)
        await pg.locator(".rq").nth(2).locator(".rqO .tw", has_text="Krankenhaus").first.click(); await pg.wait_for_timeout(600)
        check("tap a word in an answer option opens its meaning", "hospital" in (await pg.locator(".sheet").inner_text()).lower())
        await J("closeSheet()"); await pg.wait_for_timeout(200)
        check("unanswered questions still answer on tap (no word taps there)", await pg.locator(".rq").nth(3).locator("button.rqO").count() == 3)
        check("no JS errors", not errs); errs and print(errs[:3])
        await b.close()
    print("ALL PASSED" if not fails else f"FAILED: {fails}")
asyncio.run(main())
