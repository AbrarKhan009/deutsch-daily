#!/usr/bin/env python3
"""Fixed quizzes (grammar lessons, tricks) give points only once, finished lessons get a green tick,
the quiz answer box has a bookmark star for word questions, and Home always goes home."""
import asyncio
import functools
import http.server
import pathlib
import threading

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"; SHOTS.mkdir(exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8779), functools.partial(Q, directory=str(ROOT / "build")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ANSWER = "(() => { const q = QZ.qs[QZ.i]; answer(q.kind === 'build' ? q.a : q.options.indexOf(q.a)); nextQ(); })()"
WRONG = "(() => { const q = QZ.qs[QZ.i]; answer(q.kind === 'build' ? '???' : q.options.findIndex(o => o !== q.a && !(q.alt || []).includes(o))); nextQ(); })()"

async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)).new_page()
        await pg.add_init_script("window.__noWelcome = 1; window.__noFun = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8779/index.html")
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'dark', timer:false}})); location.reload()")
        await pg.wait_for_timeout(700)
        J = pg.evaluate
        async def run(expr_list, step):
            n = await J("QZ.qs.length")
            for i in range(n): await J(expr_list[i] if isinstance(expr_list, list) else expr_list)
            await pg.wait_for_timeout(step)

        # ---- 1. Home button: open a grammar lesson from the Home screen after switching sections
        nav = lambda i: pg.locator(".tile55[aria-label=Grammar]" if i == 2 else ".nav button:first-child").click()
        await nav(2); await pg.wait_for_timeout(200)          # Grammar
        await nav(0); await pg.wait_for_timeout(200)          # Home
        await J("go('lesson',{id: Object.keys(LESSONS)[0]})"); await pg.wait_for_timeout(200)
        check("lesson opened from Home is in Grammar", await J("section()") == "grammar")
        await nav(0); await pg.wait_for_timeout(300)
        check("Home tap from a grammar lesson goes to the Home screen", await J("cur().s") == "home" and await J("STACK.length") == 1)
        await nav(2); await pg.wait_for_timeout(200); await nav(0); await pg.wait_for_timeout(200)
        check("Home works again after going back to Grammar", await J("cur().s") == "home")
        await nav(2); await pg.wait_for_timeout(200); await J("go('group',{id: GRAMMAR_GROUPS[0].id})"); await pg.wait_for_timeout(200)
        await nav(0); await pg.wait_for_timeout(200)
        check("Home from a grammar group goes home", await J("cur().s") == "home")
        await nav(2); await pg.wait_for_timeout(200)
        check("Grammar still remembers where I was", await J("cur().s") == "group")

        # ---- 2. lesson quiz: points once, tick, revision gives nothing
        lid = await J("GRAMMAR_GROUPS[0].topics.find(t => hasLesson(t.id)).id")
        n = await J(f"LESSONS['{lid}'].quiz.length")
        x0 = await J("xpTotal()"); t0 = await J("ST.quiz.taken")
        await J(f"go('lesson',{{id:'{lid}'}})"); await pg.wait_for_timeout(200)
        check("new lesson: 'Start Quiz', no tick", "Start Quiz" in await pg.locator(".sticky .btn").inner_text() and await pg.locator(".lsDoneBox").count() == 0)
        # first try: one wrong answer
        await J(f"startQuiz('lesson','{lid}')"); await run([WRONG] + [ANSWER] * (n - 1), 400)
        x1 = await J("xpTotal()")
        full = await J(f"quizFull({n}) * quizMult(0)")
        check(f"first finish: {n-1} of {n} right = that share of {full}", x1 - x0 == round(full * (n - 1) / n))
        check("result shows 'Lesson learned'", await pg.locator(".lsDoneBox", has_text="Lesson learned").count() == 1)
        check("quiz counted", await J("ST.quiz.taken") == t0 + 1)
        # second try: all right -> only the one new right answer + perfect bonus
        await J("retry()"); await run(ANSWER, 400); x2 = await J("xpTotal()")
        check("second try: only the one newly right question", x2 - x1 == round(full * n / n) - round(full * (n - 1) / n))
        # third try: nothing new
        await J("retry()"); await run(ANSWER, 400); x3 = await J("xpTotal()")
        check("third try: no points at all", x3 == x2)
        check("third try: says revision, no points", await pg.locator(".xpGain.rev").count() == 1 and await pg.locator(".xpGain:not(.rev)").count() == 0)
        check("revision doesn't count as a new quiz (badges, leaderboard)", await J("ST.quiz.taken") == t0 + 2)
        await pg.screenshot(path=str(SHOTS / "fx1_revise.png"))
        await J("STACK.pop(); render(true)"); await pg.wait_for_timeout(200)
        check("lesson page: green 'Lesson learned' and 'Revise quiz'", await pg.locator(".lsDoneBox").count() == 1 and "Revise quiz" in await pg.locator(".sticky .btn").inner_text())
        await pg.screenshot(path=str(SHOTS / "fx2_lesson.png"))
        await J("back()"); await pg.wait_for_timeout(200)
        check("group list: green tick on the learned lesson", await pg.locator(".item", has=pg.locator(".lsTick")).count() == 1)
        await pg.screenshot(path=str(SHOTS / "fx3_group.png"))
        await J("STACK = [{s:'home',tab:'learn'},{s:'grammar'}]; render(true)"); await pg.wait_for_timeout(200)
        check("grammar page: '1 done' on the group", "1 done" in await pg.locator(".card", has_text=await J("GRAMMAR_GROUPS[0].name")).first.inner_text())
        # mixed quiz of the group: the already paid questions give nothing
        x4 = await J("xpTotal()")
        await J("startQuiz('group', GRAMMAR_GROUPS[0].id)"); paidIn = await J("QZ.qs.filter(q => ST.paid[q.key]).length"); total = await J("QZ.qs.length")
        await run(ANSWER, 400); x5 = await J("xpTotal()"); new = total - paidIn
        check(f"group mix: points only for questions not paid before ({new} new)", x5 - x4 == round(await J(f"quizFull({total}) * quizMult(0)") * new / total))
        await J("GRAMMAR_GROUPS[0].topics.filter(t => hasLesson(t.id)).flatMap(t => lessonQs(t.id)).forEach(q => ST.paid[q.key] = 1)")   # every question of the group answered right once
        await J("retry()"); await run(ANSWER, 400)
        check("group mix once every question was answered right: no points", await J("xpTotal()") == x5)

        # ---- 3. trick quiz: same rule
        tid = await J("TRICK_GROUPS.flatMap(g => g.tricks).find(t => !(t.quiz || {}).gen).id")
        x6 = await J("xpTotal()"); await J(f"startQuiz('trick','{tid}')"); await run(ANSWER, 400); x7 = await J("xpTotal()")
        check("trick: points the first time", x7 > x6)
        await J(f"trickQs(TRICK['{tid}'], 999).forEach(q => ST.paid[q.key] = 1)")
        await J("retry()"); await run(ANSWER, 400)
        check("trick again once every question was answered right: no points", await J("xpTotal()") == x7)
        await J(f"STACK = [{{s:'home',tab:'learn'}}, {{s:'trick', id:'{tid}', card: 99}}]; render(true)"); await pg.wait_for_timeout(200)
        check("trick page says 'Revise quiz'", "Revise quiz" in await pg.locator(".sticky").inner_text())
        # quiz lengths: all right = 100 / 200 / 300
        await J("setS('timer', true); setS('timerSecs', 30)")
        for n_, want in [(5, 100), (10, 200), (20, 300)]:
            await J(f"setS('qlen', {n_}); STACK = [{{s:'home',tab:'learn'}}]"); x = await J("xpTotal()"); await J("startQuiz('vocab')"); await run(ANSWER, 300)
            check(f"{n_}-question quiz all right: +{want}", await J("xpTotal()") - x == want and f"+{want} points" in await pg.locator(".xpGain").first.inner_text())
        await J("setS('qlen', 10); STACK = [{s:'home',tab:'learn'}]"); x = await J("xpTotal()"); await J("startQuiz('vocab')"); await run([ANSWER] * 5 + [WRONG] * 5, 300)
        check("10 questions, 5 right: +100", await J("xpTotal()") - x == 100)
        # timer: no timer < 30 s < 20 s < 15 s < 10 s < 5 s
        got = {}
        for secs in [0, 30, 20, 15, 10, 5]:
            await J(f"setS('timer', {'true' if secs else 'false'}); setS('timerSecs', {secs or 30}); STACK = [{{s:'home',tab:'learn'}}]"); x = await J("xpTotal()")
            await J("startQuiz('vocab')"); await run(ANSWER, 300); got[secs] = await J("xpTotal()") - x
        check(f"10 questions all right by timer {got}", got == {0: 120, 30: 200, 20: 240, 15: 280, 10: 340, 5: 400})
        check("result shows the timer bonus", "⏱ 5 s ×2" in await pg.locator(".xpGain").first.inner_text())
        await pg.screenshot(path=str(SHOTS / "fx6_result5s.png"))
        await J("setS('timerSecs', 30); setS('timer', false); setS('qlen', 10)")
        await J("STACK = [{s:'home',tab:'learn'}]; setS('timer', true); setS('timerSecs', 10); navTo('settings')"); await pg.wait_for_timeout(300)
        note = await pg.locator(".tpNote").inner_text()
        check("settings explain the points per time", "5 s" in note and "400" in note and "No timer" in note and "120" in note and await pg.locator(".tpRow span.on", has_text="10 s").count() == 1)
        await pg.locator(".tpNote").scroll_into_view_if_needed(); await pg.screenshot(path=str(SHOTS / "fx7_settings.png"))
        await J("setS('timer', false); setS('timerSecs', 30); STACK = [{s:'home',tab:'learn'}]; render(true)")
        # random vocab quizzes still give points every time
        x8 = await J("xpTotal()"); await J("startQuiz('vocab')"); await run(ANSWER, 400)
        check("normal vocabulary quiz still gives points", await J("xpTotal()") > x8)

        # ---- 4. bookmark star in the answer box
        await J("STACK = [{s:'home',tab:'learn'}]; startQuiz('wordpic')"); await pg.wait_for_timeout(300)
        wid = await J("qWordId(QZ.qs[0])")
        await J("(() => { const q = QZ.qs[0]; answer(q.options.indexOf(q.a)); })()"); await pg.wait_for_timeout(600)
        star = pg.locator("#fb .fbBtns .bm")
        check("picture quiz: star in the answer box", wid and await star.count() == 1)
        await star.click(); await pg.wait_for_timeout(200)
        check("tapping it bookmarks the word", await J(f"isBm('{wid}')") and "on" in await star.get_attribute("class"))
        await pg.screenshot(path=str(SHOTS / "fx4_star.png"))
        await star.click(); await pg.wait_for_timeout(200)
        check("tapping again removes it", not await J(f"isBm('{wid}')"))
        await J("STACK = [{s:'home',tab:'learn'}]; startQuiz('meaning')"); await pg.wait_for_timeout(200)
        await J("(() => { const q = QZ.qs[0]; answer(q.options.indexOf(q.a)); })()"); await pg.wait_for_timeout(300)
        check("word meaning quiz: star too", await pg.locator("#fb .bm").count() == 1)
        await J(f"STACK = [{{s:'home',tab:'learn'}}]; startQuiz('lesson','{lid}')"); await pg.wait_for_timeout(200)
        await J("(() => { const q = QZ.qs[0]; answer(q.options.indexOf(q.a)); })()"); await pg.wait_for_timeout(300)
        check("grammar question: no star (not a single word)", await pg.locator("#fb .bm").count() == 0)
        kinds = await J("['art:x','de:x','pw:x','tra:x','trw:t1:x','ls:a:1','cj:x:1','tr:a:1'].map(k => qWordId({key: k.replace('x', WORDS[0].id)}) === WORDS[0].id)")
        check("word found for every word question type", kinds == [True] * 5 + [False] * 3)

        # ---- 5. sync keeps ticks and paid questions
        await J("SES = SES || {uid: 'u1'}")
        d = await J("JSON.parse(summary().data)")
        check("ticks and paid questions are synced", lid in d.get("lsDone", {}) and len(d.get("paid", {})) > 0)
        await J("const keep = JSON.stringify({lsDone: ST.lsDone, paid: ST.paid}); ST.lsDone = {}; ST.paid = {}; mergeCloud(JSON.parse(keep))")
        check("restored from the cloud", await J(f"lsDone('{lid}') && Object.keys(ST.paid).length > 0"))
        check("numbers from other people's records stay numbers", await J("JSON.stringify(cleanDoc({uid:'a', words:'<img onerror=1>', xp:'50', name:'<b>'}, ['words','xp'], ['name']))") == '{"uid":"a","words":0,"xp":50,"name":"<b>"}')
        check("no JS errors", not errs); errs and print(errs)
        await b.close()
    print("FAILED:", fails) if fails else print("ALL PASSED")
    if fails:
        raise SystemExit(1)

asyncio.run(main())
