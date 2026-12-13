#!/usr/bin/env python3
"""Headless test: generate every quiz type many times and check for broken questions or JS errors.
Usage: python3 tests/test_app.py   (needs playwright + Chrome)"""
import asyncio
import pathlib

from playwright.async_api import async_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / "build" / "index.html").as_uri()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width":393,"height":852})).new_page(); await pg.add_init_script("window.__noWelcome = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        res = await pg.evaluate("""() => { const probs = [];
          const runs = [['article'],['vocab'],['meaning'],['opp'],['gap'],['conj'],['mixed'],['pics'],['picword'],['wordpic'],['piclisten']];
          GRAMMAR_GROUPS.forEach(g => runs.push(['group', g.id]));
          Object.keys(LESSONS).forEach(id => runs.push(['lesson', id]));
          CATEGORIES.forEach(c => runs.push(['cat', c.id]));
          for (let r = 0; r < 40; r++) for (const [t, id] of runs){ startQuiz(t, id);
            if (!QZ || !QZ.qs.length){ probs.push('empty ' + t + ' ' + id); continue; }
            for (const q of QZ.qs){
              if (!q.options.includes(q.a)) probs.push(t + ': answer missing ' + q.q);
              if (new Set(q.options).size !== q.options.length) probs.push(t + ': duplicate options ' + q.q);
              if (q.options.length < 3) probs.push(t + ': fewer than 3 options ' + q.q);
              if (!q.explain) probs.push(t + ': no explanation ' + q.q);
              if (!q.full) probs.push(t + ': no full sentence ' + q.q);
              if (q.kind === 'mc' && !q.lesson && t !== 'conj'){ const ws = q.options.map(o => WORDS.find(w => w.en === o)).filter(Boolean);
                for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) if (sameMeaning(ws[i].en, ws[j].en)) probs.push('same meaning ' + ws[i].en + ' / ' + ws[j].en); }
            } STACK = [{s:'home', tab:'learn'}]; }
          Object.keys(LESSONS).forEach(id => go('lesson', {id}));
          CATEGORIES.forEach(c => go('category', {id:c.id}));
          ['words','grammar','quizhub','settings','bookmarks','learned'].forEach(s => go(s));
          return [runs.length, [...new Set(probs)].slice(0, 30)]; }""")
        print("quiz sets tested:", res[0], "problems:", res[1] or "none")
        print("errors:", errs or "none"); await b.close()
        raise SystemExit(1 if (res[1] or errs) else 0)
asyncio.run(main())
