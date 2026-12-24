#!/usr/bin/env python3
"""Men's and women's voices in listening texts and stories, pause / continue / stop, points by word level, new levels."""
import asyncio
import json
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
URL = (ROOT / "build" / "index.html").as_uri()
HUSH = "\u200b"
def mock(voices):
    return ("window.__said = []; window.AndroidApp = { setDark(){}, appInfo(){ return '{\"versionName\":\"1.3.0\",\"versionCode\":6}'; }, checkUpdates(){}, reloadApp(){}, openUrl(){},"
            " speak(t){ __said.push([t, '', 0]); }, speakWith(t, v, r){ __said.push([t, v, r]); }, ttsVoices(){ return %s; } };" % json.dumps(json.dumps(voices)))
FOUR = [{"name": n, "local": True} for n in ["de-de-x-dea-local", "de-de-x-deb-local", "de-de-x-deg-local", "de-de-x-nfh-local"]]
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(voices, state=None):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)
            await ctx.add_init_script(mock(voices)); await ctx.add_init_script("window.__noFun = 1")
            pg = await ctx.new_page(); await pg.add_init_script("window.__noWelcome = 1"); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.clock.install(); await pg.goto(URL)
            if state: await pg.evaluate(f"localStorage.setItem('dd_state_v1', JSON.stringify({json.dumps(state)})); location.reload()")
            await pg.clock.run_for(1500); return pg, errs
        pg, errs = await phone(FOUR); J = pg.evaluate
        said = lambda: J("__said.filter(x => x[0] !== '\\u200b')")
        # ---- A2 conversation Lena (woman) and Murat (man)
        await J("go('exset',{lv:'A2',id:'a2-h2'})"); await pg.clock.run_for(300)
        check("hint to choose a man's voice", await pg.locator("text=Men sound like women").count() == 1)
        await J("__said = []"); await pg.locator(".exAudio [data-play]").first.click(); await pg.clock.run_for(120000)
        s = await said(); lena = {(x[1], x[2]) for i, x in enumerate(s) if i % 2 == 0}; murat = {(x[1], x[2]) for i, x in enumerate(s) if i % 2 == 1}
        check(f"5 turns, Lena and Murat sound different before choosing ({len(s)})", len(s) == 5 and len(lena) == 1 and len(murat) == 1 and lena != murat)
        await pg.locator("text=Men sound like women").click(); await pg.clock.run_for(1200)
        await pg.screenshot(path=str(SHOTS / "v1_manvoice.png"))
        await pg.locator(".sheet .voiceRow", has_text="deg").locator(".btn").click(); await pg.clock.run_for(300)
        check("man's voice saved", await J("S().voiceM") == "de-de-x-deg-local")
        await J("closeSheet(true); render()"); await pg.clock.run_for(300)
        check("hint gone after choosing", await pg.locator("text=Men sound like women").count() == 0)
        await J("__said = []"); await pg.locator(".exAudio [data-play]").first.click(); await pg.clock.run_for(120000)
        s = await said()
        check("Murat speaks with the man's voice", all(x[1] == "de-de-x-deg-local" for i, x in enumerate(s) if i % 2 == 1))
        check("Lena never uses the man's voice", all(x[1] != "de-de-x-deg-local" for i, x in enumerate(s) if i % 2 == 0))
        check("button back to Abspielen at the end", (await pg.locator(".exAudio [data-play]").first.inner_text()).strip() == "▶ Abspielen")
        # ---- pause / continue / start again
        await J("__said = []"); btn = pg.locator(".exAudio [data-play]").first
        await btn.click(); await pg.clock.run_for(500)
        check("while playing the button says Pause", "Pause" in await btn.inner_text())
        await pg.screenshot(path=str(SHOTS / "v2_pause.png"))
        await btn.click(); await pg.clock.run_for(300)
        all_ = await J("__said")
        check("Pause silences the voice at once", all_[-1][0] == HUSH and "Weiter" in await btn.inner_text())
        n = len(await said()); await pg.clock.run_for(60000)
        check("nothing more is said while paused", len(await said()) == n)
        check("↺ start again is shown while paused", await pg.locator(".exAudio [data-replay]").first.is_visible())
        await btn.click(); await pg.clock.run_for(100); s = await said()
        check("Weiter repeats the interrupted sentence", s[-1][0] == s[0][0] and len(s) == n + 1)
        await pg.clock.run_for(500); await J("navTo('home')"); await pg.clock.run_for(300)
        check("leaving the screen silences the voice", (await J("__said"))[-1][0] == HUSH)
        n = len(await said()); await pg.clock.run_for(60000)
        check("…and nothing more is said", len(await said()) == n)
        await J("go('exset',{lv:'A2',id:'a2-h2'})"); await pg.clock.run_for(300); await pg.locator(".exAudio [data-play]").first.click(); await pg.clock.run_for(500)
        await J("document.dispatchEvent(new Event('visibilitychange'))")   # not hidden: keeps going
        await J("Object.defineProperty(document, 'hidden', {value: true, configurable: true}); document.dispatchEvent(new Event('visibilitychange'))"); await pg.clock.run_for(200)
        check("closing the app silences the voice", (await J("__said"))[-1][0] == HUSH and await J("!TURNS.key"))
        await J("Object.defineProperty(document, 'hidden', {value: false, configurable: true})")
        # ---- one speaker: sentence by sentence
        await J("go('exset',{lv:'A2',id:'a2-h1'})"); await pg.clock.run_for(300)
        await J("__said = []"); await pg.locator(".exAudio [data-play]").first.click(); await pg.clock.run_for(120000); s = await said()
        check(f"monologue read sentence by sentence, one voice ({len(s)})", len(s) >= 3 and len({x[1] for x in s}) == 1)
        # ---- interview: moderator (woman 2), Frau Kaya, Herr Vogel
        await J("(() => { for (const lv in EXAM) for (const x of EXAM[lv].hoeren) if (x.items.some(i => (i.audio || '').startsWith('Willkommen'))) go('exset', {lv, id: x.id}); })()")
        await pg.clock.run_for(300); await J("__said = []")
        await pg.locator(".exAudio [data-play]").nth(await J("cur() && exFind(cur().lv, cur().id)[1].items.findIndex(i => (i.audio || '').startsWith('Willkommen'))")).click()
        await pg.clock.run_for(200000); s = await said(); v = [(x[1], x[2]) for x in s]
        check("interview: 3 people, 3 different voices, Herr Vogel is a man", len(s) == 4 and v[0] == v[2] and len({v[0], v[1], v[3]}) == 3 and s[3][1] == "de-de-x-deg-local")
        # ---- stories: names → women and men
        for sid, man, woman in [("g-bewerbung", "Herr Malik", "Frau Becker"), ("t-sprechstunde", "Dr. Schulz", "Frau Yilmaz")]:
            await J(f"go('story',{{id:'{sid}'}})"); await pg.clock.run_for(300); await J("__said = []")
            await pg.locator("[data-play]", has_text="Read aloud").click(); await pg.clock.run_for(900000); s = await said()
            mv = {x[1] for x in s if x[0].startswith(man + ":")}; fv = {x[1] for x in s if x[0].startswith(woman + ":")}
            check(f"story {sid}: {man} man's voice, {woman} not", mv == {"de-de-x-deg-local"} and fv and "de-de-x-deg-local" not in fv)
        await J("go('story',{id:'g-umzug'})"); await pg.clock.run_for(300); await J("__said = []")
        await pg.locator("[data-play]", has_text="Read aloud").click(); await pg.clock.run_for(900000); s = await said()
        a = {(x[1], x[2]) for x in s if x[0].startswith("Sara:")}; c = {(x[1], x[2]) for x in s if x[0].startswith("Maria:")}
        check("story with two women: they sound different", len(a) == 1 and len(c) == 1 and a != c and not any(x[1] == "de-de-x-deg-local" for x in s))
        check("no JS errors", not errs); errs and print(errs)
        # ---- phone with only one German voice: the man speaks more slowly
        pg2, errs2 = await phone([{"name": "de-de-x-nfh-local", "local": True}])
        await pg2.evaluate("go('exset',{lv:'A2',id:'a2-h2'})"); await pg2.clock.run_for(300)
        await pg2.evaluate("__said = []"); await pg2.locator(".exAudio [data-play]").first.click(); await pg2.clock.run_for(120000)
        s = await pg2.evaluate("__said.filter(x => x[0] !== '\\u200b')")
        check("one voice only: the man speaks more slowly", len(s) == 5 and s[1][2] < s[0][2] and s[1][1] == s[0][1])
        check("one voice only: no man's-voice hint", await pg2.locator("text=Men sound like women").count() == 0)
        # ---- points by word level, old words keep 10
        pg3, errs3 = await phone(FOUR, {"settings": {"theme": "light"}, "learned": {}, "xp": {"base": 0, "days": {}}, "flags": {"xpLv": 1}})
        J = pg3.evaluate
        r = await J("""(() => { const out = {}; for (const lv of ['A1','A2','B1']){ const w = WORDS.find(x => x.lvl === lv && !ST.learned[x.id]);
            const x0 = xpTotal(); const card = document.createElement('div'); card.className = 'wcard'; card.dataset.id = w.id; const btn = document.createElement('button'); card.append(btn); document.body.append(card);
            dictLearn(btn); out[lv] = [xpTotal() - x0]; const x1 = xpTotal(); dictLearn(btn); out[lv].push(x1 - xpTotal()); card.remove(); } return out; })()""")
        check(f"learning a word: A1 +10, A2 +15, B1 +20, unlearning takes the same back ({r})", r == {"A1": [10, 10], "A2": [15, 15], "B1": [20, 20]})
        check("a B1 word learned before the update gives back only 10", await J("(() => { const w = WORDS.find(x => x.lvl === 'B1'); ST.learned[w.id] = 1000; ST.flags.xpLv = Date.now(); return wordXP(w.id); })()") == 10)
        check("points text explains the word levels", "A2 +15" in await J("(go('leaderboard'), document.body.innerText)"))
        # ---- today's words: the card goes away once all are learned
        await J("navTo('home')"); await pg3.clock.run_for(300)
        check("today's words card shown while words are left", await pg3.locator(".minimal55", has_text="Today’s words").count() == 1)
        await J("todayWords().forEach(id => ST.learned[id] = Date.now()); render()"); await pg3.clock.run_for(300)
        check("today's words card hidden when all are learned", await pg3.locator(".minimal55", has_text="Today’s words").count() == 0)
        # ---- new levels
        lv = await J("[9999, 10000, 20000, 50000, 100000].map(x => levelInfo(x).name)")
        check(f"levels: A1 Pro 10000, A2 Pro 20000, B1 Pro 50000, German Star 100000 ({lv})", lv == ["A1 Learner", "A1 Pro", "A2 Pro", "B1 Pro", "German Star ⭐"])
        check("no JS errors (other phones)", not errs2 and not errs3); (errs2 or errs3) and print(errs2, errs3)
        await b.close()
    print("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails)); raise SystemExit(1 if fails else 0)
asyncio.run(main())
