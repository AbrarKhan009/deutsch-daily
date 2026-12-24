#!/usr/bin/env python3
"""Games (content v50): Artikel-Regen, Bilderpaare and the daily word puzzle — rules, points with a daily limit, wrong answers, sync, offline."""
import asyncio
import json
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; URL = (ROOT / "build" / "index.html").as_uri(); SHOTS = ROOT / "shots"; SHOTS.mkdir(exist_ok=True)
APP = """window.__said=[];window.__urls=[];window.__noWelcome=1;window.__noFun=1;window.__csp=[];document.addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective));
window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.4.1',versionCode:8})},checkUpdates(){},reloadApp(){},openUrl(u){__urls.push(u)},dictLoad(){return ''},speak(t){__said.push(t)}};"""
OTHER = "['der','die','das'].find(a=>a!==RAIN.drops.find(d=>!d.end).w.art)"
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(state=None, clock=None):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}); await ctx.add_init_script(APP)
            if state is not None:
                # Read before fixture seeding and application startup. Never log the full profile.
                await ctx.add_init_script("""(() => {
                  const raw = localStorage.dd_state_v1;
                  window.__initialRaw = raw;
                  window.__rainAtStart = null;
                  if (raw) {
                    const o = JSON.parse(raw);
                    const sum = values => Object.values(values || {}).reduce((a,b) => a+b, 0);
                    window.__rainAtStart = {
                      level: o.settings?.rainLv, best: o.games?.rain, points: o.games?.pts,
                      xp: Math.max(0, (o.xp?.base || 0) + sum(o.xp?.days) - sum(o.spent)),
                      mistake: o.wrong?.[0]?.key
                    };
                  } else {
                    localStorage.setItem('dd_state_v1', JSON.stringify(""" + json.dumps(state) + """));
                  }
                })()""")
            pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            if clock: await pg.clock.set_fixed_time(clock)
            await pg.goto(URL); await pg.wait_for_timeout(350); await ctx.set_offline(True); return pg, errs

        async def places():
            pg, errs = await phone(); J = pg.evaluate
            await pg.locator(".tile55", has_text="Games").click()
            check("Games opens from Home with three games", await pg.locator(".gmCard .gmTile").count() == 3)
            check("still five buttons in the bottom menu", await pg.locator(".nav button").count() == 5)
            await J("navTo('quizhub')"); await pg.wait_for_timeout(150)
            check("Games are the first thing on the Quiz page", await J("document.querySelector('.wrap').firstElementChild.classList.contains('gmCard')"))
            await pg.locator(".gmTile").nth(0).click(); await pg.wait_for_timeout(150)
            check("Artikel-Regen opens with a start page, no bottom menu", await J("cur().s") == "rain" and await pg.locator(".nav.hide").count() == 1 and await pg.locator("text=before they land").count() == 1)
            await J("appBack()"); check("Back → Quiz page", await J("cur().s") == "quizhub")
            await pg.locator(".gmTile").nth(1).click(); await pg.wait_for_timeout(350)
            check("Bilderpaare asks for the size", await pg.locator(".sheet .item").count() == 3)
            await J("appBack()"); await pg.wait_for_timeout(300)
            await pg.locator(".gmTile").nth(2).click(); await pg.wait_for_timeout(150)
            check("Worträtsel opens", await J("cur().s") == "puzzle"); await J("appBack()")
            check("old saved progress without games still works", await J("(()=>{const o=JSON.parse(JSON.stringify(ST));delete o.games;localStorage.setItem('dd_state_v1',JSON.stringify(o));load();return ST.games.pts===0&&!!ST.games.puz})()"))
            check(f"places: no errors {errs}", not errs and not await J("__csp.length")); await pg.close()

        async def rain():
            pg, errs = await phone({"settings": {"myLv": "A1"}}); J = pg.evaluate
            w = await J("({n:rainWords().length, lv:[...new Set(rainWords().map(w=>w.lvl))], pl:rainWords().filter(w=>w.pl==='PL').length, two:rainWords().filter(w=>['Joghurt','Keks','Cola','Deutsche','Ketchup','Laptop','Liter','Meter','Erwachsene'].includes(w.de)).length})")
            check(f"level A1: only A1 nouns, none that are plural only or have two articles {w}", w["n"] > 300 and w["lv"] == ["A1"] and not w["pl"] and not w["two"])
            check("level B1: all levels", await J("(S().myLv='B1', new Set(rainWords().map(w=>w.lvl)).size===3 && (S().myLv='A1', true))"))
            await J("go('rain')"); await pg.wait_for_timeout(150)
            lv = await J("[...document.querySelectorAll('.rLv')].map(b => [b.querySelector('b').textContent, b.querySelector('.rLvHp').textContent, b.classList.contains('on')])")
            check(f"start page: Easy 10, Medium 6, Hard 3 lives, Medium chosen first {lv}", lv == [["Easy", "❤️ 10", False], ["Medium", "❤️ 6", True], ["Hard", "❤️ 3", False]])
            await pg.locator(".rLv", has_text="Hard").click(); await pg.wait_for_timeout(150)
            check("tapping Hard chooses it and is remembered", await J("RAIN.lv==='hard'&&RAIN.lives===3&&S().rainLv==='hard'") and await pg.locator(".rLv.on", has_text="Hard").count() == 1 and await pg.locator("button:has-text('Start · Hard')").count() == 1)
            await pg.locator("text=Start").click(); await pg.wait_for_timeout(500)
            t0 = await J("RAIN.drops[0].t"); await pg.wait_for_timeout(400); t1 = await J("RAIN.drops[0].t")
            check(f"words fall ({t0:.2f} → {t1:.2f})", t1 > t0 > 0)
            check("the lowest word is marked", await J("document.querySelector('.rDrop.on').dataset.drop == RAIN.drops[0].id"))
            await pg.locator(".rBtns .opt", has_text=await J("RAIN.drops[0].w.art")).click()
            check("right article: +1, no life lost, word shown with its article", await J("RAIN.score===1&&RAIN.lives===3") and "✓" in await pg.locator("#rNote").inner_text() and await pg.locator(".rDrop.ok").count() == 1)
            await pg.wait_for_timeout(700); one = await J("(()=>{const d=RAIN.drops.find(d=>!d.end);return {id:d.w.id,l:label(d.w)}})()")
            await J(f"rainTap({OTHER})"); await pg.wait_for_timeout(500)
            check("wrong article: a life less, right answer shown and read aloud", await J("RAIN.lives===2&&RAIN.score===1") and one["l"] in (await pg.locator("#rNote").inner_text()).replace("\n", " ") and one["l"] in await J("__said"))
            check("the mistake is in the wrong answers as an article question", await J(f"ST.wrong.length===1&&ST.wrong[0].key==='art:'+{json.dumps(one['id'])}&&ST.wrong[0].options.length===3"))
            await J(f"rainTap({OTHER.replace('RAIN.drops.find(d=>!d.end)', '(RAIN.drops.find(d=>!d.end)||{w:{}})')})"); check("taps while the answer is shown don't count", await J("RAIN.lives===2"))
            await pg.wait_for_timeout(1300); await J("RAIN.drops.find(d=>!d.end).t=.995"); await pg.wait_for_timeout(300)
            check("a word that lands costs a life", await J("RAIN.lives===1"))
            await J("render()"); await pg.wait_for_timeout(100); check("the page being drawn again (sync) doesn't end the round", await J("RAIN.phase==='play'&&RAIN.score===1&&!!document.querySelector('#rField')"))
            await pg.wait_for_timeout(1300); await J("appBack()"); await pg.wait_for_timeout(250); a = await J("RAIN.drops.map(d=>d.t).join()"); await pg.wait_for_timeout(300)
            check("Back asks first, and the rain stops meanwhile", await pg.locator(".sheet:has-text('Leave the game?')").count() == 1 and a == await J("RAIN.drops.map(d=>d.t).join()"))
            await J("showUpdateBanner('content','','',99,false,'')"); check("an update doesn't interrupt the round", await pg.locator(".sheet.upd").count() == 0)
            await pg.locator("text=Keep playing").click(); await pg.wait_for_timeout(300)
            await J("RAIN.score=12"); xp0 = await J("xpTotal()")
            await J(f"rainTap({OTHER})"); await pg.wait_for_timeout(1700); t = await pg.locator("#app").inner_text()
            check("three mistakes: end page with score, points and words to practise", await J("cur().s") == "gameover" and "12" in t and "+36 points" in t and "Hard" in t and "WORDS TO PRACTISE" in t.upper() and await pg.locator(".gmList .mini").count() == 3)
            check("points and best score saved, day counts for the streak", await J("xpTotal()") - xp0 == 36 and await J("ST.games.rain===12&&ST.games.pts===36&&ST.days.includes(todayStr())"))
            await pg.screenshot(path=str(SHOTS / "g1_rain_end.png"))
            await pg.locator("text=Play again").click(); await pg.wait_for_timeout(150)
            check("Play again starts a new round", await J("cur().s==='rain'&&RAIN.phase==='ready'&&RAIN.lives===3") and "best 12" in await pg.locator(".rLv.on").inner_text())
            await J("rainStart()"); await pg.wait_for_timeout(200); await J("appBack()"); await pg.wait_for_timeout(300); await pg.locator("text=Leave the game").last.click(); await pg.wait_for_timeout(300)
            check("Leave the game → back where it was opened", await J("cur().s") == "home" and await J("RAIN") is None)
            previous = None
            for n in (0, 2, 5):   # closing the app right after a round loses nothing
                await J("ST.games.rain=0;ST.games.pts=0;ST.wrong=[];ST.days=[];save();go('rain');rainStart()"); await pg.wait_for_timeout(200)
                before = await J("xpTotal()")
                await J(f"(RAIN.score={n},RAIN.lives=1,rainTap({OTHER}))")
                await pg.locator(".gmEnd").wait_for()
                s = await J("(()=>{const o=JSON.parse(localStorage.dd_state_v1);return [cur().s,o.games.rain,o.games.pts,o.wrong.length,o.days.length]})()")
                check(f"round with {n} right is saved at once {s}", s == ["gameover", n, n * 3, 1, 1 if n >= 5 else 0])
                # Compare the exact strings privately. Log only synthetic game fields and equality flags.
                mistake, saved, in_memory = await J("[ST.wrong[0]?.key, localStorage.dd_state_v1, [ST.games.rain,ST.games.pts,xpTotal(),ST.wrong[0]?.key]]")
                await pg.reload()
                restored = await J("[ST.games.rain,ST.games.pts,xpTotal(),ST.wrong[0]?.key]")
                expected = [n, n * 3, before + n * 3, mistake]
                initial, start, level = await J("[window.__initialRaw,window.__rainAtStart,S().rainLv]")
                disk = json.loads(saved)
                xp = disk["xp"]
                persisted = [disk["games"]["rain"], disk["games"]["pts"],
                             (xp.get("base") or 0) + sum(xp["days"].values()) - sum(disk.get("spent", {}).values()),
                             disk["wrong"][0]["key"] if disk["wrong"] else None]
                first = [start.get(k) for k in ("best","points","xp","mistake")] if start else None
                trace = dict(n=n, memory=in_memory == expected, saved=persisted == expected,
                             initial=first == expected, restored=restored == expected,
                             exact=initial == saved, older=previous is not None and initial == previous,
                             beforeLevel=disk["settings"].get("rainLv"), startLevel=start and start.get("level"),
                             loadedLevel=level)
                print("TRACE", json.dumps(trace, separators=(",",":")), flush=True)
                previous = saved
                if not all(trace[k] for k in ("memory","saved","initial","restored","exact")):
                    print("SNAPSHOTS", json.dumps([expected,in_memory,persisted,first,restored]))
                if restored != expected:
                    start = await J("window.__rainAtStart")
                    print(f"Rain reload (best, points, XP, mistake): expected={expected}, restored={restored}, storage at page start={start}")
                check(f"reload keeps score, game points, total XP and mistake at {n}", restored == expected)
            # speed: 5 right = one step faster
            await J("go('rain');rainStart();RAIN.score=0"); await pg.wait_for_timeout(300); s1 = await J("new Promise(r=>{const d=RAIN.drops[0],a=d.t;setTimeout(()=>r(d.t-a),400)})")
            await J("RAIN.score=60;RAIN.drops[0].t=0"); s2 = await J("new Promise(r=>{const d=RAIN.drops[0],a=d.t;setTimeout(()=>r(d.t-a),400)})")
            check(f"it gets faster ({s1:.3f} → {s2:.3f})", s2 > s1 * 1.8)
            # Easy and Medium: more lives, fewer points a word, their own best score
            for k, lives, pts in (("easy", 10, 1), ("medium", 6, 2)):
                await J(f"STACK=[{{s:'quizhub'}}];render(true);ST.games.pts=0;save();go('rain');rainLevel('{k}');rainStart()"); await pg.wait_for_timeout(300)
                hp = await J("(()=>{const l=document.querySelector('#rLives').getBoundingClientRect();return [RAIN.lives, document.querySelectorAll('#rLives').length && l.height<34 && l.right<=innerWidth]})()")
                check(f"{k}: {lives} hearts in one line", hp == [lives, True])
                xp0 = await J("xpTotal()")
                await J(f"(RAIN.score=8,RAIN.lives=1,rainTap({OTHER}))"); await pg.locator(".gmEnd").wait_for()
                got = await J(f"[xpTotal()-{xp0}, ST.games.rainBy.{k}, ST.games.rain]")
                check(f"{k}: {pts} point(s) a word, best score kept apart from Hard {got}", got == [8 * pts, 8, 5])
            check(f"rain: no errors {errs}", not errs and not await J("__csp.length")); await pg.close()

        async def pairs():
            pg, errs = await phone({"settings": {"myLv": "A1"}}); J = pg.evaluate
            bad = await J("""(()=>{let bad=[];for(let i=0;i<60;i++){pairsStart([6,8,10][i%3]);const c=PAIRS.cards,ids=[...new Set(c.map(x=>x.id))];
              if(c.length!==PAIRS.size*2||ids.length!==PAIRS.size||ids.some(id=>c.filter(x=>x.id===id).length!==2||c.filter(x=>x.id===id&&x.e).length!==1))bad.push('cards');
              const ps=ids.map(id=>PIC_ALL.find(p=>p.w&&p.w.id===id));if(ps.some((p,k)=>ps.some((q,m)=>m>k&&(sameMeaning(p.w.en,q.w.en)||p.groups.some(g=>q.groups.includes(g))))))bad.push('mixed up');
              if(ps.some(p=>p.w.lvl!=='A1'))bad.push('level');leaveGame()}return [...new Set(bad)]})()""")
            check(f"60 boards: every picture has its one word, nothing can be mixed up {bad}", not bad)
            await J("pairsStart(6)"); await pg.wait_for_timeout(150)
            check("12 cards, all face down", await pg.locator(".pCard").count() == 12 and await pg.locator(".pCard.up").count() == 0)
            a, m, x = await J("(()=>{const c=PAIRS.cards,a=c.findIndex(k=>!k.e),m=c.findIndex((k,i)=>i!==a&&k.id===c[a].id);return [a,m,c.findIndex((k,i)=>k.id!==c[a].id&&!k.e)]})()")
            await pg.locator(f'.pCard[data-i="{a}"]').click(); await pg.wait_for_timeout(60)
            check("a word card is read aloud when it is turned over", (await J("__said"))[-1] == await J(f"label(W[PAIRS.cards[{a}].id])"))
            await pg.locator(f'.pCard[data-i="{a}"]').click(); check("tapping the same card twice does nothing", await J("PAIRS.tries===0&&PAIRS.open.length===1"))
            await pg.locator(f'.pCard[data-i="{x}"]').click(); check("wrong pair: one try", await J("PAIRS.tries===1&&PAIRS.found.length===0"))
            await pg.wait_for_timeout(1500); check("…and both turn back", await pg.locator(".pCard.up").count() == 0)
            await pg.locator(f'.pCard[data-i="{a}"]').click(); await pg.locator(f'.pCard[data-i="{m}"]').click(); await pg.wait_for_timeout(80)
            check("right pair stays open", await pg.locator(".pCard.found").count() == 2 and await J("PAIRS.found.length===1") and "1 of 6" in await pg.locator(".qtop").inner_text())
            # miss one word twice although its partner was seen
            hard = await J("(()=>{const c=PAIRS.cards,f=c.findIndex(k=>k.e&&!PAIRS.found.includes(k.id)),p=c.findIndex(k=>!k.e&&k.id===c[f].id),o=c.findIndex(k=>k.id!==c[f].id&&!PAIRS.found.includes(k.id));pairsTap(p);pairsTap(o);pairsTap(f);pairsTap(o);pairsTap(f);pairsTap(o);pairsTap(f);return c[f].id})()")
            await J("appBack()"); await pg.wait_for_timeout(300); check("Back asks first", await pg.locator(".sheet:has-text('Leave the game?')").count() == 1)
            await pg.locator("text=Keep playing").click(); await pg.wait_for_timeout(350)
            await J("(()=>{while(PAIRS.open.length)pairsTap(PAIRS.cards.findIndex((k,i)=>k.id===PAIRS.cards[PAIRS.open[0]].id&&i!==PAIRS.open[0]));PAIRS.cards.forEach((c,i)=>{if(!PAIRS.found.includes(c.id)){pairsTap(i);pairsTap(PAIRS.cards.findIndex((x,k)=>k!==i&&x.id===c.id))}})})()")
            await pg.wait_for_timeout(1500); t = await pg.locator("#app").inner_text()
            check("all pairs found: end page, +15 points", await J("cur().s") == "gameover" and "+15 points" in t and await J("ST.games.pts===15&&ST.games.pairs[6]>=6"))
            check("a word missed twice: words to practise + wrong answers", "WORDS TO PRACTISE" in t.upper() and await pg.locator(".gmList .mini").count() == 1 and await J(f"ST.wrong.some(q=>q.key==='de:'+{json.dumps(hard)}&&q.options.includes(q.a))"))
            await pg.locator("text=Play again").click(); await pg.wait_for_timeout(150); check("Play again: a new board of the same size", await J("cur().s==='pairs'&&PAIRS.size===6&&PAIRS.tries===0"))
            await pg.set_viewport_size({"width": 320, "height": 568}); await J("leaveGame();pairsStart(10)"); await J("PAIRS.found=PAIRS.cards.map(c=>c.id);render()")
            wide = await J("""(()=>{const s=document.querySelector('.pWord'),room=s.parentElement.clientWidth,bad=[];for(const p of pics().filter(p=>p.w.de.length<=9)){s.style.setProperty('--n',Math.max(4,p.w.de.length));
              s.textContent=p.w.de;const r=document.createRange();r.selectNodeContents(s);const b=r.getBoundingClientRect();if(b.width>room-2||r.getClientRects().length>1&&!/-/.test(p.w.de))bad.push(p.w.de+' '+Math.round(b.width)+'/'+room)}return bad})()""")
            check(f"smallest phone: every picture word fits on its card {wide[:5]}", not wide)
            await J("leaveGame();pairsStart(6)"); await J("appBack()"); await pg.wait_for_timeout(200); check("nothing played yet: Back leaves without asking", await J("cur().s") == "home" and await pg.locator(".sheet").count() == 0)
            check(f"pairs: no errors {errs}", not errs and not await J("__csp.length")); await pg.close()

        async def puzzle():
            pg, errs = await phone(clock="2026-12-24T10:00:00"); J = pg.evaluate
            for g, w, want in [("stein", "stark", "ok ok no no no"), ("kasse", "stark", "near near near no no"), ("essen", "Seite", "near near no near no"), ("sssss", "Tasse", "no no ok ok no"), ("abend", "Abend", "ok ok ok ok ok"), ("ärmel", "Käfer", "near near no ok no"), ("nenne", "Enkel", "near near no no near")]:
                r = " ".join(await J(f"puzzleMarks('{g}','{w}')")); check(f"marks {g} / {w}: {r}", r == want)
            days = await J("(()=>{const o=[];for(let i=0;i<246;i++){const d=new Date(2026,11,21+i,12);o.push(puzzleWord(dayKey(d)).de)}return o})()")
            check(f"246 days, 246 different words, first {days[:4]}", len(set(days)) == 246 and days[:4] == ["stark", "Konto", "Radio", "Zunge"])
            check("every phone gets the same word (the date decides), also after the list ends", await J("puzzleWord('2026-12-24').de") == "Zunge" and await J("puzzleWord('2027-08-24').de") == "stark" and await J("puzzleWord('2026-12-20').de.length") == 5)
            await J("go('puzzle')"); await pg.wait_for_timeout(150)
            check("30 empty fields and a German keyboard with ä ö ü ß", await pg.locator(".pzTile").count() == 30 and await J("['ä','ö','ü','ß'].every(c=>document.querySelector(`.pzKey[data-k=\"${c}\"]`))"))
            for k in "tisch": await pg.locator(f'.pzKey[data-k="{k}"]').click()
            await pg.locator('.pzKey[data-k="p"]').click(); check("no more than 5 letters", await J("document.querySelectorAll('.pzTile.typed').length") == 5)
            await pg.locator('.pzKey[data-k="enter"]').click(); await pg.wait_for_timeout(100)
            check("a guess that is a known word shows its meaning", "der Tisch = table" in await pg.locator("#pzNote").inner_text())
            check("the marks also have a sign and a spoken text, not only a colour", await J("document.querySelectorAll('.pzTile[aria-label*=\"not in the word\"]').length") == 5)
            await pg.keyboard.type("nase"); await pg.keyboard.press("Enter"); check("too short: not checked", await J("ST.games.cur.g.length") == 1)
            await pg.keyboard.press("Backspace"); await pg.keyboard.type("een"); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(80)
            check("a real keyboard works too", await J("ST.games.cur.g.join()") == "tisch,nasee" or await J("ST.games.cur.g.length") == 2)
            await J("showUpdateBanner('content','','',99,false,'')"); check("an update waits until the puzzle is left", await pg.locator(".sheet.upd").count() == 0)
            await J("puzzleHint()"); await pg.wait_for_timeout(80); n1 = await pg.locator("#pzNote").inner_text(); await J("puzzleHint()"); await pg.wait_for_timeout(80); n2 = await pg.locator("#pzNote").inner_text()
            check(f"hints: first kind and topic, then the meaning ({n2.splitlines()[0]})", "noun" in n1 and "tongue" not in n1 and "tongue" in n2 and await pg.locator("#pzHint:disabled").count() == 1)
            await J("location.reload()"); await pg.wait_for_timeout(500); await J("go('puzzle')"); await pg.wait_for_timeout(100)
            check("closing the app keeps the guesses", await J("ST.games.cur.g.length===2&&ST.games.cur.h===2") and await pg.locator(".pzTile.no,.pzTile.near,.pzTile.ok").count() == 10)
            xp0 = await J("xpTotal()"); await J("for(const c of 'zunge')puzzleKey(c);puzzleKey('enter')"); await pg.wait_for_timeout(1100); t = await pg.locator("#app").inner_text()
            check("solved: word, example, +20 points with two hints", "die Zunge" in t.replace("\n", " ") and "+20 points" in t and await J("xpTotal()") - xp0 == 20 and await J("ST.games.puz['2026-12-24']") == 3)
            check("the word is read aloud", (await J("__said"))[-1] == "die Zunge"); await pg.screenshot(path=str(SHOTS / "g2_puzzle_end.png"))
            await J("appBack();go('puzzle')"); await pg.wait_for_timeout(100); t = await pg.locator("#app").inner_text(); await J("for(const c of 'zunge')puzzleKey(c);puzzleKey('enter')")
            check("opened again the same day: the result, no second points", "new word tomorrow" in t and "points" not in t and await J("xpTotal()") - xp0 == 20 and await pg.locator(".pzKey").count() == 0)
            await J("puzzleShare()"); await pg.wait_for_timeout(300); s = await pg.locator(".shRes").inner_text()
            check("share text: tries and coloured squares, not the word", "3/6" in s and "🟩🟩🟩🟩🟩" in s and "unge" not in s.lower())
            await pg.locator(".shApp", has_text="WhatsApp").click(); u = (await J("__urls"))[-1]; check("WhatsApp gets the result and the app's link", u.startswith("https://wa.me/?text=Deutsch%20Daily") and "deutsch-daily" in u)
            await J("closeSheet(true);shareSheet();shareTo(0)"); check("Share this app still sends the normal text", (await J("__urls"))[-1].startswith("https://wa.me/?text=I'm%20learning"))
            await J("closeSheet(true);navTo('home');go('games')"); check("Games says: done today", "done today" in await pg.locator(".gmCard").inner_text())
            # next day: not solved
            await pg.clock.set_fixed_time("2026-12-25T10:00:00"); await J("go('puzzle')"); await pg.wait_for_timeout(100)
            check("next day: a new puzzle", await J("puzzleWord().de") == "Pizza" and await pg.locator(".pzTile.no").count() == 0 and await J("puzzleRun()") == 1)
            await J("for(const w of ['aaaaa','bbbbb','ccccc','ddddd','eeeee','fffff']){for(const c of w)puzzleKey(c);puzzleKey('enter')}"); await pg.wait_for_timeout(150); t = await pg.locator("#app").inner_text()
            check("not solved: shows the word, +10 for trying, goes to the wrong answers", "die Pizza" in t.replace("\n", " ") and "+10 points" in t and await J("ST.games.puz['2026-12-25']===0&&ST.wrong.some(q=>q.key.startsWith('en:')&&q.a==='die Pizza')"))
            check(f"puzzle: no errors {errs}", not errs and not await J("__csp.length")); await pg.close()

        async def points():
            pg, errs = await phone(clock="2026-12-24T10:00:00"); J = pg.evaluate
            got = await J("[gamePoints(40),gamePoints(100),gamePoints(40),gamePoints(5),ST.games.pts,ST.xp.days[todayStr()]]")
            check(f"at most 150 game points a day {got}", got[:5] == [40, 100, 10, 0, 150])
            await J("navTo('home');go('games')"); check("the card says so", "150 of 150" in await pg.locator(".gmCard").inner_text())
            await pg.clock.set_fixed_time("2026-12-25T00:10:00"); check("new day: points again", await J("gamePoints(40)") == 40 and await J("ST.games.pts") == 40)
            # sync with another phone
            ok = await J("""(()=>{ST.games={day:todayStr(),pts:40,rain:20,pairs:{6:9},puz:{'2026-12-24':3},cur:{d:todayStr(),g:['tisch'],h:0}};
              const ch=gamesMerge({day:todayStr(),pts:90,rain:12,pairs:{6:7,8:14},puz:{'2026-12-24':5,'2026-12-23':0},cur:{d:todayStr(),g:['tisch','kasse'],h:1}});const g=ST.games;
              return ch&&g.pts===90&&g.rain===20&&g.pairs[6]===7&&g.pairs[8]===14&&g.puz['2026-12-24']===3&&g.puz['2026-12-23']===0&&g.cur.g.length===2&&!gamesMerge(JSON.parse(JSON.stringify(g)))})()""")
            check("two phones: the best of both is kept, merging twice changes nothing", ok)
            both = await J("""(()=>{const t=todayStr(),mk=(r,g,h=0)=>({day:t,pts:0,rain:0,pairs:{},puz:r===null?{}:{[t]:r},cur:{d:t,g,h}}),bad=[];
              const L=[mk(null,[]),mk(null,['tisch']),mk(null,['kasse']),mk(null,['tisch','kasse'],1),mk(0,['aaaaa','bbbbb','ccccc','ddddd','eeeee','fffff']),mk(2,['tisch','pizza']),mk(3,['tisch','kasse','pizza']),mk(3,['kasse','tisch','pizza'],2)];
              const merge=(a,b)=>{ST.games=JSON.parse(JSON.stringify(a));gamesMerge(JSON.parse(JSON.stringify(b)));const s=JSON.stringify(ST.games);if(gamesMerge(JSON.parse(JSON.stringify(b)))||JSON.stringify(ST.games)!==s)bad.push('again');return ST.games};
              L.forEach((a,i)=>L.forEach((b,j)=>{const x=JSON.stringify(merge(a,b)),y=JSON.stringify(merge(b,a));if(x!==y)bad.push(i+'/'+j)}));
              const w=merge(L[4],L[5]);if(w.puz[t]!==2||w.cur.g.length!==2)bad.push('win');const k=merge(L[5],L[4]);if(k.puz[t]!==2||k.cur.g.length!==2)bad.push('keep');
              const stale=mk(2,L[4].cur.g,2),win=mk(2,['tisch','pizza'],1);
              for(const [a,b] of [[stale,win],[win,stale],[L[4],win],[win,L[4]]]){
                const x=merge(a,b);if(x.puz[t]!==2||JSON.stringify(x.cur)!==JSON.stringify(win.cur))bad.push('winning board and hints');
              }
              const o=merge({...L[0],puz:{'2026-12-24':0}},{puz:{'2026-12-24':4}});if(o.puz['2026-12-24']!==4)bad.push('older day');return bad})()""")
            check(f"puzzle on two phones: the better result wins with its own guesses, in both directions {both}", not both)
            evil = await J("""(()=>{const a=JSON.stringify(ST.games);[null,5,'x',[],{pts:1e9,day:todayStr()},{rain:-5},{rain:'99'},{pairs:{'<img>':1,6:0,8:-1}},{puz:{'<b>':1,'2026-12-01':99}},
              {cur:{d:todayStr(),g:['<img src=x>','a','b','c'],h:0}},{cur:{d:todayStr(),g:Array(50).fill('tisch'),h:0}},{cur:{d:todayStr(),g:'tisch'}}].forEach(x=>gamesMerge(x));return a===JSON.stringify(ST.games)})()""")
            check("bad cloud data is refused", evil)
            check("Easy/Medium bests merge: only real levels and numbers", await J("""(()=>{ST.games.rainBy={easy:4};const ch=gamesMerge({rainBy:{easy:30,medium:'9',hard:99,'<b>':5}});
              return ch&&ST.games.rainBy.easy===30&&!('medium' in ST.games.rainBy)&&!('hard' in ST.games.rainBy)&&!('<b>' in ST.games.rainBy)&&!gamesMerge({rainBy:{easy:3}})})()"""))
            check("games are part of the online backup and go through the merge", await J("(()=>{const d=mergeCloud({games:{rain:77}});return d&&ST.games.rain===77})()"))
            check(f"points: no errors {errs}", not errs); await pg.close()
        await rain()   # alone: it measures speed
        # This branch isolates the existing Rain case only.
        await b.close()
    print("\n" + ("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails))); raise SystemExit(1 if fails else 0)
asyncio.run(main())
