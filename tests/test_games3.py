#!/usr/bin/env python3
"""Den oder dem? (Dativ and Akkusativ in eight stations): grammar of every sentence, rounds, playing, wrong answers, small screens. The parts run side by side."""
import asyncio
import json
import pathlib
import re

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; URL = (ROOT / "build" / "index.html").as_uri(); SHOTS = ROOT / "shots"; SHOTS.mkdir(exist_ok=True)
APP = """window.__said=[];window.__noWelcome=1;window.__noFun=1;window.__csp=[];document.addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective));
window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.6.0',versionCode:10})},checkUpdates(){},reloadApp(){},openUrl(){},dictLoad(){return ''},speak(t){__said.push(t)}};"""
# written here on purpose, not taken from the game: the endings of German and which case a word takes
ARTICLE = {"A": {"der": "den", "die": "die", "das": "das", "pl": "die"}, "D": {"der": "dem", "die": "der", "das": "dem", "pl": "den"}}
DATIV = set("mit nach aus zu von bei seit gegenüber helfen danken gefallen gehören antworten gratulieren schmecken folgen zuhören passen".split()) | {"stehen (to suit)", "Wo?", "Wem?", "schenken (Wem?)", "kochen (Wem?)", "Wie geht es …?", "Es geht …"}
AKKUSATIV = set("für ohne durch gegen um sehen haben kaufen brauchen suchen hören kennen besuchen fragen anrufen nehmen abholen lesen trinken essen zumachen bezahlen reparieren finden tragen verstehen möchten mitnehmen verbinden".split()) | {"es gibt", "Wohin?", "Wen?"}
PRONOUN = {"ich": ("mich", "mir"), "du": ("dich", "dir"), "er": ("ihn", "ihm"), "sie": ("sie", "ihr"), "Sie": ("Sie", "Ihnen"), "pl": ("sie", "ihnen")}
PLURAL = {"Blumen", "Kinder", "Eltern", "Großeltern"}
STATIONS = ["den", "dem", "korb", "gift", "wo", "mir", "mein"]


async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(state=None, w=393, h=852):
            ctx = await b.new_context(viewport={"width": w, "height": h}); await ctx.add_init_script(APP)
            if state is not None: await ctx.add_init_script("if(!localStorage.dd_state_v1)localStorage.setItem('dd_state_v1'," + json.dumps(json.dumps(state)) + ")")
            pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(350); await ctx.set_offline(True); return pg, errs
        async def until(pg, expr, ms=4000):
            for _ in range(ms // 50):
                if await pg.evaluate(expr): return True
                await pg.wait_for_timeout(50)
            return False
        async def clean(pg, errs, name): check(f"{name}: no errors {errs}", not errs and not await pg.evaluate("__csp.length")); await pg.context.close()
        x = "RUNDE.qs[RUNDE.i]"
        right = f"(()=>{{const x={x};for(const r of x.right.split('|'))roundPick(x.choices.findIndex(c=>c.id===r))}})()"
        wrong = f"(()=>{{const x={x},r=x.right.split('|');if(x.gaps){{roundPick(x.choices.findIndex(c=>c.id===r[1]));roundPick(x.choices.findIndex(c=>c.id===r[0]))}}else roundPick(x.choices.findIndex(c=>c.id!==x.right))}})()"

        async def grammar():
            pg, errs = await phone(); J = pg.evaluate
            qs = await J("""caseAll().map(q=>{const w=q.wrong();return {id:q.id,right:q.right,ids:q.choices.map(c=>c.id),after:q.after,line:q.line,w,ask:q.ask([],false),why:q.why(null)}})""")
            count = {s: sum(q["id"].startswith(s + "-") for q in qs) for s in STATIONS}; check(f"questions per station {count}", count == {"den": 26, "dem": 26, "korb": 40, "gift": 252, "wo": 26, "mir": 26, "mein": 24} and len({q["id"] for q in qs}) == len(qs))
            bad = [q["id"] for q in qs if any(r not in q["ids"] for r in q["right"].split("|")) or len(set(q["ids"])) != len(q["ids"]) or "___" in q["after"] or "*" in q["after"] or "undefined" in q["ask"] + q["why"] or q["w"]["a"] not in q["w"]["options"] or len(set(q["w"]["options"])) != len(q["w"]["options"]) or q["w"]["full"] != q["after"] or not q["line"]["en"] or not re.search(r"[.!?]$", q["after"]) or not q["after"][0].isupper()]
            check(f"every question: right answer offered, no answer twice, complete sentence {bad[:5]}", not bad)
            art = await J("Object.fromEntries(Object.values(W).filter(w=>w.type==='n').map(w=>[w.de,w.art]))"); wrong_art, wrong_end, unknown = [], [], set()
            for q in qs:
                st = q["id"].split("-")[0]; trig = q["line"]["en"].split(" + ")[0]; case = "D" if trig in DATIV else "A" if trig in AKKUSATIV else None
                if st == "gift":
                    who, what = q["w"]["hint"].split(" · "); d, a = q["right"].split("|")
                    if d != ARTICLE["D"][who.split()[0]] or a != ARTICLE["A"][what.split()[0]] or f" {d} {who.split()[1]} {a} {what.split()[1]}." not in q["after"]: wrong_end.append(q["after"])
                    for n in (who, what):
                        if n.split()[1] in art and art[n.split()[1]] != n.split()[0]: wrong_art.append(n)
                    continue
                if case is None: unknown.add(trig); continue
                if ("Dativ" if case == "D" else "Akkusativ") not in q["line"]["en"]: wrong_end.append(q["line"]["en"])
                if st == "korb":
                    if q["right"] != case: wrong_end.append(q["after"])
                    continue
                base = q["w"]["hint"].removesuffix(" → ?"); first = base.split()[0]; noun = base.split()[1] if " " in base else ""
                if st in ("den", "dem", "wo"):
                    g = "pl" if noun in PLURAL else first
                    if g != "pl" and noun in art and art[noun] != first: wrong_art.append(base)
                    if q["right"] != ARTICLE[case][g]: wrong_end.append(q["after"])
                elif st == "mir":
                    key = "pl" if re.search(r"Kinder|Eltern", base) else first
                    if q["right"] != PRONOUN[key][case == "D"]: wrong_end.append(q["after"])
                else:   # ein, mein, kein: the ending follows the article
                    stem = first[:-1] if first.endswith("e") else first; plural = noun in PLURAL; g = "pl" if plural else "die" if first.endswith("e") else art.get(noun, "das" if noun == "Auto" else "der")
                    end = {"den": "en", "die": "e", "das": "", "dem": "em", "der": "er"}[ARTICLE[case][g]] if not (plural and case == "D") else "en"
                    if q["right"] != stem + end: wrong_end.append(q["after"])
            check(f"every answer has the right case and ending {wrong_end[:4]}", not wrong_end); check(f"articles agree with the word list {wrong_art[:4]}", not wrong_art); check(f"every trigger word is known to this test {unknown}", not unknown)
            pairs = [q for q in qs if q["id"].startswith("wo-")]; check("Wo? and Wohin?: 13 pairs with the same noun", all(pairs[i]["w"]["hint"] == pairs[i + 1]["w"]["hint"] and "Wohin?" in pairs[i]["line"]["en"] and "Wo? " in pairs[i + 1]["line"]["en"] for i in range(0, 26, 2)))
            r = await J("""(()=>{const bad=[],kinds=new Set();for(let k=0;k<60;k++)for(const s of ['den','dem','korb','gift','wo','mir','mein','mix']){const q=roundMake('fall',s),n=(f)=>q.filter(f).length,cs=q.map(x=>x.line.en.includes('Dativ')?'D':'A').join('');
              if(q.length!==10||new Set(q.map(x=>x.id)).size!==10)bad.push(s+' length');if(s!=='mix'&&n(x=>!x.id.startsWith(s+'-')))bad.push(s+' foreign');
              const most=Math.max(...Object.values(q.reduce((o,x)=>(o[x.right]=(o[x.right]||0)+1,o),{})));if(['den','dem','gift'].includes(s)&&most>4)bad.push(s+' always the same answer');if(['korb','wo','mir','mein'].includes(s)&&cs.replace(/A/g,'').length!==5)bad.push(s+' '+cs);
              if(s==='wo'&&new Set(q.map(x=>x.id.slice(3)>>1)).size!==10)bad.push('both of a pair');
              if(s==='mix'){const m=['den','dem','korb','gift','wo','mir','mein'].map(t=>n(x=>x.id.startsWith(t+'-'))).join('');if(m!=='1122211')bad.push('mix '+m);if(n(x=>x.tip))bad.push('mix shows help')}else if(s!=='korb'&&n(x=>!x.tip))bad.push(s+' without a rule')}return [...new Set(bad)]})()""")
            check(f"480 rounds: ten different questions, both cases in balance, the exam has all seven kinds and no help {r[:4]}", not r); await clean(pg, errs, "grammar")

        async def play():
            pg, errs = await phone(); J = pg.evaluate
            await pg.locator(".tile55", has_text="Games").click(); await pg.locator(".gmTile", has_text="Den oder dem?").click(); await pg.wait_for_timeout(100)
            check("eight stations and two lessons", await pg.locator(".rdItem").count() == 10 and await pg.locator(".fcTable").count() == 1)
            await pg.locator(".rdItem", has_text="Grammar lesson").first.click(); check("a lesson opens, Back returns", await J("cur().s==='lesson'&&cur().id==='akkusativ'") and await J("(appBack(),cur().s)") == "faelle")
            await pg.locator(".rdItem", has_text="Wen oder was?").click(); await pg.wait_for_timeout(120); check("station 1: a sentence with one gap, five articles, the basic form", await pg.locator(".fcSlot").count() == 1 and await pg.locator(".fcGrid .tile").count() == 5 and "→ ?" in await pg.locator(".fcFrom").inner_text())
            await pg.locator("text=💡 Table").click(); await pg.wait_for_timeout(300); check("the table opens during the game", await pg.locator(".sheet .fcTable").count() == 2); await pg.locator("text=Back to the game").click(); await pg.wait_for_timeout(300)
            a = await J(x + ".right"); await pg.locator(".fcGrid .tile", has_text=re.compile(f"^{a}$")).click(); await pg.wait_for_timeout(500); t = await pg.locator(".glCard").inner_text()
            check(f"right article: a point, the rule, the whole sentence read aloud {t[:60]!r}", await J("RUNDE.score===1&&RUNDE.stars===5") and "Richtig" in t and "Akkusativ" in t and (await J("__said"))[-1] == await J(x + ".after") and "✓" in await pg.locator(".fcSlot").inner_text())
            await J("roundNext()"); await J(wrong); check("wrong article: crossed out with the right one next to it, a star less", await pg.locator(".fcOut").count() == 1 and await J("RUNDE.stars===4&&ST.wrong.length===1") and await J(x + ".right") in await pg.locator(".fcSlot").inner_text())
            await J("render()"); check("the page being drawn again (sync) keeps it", await pg.locator(".fcOut").count() == 1 and await pg.locator(".glCard").count() == 1)
            await J("appBack()"); await pg.wait_for_timeout(300); check("Back asks first", await pg.locator(".sheet:has-text('Leave the game?')").count() == 1); await J("closeSheet()"); await pg.wait_for_timeout(250)
            await J(f"(()=>{{roundNext();while(RUNDE&&RUNDE.phase==='play'){{{right};roundNext()}}}})()"); await pg.wait_for_timeout(150); t = await pg.locator(".gmEnd").inner_text()
            check("end: 9 of 10, 18 points, the missed sentence with its rule", "of 10 right" in t and "+18 points" in t and "+ Akkusativ" in t and await pg.locator(".gmList .mini").count() == 1 and await J("JSON.parse(localStorage.dd_state_v1).games.best['fall-den']===9"))
            await pg.locator("text=Play again").click(); await pg.wait_for_timeout(150); check("Play again: the same station, the missed sentence comes back", await J("cur().s==='fall'&&RUNDE.lv==='den'&&RUNDE.i===0&&RUNDE.qs.some(q=>'fa:'+q.id===ST.wrong[0].key)")); await J("leaveGame()"); check("leaving goes back to the stations, the best result is shown", await J("cur().s") == "faelle" and "9/10" in await pg.locator(".rdItem", has_text="Wen oder was?").inner_text())
            await J("startQuiz('wrong')"); await pg.wait_for_timeout(150); check("the wrong answer is a question with a gap in the quiz", "___" in await pg.locator(".qq").inner_text() and await pg.locator(".opts .opt").count() == 4); await J("answer(QZ.qs[0].options.indexOf(QZ.qs[0].a))"); check("…and can be solved", await J("QZ.score===1&&ST.wrong.length===0")); await clean(pg, errs, "station 1")

        async def two():
            pg, errs = await phone(); J = pg.evaluate
            await J("go('faelle')"); await J("roundOpen('fall','gift')"); await pg.wait_for_timeout(120); r = (await J(x + ".right")).split("|")
            tile = lambda a: pg.locator(".fcGrid .tile", has_text=re.compile(f"^{a}$"))
            await tile(r[0]).click(); check("presents: the first article goes into the first gap, nothing is decided yet", await pg.locator(".fcSlot.full").inner_text() == r[0] and await pg.locator(".glCard").count() == 0 and await tile(r[0]).is_disabled())
            await J("render()"); check("the page being drawn again keeps the first article", await pg.locator(".fcSlot.full").count() == 1); await pg.locator(".fcSlot.full").click(); check("a tap takes it out again", await pg.locator(".fcSlot.full").count() == 0 and await pg.locator(".tile.used").count() == 0)
            await tile(r[0]).click(); await tile(r[1]).click(); await pg.wait_for_timeout(100); t = await pg.locator(".glCard").inner_text(); check(f"both right: a point, Wem? and Was? explained {t[:60]!r}", await J("RUNDE.score") == 1 and "Dativ" in t and "Akkusativ" in t)
            await J("roundNext()"); await J(wrong); check("both articles in the wrong place: one star less, both corrected", await J("RUNDE.stars") == 4 and await pg.locator(".fcOut").count() == 2); check("the wrong answer keeps both gaps", await J("ST.wrong[0].a.includes(' … ')&&ST.wrong[0].options.length===4")); await J("leaveGame()"); await pg.wait_for_timeout(120)
            await J("roundOpen('fall','korb')"); check("baskets: a word and two baskets, still empty", await pg.locator(".fcBasket").count() == 2 and await pg.locator(".fcIn i").count() == 0)
            word = await pg.locator(".fcWord").inner_text(); await pg.locator(".fcBasket").nth(await J(f"{x}.choices.findIndex(c=>c.id!=={x}.right)")).click(); await pg.wait_for_timeout(100); own = pg.locator(".fcBasket").nth(await J(f"{x}.choices.findIndex(c=>c.id==={x}.right)"))
            check(f"wrong basket: {word} lies in the right one", await J("RUNDE.stars") == 4 and word in await own.locator(".fcIn").inner_text() and await pg.locator(".fcIn i").count() == 1)
            await J(f"(()=>{{roundNext();for(let k=0;k<8;k++){{{right};roundNext()}}}})()"); check("the baskets fill up during the round", await pg.locator(".fcIn i").count() == 9); await J("leaveGame()"); await pg.wait_for_timeout(120)
            await J("roundOpen('fall','mix')"); check("the exam shows no rules and no table", await pg.locator(".fcTip").count() == 0); await J(f"(()=>{{while(RUNDE&&RUNDE.phase==='play'){{{right};roundNext()}}}})()"); await pg.wait_for_timeout(150); t = await pg.locator(".gmEnd").inner_text()
            check("exam without a mistake: 30 points and a cup", "Fall-Profi" in t and "+30 points" in t and await J("ST.games.best['fall-mix']") == 10); await J("STACK.pop()")
            check("unknown stations don't open", await J("(roundOpen('fall','x'),roundOpen('uhr','easy'),roundOpen('nix','den'),cur().s)") != "fall"); check("the results are synced", await J("(gamesMerge({best:{'fall-wo':7,'fall-evil99':3}}),ST.games.best['fall-wo']===7&&!('fall-evil99' in ST.games.best))")); await clean(pg, errs, "two gaps, baskets, exam")

        async def layout(w, h, dark):
            pg, errs = await phone({"settings": {"theme": "dark" if dark else "light", "text": "large"}}, w, h); J = pg.evaluate; bad = []; name = f"{w}{'d' if dark else 'l'}"
            async def look(what, shot=False):
                r = await J("""(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('scrolls sideways '+document.documentElement.scrollWidth);
                  for(const e of document.querySelectorAll('#app button,.fcSlot,.fcSay,.fcWord,.fcBox,.fcTable,.fcIn i,.sheet .fcTable')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.left<-1||r.right>innerWidth+1)o.push('outside: '+e.textContent.slice(0,30));if(e.scrollWidth>e.clientWidth+2&&!['SPAN','I'].includes(e.tagName))o.push('cut: '+e.textContent.slice(0,30));
                    if(e.tagName==='BUTTON'&&!e.matches('.iconBtn')&&(r.height<43||r.width<43))o.push('small: '+e.textContent.slice(0,20)+' '+Math.round(r.width)+'x'+Math.round(r.height))}return o})()""")
                bad.extend(f"{what}: {y}" for y in r)
                if shot: await pg.screenshot(path=str(SHOTS / f"g3_{what}_{name}.png"))
            await J("go('faelle')"); await look("list", True); await J("caseTable()"); await pg.wait_for_timeout(300); await look("table", True); await J("closeSheet()"); await pg.wait_for_timeout(250)
            for st in STATIONS:
                await J(f"roundOpen('fall','{st}')")
                for k in range(3):   # the longest sentences
                    await pg.wait_for_timeout(200)   # a new smooth scroll is dropped while the last one is still running
                    await J(f"(()=>{{const l=caseAll().filter(q=>q.id.startsWith('{st}-')).sort((a,b)=>b.after.length-a.after.length);RUNDE.i=9;RUNDE.qs=[...l.slice(20,29),l[{k}]];while(RUNDE.qs.length<10)RUNDE.qs.unshift(l[5]);RUNDE.pick=null;RUNDE.part=[];RUNDE.stars=5;render()}})()"); await look(st, k == 0)
                    await J(wrong); check(f"{name}: the Next button is visible ({st} {k + 1})", await until(pg, "(()=>{const r=document.querySelector('.glCard .btn').getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0})()")); await look(st + "_wrong", k == 0)
                await J("leaveGame()"); await pg.wait_for_timeout(120)
            check(f"{name}: large text, nothing cut, outside or too small {bad[:6]}", not bad); await clean(pg, errs, name)

        async def group(*parts):
            for part in parts: await part
        await asyncio.gather(group(grammar(), play()), two(), layout(320, 568, True), layout(393, 852, False))
        await b.close()
    print("\nFAILED:" if fails else "\nALL PASSED", fails or "", flush=True); raise SystemExit(bool(fails))
asyncio.run(main())
