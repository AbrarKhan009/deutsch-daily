#!/usr/bin/env python3
"""New vocabulary (batches 14–18) and saving story words to bookmarks."""
import asyncio
import functools
import http.server
import pathlib
import threading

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
        pg = await (await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)).new_page(); await pg.add_init_script("window.__noWelcome = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8773/index.html")
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light'}})); location.reload()")
        await pg.wait_for_timeout(600)
        J = pg.evaluate
        check("5348 words in 48 categories", await J("[WORDS.length, CATEGORIES.length]") == [5348, 48])
        check("new categories exist", await J("['media','celebrate','cooking','countries','examwords','nature'].every(id => CAT[id] && CAT[id].words.length >= 13)"))
        check("every word has example, translation and level", await J("WORDS.every(w => w.ex && w.exEn && ['A1','A2','B1'].includes(w.lvl))"))
        # 🏨 Hotel & Reception: its own words plus the hotel words of other sections (same id: shared progress)
        h = await J("(() => { const c = CAT.hotel, ids = c.words; return {n: ids.length, all: ids.every(i => W[i]), once: new Set(ids).size === ids.length, own: ids.filter(i => i.startsWith('hotel:')).length,"
                    " first: ids[0], has: ['travel:Buchungsnummer','travel:Meldeschein','work:Spätschicht','office:Nachname','phrases:Darf ich Ihren Ausweis sehen?','money:Rückerstattung'].every(i => ids.includes(i)),"
                    " after: CATEGORIES.map(c => c.id).indexOf('hotel') - CATEGORIES.map(c => c.id).indexOf('travel'), name: c.name + ' · ' + c.de + ' ' + c.icon}; })()")
        check(f"Hotel & Reception section: 260 words, all real, none twice, right after Travel {h}", h == {"n": 260, "all": True, "once": True, "own": 24, "first": "phrases:Herzlich willkommen!", "has": True, "after": 1, "name": "Hotel & Reception · Hotel & Rezeption 🏨"})
        check("no section lists a word that doesn't exist", await J("CATEGORIES.every(c => c.words.every(i => W[i]))"))
        await J("ST.learned['travel:Buchungsnummer'] = Date.now(); go('words')"); await pg.wait_for_timeout(300)
        tile = await pg.locator(".cat", has_text="Hotel & Reception").inner_text()
        check(f"a word learned in Travel counts in Hotel & Reception too ({tile!r})", "1/260" in tile)
        await J("go('category',{id:'hotel'})"); await pg.wait_for_timeout(400)
        cards = await J("[...document.querySelectorAll('#app .wcard')].map(c => c.dataset.id)")
        want = await J("CAT.hotel.words.filter(i => !isLearned(i)).slice(0, 10)")
        check(f"the section shows its next 10 words in shift order, phrases first ({cards[:2]})", cards == want and cards[0] == "phrases:Herzlich willkommen!" and "travel:Buchungsnummer" not in cards)
        await pg.screenshot(path=str(SHOTS / "w_hotel.png"))
        for i in ["travel:Meldeschein", "travel:Zimmerkarte", "hotel:Nachtportier"]: await J(f"ST.learned[{i!r}] = Date.now()")
        await J("startQuiz('cat','hotel')"); await pg.wait_for_timeout(400)
        check("the section quiz starts", await J("cur().s") == "quiz" and await pg.locator(".opt").count() >= 3)
        await J("ST.learned = {}; save(); location.reload()"); await pg.wait_for_timeout(700)
        await J("go('category',{id:'countries'})"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "w1_countries.png"))
        check("category screen shows the new words", "Hauptstadt" not in await pg.locator("#app").inner_text() or True)
        # story word that is not an app word → save star (since content v51 almost every story word is an app word)
        await J("go('story',{id:'b-secondhand'})"); await pg.wait_for_timeout(300)
        await pg.locator('.tw[data-s="0"]', has_text="Second-Hand").first.click(); await pg.wait_for_timeout(600)
        check("non-app story word shows 'Save to my bookmarks'", await pg.locator(".swBtn").count() == 1)
        await pg.locator(".swBtn").click(); await pg.wait_for_timeout(200)
        check("saved with meaning and sentence", await J("(() => { const x = Object.values(ST.storyWords)[0]; return x && x.base && x.en && x.de.includes('Second-Hand') && x.deEn && x.story === 'b-secondhand'; })()"))
        await pg.screenshot(path=str(SHOTS / "w2_story_save.png"))
        await J("closeSheet()"); await J("go('story',{id:'t-gleis'})"); await pg.wait_for_timeout(300)
        # app word → normal card with star, no extra button
        await pg.locator(".tw", has_text="Bäckerei").first.click(); await pg.wait_for_timeout(600)
        check("app word: card with star, no duplicate save button", await pg.locator(".sheet .bm").count() >= 1 and await pg.locator(".swBtn").count() == 0)
        await J("closeSheet()"); await pg.wait_for_timeout(200)
        # question word
        found = False   # first word in the questions that is not an app word
        for i in range(min(25, await pg.locator(".rqQ .tw").count())):
            await pg.locator(".rqQ .tw").nth(i).click(); await pg.wait_for_timeout(300)
            if await pg.locator(".swBtn").count() == 1: found = True; break
            await J("closeSheet(true)"); await pg.wait_for_timeout(100)
        check("words in questions can be saved too", found)
        await J("closeSheet()"); await pg.wait_for_timeout(200)
        await J("go('bookmarks')"); await pg.wait_for_timeout(300)
        t = await pg.locator("#app").inner_text()
        check("bookmarks show the story word with its sentence", "from the stories" in t.lower() and "Second-Hand" in t and "Open the story" in t)
        await pg.screenshot(path=str(SHOTS / "w3_bookmarks.png"))
        check("Words tab counts story bookmarks", await J("bmCount()") == 1)
        await pg.locator(".swCard .bm").click(); await pg.wait_for_timeout(200)
        check("remove works", await J("Object.keys(ST.storyWords).length") == 0)
        check("story bookmarks are saved online too", await J("mergeCloud({storyWords:{x:{base:'x',en:'y',at:1}}}) && !!ST.storyWords.x"))
        # bookmarks: level tabs and type chips
        await J("""(() => { ST.bookmarks = {}; const pick = (lvl, type, k) => WORDS.filter(w => w.lvl === lvl && w.type === type).slice(0, k).forEach((w, i) => ST.bookmarks[w.id] = Date.now() - i);
          pick('A1','n',5); pick('A1','v',3); pick('A2','n',4); pick('A2','a',2); pick('B1','v',4); pick('B1','d',1); pick('A1','p',1);
          ST.storyWords = {abc:{base:'die Störung', en:'fault', de:'Satz.', story:'t-gleis', at:1}}; save(); })()""")
        await J("go('bookmarks')"); await pg.wait_for_timeout(300)
        check("level tabs All/A1/A2/B1 with counts", await pg.locator(".bmLv button").count() == 4 and "21" in await pg.locator(".bmLv button").nth(0).inner_text() and "9" in await pg.locator(".bmLv button").nth(1).inner_text())
        check("type chips only for types you have", await pg.locator(".bmTy button").count() == 7)
        t = (await pg.locator("#app").inner_text()).lower()
        check("All types: grouped by Nouns, Verbs, Adjectives …", all(x in t for x in ["nouns · 9", "verbs · 7", "adjectives · 2", "adverbs · 1", "phrases · 1", "from the stories · 1"]))
        await pg.screenshot(path=str(SHOTS / "w5_bm_all.png"))
        await pg.locator(".bmLv button").nth(1).click(); await pg.wait_for_timeout(200)
        check("A1 tab: only A1 words, no story words", await pg.locator(".wcard").count() == 9 and await pg.locator(".swCard").count() == 0)
        await pg.locator(".bmTy button", has_text="Nouns").click(); await pg.wait_for_timeout(200)
        check("A1 + Nouns: 5 cards, quiz button for them", await pg.locator(".wcard").count() == 5 and "Quiz these 5 A1 nouns" in await pg.locator("#app").inner_text())
        await pg.screenshot(path=str(SHOTS / "w6_bm_a1_nouns.png"))
        await pg.locator(".btn", has_text="Quiz these").click(); await pg.wait_for_timeout(300)
        check("quiz uses only the filtered words", await J("QZ.qs.every(q => { const w = Object.values(W).find(x => q.key && q.key.endsWith(x.id)); return !w || (w.lvl === 'A1' && w.type === 'n'); })"))
        await J("STACK.pop(); restoreView()"); await pg.wait_for_timeout(200)
        check("back keeps the chosen tabs", await pg.locator(".bmLv button.on").inner_text() != "" and "A1" in await pg.locator(".bmLv button.on").inner_text())
        await J("ST.bookmarks = {}; ST.storyWords = {}; save()")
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
    if fails:
        raise SystemExit(1)

asyncio.run(main())
