#!/usr/bin/env python3
"""Every main screen at 10 screen sizes (small phone … tablet, sideways): nothing wider than the screen or cut off,
and tablets get the wider layout and bigger text (content v46)."""
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; URL = (ROOT / "build" / "index.html").as_uri()
OUT = ROOT / "shots" / "sizes"; OUT.mkdir(parents=True, exist_ok=True)
SIZES = [(320, 568), (360, 640), (393, 852), (412, 915), (600, 960), (768, 1024), (1024, 1366), (1280, 800), (640, 360), (915, 412)]
SCREENS = {
 "home": "[{s:'home',tab:'learn'}]", "quiztab": "[{s:'home',tab:'quiz'}]", "saved": "[{s:'home',tab:'saved'}]",
 "words": "[{s:'words'}]", "category": "[{s:'words'},{s:'category',id:CATEGORIES[0].id}]", "today": "[{s:'today'}]",
 "grammar": "[{s:'grammar'}]", "group": "[{s:'group',id:GRAMMAR_GROUPS[0].id}]", "lesson": "[{s:'lesson',id:Object.keys(LESSONS)[0]}]",
 "settings": "[{s:'settings'}]", "leaderboard": "[{s:'leaderboard'}]", "badges": "[{s:'badges'}]", "dict": "[{s:'dict',q:'Haus'}]",
 "reading": "[{s:'reading'}]", "story": "[{s:'story',id:READING[0].id}]", "exam": "[{s:'exam'}]",
 "exset": "[{s:'exset',lv:'A1',id:EXAM.A1.lesen[0].id}]", "exwrite": "[{s:'exwrite',lv:'A1',id:EXAM.A1.schreiben[0].id}]",
 "exspeak": "[{s:'exspeak',lv:'A1',id:EXAM.A1.sprechen[0].id}]",
 "tricks": "[{s:'tricks'}]", "tgroup": "[{s:'tgroup',id:TRICK_GROUPS[0].id}]", "trick": "[{s:'trick',id:Object.keys(TRICK)[0]}]",
}
QUIZZES = {"quiz_art": "startQuiz('article')", "quiz_mixed": "startQuiz('mixed')", "quiz_pic": "startQuiz('pics')", "quiz_lesson": "startQuiz('lesson', Object.keys(LESSONS)[0])"}
CHECK = """() => { const W = innerWidth, bad = [];
  if (document.documentElement.scrollWidth > W + 1) bad.push('page scrolls sideways: ' + document.documentElement.scrollWidth);
  for (const e of document.querySelectorAll('body *')){ const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    let p = e.parentElement, clipped = false; while (p){ const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden'){ clipped = true; break; } p = p.parentElement; }
    if (!clipped && (r.right > W + 1 || r.left < -1)) bad.push('outside: ' + e.tagName.toLowerCase() + '.' + [...e.classList].join('.') + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
    if ((cs.overflow === 'hidden' || cs.overflowX === 'hidden') && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 2 && e.children.length === 0 && e.textContent.trim())
      bad.push('text cut: ' + e.tagName.toLowerCase() + '.' + [...e.classList].join('.') + ' "' + e.textContent.trim().slice(0, 30) + '"'); }
  const app = document.getElementById('app').getBoundingClientRect();
  return {bad: [...new Set(bad)].slice(0, 12), appW: Math.round(app.width), font: getComputedStyle(document.documentElement).fontSize}; }"""
async def main():
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        for w, h in SIZES:
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
            await ctx.add_init_script("window.__noWelcome=1;window.__noFun=1;window.__csp=[];document.addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))")
            pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(300)
            await pg.evaluate("WORDS.slice(0, 30).forEach(w => ST.learned[w.id] = Date.now()); save()")
            for name, st in list(SCREENS.items()) + list(QUIZZES.items()):
                if name.startswith("quiz_"): await pg.evaluate("STACK=[{s:'home',tab:'quiz'}];" + st)
                else: await pg.evaluate(f"STACK={st};render(true)")
                await pg.wait_for_timeout(150)
                r = await pg.evaluate(CHECK)
                if r["bad"]: res[f"{w}x{h} {name}"] = r["bad"]
                if name in ("home", "quiz_art", "category", "settings", "story") and (w, h) in [(320, 568), (768, 1024), (1280, 800), (915, 412)]:
                    await pg.screenshot(path=str(OUT / f"{w}x{h}_{name}.png"))
            if errs: res[f"{w}x{h} errors"] = errs[:3]
            csp = await pg.evaluate("__csp")
            if csp: res[f"{w}x{h} security policy"] = csp[:3]
            await pg.evaluate("STACK=[{s:'home',tab:'learn'}];render(true)"); m = await pg.evaluate(CHECK)
            want = {(320, 568): (320, "15.04px"), (393, 852): (393, "16px"), (768, 1024): (720, "17.92px"), (1024, 1366): (860, "19.52px"), (1280, 800): (860, "19.52px"), (915, 412): (720, "16px")}.get((w, h))
            if want and (m["appW"], m["font"]) != want: res[f"{w}x{h} layout"] = [f"width {m['appW']} text {m['font']}, expected {want}"]
            await ctx.close()
        await b.close()
    for k, v in res.items(): print("✗", k, "→", "; ".join(v))
    print("checked", len(SIZES), "sizes x", len(SCREENS) + len(QUIZZES), "screens")
    print("\n" + ("ALL PASSED" if not res else "FAILED: %d problems" % len(res))); raise SystemExit(1 if res else 0)
asyncio.run(main())
