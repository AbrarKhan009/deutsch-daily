#!/usr/bin/env python3
"""Exam preparation test: structure, word coverage of the texts, and the main flows."""
import asyncio
import functools
import http.server
import pathlib
import threading

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8771), functools.partial(Q, directory=str(ROOT / "build")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
STRUCT = """() => { const bad = [];
  for (const lv of EX_LV) { const E = EXAM[lv];
    if (!E.info || E.info.length !== 4 || !E.pass || !/^https:\\/\\/www\\.goethe\\.de\\//.test(E.link)) bad.push(lv + " info");
    for (const k of ["lesen","hoeren"]) for (const s of E[k]) for (const it of s.items) { if (k === "hoeren" && !it.audio) bad.push(s.id + " no audio");
      for (const q of it.q) if (!(q[1].length >= 2 && q[2] >= 0 && q[2] < q[1].length && q[3])) bad.push(s.id + " q " + q[0]); }
    for (const s of E.schreiben) if (s.fields ? !s.fields.every(f => f[0] && f[1]) : !(s.model && s.modelEn && s.points && s.check && s.words)) bad.push(s.id);
    for (const s of E.sprechen) if (!s.cards.every(c => c.length === 3 && c[0] && c[1] && c[2])) bad.push(s.id); }
  const ids = EX_LV.flatMap(exAll); if (new Set(ids).size !== ids.length) bad.push("duplicate ids");
  return {bad, n: ids.length}; }"""
COV = """async () => { const miss = {}; let total = 0; const texts = [];
  for (const lv of EX_LV) { const E = EXAM[lv];
    for (const k of ["lesen","hoeren"]) for (const s of E[k]) for (const it of s.items) { if (it.text) texts.push(it.text); if (it.audio) texts.push(it.audio); }
    for (const s of E.schreiben) { texts.push(s.task); if (s.model) texts.push(s.model); (s.points || []).forEach(p => texts.push(p)); }
    for (const s of E.sprechen) s.cards.forEach(c => texts.push(c[1])); }
  for (const t of texts) for (const m of t.matchAll(RD_TOKEN)) { const w = m[0]; if (/^\\d+$/.test(w)) continue; total++;
    if (READING_COMMON[w] || READING_COMMON[w.toLowerCase()] || READING_NAMES[w] || rdApp(w).length || (await rdDict(w)).length) continue;
    miss[w] = (miss[w] || 0) + 1; }
  return {total, miss}; }"""
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)).new_page(); await pg.add_init_script("window.__noWelcome = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8771/index.html")
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light'}}))")
        await pg.reload()
        # capture speech at the browser API, the app's own code stays untouched
        await pg.evaluate("window.__spoken=[]; speechSynthesis.speak = u => { __spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 0); }; 0")
        st = await pg.evaluate(STRUCT); print("exercises:", st["n"]); check("structure ok " + str(st["bad"]), not st["bad"])
        cov = await pg.evaluate(COV); print("words:", cov["total"], "without meaning:", cov["miss"])
        check("every word in exam texts has a meaning", not cov["miss"])
        check("Home shows exam tile", await pg.locator(".tile55[aria-label=\"Exam prep\"]").count() == 1)
        await pg.locator(".tile55[aria-label=\"Exam prep\"]").click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "e1_hub_a1.png"))
        await pg.locator(".seg button", has_text="B1").click(); await pg.wait_for_timeout(200)
        check("level switch to B1 remembered", await pg.evaluate("S().examLv") == "B1" and "Goethe-Zertifikat B1" in await pg.locator(".exInfo").inner_text())
        await pg.screenshot(path=str(SHOTS / "e2_hub_b1.png"))
        # Lesen set: answer all correctly
        await pg.evaluate("go('exset',{lv:'A2',id:'a2-l4'})"); await pg.wait_for_timeout(300)
        n = await pg.evaluate("EXAM.A2.lesen.find(s=>s.id==='a2-l4').items[0].q.length")
        for qi in range(n): await pg.evaluate(f"exAns('0-{qi}', EXAM.A2.lesen.find(s=>s.id==='a2-l4').items[0].q[{qi}][2])")
        await pg.wait_for_timeout(200)
        check("score 4/4 shown", "4 / 4 richtig" in await pg.locator(".rdEnd").inner_text())
        await pg.screenshot(path=str(SHOTS / "e3_lesen.png"), full_page=False)
        x0 = await pg.evaluate("xpTotal()"); await pg.locator(".rdEnd .btn.gold").click(); await pg.wait_for_timeout(200)
        check("finish gives 60 points", await pg.evaluate("xpTotal()") - x0 == 60 and await pg.evaluate("ST.exam['a2-l4'].score") == 4)
        # Hören: play + transcript appears after answering
        await pg.evaluate("go('exset',{lv:'A1',id:'a1-h2'})"); await pg.wait_for_timeout(300)
        await pg.locator(".exAudio .btn").first.click(); await pg.wait_for_timeout(100)
        check("play reads the text aloud", "Sara" in " ".join(await pg.evaluate("window.__spoken")))
        check("transcript hidden before answering", await pg.locator(".exScript").count() == 0)
        await pg.evaluate("exAns('0-0',1); exAns('0-1',1)"); await pg.wait_for_timeout(200)
        check("transcript shown after answering", await pg.locator(".exScript").count() == 1)
        await pg.screenshot(path=str(SHOTS / "e4_hoeren.png"))
        # Schreiben: form
        await pg.evaluate("go('exwrite',{lv:'A1',id:'a1-s1'})"); await pg.wait_for_timeout(300)
        vals = ["Silva", "Ana", "Brasilien", "verheiratet", "zwei", "am Abend", "Karte"]
        inputs = pg.locator(".exField input")
        for i, v in enumerate(vals): await inputs.nth(i).fill(v)
        await pg.locator("button", has_text="Check answers").click(); await pg.wait_for_timeout(200)
        check("form 7/7", "7 / 7 richtig" in await pg.locator(".rdEnd").inner_text())
        await pg.screenshot(path=str(SHOTS / "e5_form.png"))
        # Schreiben: email
        await pg.evaluate("go('exwrite',{lv:'B1',id:'b1-s2'})"); await pg.wait_for_timeout(300)
        await pg.fill(".exArea", "Ich finde Homeoffice gut, weil ich keine Zeit im Zug verliere.")
        await pg.wait_for_timeout(1000)
        check("word count updates", (await pg.locator("#exWc").inner_text()).startswith("11 words"))
        check("text saved", "Homeoffice" in await pg.evaluate("JSON.parse(localStorage.getItem('dd_state_v1')).exText['b1-s2']"))
        await pg.locator("button", has_text="model answer").click(); await pg.wait_for_timeout(200)
        await pg.screenshot(path=str(SHOTS / "e6_write.png"))
        x0 = await pg.evaluate("xpTotal()"); await pg.locator("button", has_text="I've finished").click(); await pg.wait_for_timeout(200)
        check("writing gives 30 points", await pg.evaluate("xpTotal()") - x0 == 30)
        # Sprechen
        await pg.evaluate("go('exspeak',{lv:'B1',id:'b1-p2'})"); await pg.wait_for_timeout(300)
        await pg.locator(".exCard .btn").first.click(); await pg.wait_for_timeout(200)
        check("example shown", await pg.locator(".exSample").count() == 1)
        await pg.screenshot(path=str(SHOTS / "e7_speak.png"))
        await pg.evaluate("closeSheet && closeSheet(); go('exam')"); await pg.wait_for_timeout(200)
        check("done marks on hub", await pg.locator(".rdDone").count() >= 2)
        check("progress is in cloud data", "a2-l4" in await pg.evaluate("SES={uid:'t',name:'T',email:'t@x.de'}; const d=summary().data; SES=null; d"))
        check("cloud merge brings exam progress", await pg.evaluate("mergeCloud({exam:{'b1-l1':{score:4,total:4,at:1}}}); !!ST.exam['b1-l1']"))
        check("no JS errors", not errs); errs and print(errs[:3])
        await b.close()
    print("FAILED:", fails) if fails else print("ALL PASSED")
    if fails:
        raise SystemExit(1)

asyncio.run(main())
