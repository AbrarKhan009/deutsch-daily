#!/usr/bin/env python3
"""Quiz answers all look the same, whatever words they contain, and explanations end with one full stop (content v50).
Before, the words of an answer became style names: "Thank you" was gold (.you), "Dear Sir or Madam" had lines (.or), "der Toast" was invisible.
Another build can be checked with: python tests/test_options.py docs/app/index.html"""
import asyncio
import pathlib
import re
import sys

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / (sys.argv[1] if len(sys.argv) > 1 else "build/index.html")
STYLES = sorted(set(re.findall(r"\.([a-zA-Z][\w-]*)", (ROOT / "web" / "app.css").read_text(encoding="utf-8"))))
# every answer text with a style name in it, four at a time: each must look like a normal answer
LOOK = """async names => { const S = new Set(names), T = new Set(), bad = []; WORDS.forEach(w => { T.add(w.en); T.add(label(w)); T.add(w.de); });
  Object.values(LESSONS).forEach(l => l.quiz.forEach(q => q.options.forEach(o => T.add(o)))); Object.values(TRICK).forEach(t => (t.q || []).forEach(q => (q.o || []).forEach(o => T.add(o))));
  const hit = [...T].filter(t => !/^(der|die|das)$/.test(t) && t.toLowerCase().split(/\\s+/).some(x => S.has(x)));
  const P = ['position','display','fontSize','fontWeight','paddingTop','paddingLeft','backgroundColor','color','opacity','borderTopColor','borderRadius','textAlign','transform','boxShadow','width','marginTop'];
  const look = e => { const c = getComputedStyle(e), b = getComputedStyle(e, '::before'); return P.map(k => k + ':' + c[k]).join(';') + ';before:' + b.content; };
  startQuiz('meaning');
  for (let i = 0; i < hit.length; i += 3) { const o = ['Zzzz', ...hit.slice(i, i + 3)];
    QZ.i = 0; QZ.answered = false; QZ.qs = [{key: 'x', kind: 'mc', sub: 'x', q: 'x', options: o, a: 'Zzzz', explain: 'x'}]; render();
    const E = [...document.querySelectorAll('.opt')], normal = look(E[0]);
    E.forEach((e, k) => { if (look(e) !== normal || e.offsetHeight < 44) bad.push(o[k]); }); }
  return {n: hit.length, bad}; }"""
STOPS = """() => { const bad = []; let n = 0; S().qlen = 400;   // real quizzes with every phrase of the app
  for (let round = 0; round < 3; round++) { startQuiz('cat', 'phrases'); const all = QZ.qs;
    for (const q of all) { QZ.i = 0; QZ.answered = false; QZ.qs = [q]; render(); answer(q.options.indexOf(q.a)); const t = document.querySelector('.why').textContent.trim(); n++;
      if (/(^|[^.])[.!?…]\\.$/.test(t) || !/[.!?…]”?$/.test(t)) bad.push(t); } } return {n, bad}; }"""
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        for dark in (False, True):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}, color_scheme="dark" if dark else "light")
            await ctx.add_init_script("window.__noWelcome=1;window.__noFun=1;if(!localStorage.dd_state_v1)localStorage.setItem('dd_state_v1',JSON.stringify({settings:{timer:false,sound:false}}))")
            pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e, errs=errs: errs.append(str(e))); await pg.goto(PAGE.as_uri()); await pg.wait_for_timeout(300)
            await pg.add_style_tag(content=".opt{transition:none!important;animation:none!important}")
            r = await pg.evaluate(LOOK, STYLES); print("  odd:", len(r["bad"]), r["bad"][:12])
            check(f"{'dark' if dark else 'light'}: {r['n']} answers with a style name in them all look like the others", r["n"] > 250 and not r["bad"])
            if dark: await ctx.close(); continue
            r = await pg.evaluate(STOPS); check(f"{r['n']} phrases: the explanation ends with one sign, not two {r['bad'][:3]}", r["n"] > 200 and not r["bad"])
            await pg.evaluate("startQuiz('article')"); check("article answers keep their colours", await pg.evaluate("['der','die','das'].every((a,i)=>document.querySelectorAll('.artOpts .opt')[i].classList.contains('o-'+a))"))
            check(f"no errors {errs[:2]}", not errs); await ctx.close()
        await b.close()
    print("\n" + ("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails))); raise SystemExit(1 if fails else 0)
asyncio.run(main())
