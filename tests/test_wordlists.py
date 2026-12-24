#!/usr/bin/env python3
"""Word lists (content v51): the 807 new words, "Words in this story", saving dictionary-only words and the exam word lists.
Served over http, because the dictionary is loaded from build/dict. Another build: python tests/test_wordlists.py docs/app"""
import asyncio
import functools
import http.server
import pathlib
import sys
import threading

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIR = ROOT / (sys.argv[1] if len(sys.argv) > 1 else "build")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(DIR)))
PORT = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
FRESH = "localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light', timer:false, sound:false}})); location.reload()"

async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852})).new_page()
        await pg.add_init_script("window.__noWelcome = 1; window.__noFun = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://127.0.0.1:{PORT}/index.html"); await pg.evaluate(FRESH); await pg.wait_for_timeout(700)
        J = pg.evaluate

        # 1. the new words: there, complete, at the right level
        n = await J("WORDS.length"); check(f"{n} words in the app (was 4,435)", n == 5348)
        some = await J("""['Arztpraxis|die', 'Experte|der', 'Wertstoffhof|der', 'Zuzahlung|die', 'Hausmüll|der', 'Mindesthaltbarkeitsdatum|das']
          .map(s => s.split('|')).map(([de, art]) => { const w = WORDS.find(x => x.de === de); return w && w.art === art && w.ex.includes(de) && w.exEn ? '' : de; }).filter(Boolean)""")
        check(f"new story words have their article and an example {some}", not some)

        # 2. "Words in this story"
        await J("go('story', {id: READING[0].id})"); await pg.wait_for_timeout(300)
        check("a story ends with the 'Words in this story' button", await pg.locator(".swOpen").count() == 1)
        await pg.locator(".swOpen").click(); await pg.wait_for_selector(".swList .swRow", timeout=20000)
        rows = await pg.locator(".swList .swRow").count(); check(f"the list opens with the story's words ({rows})", rows >= 10)
        ids_ok = await J("[...document.querySelectorAll('.swList .swRow')].every(r => WORDS.some(w => w.id === r.dataset.id))")
        check("every listed word is an app word", ids_ok)
        first = await J("document.querySelector('.swList .swRow').dataset.id")
        await pg.locator(".swList .swRow .bm").first.click(); await pg.wait_for_timeout(200)
        check("the star saves the word to the bookmarks", await J(f"!!ST.bookmarks[{first!r}]"))
        await pg.locator(".swList .swRow .bm").first.click(); await pg.wait_for_timeout(200)
        check("a second tap removes it again", await J(f"!ST.bookmarks[{first!r}]"))
        await pg.locator(".swList button:has-text('Practise these words')").click(); await pg.wait_for_timeout(400)
        check("'Practise these words' starts a quiz with them", await J("cur().s === 'quiz' && QZ.title.startsWith('Words: ') && QZ.qs.length > 0"))
        await J("STACK.length = 1; go('home')"); await pg.wait_for_timeout(200)
        # every story: how many of its words are app words now
        cov = await J("""(async () => { const out = []; for (const r of READING) { const l = await storyWordList(r); out.push([r.id, l.length]); } return out; })()""")
        few = [x for x in cov if x[1] < 8]
        check(f"all {len(cov)} stories have a word list (fewest: {min(x[1] for x in cov)}, most: {max(x[1] for x in cov)})", len(cov) == 76 and not few)

        # 3. dictionary-only words can be saved, and show up in the bookmarks
        hit = await J("""(async () => { for (const q of ['Kirchturm', 'Gänseblümchen', 'Regenwurm', 'Zahnfleisch', 'Ameise']) {
            const r = await dictSearch(q); const h = r.de.find(x => x.r[0] === q); if (h && !rdApp(q).length) return q; } return ''; })()""")
        check(f"found a word that is only in the dictionary ({hit})", bool(hit))
        await J("go('dict')"); await pg.wait_for_timeout(200)
        await pg.fill("#dq", hit); await pg.wait_for_timeout(800)
        star = pg.locator(f'#dres .dcard .bm[data-dw="{hit}"]')
        check("the dictionary card has a save star", await star.count() >= 1)
        await star.first.click(); await pg.wait_for_timeout(200)
        saved = await J(f"Object.values(ST.storyWords).find(x => x.w === {hit!r})")
        check("it is saved with its meaning", bool(saved) and saved["en"] and saved["story"] is None)
        await J("go('bookmarks')"); await pg.wait_for_timeout(400)
        card = pg.locator(".swCard", has_text=hit)
        check("the bookmarks show it as 'From the dictionary'", await card.count() == 1 and "From the dictionary" in await card.inner_text())
        app_star = await J("""(async () => { const r = await dictSearch('Haus'); return r.app.length > 0; })()""")
        await J("go('dict')"); await pg.wait_for_timeout(200); await pg.fill("#dq", "Haus"); await pg.wait_for_timeout(800)
        check("a word that is in the app keeps only its app card star (no second star)", app_star and await pg.locator('#dres .dcard .bm[data-dw="Haus"]').count() == 0)
        await J("STACK.length = 1; go('home')")

        # 4. exam word lists
        await J("window.__opened = []; window.openUrl = u => __opened.push(u); go('exam'); exLevel('A2')"); await pg.wait_for_timeout(300)
        check("the exam page has the A2 word list card", await pg.locator(".exWords").count() == 1)
        await pg.locator(".exWords button:has-text('Official Goethe word list')").click()
        check("the official list opens on goethe.de (not inside the app)", await J("__opened.length === 1 && __opened[0].startsWith('https://www.goethe.de/') && __opened[0].endsWith('.pdf')"))
        await pg.locator(".exWords button:has-text('Open the A2 word list')").click(); await pg.wait_for_timeout(500)
        a2 = await J("WORDS.filter(w => w.lvl === 'A2').length")
        shown = await pg.locator(".exWl .swRow").count()
        check(f"the A2 list shows all {a2} A2 words, grouped by topic", cur_ok := (await J("cur().s")) == "exwords" and shown == a2)
        await pg.locator(".exWl summary").first.click(); await pg.wait_for_timeout(200)
        check("a topic opens", await pg.locator(".exWl[open] .swRow").count() > 0)
        await pg.locator(".seg button:has-text('B1')").click(); await pg.wait_for_timeout(500)
        b1 = await J("WORDS.filter(w => w.lvl === 'B1').length")
        check(f"switching to B1 shows the {b1} B1 words", await pg.locator(".exWl .swRow").count() == b1)
        await pg.locator("button:has-text('Quiz the B1 words')").click(); await pg.wait_for_timeout(400)
        check("'Quiz the B1 words' starts a quiz with B1 words", await J("cur().s === 'quiz' && QZ.title === 'B1 words' && QZ.qs.length > 0"))
        await J("STACK.length = 1; go('home')")
        check(f"no errors {errs[:2]}", not errs and cur_ok is not None)
        await b.close()
    srv.shutdown()
    print("\n" + ("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails))); raise SystemExit(1 if fails else 0)
asyncio.run(main())
