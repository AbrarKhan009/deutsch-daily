#!/usr/bin/env python3
"""Smart review (spaced repetition) and the daily reminder settings (content v45)."""
import asyncio
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "build" / "index.html").as_uri(); SHOTS = ROOT / "shots"
NEW_APK = """window.__rem=[];window.__ask=0;window.__test=0;window.__allowed=true;
window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.4.0',versionCode:7})},checkUpdates(){},reloadApp(){},openUrl(){},
  setReminder(j){__rem.push(JSON.parse(j))},notifAllowed(){return __allowed},notifAsk(){__ask++},notifSettings(){},testReminder(){__test++}};"""
OLD_APK = "window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.3.0',versionCode:6})},checkUpdates(){},reloadApp(){},openUrl(){}};"
async def main():
    fails = []
    def check(name, cond): print(("✓ " if cond else "✗ ") + name); cond or fails.append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(pre=""):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)
            await ctx.add_init_script("window.__noWelcome=1;window.__noFun=1;" + pre)
            pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(400); return pg, errs
        async def play(pg, right):
            """answer every question of the running quiz (right or wrong)"""
            n = await pg.evaluate("QZ.qs.length")
            for _ in range(n):
                await pg.evaluate("""ok => { const q = QZ.qs[QZ.i]; let k = q.options.indexOf(q.a); if (!ok) k = q.options.findIndex(o => o !== q.a); answer(k); }""", right)
                await pg.evaluate("nextQ()"); await pg.wait_for_timeout(30)

        # ---------- smart review ----------
        pg, errs = await phone(NEW_APK)
        await pg.evaluate("go('today')"); await pg.wait_for_timeout(300)
        wid = await pg.evaluate("document.querySelector('.wcard').dataset.id")
        await pg.click(".wcard .btn.full"); await pg.wait_for_timeout(1200)
        r = await pg.evaluate("w => srsGet(w)", wid)
        check("learning a word plans its first review for tomorrow", r and r["s"] == 0 and r["due"] == await pg.evaluate("dayPlus(1)"))
        await pg.evaluate("navTo('practice')"); await pg.wait_for_timeout(200)
        check("no review card while nothing is due", await pg.locator(".revCard").count() == 0)
        # 25 learned words due today
        ids = await pg.evaluate("""(() => { const ids = WORDS.slice(0, 25).map(w => w.id); ids.forEach(id => { ST.learned[id] = Date.now() - 864e5; srsPut(id, 1, todayStr(), 100); }); save(); render(); return ids; })()""")
        card = pg.locator(".revCard")
        check("Practice shows 'Smart review · N words due'", await card.count() == 1 and "26 words due" in await card.inner_text() or "25 words due" in await card.inner_text())
        await pg.screenshot(path=str(SHOTS / "rv1_home.png"))
        await pg.evaluate("navTo('quizhub')"); await pg.wait_for_timeout(200)
        check("Quiz screen lists Smart review with the due count", "due today" in await pg.locator("text=Smart review").locator("xpath=..").inner_text())
        await pg.evaluate("startQuiz('review')"); await pg.wait_for_timeout(300)
        check("a review round has at most 20 words", await pg.evaluate("QZ.qs.length") == 20 and await pg.evaluate("QZ.title") == "Smart review")
        check("every review question is about a due word", await pg.evaluate("QZ.qs.every(q => srsDue().includes(qWordId(q)))"))
        asked = await pg.evaluate("QZ.qs.map(q => qWordId(q))")
        await play(pg, True)
        st = await pg.evaluate("ids => ids.map(id => srsGet(id))", asked)
        check("right answer → next step (3 days → here step 2 = 7 days)", all(x["s"] == 2 and x["due"] == st[0]["due"] for x in st) and st[0]["due"] == await pg.evaluate("dayPlus(7)"))
        res = await pg.locator(".result").inner_text()
        check("review gives points", "points" in res)
        check("result offers 'Review more' while words are still due", "Review more" in res)
        await pg.screenshot(path=str(SHOTS / "rv2_result.png"))
        await pg.evaluate("retry()"); await pg.wait_for_timeout(300)
        left = await pg.evaluate("QZ.qs.length")
        check("second round has the rest", left == 26 - 20 or left == 25 - 20)
        asked2 = await pg.evaluate("QZ.qs.map(q => qWordId(q))")
        await play(pg, False)
        st2 = await pg.evaluate("ids => ids.map(id => srsGet(id))", asked2)
        check("wrong answer → back to tomorrow (step 0)", all(x["s"] == 0 and x["due"] == st2[0]["due"] for x in st2) and st2[0]["due"] == await pg.evaluate("dayPlus(1)"))
        check("wrong review answers go to the Wrong list", await pg.evaluate("ST.wrong.length") >= len(asked2))
        res = await pg.locator(".result").inner_text()
        check("result says review is done when nothing is left", "Review done for today" in res and "Try again" not in res)
        await pg.evaluate("navTo('practice')"); await pg.wait_for_timeout(200)
        check("Practice card shows 'Review done' with tomorrow's count", "Review done for today" in await pg.locator(".revCard").inner_text() and "come back tomorrow" in await pg.locator(".revCard").inner_text())
        # steps: 1 → 3 → 7 → 30 → 90 days, then stays at 90
        steps = await pg.evaluate("""(() => { const id = 'x'; const out = []; ST.learned[id] = 1; srsSet(id, 0); for (let i = 0; i < 6; i++){ const r = srsGet(id); out.push([r.s, r.due]); srsAnswer(id, true); } delete ST.learned[id]; delete ST.srs[id]; return out; })()""")
        exp = await pg.evaluate("[1,3,7,30,90,90].map(dayPlus)")
        check("intervals are 1, 3, 7, 30, 90, 90 days", [d for _, d in steps] == exp)
        # unlearn removes the word from review
        await pg.evaluate("w => unlearn(w)", ids[0])
        check("undo 'learned' removes the review", await pg.evaluate("w => !srsGet(w) && !srsDue().includes(w)", ids[0]))
        # old learners: words without a date are spread out, never all at once
        spread = await pg.evaluate("""(() => { ST.srs = {}; ST.learned = {}; WORDS.slice(0, 3000).forEach((w, i) => ST.learned[w.id] = 1e12 + i); srsFill();
          const per = {}; Object.keys(ST.srs).forEach(id => { const d = srsGet(id).due; per[d] = (per[d] || 0) + 1; });
          return {today: srsDue().length, max: Math.max(...Object.values(per)), days: Object.keys(per).length, all: Object.keys(ST.srs).length === Object.keys(ST.learned).length ? 3000 : 0}; })()""")
        check("3000 old words: none due today, at most 34 a day, spread over about 90 days", spread["today"] == 0 and spread["max"] <= 34 and 85 <= spread["days"] <= 90 and spread["all"] == 3000)
        size = await pg.evaluate("JSON.stringify(ST.srs).length")
        check("review data for 3000 words is small (%d KB)" % (size // 1024), size < 120000)
        # two phones: the newer answer wins
        m = await pg.evaluate("""(() => { const id = WORDS[0].id; srsPut(id, 1, '2027-01-01', 500); const ch = srsMerge({[id]: '3|270301|' + (900).toString(36)});
          const a = srsGet(id).s; srsMerge({[id]: '0|270101|' + (10).toString(36)}); return [ch, a, srsGet(id).s, srsMerge({[id]: 123}), srsMerge({[id]: 'x'.repeat(50)})]; })()""")
        check("merge: newer review wins, older or broken ones are ignored", m == [True, 3, 3, False, False])
        check("review dates are saved online", await pg.evaluate("(() => { SES = {uid:'t', email:'', name:''}; const d = JSON.parse(summary().data); SES = null; return !!d.srs; })()"))
        await pg.evaluate("doReset()"); await pg.wait_for_timeout(200)
        check("reset clears the review plan", await pg.evaluate("!Object.keys(ST.srs).length && !srsDue().length"))
        check("no JS errors (review)", not errs)

        # ---------- daily reminder (new app) ----------
        pg, errs = await phone(NEW_APK)
        await pg.evaluate("ST.learned[WORDS[0].id] = Date.now(); srsSet(WORDS[0].id, 0); save(); render()"); await pg.wait_for_timeout(500)
        check("home asks once: 'Daily reminder · Turn on'", await pg.locator(".remAsk").count() == 1)
        await pg.screenshot(path=str(SHOTS / "rv3_ask.png"))
        last = await pg.evaluate("__rem[__rem.length - 1]")
        check("the app always tells the phone the reminder data", last and last["on"] is False and last["h"] == 19 and last["active"] == await pg.evaluate("todayStr()"))
        check("the phone gets tomorrow's review count", last["due"][await pg.evaluate("dayPlus(1)")] == 1 and last["due"][await pg.evaluate("todayStr()")] == 0)
        check("texts for streak / review / general are sent", all(k in last["msg"] for k in ["streakT", "streakX", "revT", "revX", "genT", "genX"]) and "{n}" in last["msg"]["streakT"])
        await pg.click(".remAsk .btn:not(.ghost)"); await pg.wait_for_timeout(600)
        last = await pg.evaluate("__rem[__rem.length - 1]")
        check("Turn on (permission already given) → reminder on at 19:00", await pg.evaluate("S().remOn") and last["on"] is True and last["h"] == 19)
        check("the home question disappears", await pg.locator(".remAsk").count() == 0)
        await pg.evaluate("navTo('settings')"); await pg.wait_for_timeout(300)
        sec = pg.locator(".sec", has_text="Daily reminder")
        check("Settings has a Daily reminder section", await sec.count() == 1)
        await pg.click("text=21:00"); await pg.wait_for_timeout(600)
        check("changing the time → phone gets 21:00", (await pg.evaluate("__rem[__rem.length - 1]"))["h"] == 21)
        await pg.click("text=Send test"); await pg.wait_for_timeout(200)
        check("'Send test' asks the phone for a test notification", await pg.evaluate("__test") == 1)
        await pg.locator(".sec", has_text="Daily reminder").scroll_into_view_if_needed(); await pg.screenshot(path=str(SHOTS / "rv4_settings.png"))
        await pg.click("button[aria-label='Daily reminder']"); await pg.wait_for_timeout(600)
        check("turning it off → phone gets on:false", (await pg.evaluate("__rem[__rem.length - 1]"))["on"] is False)
        # Android 13: permission not given yet
        await pg.evaluate("__allowed = false"); await pg.click("button[aria-label='Daily reminder']"); await pg.wait_for_timeout(300)
        check("no permission yet → app asks Android for it", await pg.evaluate("__ask") == 1 and not await pg.evaluate("S().remOn"))
        await pg.evaluate("onNotifPerm(true)"); await pg.wait_for_timeout(500)
        check("permission given → reminder on", await pg.evaluate("S().remOn") and (await pg.evaluate("__rem[__rem.length - 1]"))["on"] is True)
        await pg.click("button[aria-label='Daily reminder']"); await pg.wait_for_timeout(300)
        await pg.click("button[aria-label='Daily reminder']"); await pg.wait_for_timeout(300); await pg.evaluate("onNotifPerm(false)"); await pg.wait_for_timeout(400)
        check("permission refused → explains and offers phone settings", "Notifications are off" in await pg.locator(".sheet").inner_text() and not await pg.evaluate("S().remOn"))
        check("no JS errors (reminder)", not errs)

        # ---------- old app (1.3.0): no reminder functions ----------
        pg, errs = await phone(OLD_APK)
        await pg.evaluate("ST.days.push('2026-01-01'); save(); render()"); await pg.wait_for_timeout(300)
        check("old app: no reminder question on home", await pg.locator(".remAsk").count() == 0)
        await pg.evaluate("navTo('settings')"); await pg.wait_for_timeout(300)
        check("old app: Settings says the reminder needs app 1.4.0", "needs the new app version (1.4.0)" in await pg.locator(".wrap").inner_text())
        check("no JS errors (old app)", not errs)
        # browser version
        pg, errs = await phone()
        await pg.evaluate("navTo('settings')"); await pg.wait_for_timeout(300)
        check("browser: review works without the app", await pg.evaluate("typeof srsDue() === 'object'") and not errs)
        await b.close()
    print("\n" + ("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails))); raise SystemExit(1 if fails else 0)
asyncio.run(main())
