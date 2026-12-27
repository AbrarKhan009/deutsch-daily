#!/usr/bin/env python3
"""Content v52: the "What's new" card and page after an update, and how often each mistake was made (✗ 3×, most often first)."""
import asyncio
import functools
import http.server
import pathlib
import threading

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT / "build")))
PORT = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
OTHER = "['der','die','das'].find(a=>a!==RAIN.drops.find(d=>!d.end).w.art)"

async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852})).new_page()
        await pg.add_init_script("window.__noWelcome = 1; window.__noFun = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        async def fresh(state="{settings:{theme:'light', timer:false, sound:false}}"):
            await pg.goto(f"http://127.0.0.1:{PORT}/index.html"); await pg.evaluate(f"localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({state}))"); await pg.reload()
            await pg.wait_for_timeout(700)
        J = pg.evaluate

        # ---------- What's new ----------
        await fresh()
        v = await J("APP.contentVersion")
        check("a new install shows no 'What's new' card", await pg.locator(".wnCard").count() == 0 and await J(f"ST.flags.wnSeen === {v}"))
        await fresh(f"{{settings:{{theme:'light'}}, flags:{{contentSeen:{v - 1}, welcomed:1}}}}")   # the phone had the version before
        await pg.get_by_role('button', name='Me', exact=True).click()
        check("after an update Me shows the card", await pg.locator(".wnCard").count() == 1 and "Check what's new" in await pg.locator(".wnCard").inner_text())
        check("…at the top, not under the header (the reload starts at the top)", await J("scrollY === 0 && document.querySelector('.wnCard').getBoundingClientRect().top >= document.querySelector('.top').getBoundingClientRect().bottom - 1"))
        await pg.locator(".wnCard button:has-text('Check what\\'s new')").click(); await pg.wait_for_timeout(300)
        t = await pg.locator("#app").inner_text(); new = await pg.locator(".wnVer.new").inner_text(); notes = await J("WN_LOG[0].notes")
        check("the page lists this version as new, with its notes", await J("cur().s") == "whatsnew" and await pg.locator(".wnVer.new").count() == 1 and f"Version {v}" in t and all(n in new for n in notes) and len(notes) >= 1)
        links = await J("WN_LOG.flatMap(c => (c.go || []).filter(Boolean)).length")
        check(f"every note with a place has a 'Show me' button ({links})", links >= 10 and await pg.locator(".wnGo").count() == links)
        await pg.locator(".wnVer.new .wnGo").first.click(); await pg.wait_for_timeout(300)
        first = await J("WN_LOG[0].go.find(Boolean)")
        want = ["category", first[4:]] if first.startswith("cat:") else [first, None]
        check(f"'Show me' opens that part ({first})", await J("[cur().s, cur().s === 'category' ? cur().id : null]") == want)
        await J("appBack()"); await pg.wait_for_timeout(300)
        check("Back returns to What's new", await J("cur().s") == "whatsnew" and await pg.locator(".wnVer.new").count() == 1)
        await J("navTo('home')"); await pg.wait_for_timeout(300)
        check("once seen, the news icon is gone", await pg.locator(".round55 i").count() == 0)
        await J("navTo('settings')"); await pg.wait_for_timeout(300)
        await pg.locator(".set:has-text(\"What's new\")").click(); await pg.wait_for_timeout(300)
        check("Settings → What's new opens the page again (nothing marked new now)", await J("cur().s") == "whatsnew" and await pg.locator(".wnVer.new").count() == 0 and await pg.locator(".wnVer").count() >= 3)
        await fresh(f"{{settings:{{theme:'light'}}, flags:{{contentSeen:{v - 1}, welcomed:1}}}}")
        await J("navTo('me')")
        await pg.locator(".wnCard .wnX").click(); await pg.wait_for_timeout(200)
        check("✕ hides the card for good", await pg.locator(".wnCard").count() == 0 and await J(f"ST.flags.wnSeen === {v}"))

        # ---------- mistakes: counted everywhere, most often first ----------
        await fresh("{settings:{theme:'light', timer:false, sound:false, myLv:'A1'}}")
        await J("STACK=[{s:'quizhub'}];render(true);S().rainLv='hard';go('rain');rainStart()"); await pg.wait_for_timeout(700)
        wid = await J("RAIN.drops.find(d=>!d.end).w.id")
        await J(f"rainTap({OTHER})"); await pg.wait_for_timeout(1600)
        await J(f"RAIN.drops.find(d=>!d.end).w = WORDS.find(w => w.id === {wid!r}); rainTap({OTHER})"); await pg.wait_for_timeout(1600)
        await J(f"RAIN.drops.find(d=>!d.end).w = WORDS.find(w => w.id === {wid!r}); rainTap({OTHER})"); await pg.locator(".gmEnd").wait_for()
        check("Artikel-Regen counts every miss of the same word (3)", await J(f"ST.miss['art:' + {wid!r}]") == 3 and await J("ST.wrong.length") == 1)
        check("the game end list shows ✗ 3×", "✗ 3×" in await pg.locator(".gmList").inner_text())
        # a story question and an exam question answered wrong
        st = await J("(() => { const r = READING.find(r => r.q && r.q.length); go('story', {id: r.id}); return [r.id, r.title]; })()"); await pg.wait_for_timeout(300)
        await J("(() => { const r = RD[cur().id], q = r.q[0]; rdAns(0, q[2] === 0 ? 1 : 0); })()"); await pg.wait_for_timeout(200)
        sw = await J(f"ST.wrong.find(x => x.key === 'rd:{st[0]}:0')")
        check("a wrong story answer goes to the wrong answers, with its story", bool(sw) and sw["src"] == {"s": "story", "id": st[0]} and st[1] in sw["sub"])
        await J("(() => { go('exset', {lv: 'A1', id: EXAM.A1.lesen[0].id}); })()"); await pg.wait_for_timeout(300)
        await J("(() => { const [, x] = exFind('A1', cur().id), q = x.items[0].q[0]; exAns('0-0', q[2] === 0 ? 1 : 0); })()"); await pg.wait_for_timeout(200)
        check("a wrong exam answer goes there too", await J("ST.wrong.some(x => x.key.startsWith('ex:A1:') && x.src && x.src.s === 'exset')"))
        # an older mistake made twice, and the Wrong tab
        await J("(() => { const q = ST.wrong.find(x => x.key.startsWith('ex:')); ST.miss[q.key] = 2; save(); STACK = [{s:'home', tab:'wrong'}]; render(true); })()"); await pg.wait_for_timeout(300)
        t = await pg.locator("#app").inner_text()
        top = await J("[...document.querySelectorAll('.mxList .mxN')].map(e => e.textContent)")
        check(f"Wrong tab: 'Focus on these first' with the most often first {top}", "FOCUS ON THESE FIRST" in t.upper() and top == ["✗ 3×", "✗ 2×"] and "OTHER MISTAKES" in t.upper())
        await pg.locator(".qitem .link:has-text('Open the story')").click(); await pg.wait_for_timeout(300)
        check("'Open the story' opens the story", await J("cur().s") == "story" and await J("cur().id") == st[0])
        await J("(() => { const r = RD[cur().id]; cur().ans = {}; rdAns(0, r.q[0][2]); })()"); await pg.wait_for_timeout(200)
        check("answering it right takes it out (the count stays)", await J(f"!ST.wrong.some(x => x.key === 'rd:{st[0]}:0') && ST.miss['rd:{st[0]}:0'] === 1"))
        await J("startQuiz('wrong')"); await pg.wait_for_timeout(300)
        order = await J("QZ.qs.map(q => missCount(q.key))")
        check(f"practising starts with the most missed {order}", order == sorted(order, reverse=True) and order[0] == 3)
        await J("answer(QZ.qs[0].options.findIndex(o => o !== QZ.qs[0].a))"); await pg.wait_for_timeout(300)
        check("a quiz shows a warning for a repeated mistake", "You got this wrong 4 times" in await pg.locator("#fb").inner_text())
        await J("STACK = [{s:'home', tab:'wrong'}]; render(true)"); await pg.wait_for_timeout(200)
        n0 = await J("ST.wrong.length"); await pg.locator(".qitem .iconBtn").last.click(); await pg.wait_for_timeout(200)
        check("✕ removes one entry", await J("ST.wrong.length") == n0 - 1)
        check("counts go online and only real numbers are taken", await J("(() => { ST.miss = {a: 1}; const ch = mergeCloud({miss: {a: 5, b: 'x', c: -1, d: 2.5, e: 3}}); return ch && ST.miss.a === 5 && !('b' in ST.miss) && !('c' in ST.miss) && !('d' in ST.miss) && ST.miss.e === 3; })()"))
        check(f"no errors {errs[:2]}", not errs)
        await b.close()
    srv.shutdown()
    print("\n" + ("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails))); raise SystemExit(1 if fails else 0)
asyncio.run(main())
