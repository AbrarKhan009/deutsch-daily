#!/usr/bin/env python3
"""Content v38: welcome screen for new learners (sign in / skip, name, level or 20-question level test, words per day, home cards)."""
import asyncio
import json
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
URL = (ROOT / "build" / "index.html").as_uri()
MOCK = "window.__noFun = 1; window.AndroidApp = { setDark(){}, appInfo(){ return '{\"versionName\":\"1.3.0\",\"versionCode\":6}'; }, checkUpdates(){}, reloadApp(){}, openUrl(){}, speak(){}, speakWith(){}, googleSignIn(){ window.__g = 1; } };"
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(state=None, theme=None):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, color_scheme=theme or "light")
            await ctx.add_init_script(MOCK); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.evaluate("localStorage.clear()")
            if state: await pg.evaluate(f"localStorage.setItem('dd_state_v1', JSON.stringify({json.dumps(state)}))")
            await pg.reload(); await pg.wait_for_timeout(700); return pg, errs
        # ---- brand-new learner
        pg, errs = await phone(); J = pg.evaluate
        check("new learner: welcome screen, no bottom bar", await J("cur().s") == "welcome" and await pg.locator(".welcome h1", has_text="Willkommen").count() == 1 and not await pg.locator(".nav").is_visible())
        check("step 1: Google, create account, sign in, skip", all([await pg.locator(".welcome .gbtn").count() == 1, await pg.locator("text=Create account with email").count() == 1,
              await pg.locator(".welcome .link", has_text="Sign in").count() == 1, await pg.locator("text=Skip for now").count() == 1]))
        f = await pg.locator(".wFeat>div").all_inner_texts()
        nums = await J("[WORDS.length, Object.keys(LESSONS).length, READING.length]")
        check(f"features list: 8 items, numbers match the app's content ({nums})", len(f) == 8 and f"{nums[0] // 100 * 100:,}+ words" in f[0] and f"{nums[1]} grammar lessons" in f[1] and f"{nums[2] // 10 * 10}+ stories" in f[3])
        await pg.screenshot(path=str(SHOTS / "w1_start.png"), full_page=True)
        await pg.locator(".welcome .gbtn").click(); await pg.wait_for_timeout(200)
        check("Continue with Google opens Google sign-in", await J("window.__g") == 1)
        await pg.locator("text=Skip for now").click(); await pg.wait_for_timeout(200)
        await pg.locator(".welcome .btn", has_text="Next").click(); await pg.wait_for_timeout(200)
        check("Next without a level: asks for it", "Choose your level" in await pg.locator("#wErr").inner_text())
        await pg.locator("#wName").fill("Sana")
        await pg.locator(".seg button", has_text="15").click(); await pg.wait_for_timeout(150)
        await pg.screenshot(path=str(SHOTS / "w2_about.png"), full_page=True)
        # ---- level test
        await pg.locator(".wTest").click(); await pg.wait_for_timeout(300)
        qs = await J("LT.qs.map(q => [q.lv, q.q, q.options, q.a])")
        check(f"level test: 20 questions, 7 A1 · 7 A2 · 6 B1 ({len(qs)})", len(qs) == 20 and [x[0] for x in qs].count("A1") == 7 and [x[0] for x in qs].count("A2") == 7 and [x[0] for x in qs].count("B1") == 6)
        check("questions go from A1 to B1", [x[0] for x in qs] == sorted([x[0] for x in qs]))
        check("no easy 'What does … mean?' word questions", not any("mean?" in x[1] for x in qs) and await J("LT.qs.every(q => q.topic && LESSONS[q.topic])"))
        check("one question per grammar topic", await J("new Set(LT.qs.map(q => q.topic)).size === 20"))
        check("20-second timer is shown", await pg.locator("#ltTimer").count() == 1 and await pg.locator("#ltSec").inner_text() in ("20", "19"))
        await pg.screenshot(path=str(SHOTS / "w3_test.png"))
        for lv, _q, opts, a in qs:
            if lv == "B1": await pg.locator(".card .link", has_text="I don't know").click(); await pg.wait_for_timeout(250)
            else: await pg.locator(".rqO").nth(opts.index(a)).click(); await pg.wait_for_timeout(800)
        await pg.wait_for_timeout(300)
        t = await pg.locator("#app").inner_text()
        check(f"result: A1 and A2 right, B1 not → suggests B1 ({await J('LT && ltLevel()')})", await J("ltLevel()") == "B1" and "14 of 20 right" in t)
        await pg.screenshot(path=str(SHOTS / "w4_result.png"), full_page=True)
        await pg.locator(".btn", has_text="Use B1").click(); await pg.wait_for_timeout(300)
        check("back on About you: B1 chosen, name and 15 words kept", await J("cur().s") == "welcome" and await J("WD.lv") == "B1" and await pg.locator("#wName").input_value() == "Sana" and await J("WD.daily") == 15)
        await pg.locator(".welcome .btn", has_text="Next").click(); await pg.wait_for_timeout(200)
        check("step 3: home cards all unticked", await pg.locator("[data-home]").count() == 3 and await pg.locator("[data-home]:checked").count() == 0)
        await pg.locator('[data-home="hWotd"]').check(); await pg.screenshot(path=str(SHOTS / "w5_home.png"))
        await pg.locator(".btn", has_text="Start learning").click(); await pg.wait_for_timeout(500)
        check("welcome finishes on Home", await J("cur().s") == "home")
        await pg.get_by_role("button", name="Me", exact=True).click()
        greeting = await pg.locator(".wrap h3").first.inner_text()
        check("Me shows the learner's greeting", "Guten" in greeting and "Sana!" in greeting)
        await pg.locator(".nav button").first.click()
        check("settings saved: level B1 everywhere, 15 words, word of the day on", await J("[S().myLv, S().examLv, S().wotdLv, S().daily, S().hWotd, S().hTip, S().hExam].join()") == "B1,B1,B1,15,true,false,false")
        check("today's words: 15 B1 words", await J("todayWords().length") == 15 and await J("todayWords().every(id => W[id].lvl === 'B1')"))
        await pg.locator(".extras55").click()
        check("word of the day card shown (B1)", await pg.locator(".wotd").count() == 1)
        await J("location.reload()"); await pg.wait_for_timeout(700)
        check("welcome is not shown again", await J("cur().s") == "home")
        await J("navTo('settings')"); await pg.wait_for_timeout(300)
        check("settings: My level", "My level" in await pg.locator("#app").inner_text())
        check("no JS errors", not errs); errs and print(errs)
        # ---- level rules and question quality (many random tests)
        r = await J("""(() => { const out = {bad: 0, dup: 0, n: 0}; for (let k = 0; k < 300; k++){ const qs = ltQuestions(); out.n += qs.length;
            qs.forEach(q => { if (!q.options.includes(q.a)) out.bad++; if (new Set(q.options).size !== q.options.length) out.dup++; }); if (qs.length !== 20) out.bad++; } return out; })()""")
        check(f"300 random tests: always 20 questions, answer always among the options, no double options ({r})", r["bad"] == 0 and r["dup"] == 0)
        rules = await J("""(() => { const run = right => { LT = {qs: ltQuestions(), right}; const l = ltLevel(); LT = null; return l; };
            return [run({A1: 0, A2: 0, B1: 0}), run({A1: 4, A2: 7, B1: 6}), run({A1: 5, A2: 4, B1: 6}), run({A1: 7, A2: 5, B1: 0}), run({A1: 7, A2: 7, B1: 6})]; })()""")
        check(f"level rules: nothing → A1, weak A1 → A1, weak A2 → A2, strong A1+A2 → B1 ({rules})", rules == ["A1", "A1", "A2", "B1", "B1"])
        # ---- timer: time up counts as "I don't know" and goes on; it pauses in the background and stops when leaving
        await J("ltStart()"); await pg.wait_for_timeout(200)
        await J("LT_T.left = 300"); await pg.wait_for_timeout(450)
        check("time up: no answer counted, shows Time's up", await J("LT.picked === -1 && LT.timeUp === true && LT.right.A1 === 0") and "Time's up" in await pg.locator("#app").inner_text())
        await pg.screenshot(path=str(SHOTS / "w5_timeup.png"))
        await pg.wait_for_timeout(1400)
        check("time up: next question with a fresh 20 seconds", await J("LT.i === 1 && LT.picked === null && LT_T && LT_T.left > 18000"))
        await pg.locator(".rqO").first.click(); await pg.wait_for_timeout(200)
        check("answering stops the timer", await J("LT_T === null"))
        await pg.wait_for_timeout(800); await J("ltQuit()"); await pg.wait_for_timeout(200)
        check("leaving the test stops the timer", await J("LT_T === null && LT === null"))
        r = await J("""(() => { const out = {bad: 0, mean: 0}; for (let k = 0; k < 300; k++){ const qs = ltQuestions(); if (qs.some(q => !q.topic)) out.mean++; if (new Set(qs.map(q => q.topic)).size !== 20) out.bad++; } return out; })()""")
        check(f"300 random tests: only grammar, 20 different topics ({r})", r["bad"] == 0 and r["mean"] == 0)
        # ---- people who already use the app don't see it
        pg2, _ = await phone({"settings": {"theme": "light"}, "learned": {"x": 1}, "xp": {"base": 30, "days": {}}, "flags": {"lvl": 0}, "badges": {}})
        check("existing learner: no welcome screen", await pg2.evaluate("cur().s") == "home")
        # ---- signing in from the welcome screen
        pg3, errs3 = await phone(theme="dark")
        await pg3.evaluate("SES = {uid: 'u1', name: 'Bilal Khan', email: 'b@x.de'}; render()"); await pg3.wait_for_timeout(300)
        check("signed in, no progress yet: goes on to About you with the name", await pg3.evaluate("cur().step") == 2 and await pg3.locator("#wName").input_value() == "Bilal Khan")
        await pg3.screenshot(path=str(SHOTS / "w6_about_dark.png"))
        await pg3.evaluate("ST.learned[WORDS[0].id] = Date.now(); addXP(10); cur().step = 1; render()"); await pg3.wait_for_timeout(300)
        check("signed in with progress from another phone: straight to the app", await pg3.evaluate("cur().s") == "home" and await pg3.evaluate("ST.flags.welcomed") == 1)
        check("no JS errors (sign in)", not errs3); errs3 and print(errs3)
        await b.close()
    print("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails)); raise SystemExit(1 if fails else 0)
asyncio.run(main())
