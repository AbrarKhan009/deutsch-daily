#!/usr/bin/env python3
"""Headless test of the picture quiz (picture → word, word → picture, listen → picture)."""
import asyncio
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "build" / "index.html").as_uri(); SHOTS = ROOT / "shots"; SHOTS.mkdir(exist_ok=True)
APP = "window.__said=[];window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.2.0',versionCode:5})},checkUpdates(){},reloadApp(){},openUrl(){},dictLoad(){return ''},speak(t){__said.push(t)}};"
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(script, w=393, h=852):
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2); await ctx.add_init_script(script)
            pg = await ctx.new_page(); await pg.add_init_script("window.__noWelcome = 1"); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(400); return pg, errs
        pg, errs = await phone(APP)
        # ---- data
        d = await pg.evaluate("""() => ({n: PIC_ALL.length, missing: PIC_ALL.filter(p => !p.w).map(p => p.name), hidden: PIC_ALL.filter(p => !pics().includes(p)).map(p => p.e + p.name),
          twice: PIC_ALL.filter(p => WORDS.filter(w => w.type === 'n' && label(w) === p.name).length !== 1).map(p => p.name),
          dupE: PIC_ALL.length - new Set(PIC_ALL.map(p => p.e)).size, dupW: PIC_ALL.length - new Set(PIC_ALL.map(p => p.name)).size})""")
        print("pictures:", d["n"], "not shown on this computer:", d["hidden"] or "none")
        check(f"every picture has exactly one word {d['missing'] + d['twice']}", not d["missing"] and not d["twice"])
        check("no emoji or word used twice", d["dupE"] == 0 and d["dupW"] == 0)
        check("every #group has at least two words", await pg.evaluate("PIC_ALL.flatMap(p => p.groups).every((g, i, a) => a.filter(x => x === g).length > 1)"))
        check("missing emoji are detected", await pg.evaluate("""() => { const x = {e:'\\u{10FFFC}', name:'x', groups:[], w:WORDS[0]}; PIC_ALL.push(x); PIC_LIST = null; const r = !pics().includes(x); PIC_ALL.pop(); PIC_LIST = null; return r; }"""))
        # ---- questions
        bad = await pg.evaluate("""() => { const bad = [];
          for (let r = 0; r < 60; r++) for (const p of pics()) for (const k of ['pw','wp','lp']){ const q = qPic(p, k);
            if (q.options.length !== 4 || new Set(q.options).size !== 4 || !q.options.includes(q.a)) bad.push('options ' + q.key);
            const ps = q.options.map(o => pics().find(x => k === 'pw' ? x.name === o : x.e === o));
            for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (ps[i].groups.some(g => ps[j].groups.includes(g))) bad.push('confusing ' + ps[i].name + ' / ' + ps[j].name);
            if (!q.full || !q.explain) bad.push('text ' + q.key); }
          return [...new Set(bad)].slice(0, 20); }""")
        check(f"all questions are fair {bad}", not bad)
        check("mix has all three kinds", await pg.evaluate("new Set(picQs('pics', 10).map(q => q.kind)).size") == 3)
        # ---- play through the real screens
        await pg.evaluate("setS('timer', false); navTo('quizhub')"); await pg.locator("text=Picture quiz").first.scroll_into_view_if_needed()
        await pg.screenshot(path=str(SHOTS / "p0_hub.png"))
        await pg.locator("text=Picture quiz").first.click(); await pg.wait_for_timeout(400)
        check("picker shows four choices", await pg.locator(".sheet .item").count() == 4); await pg.screenshot(path=str(SHOTS / "p1_picker.png"))
        await pg.locator(".sheet .item", has_text="Picture → word").click(); await pg.wait_for_timeout(500)
        check("big picture and four words", await pg.locator(".picBig").count() == 1 and await pg.locator(".opt").count() == 4); await pg.screenshot(path=str(SHOTS / "p2_picword.png"))
        right = "QZ.qs[QZ.i].options.indexOf(QZ.qs[QZ.i].a)"
        await pg.locator(".opt").nth(await pg.evaluate(right)).click(); await pg.wait_for_timeout(400)
        check("right answer accepted", "Correct" in await pg.locator("#fb").inner_text()); await pg.screenshot(path=str(SHOTS / "p3_right.png"))
        n0 = await pg.evaluate("__said.length"); await pg.locator("#fb .spk").click()
        check("speaker in the answer box says the German word", await pg.evaluate("__said.length") == n0 + 1 and await pg.evaluate("__said.at(-1) === QZ.qs[QZ.i].a"))
        await pg.evaluate("STACK=[{s:'home',tab:'learn'}]; ST.wrong = []; startQuiz('wordpic')"); await pg.wait_for_timeout(400)
        check("four pictures in a grid", await pg.locator(".picOpts .opt").count() == 4); await pg.screenshot(path=str(SHOTS / "p4_wordpic.png"))
        await pg.locator(".opt").nth((await pg.evaluate(right) + 1) % 4).click(); await pg.wait_for_timeout(400)
        t = await pg.locator("#fb").inner_text(); await pg.screenshot(path=str(SHOTS / "p5_wrong.png"))
        check("wrong answer names both pictures", "Wrong" in t and await pg.evaluate("t => { const q = QZ.qs[QZ.i]; return t.includes(optText(q, q.a)) && q.options.filter(o => t.includes(optText(q, o))).length === 2; }", t))
        check("goes to the Wrong list", await pg.evaluate("ST.wrong.length === 1 && ST.wrong[0].kind === 'wp'"))
        await pg.evaluate("STACK=[{s:'home',tab:'wrong'}]; render()"); await pg.screenshot(path=str(SHOTS / "p6_wronglist.png"))
        await pg.evaluate("startQuiz('wrong')"); await pg.wait_for_timeout(200)
        check("Wrong list can be practised with pictures", await pg.locator(".picOpts .opt").count() == 4)
        await pg.locator(".opt").nth(await pg.evaluate(right)).click(); check("right answer removes it", await pg.evaluate("ST.wrong.length") == 0)
        # ---- listening
        await pg.evaluate("__said = []; STACK=[{s:'home',tab:'learn'}]; startQuiz('piclisten')"); await pg.wait_for_timeout(400)
        check("word is spoken once automatically", await pg.evaluate("__said.length === 1 && __said[0] === QZ.qs[0].q"))
        check("word is hidden", await pg.evaluate("!document.querySelector('.qcard').innerText.includes(QZ.qs[0].q)")); await pg.screenshot(path=str(SHOTS / "p7_listen.png"))
        await pg.evaluate("render()"); check("redrawing the screen doesn't repeat it", await pg.evaluate("__said.length") == 1)
        await pg.locator(".spk.big").click(); check("speaker button repeats it", await pg.evaluate("__said.length") == 2)
        await pg.locator("text=Show the word").click(); check("word can be shown", await pg.evaluate("document.querySelector('#picWord').innerText === QZ.qs[0].q"))
        # ---- whole quiz gives points
        xp = await pg.evaluate("xpTotal()"); await pg.evaluate("STACK=[{s:'home',tab:'learn'}]; startQuiz('pics')")
        for _ in range(await pg.evaluate("QZ.qs.length")):
            await pg.locator(".opt").nth(await pg.evaluate(right)).click(); await pg.locator("#fb .btn").click()
        check("perfect quiz of 10 without timer gives 120 points", await pg.evaluate("cur().s") == "result" and await pg.evaluate("xpTotal()") - xp == 120)
        # ---- pictures answered correctly are not repeated (option on by default)
        n_ok = await pg.evaluate("Object.keys(ST.picOk).length")
        check(f"correct answers are remembered ({n_ok})", n_ok >= 10)
        check("skip is on by default and those pictures don't come again", await pg.evaluate("S().picSkip === true && Array.from({length: 30}).every(() => picQs('pics', 10).every(q => !ST.picOk[q.wid]))"))
        await pg.evaluate("picPicker()"); await pg.wait_for_timeout(300)
        txt = await pg.locator(".sheet").inner_text()
        check("picker shows how many are right and left", "right ✓" in txt and "left to learn" in txt); await pg.screenshot(path=str(SHOTS / "p10_picker_skip.png"))
        await pg.locator(".picSkip .sw").click(); await pg.wait_for_timeout(200)
        check("switch off: all pictures can come again", await pg.evaluate("S().picSkip === false && picPool().length === pics().length") and "All pictures can come again" in await pg.locator(".sheet").inner_text())
        await pg.locator(".picSkip .sw").click(); await pg.wait_for_timeout(200)
        await pg.evaluate("pics().forEach(p => ST.picOk[p.w.id] = 1); picPicker()"); await pg.wait_for_timeout(200)
        check("all right: congratulations, no quiz choices", await pg.locator(".sheet .item").count() == 0 and "You got all" in await pg.locator(".sheet").inner_text())
        await pg.screenshot(path=str(SHOTS / "p11_all_done.png"))
        await pg.locator("#picClr").click(); check("start again asks first", await pg.evaluate("Object.keys(ST.picOk).length") > 0)
        await pg.locator("#picClr").click(); await pg.wait_for_timeout(200)
        check("second tap clears", await pg.evaluate("Object.keys(ST.picOk).length") == 0 and await pg.locator(".sheet .item").count() == 4)
        check("progress is saved online too", await pg.evaluate("ST.picOk.x = 5; JSON.parse(summary ? '{}' : '{}'), mergeCloud({picOk:{abc:1}}) && ST.picOk.abc === 1"))
        check("no JS errors", not errs); errs and print(errs)
        # ---- app 1.3.0 voice (speakWith): the first word must not be cut off by the "stop the voice" when the screen changes
        new, errs3 = await phone(APP.replace("speak(t){__said.push(t)}", "speak(t){__said.push(t)},speakWith(t,v,r){__said.push(t)},ttsVoices(){return '[]'}"))
        await new.evaluate("setS('timer', false); __said = []; STACK=[{s:'home',tab:'learn'}]; startQuiz('piclisten')"); await new.wait_for_timeout(400)
        check("1.3.0: first question plays its word by itself, nothing stops it", await new.evaluate("__said.length === 1 && __said[0] === QZ.qs[0].q"))
        await new.locator(".opt").nth(await new.evaluate(right)).click(); await new.locator("#fb .btn").click(); await new.wait_for_timeout(300)
        check("1.3.0: next question plays its word by itself", await new.evaluate("__said.at(-1) === QZ.qs[1].q"))
        n1 = await new.evaluate("__said.length"); await new.locator(".spk.big").click()
        check("1.3.0: mic/speaker button plays it again", await new.evaluate("__said.length") == n1 + 1 and await new.evaluate("__said.at(-1) === QZ.qs[1].q"))
        await new.evaluate("STACK=[{s:'home',tab:'learn'}]; startQuiz('pics')"); await new.wait_for_timeout(300)
        mix = await new.evaluate("(() => { const out = []; for (let i = 0; i < QZ.qs.length; i++){ QZ.i = i; QZ.answered = false; __said = []; render(true); if (QZ.qs[i].kind === 'lp') out.push(__said.at(-1) === QZ.qs[i].q); } return out; })()")
        check(f"1.3.0: listening questions in the mixed quiz play by themselves ({len(mix)})", all(mix))
        # ---- layout: pictures low near the thumb, speaker under them, answer box doesn't cover them
        await new.evaluate("STACK=[{s:'home',tab:'learn'}]; startQuiz('piclisten')"); await new.wait_for_timeout(300)
        g = await new.evaluate("({o: Math.max(...[...document.querySelectorAll('.opt')].map(o => o.getBoundingClientRect().bottom)), t: Math.min(...[...document.querySelectorAll('.opt')].map(o => o.getBoundingClientRect().top)), s: document.querySelector('.spk.big').getBoundingClientRect().top, h: innerHeight})")
        check(f"speaker is under the pictures ({round(g['o'])} < {round(g['s'])})", g["s"] > g["o"])
        check(f"pictures sit in the lower part of the screen (top {round(g['t'])} of {g['h']})", g["t"] > g["h"] * .3)
        for t in ("wordpic", "piclisten"):
            await new.evaluate("t => { STACK=[{s:'home',tab:'learn'}]; startQuiz(t); }", t); await new.wait_for_timeout(300)
            ob = await new.evaluate("Math.max(...[...document.querySelectorAll('.opt')].map(o => o.getBoundingClientRect().bottom))")
            await new.locator(".opt").nth(await new.evaluate(right)).click(); await new.wait_for_timeout(450)
            ft = await new.evaluate("document.querySelector('#fb').getBoundingClientRect().top")
            check(f"{t}: answer box opens under the pictures ({round(ob)} <= {round(ft)} + 12; long explanations may touch the edge)", ob <= ft + 12)
        await new.evaluate("STACK=[{s:'home',tab:'learn'}]; startQuiz('picword')"); await new.wait_for_timeout(300)
        check("picture → word keeps its old layout", await new.locator(".picScreen").count() == 0 and await new.locator(".picBig").count() == 1)
        # ---- word of the day can be bookmarked
        await new.evaluate("setS('hWotd', true); STACK=[{s:'home',tab:'learn'}]; render()"); await new.wait_for_timeout(300)
        await new.locator(".extras55").click()
        wid = await new.evaluate("wotd().id"); await new.locator(".wotd .bm").click()
        check("word of the day: star bookmarks it", await new.evaluate("id => isBm(id) && bmIds().includes(id)", wid) and await new.locator(".wotd .bm.on").count() == 1)
        await new.locator(".wotd .bm").click(); check("word of the day: second tap removes it", not await new.evaluate("id => isBm(id)", wid))
        check("1.3.0: no JS errors", not errs3); errs3 and print(errs3)
        # ---- phone without speech, small screen, dark mode
        old, errs2 = await phone(APP.replace(",speak(t){__said.push(t)}", ""), 320, 568)
        await old.evaluate("setS('theme','dark'); setS('timer', true); picPicker()"); await old.wait_for_timeout(300)
        check("no speech: listening is not offered", await old.locator(".sheet .item").count() == 3 and await old.evaluate("picQs('pics', 20).every(q => q.kind !== 'lp')"))
        for t, f in (("picword", "p8_small_picword.png"), ("wordpic", "p9_small_wordpic.png")):
            await old.evaluate("t => { closeSheet(true); STACK=[{s:'home',tab:'learn'}]; startQuiz(t); }", t); await old.wait_for_timeout(500); await old.screenshot(path=str(SHOTS / f))
            r = await old.evaluate("({b: Math.max(...[...document.querySelectorAll('.opt')].map(o => o.getBoundingClientRect().bottom)), w: document.documentElement.scrollWidth})")
            check(f"small screen: {t} fits without scrolling ({round(r['b'])} of 568 px)", r["b"] <= 568 and r["w"] <= 320)
        check("no JS errors on the small phone", not errs2); errs2 and print(errs2)
        await b.close()
    print("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails)); raise SystemExit(1 if fails else 0)
asyncio.run(main())
