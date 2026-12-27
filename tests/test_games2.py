#!/usr/bin/env python3
"""Volle Lobby, Satz-Zug, Wortfabrik, Halb acht? and Wo ist die Katze?: content, rules, points, wrong answers, sync, Back and small screens. The parts run side by side."""
import asyncio
import json
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; URL = (ROOT / "build" / "index.html").as_uri(); SHOTS = ROOT / "shots"; SHOTS.mkdir(exist_ok=True)
APP = """window.__said=[];window.__noWelcome=1;window.__noFun=1;window.__csp=[];document.addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective));
window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.6.0',versionCode:10})},checkUpdates(){},reloadApp(){},openUrl(){},dictLoad(){return ''},speak(t){__said.push(t)}};"""

NEXT = "(()=>{const r=document.querySelector('.glCard .btn').getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0})()"   # the Next button is on the screen


async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(state=None, w=393, h=852, mute=False):
            ctx = await b.new_context(viewport={"width": w, "height": h}); await ctx.add_init_script(APP + ("delete window.AndroidApp.speak;" if mute else ""))
            if state is not None: await ctx.add_init_script("if(!localStorage.dd_state_v1)localStorage.setItem('dd_state_v1'," + json.dumps(json.dumps(state)) + ")")
            pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(350); await ctx.set_offline(True); return pg, errs
        async def until(pg, expr, ms=4000):   # wait_for_function would need eval, which the app's CSP blocks
            for _ in range(ms // 50):
                if await pg.evaluate(expr): return True
                await pg.wait_for_timeout(50)
            return False
        async def later(pg):   # an update message that waited for the round comes 600 ms after it: put it off, as a learner would
            shown = await until(pg, "!!document.querySelector('.sheet.upd.show')"); await pg.locator("#uNo").click(); return shown and await until(pg, "!document.querySelector('.sheet')")
        async def clean(pg, errs, name): check(f"{name}: no errors {errs}", not errs and not await pg.evaluate("__csp.length")); await pg.context.close()

        async def content():
            pg, errs = await phone({"settings": {"myLv": "B1"}}); J = pg.evaluate
            r = await J("""(()=>{const all=factoryWords();return {n:all.length,art:all.filter(j=>j.w.art!==j.b.art).map(j=>j.w.de),end:all.filter(j=>!j.w.de.endsWith(j.b.de.toLowerCase())).map(j=>j.w.de),
              en:all.filter(j=>!j.a.en||!j.b.en).map(j=>j.w.de),dup:all.length-new Set(all.map(j=>j.w.id)).size}})()""")
            check(f"271 long words: all in the word list, the last word gives the article {r}", r == {"n": 271, "art": [], "end": [], "en": [], "dup": 0})
            r = await J("""(()=>{const bad=[],seen=new Set();for(let k=0;k<60;k++)for(const j of factoryJobs()){seen.add(j.w.de);const t=j.tiles;
              if(t.length!==6||new Set(t).size!==6||!t.includes(j.a.de)||!t.includes(j.b.de))bad.push(j.w.de+':'+t)}return {bad:bad.slice(0,5),n:bad.length,seen:seen.size}})()""")
            check(f"600 random tasks: six different parts, both right ones there {r}", r["n"] == 0 and r["seen"] > 180)
            r = await J("""(()=>{const all=factoryWords(),byPair=new Map(all.map(j=>[j.a.de+'+'+j.b.de,j.w.de])),bad=[];for(let k=0;k<60;k++)for(const j of factoryJobs())for(const x of j.tiles)for(const y of j.tiles){const w=byPair.get(x+'+'+y);if(w&&w!==j.w.de)bad.push(j.w.de+' / '+w)}return [...new Set(bad)]})()""")
            check(f"no second right word can be built from the same parts {r[:5]}", not r)
            r = await J("""(()=>{const a=trainAll();return {n:a.length,ids:new Set(a.map(q=>q.id)).size,verb:a.filter(q=>q.verb<0).length,dup:a.filter(q=>new Set(q.w).size!==q.w.length).map(q=>q.id),
              ord:a.filter(q=>q.orders.some(o=>o[0]!==0||[...o].sort().join()!==q.w.map((_,i)=>i).join())).map(q=>q.id),mark:a.filter(q=>/[*|]/.test(q.w.join('')+q.en)).length}})()""")
            check(f"126 sentences: every order is complete and starts with the first wagon {r}", r == {"n": 126, "ids": 126, "verb": 0, "dup": [], "ord": [], "mark": 0})
            r = await J("""(()=>{const a=LOBBY_ALL,du=/\\b(du|dich|dir|dein\\w*|heißt|such|sprich|geh|unterschreib)\\b/i;return {n:a.length,ids:new Set(a.map(g=>g.id)).size,same:a.filter(g=>new Set([g.a,...g.no.map(n=>n.de)]).size!==3).length,
              du:a.filter(g=>du.test(g.a)).map(g=>g.id),why:a.filter(g=>g.no.some(n=>n.why.length<12)).length,long:a.filter(g=>g.a.length>Math.max(...g.no.map(n=>n.de.length))).length,voices:[a.filter(g=>g.who==='m1').length,a.filter(g=>g.who==='f1').length]}})()""")
            check(f"60 guests: three different replies, the right one never says du, every mistake is explained {r}", (r["n"], r["ids"], r["same"], r["du"], r["why"]) == (60, 60, 0, [], 0))
            check(f"the right reply is the longest one in at most 4 of 10 cases ({r['long']})", r["long"] <= 24)
            r = await J("[...'abcdefghij'].map(()=>['easy','medium','hard'].map(l=>{const q=lobbyQueue(l);return [q.length,new Set(q.map(g=>g.id)).size,q[0].lvl,q[14].lvl].join()}).join('|'))")
            check(f"every shift: 15 different guests, from easy to difficult {r[0]}", set(r) == {"15,15,A1,B1|15,15,A1,B1|15,15,A1,B1"})
            await clean(pg, errs, "content")

        async def places():
            pg, errs = await phone(); J = pg.evaluate
            await pg.locator(".tile55", has_text="Games").click(); check("eight games on the games page, the hotel game is not one of them", await pg.locator(".gmCard .gmTile").count() == 8 and await pg.locator(".gmTile", has_text="Volle Lobby").count() == 0)
            for name, s in [("Satz-Zug", "zuglist"), ("Wortfabrik", "fabrik"), ("Halb acht?", "uhr"), ("Wo ist die Katze?", "katze"), ("Den oder dem?", "faelle")]:
                await pg.locator(".gmTile", has_text=name).click(); await pg.wait_for_timeout(120)
                check(f"{name} opens and Back returns", await J("cur().s") == s and await J("(appBack(),cur().s)") == "games")
            await J("go('hotel')"); await pg.locator(".rdItem", has_text="Volle Lobby").click(); check("Volle Lobby is on the hotel page", await J("cur().s") == "lobby"); await J("appBack()")
            r = await J("""(()=>{const c=gamesMerge({best:{'lobby-hard':9,'zug-v2':7,fabrik:10,'zug-<b>':5,evil:3,'lobby-x':3,'uhr-easy':8,'katze-x':2,'zug-mix':99}}),one=JSON.stringify(ST.games.best);const again=gamesMerge({best:{'lobby-hard':4,fabrik:10}});return [c,one,again,JSON.stringify(ST.games.best)===one]})()""")
            check(f"sync: the better result counts, odd names and numbers are dropped {r}", r == [True, '{"lobby-hard":9,"zug-v2":7,"fabrik":10,"uhr-easy":8}', False, True])
            check("progress from before these games loads", await J("(()=>{const o=JSON.parse(JSON.stringify(ST));delete o.games.best;delete o.settings.lobbyLv;localStorage.setItem('dd_state_v1',JSON.stringify(o));load();go('lobby');const ok=LOBBY.lv==='easy';appBack();return ok})()"))
            await clean(pg, errs, "places")

        async def factory():
            pg, errs = await phone({"settings": {"myLv": "A1"}}); J = pg.evaluate; j = "FABRIK.jobs[FABRIK.i]"
            await J("go('fabrik')"); await pg.locator("text=Start").click(); await pg.wait_for_timeout(100)
            check("ten words, all A1 or A2, six parts", await J("FABRIK.jobs.length===10&&FABRIK.jobs.every(j=>'A1A2'.includes(j.w.lvl))") and await pg.locator(".gfTiles .tile").count() == 6)
            async def tap(which): await pg.locator(".gfTiles .tile", has_text=__import__("re").compile("^" + await J(f"{j}.{which}.de") + "$")).click()
            await tap("a"); await J("render()"); check("the page being drawn again (sync) keeps the word", await J("FABRIK.pick.length") == 1 and await pg.locator(".gfSlot.full").count() == 1)
            await tap("b"); check("right parts: now the article", await J("FABRIK.step") == "art" and await pg.locator(".gfArts .opt").count() == 3)
            await J(f"factoryArt({j}.w.art)"); t = await pg.locator("#gfNote").inner_text()
            check(f"right article: point, both parts explained, word read aloud {t!r}", await J("FABRIK.score") == 1 and "✓" in t and "→" in t and (await J("__said"))[-1] == await J(f"label({j}.w)"))
            await pg.locator("text=Next word").click(); await tap("b"); await tap("a"); t = await pg.locator("#gfNote").inner_text()
            check(f"wrong way round: says so, still time to try {t!r}", "turn it round" in t and await J("FABRIK.step==='join'&&FABRIK.pick.length===0"))
            await tap("a"); await tap("b"); await J(f"factoryArt({j}.w.art)"); check("right at the second try: no point, word in the wrong answers", await J("FABRIK.score===1&&ST.wrong.length===1&&ST.wrong[0].key.startsWith('en:')"))
            await J("factoryNext()"); await J(f"(()=>{{const o={j}.tiles.filter(t=>t!=={j}.a.de&&t!=={j}.b.de);factoryTap(o[0]);factoryTap(o[1])}})()"); t = await pg.locator("#gfNote").inner_text(); check(f"wrong parts: a hint {t!r}", "kind of" in t)
            await J(f"(()=>{{const o={j}.tiles.filter(t=>t!=={j}.a.de&&t!=={j}.b.de);factoryTap(o[0]);factoryTap(o[1])}})()"); check("second mistake: the answer is shown, on to the article", await J("FABRIK.step") == "art")
            await J(f"factoryArt(['der','die','das'].find(a=>a!=={j}.w.art))"); check("wrong article: an article question in the wrong answers", await J("ST.wrong.some(q=>q.key.startsWith('art:'))&&ST.wrong.length===3"))
            await J("appBack()"); await pg.wait_for_timeout(300); check("Back asks first", await pg.locator(".sheet:has-text('Leave the game?')").count() == 1); await J("closeSheet()"); await pg.wait_for_timeout(250)
            await J(f"(()=>{{for(let k=3;k<10;k++){{factoryNext();factoryTap({j}.a.de);factoryTap({j}.b.de);factoryArt({j}.w.art)}}factoryNext()}})()"); await pg.wait_for_timeout(150); t = await pg.locator(".gmEnd").inner_text()
            check("end: 8 of 10, 16 points, the two missed words listed", await J("cur().s") == "gameover" and "of 10 words" in t and "+16 points" in t and await pg.locator(".gmList .mini").count() == 2)
            check("best result, points and the day are saved", await J("(()=>{const o=JSON.parse(localStorage.dd_state_v1);return o.games.best.fabrik===8&&o.games.pts===16&&o.days.length===1})()"))
            await pg.locator("text=Play again").click(); await pg.wait_for_timeout(120); check("Play again: start page with the best result", "8 of 10" in await pg.locator(".gmStart").inner_text())
            await clean(pg, errs, "Wortfabrik")

        async def train():
            pg, errs = await phone({"settings": {"myLv": "A2"}}); J = pg.evaluate; q = "ZUG.qs[ZUG.i]"
            await J("go('zuglist')"); check("nine lines and a mix", await pg.locator(".rdItem").count() == 10)
            await pg.locator(".rdItem", has_text="Verb auf Platz 2").click(); await pg.wait_for_timeout(100)
            check("eight sentences, the first wagon is given, the rest is mixed", await J("ZUG.qs.length===8&&ZUG.on.join()==='0'&&ZUG.pool.join()!==[...ZUG.pool].sort().join()") and await pg.locator(".gzWagon").count() == 1)
            await J("trainTap(2)"); t = await pg.locator("#gzNote").inner_text(); check(f"wrong wagon: says that the verb comes now {t!r}", "Now comes the verb" in t and await J("ZUG.on.length") == 1)
            check("the mistake is a sentence to build in the wrong answers", await J(f"ST.wrong.length===1&&ST.wrong[0].kind==='build'&&ST.wrong[0].key==='sz:'+{q}.id"))
            await J("trainTap(2)"); check("two mistakes in a row: the right wagon is marked", await pg.locator(".tile.tipOn").count() == 1 and await J("ST.wrong.length===1&&ST.miss['sz:'+ZUG.qs[0].id]===1"))
            await J("render()"); check("the page being drawn again keeps the train", await J("ZUG.miss===2&&ZUG.i===0"))
            solve = "(()=>{while(!ZUG.done)trainTap(trainNextOk()[0])})()"
            await J(solve); check("complete train: sentence read aloud, no point after a mistake", await J("ZUG.score===0") and (await J("__said"))[-1] == await J(f"{q}.w.join(' ')+{q}.end"))
            await pg.locator("text=Next train").click(); await pg.locator(".gzPool .tile", has_text=__import__("re").compile("^" + __import__("re").escape(await J(f"{q}.w[1]")) + "$")).click(); check("tapping the right wagon couples it", await pg.locator(".gzWagon").count() == 2)
            await J("appBack()"); await pg.wait_for_timeout(300); check("Back asks first", await pg.locator(".sheet:has-text('Leave the game?')").count() == 1); await J("closeSheet()"); await pg.wait_for_timeout(250)
            await J("(()=>{for(;;){while(!ZUG.done)trainTap(trainNextOk()[0]);const last=ZUG.i===7;trainNext();if(last)break}})()"); await pg.wait_for_timeout(150); t = await pg.locator(".gmEnd").inner_text()
            check("end: 7 of 8, 21 points, the missed sentence listed", await J("cur().s") == "gameover" and "of 8 sentences" in t and "+21 points" in t and await pg.locator(".gmList .mini").count() == 1)
            await J("startQuiz('wrong')"); await pg.wait_for_timeout(150); a = await J("QZ.qs[0].a"); check("the wrong answer opens as a sentence builder with its first word", "starts with" in (await pg.locator(".qsub").inner_text()).lower())
            await J("(()=>{const q=QZ.qs[0];let left=q.a;while(left){const i=q.options.findIndex((o,k)=>!QZ.pick.includes(k)&&left.startsWith(o));bTap(i,0);left=left.slice(q.options[i].length).trim()}bCheck()})()")
            check(f"…and is solved with the same order {a!r}", await J("QZ.score===1&&ST.wrong.length===0")); await J("STACK.pop()")
            r = await J("""(()=>{const bad=[];let two=0;for(const s of trainAll())for(const o of s.orders){trainStart(s.line);ZUG.qs=[s];ZUG.i=0;ZUG.on=[0];ZUG.pool=s.w.map((_,k)=>k).slice(1);ZUG.miss=0;ZUG.done=false;for(const k of o.slice(1))trainTap(k);if(!ZUG.done||ZUG.miss)bad.push(s.id);if(o!==s.orders[0])two++;STACK.pop()}return [bad,two]})()""")
            check(f"every listed order of all 126 sentences is accepted ({r[1]} second orders)", not r[0] and r[1] >= 10)
            check("the mix keeps to the learner's level", await J("(trainStart('mix'),ZUG.qs.length===8&&ZUG.qs.every(s=>!['long','hotel'].includes(s.line)))"))
            await clean(pg, errs, "Satz-Zug")

        async def lobby():
            pg, errs = await phone(); J = pg.evaluate; g = "LOBBY.queue[LOBBY.i]"
            await J("go('lobby')"); check("three shifts, the calm one first", await pg.locator(".rLv").count() == 3 and "Ruhig" in await pg.locator(".rLv.on").inner_text())
            await pg.locator("text=Start · Ruhig").click(); await pg.wait_for_timeout(120)
            check("calm shift: no clock, the guest's words are shown and read aloud", await pg.locator(".glBar").count() == 0 and await J(g + ".de") in await pg.locator(".glText").inner_text() and (await J("__said"))[-1] == await J(g + ".de"))
            await pg.locator("text=🇬🇧 English").click(); check("English on request", await J(g + ".en") in await pg.locator(".glSay").inner_text())
            await J(f"lobbyPick({g}.a)"); check("polite answer: a happy guest, translation shown", await J("LOBBY.happy===1&&LOBBY.stars===5") and await J(g + ".aEn") in await pg.locator("#glWhy").inner_text())
            await J("lobbyPick(LOBBY.opts[0])"); check("a second tap doesn't count", await J("LOBBY.happy===1&&LOBBY.stars===5"))
            check("the next guest comes by herself", await until(pg, "LOBBY.i===1&&LOBBY.pick===null"))
            await J(f"lobbyPick({g}.no[0].de)"); await pg.wait_for_timeout(100); t = await pg.locator(".glCard").inner_text()
            check("wrong answer: one star less, the reason and the right answer", await J("LOBBY.stars") == 4 and await J(g + ".no[0].why") in t and await J(g + ".a") in t)
            check("…and it is in the wrong answers", await J(f"ST.wrong[0].key==='lo:'+{g}.id&&ST.wrong[0].a==={g}.a&&ST.wrong[0].options.length===3"))
            await pg.wait_for_timeout(1500); check("the game waits until the learner has read it", await J("LOBBY.i") == 1); await pg.locator("text=Next guest").click()
            await J("appBack()"); await pg.wait_for_timeout(300); check("Back asks first", await pg.locator(".sheet:has-text('Leave the game?')").count() == 1); await J("closeSheet()"); await pg.wait_for_timeout(250)
            await J(f"(()=>{{while(LOBBY&&LOBBY.phase==='play'){{lobbyPick({g}.a);lobbyNext()}}}})()"); await pg.wait_for_timeout(200); t = await pg.locator(".gmEnd").inner_text()
            check("end of the shift: 14 of 15 guests, 4 stars, 14 points, the right words to say", await J("cur().s") == "gameover" and "of 15" in t and "4 of 5 stars" in t and "+14 points" in t and await pg.locator(".gmList .mini").count() == 1)
            check("best result saved", await J("JSON.parse(localStorage.dd_state_v1).games.best['lobby-easy']") == 14); await J("startQuiz('wrong')"); await J("answer(QZ.qs[0].options.indexOf(QZ.qs[0].a))"); check("the wrong answer can be practised in a quiz", await J("QZ.score===1&&ST.wrong.length===0"))
            await clean(pg, errs, "Volle Lobby, calm")

        async def clock():
            pg, errs = await phone({"settings": {"lobbyLv": "medium"}}); J = pg.evaluate; g = "LOBBY.queue[LOBBY.i]"
            await J("go('lobby')"); await J("lobbyStart()"); a = await J("[LOBBY.left,LOBBY.last]"); ran = await until(pg, f"{a[0]}-LOBBY.left>=600"); z = await J("[LOBBY.left,LOBBY.last]")
            used, passed = a[0] - z[0], z[1] - a[1]; check(f"30 seconds, and the clock runs as fast as the time ({used:.0f} of {passed:.0f} ms)", ran and await J("LOBBY.total") == 30000 and passed * 0.4 < used <= passed + 1)
            await J("appBack()"); await pg.wait_for_timeout(300); a = await J("LOBBY.left"); await pg.wait_for_timeout(500); check("…and stops while a sheet is open", a == await J("LOBBY.left")); await J("closeSheet()"); await pg.wait_for_timeout(300)
            await J("showUpdateBanner('content','','',99,false,'')"); check("an update doesn't interrupt the shift", await pg.locator(".sheet.upd").count() == 0)
            await J("LOBBY.left=150"); check("too slow: the guest leaves, one star less, right answer shown", await until(pg, "LOBBY.pick===''") and await J("LOBBY.stars") == 4 and "has left" in await pg.locator(".glCard").inner_text())
            await J("lobbyNext()"); await J(f"(()=>{{while(LOBBY&&LOBBY.phase==='play'&&LOBBY.i<13){{lobbyPick({g}.a);lobbyNext()}}}})()"); t = await J("LOBBY.total"); check(f"later guests are less patient ({t} ms)", 16000 <= t < 18500)
            await J(f"(()=>{{while(LOBBY&&LOBBY.phase==='play'){{lobbyPick({g}.a);lobbyNext()}}}})()"); check("28 points for 14 guests", await J("ST.games.pts") == 28); check("the update message comes after the shift and can wait", await later(pg))
            await J("(STACK.pop(),S().lobbyLv='hard',go('lobby'),lobbyStart())"); check("stress: only listening, the text is hidden", await J(g + ".de") not in await pg.locator(".glSay").inner_text() and await pg.locator("text=👁 Text").count() == 1)
            await pg.locator("text=👁 Text").click(); check("…until the learner asks for it", await J(g + ".de") in await pg.locator(".glSay").inner_text())
            await J(f"(()=>{{for(let k=0;k<5;k++){{lobbyPick({g}.no[1].de);lobbyNext()}}}})()"); await pg.wait_for_timeout(150); t = await pg.locator(".gmEnd").inner_text()
            check("no stars left: the shift is over", await J("cur().s") == "gameover" and "Schicht vorbei" in t and await pg.locator(".gmList .mini").count() == 5); await clean(pg, errs, "Volle Lobby, clock")
            pg, errs = await phone({"settings": {"lobbyLv": "hard"}}, mute=True); await pg.evaluate("go('lobby')"); await pg.evaluate("lobbyStart()")
            check("a phone that can't speak shows the text in the stress shift", await pg.evaluate(g + ".de") in await pg.locator(".glSay").inner_text()); await clean(pg, errs, "without a voice")

        async def times():
            pg, errs = await phone(); J = pg.evaluate
            r = await J("""(()=>{const all={},bad=[];for(let k=0;k<90;k++)for(const lv of ['easy','medium','hard']){const qs=roundMake('uhr',lv);if(qs.length!==10||new Set(qs.map(q=>q.id)).size!==10||qs.filter(q=>q.pics).length!==6)bad.push(lv+' round');
              for(const q of qs){all[q.id]=q.after;const c=q.choices.map(c=>c.id),w=q.wrong();if(new Set(c).size!==4||!c.includes(q.right)||new Set(w.options).size!==4||!w.options.includes(w.a)||new Set(q.choices.map(c=>c.html)).size!==4)bad.push(q.id);
                if(q.pics!==(q.say===q.after))bad.push('say '+q.id)}}return {all,bad:bad.slice(0,5)}})()""")
            check(f"270 rounds: ten different times, four different answers, six for listening {r['bad']}", not r["bad"])
            # written by hand, not taken from the game
            known = {"7-30": "halb acht", "12-30": "halb eins", "1-0": "ein Uhr", "12-0": "zwölf Uhr", "3-15": "Viertel nach drei", "12-45": "Viertel vor eins", "8-25": "fünf vor halb neun", "12-35": "fünf nach halb eins", "11-55": "fünf vor zwölf",
                     "1-5": "fünf nach eins", "6-10": "zehn nach sechs", "9-40": "zwanzig vor zehn", "4-20": "zwanzig nach vier", "10-50": "zehn vor elf", "o17-34": "siebzehn Uhr vierunddreißig", "o21-15": "einundzwanzig Uhr fünfzehn", "o20-43": "zwanzig Uhr dreiundvierzig", "o16-30": "sechzehn Uhr dreißig", "o23-52": "dreiundzwanzig Uhr zweiundfünfzig"}
            bad = {k: r["all"].get(k) for k, v in known.items() if r["all"].get(k, f"Es ist {v}.") != f"Es ist {v}."}
            check(f"times known by heart are right {bad} ({sum(k in r['all'] for k in known)} of {len(known)} seen, {len(r['all'])} times in all)", not bad and sum(k in r["all"] for k in known) >= 15)
            check("every time has its own words", len(set(r["all"].values())) == len(r["all"]))
            await J("go('uhr')"); check("three levels, the easy one first", await pg.locator(".rLv").count() == 3 and "Leicht" in await pg.locator(".rLv.on").inner_text()); await pg.locator("text=Start · Leicht").click(); await pg.wait_for_timeout(100); x = "RUNDE.qs[RUNDE.i]"
            await J("(RUNDE.qs.sort((a,b)=>b.pics-a.pics),render(),roundSay())"); check("listening: the time is read aloud and shown, the digits under the clocks are hidden", (await J("__said"))[-1] == await J(x + ".say") and await J(x + ".say") in await pg.locator(".rqHear").inner_text() and await pg.locator(".uhrT").first.evaluate("e=>getComputedStyle(e).visibility") == "hidden")
            hands = await J("""[...document.querySelectorAll('.rqPic')].every((b,i)=>{const [h,m]=RUNDE.qs[0].choices[i].id.split('-').map(Number),r=[...b.querySelectorAll('path')].slice(-2).map(p=>Number(/rotate\\(([\\d.]+)/.exec(p.getAttribute('transform'))[1]));return r[0]===(h%12)*30+m/2&&r[1]===m*6})""")
            check("the hands of all four clocks show their times", hands)
            await J(f"roundPick({x}.choices.findIndex(c=>c.id!=={x}.right))"); await pg.wait_for_timeout(500); t = await pg.locator(".glCard").inner_text()
            check(f"wrong clock: one star less, both times explained {t[:70]!r}", await J("RUNDE.stars===4&&RUNDE.score===0") and "Not this one" in t and " is “" in t and await pg.locator(".uhrT").first.evaluate("e=>getComputedStyle(e).visibility") == "visible")
            check("…and it is in the wrong answers", await J(f"ST.wrong.length===1&&ST.wrong[0].key==='uh:'+{x}.id&&ST.wrong[0].options.length===4")); await J("roundPick(0)"); check("a second tap doesn't count", await J("RUNDE.stars===4&&ST.wrong.length===1"))
            await J("render()"); check("the page being drawn again (sync) keeps the answer", await pg.locator(".glCard").count() == 1); await pg.locator(".glCard .btn").click()
            await J("appBack()"); await pg.wait_for_timeout(300); check("Back asks first", await pg.locator(".sheet:has-text('Leave the game?')").count() == 1); await J("closeSheet()"); await pg.wait_for_timeout(250)
            await J("showUpdateBanner('content','','',99,false,'')"); check("an update doesn't interrupt the round", await pg.locator(".sheet.upd").count() == 0)
            await J(f"(()=>{{while(RUNDE&&RUNDE.phase==='play'){{roundPick({x}.choices.findIndex(c=>c.id==={x}.right));roundNext()}}}})()"); await pg.wait_for_timeout(150); t = await pg.locator(".gmEnd").inner_text()
            check("end: 9 of 10, 4 stars, 9 points, the missed time listed, best result saved", "of 10 right" in t and "4 of 5 stars" in t and "+9 points" in t and await pg.locator(".gmList .mini").count() == 1 and await J("JSON.parse(localStorage.dd_state_v1).games.best['uhr-easy']===9")); check("the update message comes after the round and can wait", await later(pg))
            await J("startQuiz('wrong')"); await J("answer(QZ.qs[0].options.indexOf(QZ.qs[0].a))"); check("the wrong answer can be practised in a quiz", await J("QZ.score===1&&ST.wrong.length===0")); await J("STACK.pop()")
            await J("(S().uhrLv='hard',go('uhr'),roundStart(),RUNDE.qs.sort((a,b)=>b.pics-a.pics),render())"); check("hard: the text is hidden until asked for", await J(x + ".say") not in await pg.locator(".rqHear").inner_text()); await pg.locator("text=👁 Text").click(); check("…then it is shown", await J(x + ".say") in await pg.locator(".rqHear").inner_text())
            await J(f"(()=>{{for(let k=0;k<5;k++){{roundPick({x}.choices.findIndex(c=>c.id!=={x}.right));roundNext()}}}})()"); await pg.wait_for_timeout(150); check("five mistakes: the round is over", await J("cur().s") == "gameover" and "Weiter üben" in await pg.locator(".gmEnd").inner_text() and await pg.locator(".gmList .mini").count() == 5)
            check("missed times come back in the next round", await J("(()=>{const o=ST.wrong.map(q=>q.key.slice(3));return roundMake('uhr','hard').filter(q=>o.includes(q.id)).length})()") >= 3); await clean(pg, errs, "Halb acht?")
            pg, errs = await phone({"settings": {"uhrLv": "hard"}}, mute=True); await pg.evaluate("(go('uhr'),roundStart(),RUNDE.qs.sort((a,b)=>b.pics-a.pics),render())"); check("a phone that can't speak shows the text", await pg.evaluate(x + ".say") in await pg.locator(".rqHear").inner_text()); await clean(pg, errs, "without a voice")

        async def cat():
            pg, errs = await phone(); J = pg.evaluate; x = "RUNDE.qs[RUNDE.i]"
            r = await J("""(()=>{const s={},bad=[];for(let k=0;k<150;k++)for(const lv of ['easy','medium','hard']){const qs=roundMake('katze',lv),mv=qs.filter(q=>q.id.endsWith('-m')).length;
              if(qs.length!==10||new Set(qs.map(q=>q.id.split('-')[0])).size!==10||mv!==({easy:0,medium:10})[lv]&&lv!=='hard'||lv==='hard'&&mv!==5||qs.filter(q=>q.pics).length!==(lv==='hard'?4:3))bad.push(lv+' '+mv);
              for(const q of qs){const w=q.wrong(),h=q.choices.map(c=>c.html);s[q.id]=[q.after,w.a,w.q,q.line.en];if(new Set(h).size!==4||h.some(t=>!t||/undefined|NaN/.test(t))||!q.choices.some(c=>c.id===q.right)||new Set(w.options).size!==4||!w.options.includes(w.a)||!q.after.endsWith(w.a+'.'))bad.push(q.id)}}return {s,bad:bad.slice(0,6)}})()""")
            check(f"450 rounds: ten different things, four different answers, as many Wo? as Wohin? on the hard level {r['bad']}", not r["bad"]); s = r["s"]
            check(f"56 places, each as Wo? and Wohin? ({len(s)})", len(s) == 112)
            art = await J("Object.fromEntries(Object.values(W).filter(w=>w.type==='n').map(w=>[w.de,w.art]))"); plural = {"Stühlen": "pl", "Stühle": "pl", "Kisten": "pl", "Bäumen": "pl", "Bäume": "pl"}; bad = []
            case = {"wo": {"der": "dem", "das": "dem", "die": "der", "pl": "den"}, "wohin": {"der": "den", "das": "das", "die": "die", "pl": "die"}}; missing = set()
            for k, (after, a, question, _en) in s.items():   # the article of the word list decides, not the game
                p, *rest = a.split(" "); noun = rest[-1]; g = plural.get(noun) or art.get(noun); how = "wohin" if k.endswith("-m") else "wo"
                if not g: missing.add(noun); continue
                want = f"{p} {case[how][g]} {noun}" if len(rest) == 2 else None
                if (want or a) != a or len(rest) == 1 and (p, how, g) not in {("im", "wo", "der"), ("im", "wo", "das"), ("ins", "wohin", "das")} or len(rest) == 2 and p == "in" and case[how][g] in ("dem", "das"): bad.append(after)
                if how == "wo" and (not after.startswith("Die Katze ist ") or question != "Wo ist die Katze?") or how == "wohin" and (" ist " in after or not question.startswith("Wohin ")): bad.append(after)
            check(f"every sentence has the right case {bad[:4]} {missing}", not bad and not missing)
            for k, v in {"schrank-in": "Die Katze ist im Schrank.", "schrank-in-m": "Die Katze springt in den Schrank.", "haus-in-m": "Die Katze läuft ins Haus.", "stuehle-zwischen": "Die Katze ist zwischen den Stühlen.", "stuehle-zwischen-m": "Die Katze setzt sich zwischen die Stühle.", "baum-auf-m": "Die Katze klettert auf den Baum.", "bank-unter": "Die Katze ist unter der Bank."}.items(): check(f"{v}", s[k][0] == v)
            await J("go('katze')"); await pg.locator("text=First look at the lesson").click(); check("the start page opens the lesson with pictures, Back returns", await J("cur().s==='trick'&&cur().id==='prep1'") and await J("(appBack(),cur().s)") == "katze" and await pg.locator(".rLv").count() == 3)
            await pg.locator("text=Start · Wo?").click(); await pg.wait_for_timeout(100); check("the first question shows a picture and four answers", await pg.locator(".ktPic svg").count() == 1 and await pg.locator(".rqGrid .opt").count() == 4 and await pg.locator(".rqHear").count() == 0)
            await J(f"roundPick({x}.choices.findIndex(c=>c.id==={x}.right+'-m'))"); await pg.wait_for_timeout(500); t = await pg.locator(".glCard").inner_text(); check(f"wrong case: the rule and both sentences {t[:80]!r}", "already there" in t and "Dativ" in t and "Wohin? Akkusativ" in t and (await J("__said"))[-1] == await J(x + ".after"))
            await J("startQuiz('wrong')"); await pg.wait_for_timeout(150); check("the wrong answer shows the same picture in a quiz", await pg.locator(".qScene svg text").count() == 1 and "Wo ist die Katze?" in await pg.locator(".qq").inner_text()); await J("answer(QZ.qs[0].options.indexOf(QZ.qs[0].a))"); check("…and can be solved", await J("QZ.score===1&&ST.wrong.length===0")); await J("STACK.pop()")
            await J("(go('katze'),roundStart(),RUNDE.i=RUNDE.qs.findIndex(q=>q.pics),render(),roundSay())"); check("listening: four pictures, the sentence is read aloud", await pg.locator(".rqPic svg").count() == 4 and (await J("__said"))[-1] == await J(x + ".say")); names = await pg.locator(".rqPic").evaluate_all("l=>l.map(e=>e.getAttribute('aria-label'))"); check(f"a screen reader gets a description of each picture {names[0]!r}", all(n.startswith("The cat") for n in names))
            await pg.locator(".rqPic").nth(await J(f"{x}.choices.findIndex(c=>c.id==={x}.right)")).click(); await pg.wait_for_timeout(100); check("right picture: a point", await J("RUNDE.score===1&&RUNDE.stars===5")); await J("leaveGame()")
            check("unknown pictures from an old or changed copy stay empty", await J("catScene('x-y')===''&&catScene('tisch-constructor')===''&&catScene('constructor-auf')===''")); await clean(pg, errs, "Wo ist die Katze?")

        async def layout(w, h, dark):
            pg, errs = await phone({"settings": {"myLv": "B1", "theme": "dark" if dark else "light", "lobbyLv": "medium", "text": "large"}}, w, h); J = pg.evaluate; bad = []; name = f"{w}{'d' if dark else 'l'}"
            async def look(what, shot=False):
                r = await J("""(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('scrolls sideways '+document.documentElement.scrollWidth);
                  for(const e of document.querySelectorAll('#app button,.gzWagon,.gfSlot,.gfWord,.glText')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.left<-1||r.right>innerWidth+1)o.push('outside: '+e.textContent.slice(0,30));if(e.scrollWidth>e.clientWidth+2&&e.tagName!=='SPAN')o.push('cut: '+e.textContent.slice(0,30));
                    if(e.tagName==='BUTTON'&&!e.matches('.iconBtn')&&(r.height<43||r.width<43))o.push('small: '+e.textContent.slice(0,20)+' '+Math.round(r.width)+'x'+Math.round(r.height))}return o})()""")
                bad.extend(f"{what}: {x}" for x in r)
                if shot: await pg.screenshot(path=str(SHOTS / f"g2_{what}_{name}.png"))
            await J("go('games')"); await look("games", True); await J("go('fabrik')"); await look("fabrik_start", True); await J("factoryStart()")
            long = "factoryWords().slice().sort((a,b)=>b.w.de.length-a.w.de.length)[%d]"
            for k in range(6):
                await J(f"(()=>{{const j={long % k};FABRIK.jobs[0]=Object.assign({{}},j,{{tiles:['Sicherheit','Geschirr','Vorstellung','Beschreibung',j.a.de,j.b.de]}});FABRIK.i=0;FABRIK.step='join';FABRIK.pick=[];render()}})()"); await look("fabrik_join", k == 0)
                await J("(factoryTap(FABRIK.jobs[0].a.de),factoryTap(FABRIK.jobs[0].b.de),factoryArt('das'))"); await look("fabrik_done", k == 0)
            await J("leaveGame()"); await J("go('zuglist')"); await look("zug_list", True)
            for line in ["hotel", "long", "time", "perf"]:
                await J(f"(trainStart('{line}'),ZUG.qs.sort((a,b)=>b.w.join('').length-a.w.join('').length),0)")
                await J("(ZUG.on=[0],ZUG.pool=ZUG.qs[0].w.map((_,k)=>k).slice(1).reverse(),render(),trainTap(ZUG.qs[0].w.length-1))"); await look(f"zug_{line}", line == "hotel")
                await J("(()=>{while(!ZUG.done)trainTap(trainNextOk()[0])})()"); await pg.wait_for_timeout(200); await look(f"zug_{line}_done", line == "long"); await J("leaveGame()")
            # leaving a game puts the old scroll position back after 80 ms: wait for it before the next game
            await pg.wait_for_timeout(120); await J("go('lobby')"); await look("lobby_start", True); await J("lobbyStart()")
            for k in range(4):
                await J(f"(()=>{{const l=LOBBY_ALL.slice().sort((a,b)=>(b.de+b.a+b.no[0].de+b.no[1].de).length-(a.de+a.a+a.no[0].de+a.no[1].de).length)[{k}];LOBBY.queue[0]=l;LOBBY.i=0;LOBBY.pick=null;LOBBY.opts=[l.no[0].de,l.a,l.no[1].de];render()}})()"); await look("lobby", k == 0)
                await J("lobbyPick(LOBBY.queue[0].no[0].de)"); await pg.wait_for_timeout(450); there = await until(pg, NEXT); await look("lobby_wrong", k == 0)   # on a slow computer the smooth scroll takes more than a second
                check(f"{name}: the Next button is visible after a mistake ({k + 1})", there)
            await J("leaveGame()")
            for s, lv in [("uhr", "easy"), ("uhr", "hard"), ("katze", "medium")]:
                await pg.wait_for_timeout(120); await J(f"(S().{s}Lv='{lv}',go('{s}'))"); await look(f"{s}_start", lv != "hard"); await J("roundStart()")
                for pics in (True, False):
                    await J(f"(()=>{{const n=q=>q.after.length+(q.pics==={str(pics).lower()}?999:0);RUNDE.qs.sort((a,b)=>n(b)-n(a));RUNDE.i=0;RUNDE.pick=null;render()}})()"); await look(f"{s}_{lv}_{pics}")
                    await J("roundPick(RUNDE.qs[0].choices.findIndex(c=>c.id!==RUNDE.qs[0].right))"); await pg.wait_for_timeout(500); await look(f"{s}_{lv}_{pics}_wrong", True)
                    check(f"{name}: the Next button is visible ({s} {lv})", await until(pg, NEXT))
                await J("leaveGame()")
            check(f"{name}: large text, nothing cut, outside or too small {bad[:6]}", not bad); await clean(pg, errs, name)

        async def group(*parts):
            for part in parts: await part
        await asyncio.gather(group(content(), factory()), group(places(), train()), group(times(), cat()), group(lobby(), layout(320, 568, True)), group(clock(), layout(393, 852, False)))
        await b.close()
    print("\nFAILED:" if fails else "\nALL PASSED", fails or "", flush=True); raise SystemExit(bool(fails))
asyncio.run(main())
