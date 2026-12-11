#!/usr/bin/env python3
"""Tricks & Tipps: hub, cards, swipe, quizzes, sentence builder, progress, tip of the day."""
import asyncio, functools, http.server, threading, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8779), functools.partial(Q, directory=str(ROOT / "build")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, has_touch=True)).new_page(); await pg.add_init_script("window.__noWelcome = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8779/index.html")
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light', timer:false}})); location.reload()")
        await pg.wait_for_timeout(700)
        J = pg.evaluate
        check("6 groups, 30 tricks", await J("[TRICK_GROUPS.length, ALL_TRICKS.length]") == [6, 30])
        check("practice quiz picks 12 of 31", await J("[trickQs(TRICK.prep7).length, TRICK.prep7.quiz.qs.length]") == [12, 31])
        check("home shows tip of the day", await pg.locator(".tipDay").count() == 1)
        await pg.screenshot(path=str(SHOTS / "t0_home.png"))
        # every trick renders every card and makes quiz questions with a correct answer among options
        bad = await J("""(() => { const out = []; for (const t of ALL_TRICKS){ t.cards.forEach((c, i) => { try{ tCard(c); }catch(e){ out.push(t.id+':card'+i+':'+e.message); } });
            const qs = trickQs(t, 10); if (qs.length < 3) out.push(t.id + ': only ' + qs.length + ' questions');
            qs.forEach(q => { if (q.kind === 'build'){ if (q.options.join(' ').length !== q.a.length) out.push(q.key + ' tiles'); }
              else if (!q.options.includes(q.a)) out.push(q.key + ' answer missing');
              if (new Set(q.options).size !== q.options.length && q.kind !== 'build') out.push(q.key + ' duplicate options');
              if (!q.explain) out.push(q.key + ' no explanation'); }); } return out; })()""")
        check("all cards render, all quizzes valid " + str(bad[:5]), bad == [])
        check("gap sentences filled", await J("trickQs(TRICK.kurz2).find(q => q.q.startsWith('Wir fahren')).full") == "Wir fahren zum Bahnhof.")
        check("two-part gap filled", await J("trickQs(TRICK.fam3).find(q => q.q.startsWith('Wann')).full") == "Wann kommt der Bus an?")
        check("generated -ung quiz uses only die words", await J("trickQs(TRICK.art1, 10).every(q => q.kind !== 'art' || q.a === 'die')"))
        # navigate via home entry
        await J("navTo('grammar')"); await pg.wait_for_timeout(300)
        await pg.locator(".card", has_text="Tricks & Tipps").first.click(); await pg.wait_for_timeout(300)
        check("hub lists 6 groups", await pg.locator(".tGrp").count() == 6)
        await pg.screenshot(path=str(SHOTS / "t1_hub.png"))
        await pg.locator(".tGrp", has_text="Artikel").click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "t2_group.png"))
        await pg.locator(".item", has_text="always die").click(); await pg.wait_for_timeout(300)
        check("card 1 shows -ung words", "Zeit" in await pg.locator("#tCard").inner_text())
        await pg.screenshot(path=str(SHOTS / "t3_card.png"), full_page=True)
        await pg.locator("button", has_text="Next card").click(); await pg.wait_for_timeout(300)
        check("next card", "plural" in (await pg.locator("#tCard").inner_text()).lower())
        await J("tGo(0)"); await pg.wait_for_timeout(200)
        # swipe left
        box = await pg.locator("#tCard").bounding_box()
        await pg.evaluate("""(() => { const el = document.querySelector('#tCard'); const t = (x) => new Touch({identifier:1, target:el, clientX:x, clientY:300});
          el.dispatchEvent(new TouchEvent('touchstart', {touches:[t(300)], changedTouches:[t(300)]}));
          el.dispatchEvent(new TouchEvent('touchend', {touches:[], changedTouches:[t(150)]})); })()""")
        await pg.wait_for_timeout(300)
        check("swipe goes to next card", await J("cur().card") == 1)
        await J("appBack()"); await pg.wait_for_timeout(200)
        check("back returns to group list", await J("cur().s") == "tgroup")
        await J("appBack()"); await J("appBack()"); await pg.wait_for_timeout(200)
        # other card types screenshots
        for i, tid in enumerate(["kon1", "kurz1", "fam1", "pair1", "art5", "fam0"]):
            await J(f"go('trick',{{id:'{tid}'}})"); await pg.wait_for_timeout(250)
            await pg.screenshot(path=str(SHOTS / f"t4_{tid}.png"), full_page=True)
            await J("appBack()")
        # quiz: answer all correctly → best 100
        await J("go('trick',{id:'kon1'})"); await J("startQuiz('trick','kon1')"); await pg.wait_for_timeout(300)
        n = await J("QZ.qs.length"); builds = 0
        for k in range(n):
            kind = await J("QZ.qs[QZ.i].kind")
            if kind == "build":
                builds += 1
                if builds == 1: await pg.screenshot(path=str(SHOTS / "t5_build.png"))
                tiles = await J("QZ.qs[QZ.i].a.split(' ')")
                order = await J("""(() => { const q = QZ.qs[QZ.i], want = q.a, used = []; const tiles = q.options;
                   // greedy: pick tiles in the order that reproduces the answer
                   let rest = want; const idx = [];
                   while (rest.length){ const i = tiles.findIndex((t, j) => !idx.includes(j) && (rest === t || rest.startsWith(t + ' '))); if (i < 0) return null; idx.push(i); rest = rest.slice(tiles[i].length).trimStart(); }
                   return idx; })()""")
                pool = pg.locator("#bPool .tile")
                for i in order: await pool.nth(i).click()
                await pg.locator("#bCheck").click()
            else:
                a = await J("QZ.qs[QZ.i].options.indexOf(QZ.qs[QZ.i].a)")
                await pg.locator(".opt").nth(a).click()
            await pg.wait_for_timeout(150)
            if k == n - 1 and kind == "build": pass
            if builds == 1 and kind == "build": await pg.screenshot(path=str(SHOTS / "t6_build_ok.png")); builds += 10
            check(f"q{k+1} correct ({kind})", await J("$('#fb').classList.contains('good')"))
            await pg.locator("#fb .btn").click(); await pg.wait_for_timeout(150)
        check("builder questions were in the quiz", builds > 0)
        check("result 100% and saved as trick progress", await J("ST.tricks.kon1") == 100)
        # wrong build goes to wrong list and can be replayed
        await J("startQuiz('trick','kon2')"); await pg.wait_for_timeout(200)
        while await J("QZ.qs[QZ.i].kind") != "build":
            await pg.locator(".opt").first.click(); await pg.locator("#fb .btn").click(); await pg.wait_for_timeout(80)
        for i in range(await J("QZ.qs[QZ.i].options.length")): await pg.locator("#bPool .tile").nth(i).click()
        await J("(() => { if (QZ.pick.map(i => QZ.qs[QZ.i].options[i]).join(' ') === QZ.qs[QZ.i].a){ QZ.pick.reverse(); bDraw(); } })()")
        await pg.locator("#bCheck").click(); await pg.wait_for_timeout(200)
        check("wrong order marked wrong", await J("$('#fb').classList.contains('wrong') && $('#bAns').classList.contains('bad')"))
        await pg.screenshot(path=str(SHOTS / "t7_build_wrong.png"))
        check("wrong build saved with tiles", await J("ST.wrong.some(q => q.kind === 'build' && q.options.length > 3)"))
        await J("QZ.i = QZ.qs.length; STACK.pop(); startQuiz('wrong')"); await pg.wait_for_timeout(200)
        while await J("QZ.qs[QZ.i].kind") != "build": await J("QZ.i++")
        await J("render()"); await pg.wait_for_timeout(150)
        check("replay of wrong build shows tiles", await pg.locator("#bPool .tile").count() > 3)
        await J("QZ.i = 0; STACK.pop(); render()")
        # group mix
        for g in ["art", "kon", "kurz", "fam", "pair", "prep"]:
            check(f"mixed quiz {g}", await J(f"trickGroupQs(TRICK_GROUPS.find(x => x.id === '{g}'), 10).length") >= 10)
        await J("go('tricks')"); await pg.wait_for_timeout(200)
        check("hub shows kon progress 1/3", "1/3" in await pg.locator(".tGrp", has_text="Konnektoren").inner_text())
        # dark mode screenshot
        await J("S().theme='dark'; applyTheme(); go('trick',{id:'art2'})"); await pg.wait_for_timeout(250)
        await pg.screenshot(path=str(SHOTS / "t8_dark.png"), full_page=True)
        check("no page errors " + str(errs[:3]), not errs)
        await b.close()
    print("\nFAILED:" if fails else "\nALL PASSED", fails if fails else "")
asyncio.run(main())
