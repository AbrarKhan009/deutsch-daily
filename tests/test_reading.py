#!/usr/bin/env python3
"""Reading section test: every word in every story must find a meaning (story note, app word or dictionary)."""
import asyncio
import functools
import http.server
import json
import pathlib
import threading

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8766), functools.partial(Q, directory=str(ROOT / "build")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
COV = """async () => { const miss = {}; let total = 0;
  for (const r of READING) for (let si = 0; si < r.s.length; si++) for (const m of r.s[si][0].matchAll(RD_TOKEN)) { const w = m[0]; if (/^\\d+$/.test(w)) continue; total++;
    const note = r.g[w + "@" + si] || r.g[w] || r.g[w.toLowerCase()] || r.g[w[0].toUpperCase() + w.slice(1)] || READING_COMMON[w] || READING_COMMON[w.toLowerCase()] || READING_NAMES[w];
    if (note || rdApp(w).length || (await rdDict(w)).length) continue;
    (miss[r.id] = miss[r.id] || []).push(w); }
  for (const r of READING) if (r.hard) for (let qi = 0; qi < r.q.length; qi++) for (const m of r.q[qi][0].matchAll(RD_TOKEN)) { const w = m[0], si = 100 + qi; if (/^\\d+$/.test(w)) continue; total++;
    const note = r.g[w + "@" + si] || r.g[w] || r.g[w.toLowerCase()] || r.g[w[0].toUpperCase() + w.slice(1)] || READING_COMMON[w] || READING_COMMON[w.toLowerCase()] || READING_NAMES[w];
    if (note || rdApp(w).length || (await rdDict(w)).length) continue;
    (miss[r.id + ":q"] = miss[r.id + ":q"] || []).push(w); }
  // answer options and the German quotes in explanations are tappable too once answered
  for (const r of READING) if (r.hard) for (let qi = 0; qi < r.q.length; qi++) {
    const texts = r.q[qi][1].map((o, oi) => [o, 200 + qi * 10 + oi]).concat((r.q[qi][3].match(/“[^”]*”/g) || []).map(x => [x, 300 + qi]));
    for (const [txt, si] of texts) for (const m of txt.matchAll(RD_TOKEN)) { const w = m[0]; if (/^\\d+$/.test(w) || w === "Richtig" || w === "Falsch") continue; total++;
      const note = r.g[w + "@" + si] || r.g[w] || r.g[w.toLowerCase()] || r.g[w[0].toUpperCase() + w.slice(1)] || READING_COMMON[w] || READING_COMMON[w.toLowerCase()] || READING_NAMES[w];
      if (note || rdApp(w).length || (await rdDict(w)).length) continue;
      (miss[r.id + ":opt"] = miss[r.id + ":opt"] || []).push(w); } }
  return {total, miss}; }"""
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)).new_page(); await pg.add_init_script("window.__noWelcome = 1"); await pg.add_init_script("window.__noFun = 1")   # no badge popups here
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8766/index.html")
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light'}}))")
        await pg.reload()
        cov = await pg.evaluate(COV)
        nmiss = sum(len(v) for v in cov["miss"].values())
        print("words:", cov["total"], "without meaning:", nmiss, json.dumps(cov["miss"], ensure_ascii=False))
        check("every word has a meaning", nmiss == 0)
        for story, word, meaning in [
            ("h-abend", "Mehmets", "Mehmet's"),
            ("h-problem", "L-I-N-D-N-E-R", "the surname Lindner"),
            ("h-problem", "Lindners", "Ms Lindner's"),
        ]:
            note = await pg.evaluate("([id,w]) => RD[id].g[w][1]", [story, word])
            check(f"hotel story meaning for {word}", meaning in note)
        # structure checks
        bad = await pg.evaluate("READING.filter(r => !r.s.every(x => x.length===2 && x[0] && x[1]) || r.q.length<6 || r.q.length>10 || !r.q.every(q => (q[1].length===3 || (q[1].length===2 && q[1][0]==='Richtig')) && q[2] >= 0 && q[2] < q[1].length)).map(r=>r.id)")
        check("all stories well-formed", not bad)
        check("Home shows reading tile", await pg.locator(".tile55[aria-label^=Read]").count() == 1)
        await pg.locator(".tile55[aria-label^=Read]").click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "r1_list.png"))
        await pg.locator(".rdItem", has_text="Mein Morgen").click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "r2_story.png"))
        await pg.locator(".tw", has_text="stehe").first.click(); await pg.wait_for_timeout(500)
        txt = await pg.locator(".sheet").inner_text()
        check("tap 'stehe' → aufstehen note", "aufstehen" in txt)
        check("tap 'stehe' → no 'stehen' card", "\nstehen\n" not in txt)
        await pg.screenshot(path=str(SHOTS / "r3_tap_stehe.png"))
        await pg.evaluate("closeSheet()"); await pg.wait_for_timeout(200)
        await pg.locator(".tw", has_text="Milch").first.click(); await pg.wait_for_timeout(500)
        txt = await pg.locator(".sheet").inner_text()
        check("tap 'Milch' → app card with Mark as learned", "Mark as learned" in txt)
        await pg.screenshot(path=str(SHOTS / "r4_tap_app.png"))
        await pg.evaluate("closeSheet()"); await pg.wait_for_timeout(200)
        check("story is one flowing text, no per-sentence buttons", await pg.locator(".rflow").count() == 1 and await pg.locator(".rsBtn").count() == 0)
        await pg.locator("button", has_text="Show English").click(); await pg.wait_for_timeout(200)
        check("old stories ask in German", await pg.evaluate("RD['r-morgen'].q[0][0]") == "Wann steht Ahmad auf?")
        check("Show English shows a translation under each sentence", await pg.locator(".ren").count() == 18)
        await pg.screenshot(path=str(SHOTS / "r7_english.png"))
        await pg.locator("button", has_text="Hide English").click(); await pg.wait_for_timeout(200)
        # answer quiz correctly
        for qi in range(await pg.evaluate("RD[cur().id].q.length")):
            await pg.evaluate(f"rdAns({qi}, RD[cur().id].q[{qi}][2])"); await pg.wait_for_timeout(100)
        await pg.locator(".rdEnd").scroll_into_view_if_needed(); await pg.screenshot(path=str(SHOTS / "r5_quiz.png"))
        x0 = await pg.evaluate("xpTotal()")
        await pg.locator(".rdEnd .btn").click(); await pg.wait_for_timeout(300)
        check("finishing gives 100 points once", await pg.evaluate("xpTotal()") - x0 == 100 and await pg.evaluate("ST.read['r-morgen'].score") == 8)
        check("list shows ✓ 8/8", await pg.locator(".rdDone", has_text="8/8").count() == 1)
        # B1 story tap on separable verb
        await pg.evaluate("go('story',{id:'r-ostsee'})"); await pg.wait_for_timeout(300)
        await pg.locator(".tw[data-s='8']", has_text="liehen").click(); await pg.wait_for_timeout(500)
        check("tap 'liehen' → sich ausleihen", "ausleihen" in await pg.locator(".sheet").inner_text())
        await pg.screenshot(path=str(SHOTS / "r6_b1.png"))
        # exam stories
        check("76 stories: 18 A1 + 31 A2 + 27 B1, 50 exam training, all with 6+ questions", await pg.evaluate("[READING.length, READING.filter(r=>r.lvl==='A1').length, READING.filter(r=>r.lvl==='A2').length, READING.filter(r=>r.hard).length, READING.filter(r=>r.lvl==='B1').length, READING.every(r=>r.q.length>=6)]") == [76, 18, 31, 50, 27, True])
        await pg.evaluate("closeSheet(); go('reading')"); await pg.wait_for_timeout(400)
        check("exam labels on cards", await pg.locator(".rdType").count() == 64 and await pg.locator(".rdType", has_text="Exam training").count() == 50)
        await pg.evaluate("ST.read['r-zug'] = {at:1, score:3}; render()"); await pg.wait_for_timeout(200)
        check("old 3-question result shows +5 new questions", await pg.locator(".rdItem", has_text="Mit dem Zug").locator(".rdNew", has_text="+5 new").count() == 1)
        await pg.evaluate("go('story',{id:'r-zug'}); RD['r-zug'].q.forEach((q,i)=>rdAns(i,q[2]))"); x1 = await pg.evaluate("xpTotal()")
        await pg.locator(".rdEnd .btn").click(); await pg.wait_for_timeout(300)
        check("re-reading gives points only for the 5 new questions", await pg.evaluate("xpTotal()") - x1 == 50 and await pg.evaluate("ST.read['r-zug'].of") == 8)
        await pg.evaluate("go('story',{id:'g-grillen'})"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "r9_chat.png"), full_page=True)
        check("speakers get different colours", await pg.evaluate("[...new Set([...document.querySelectorAll('.rdSp')].map(e=>e.className))].length") == 4)
        await pg.evaluate("go('story',{id:'g-bewerbung'})"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "r10_interview.png"))
        await pg.evaluate("back(); back(); back(); go('reading')"); await pg.wait_for_timeout(200)
        await pg.locator(".rdItem", has_text="Kleine Anzeigen").scroll_into_view_if_needed(); await pg.screenshot(path=str(SHOTS / "r8_list_exam.png"))
        await pg.evaluate("go('story',{id:'x-termin'})"); await pg.wait_for_timeout(300)
        check("dialogue on separate lines", await pg.locator(".rflow br").count() == 16)
        check("exam tip shown", await pg.locator(".rdTip").count() == 1)
        await pg.screenshot(path=str(SHOTS / "r9_dialog.png"))
        await pg.evaluate("go('story',{id:'x-email-anna'})"); await pg.wait_for_timeout(300)
        check("Richtig/Falsch keep order", await pg.evaluate("[...document.querySelectorAll('.rq')[0].querySelectorAll('.rqO')].map(b=>b.textContent).join('|')") == "Richtig|Falsch")
        await pg.locator(".rq").first.scroll_into_view_if_needed(); await pg.screenshot(path=str(SHOTS / "r10_email.png"))
        # harder exam training story: German questions with tappable words
        await pg.evaluate("closeSheet(); go('story',{id:'t-postkarte'})"); await pg.wait_for_timeout(300)
        check("training story: no tip box at the start", await pg.locator(".rdTip").count() == 0)
        check("training story: 6 questions, words in questions tappable", await pg.locator(".rq").count() == 6 and await pg.locator(".rqQ .tw").count() > 10)
        await pg.locator(".rqQ .tw", has_text="langweilig").click(); await pg.wait_for_timeout(500)
        check("tap 'langweilig' in a question → boring", "boring" in await pg.locator(".sheet").inner_text())
        await pg.screenshot(path=str(SHOTS / "r11_train_tap.png"))
        await pg.evaluate("closeSheet()"); await pg.wait_for_timeout(200)
        await pg.evaluate("rdAns(2, 0)"); await pg.wait_for_timeout(150)
        await pg.locator(".rq").nth(2).scroll_into_view_if_needed(); await pg.screenshot(path=str(SHOTS / "r12_train_answer.png"))
        for qi in range(6):
            await pg.evaluate(f"rdAns({qi}, RD[cur().id].q[{qi}][2])"); await pg.wait_for_timeout(60)
        x0 = await pg.evaluate("xpTotal()")
        await pg.locator(".rdEnd .btn").click(); await pg.wait_for_timeout(300)
        check("training story: 6/6 gives 80 points", await pg.evaluate("xpTotal()") - x0 == 80)
        await pg.evaluate("go('reading')"); await pg.wait_for_timeout(300)
        await pg.locator(".rdItem", has_text="Die Mittagskarte").scroll_into_view_if_needed(); await pg.screenshot(path=str(SHOTS / "r13_list_train.png"))
        check("no JS errors", not errs); errs and print(errs[:3])
        await b.close()
    print("FAILED:", fails) if fails else print("ALL PASSED")
    if fails:
        raise SystemExit(1)

asyncio.run(main())
