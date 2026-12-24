#!/usr/bin/env python3
"""Content v34: levels, badges, daily goal, weekly challenge, streak freeze and word of the day."""
import asyncio
import datetime
import json
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
URL = (ROOT / "build" / "index.html").as_uri()
MOCK = "window.AndroidApp = { setDark(){}, appInfo(){ return '{\"versionName\":\"1.3.0\",\"versionCode\":6}'; }, checkUpdates(){}, reloadApp(){}, openUrl(){}, speak(){}, speakWith(){} };"
def day(n): return (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(state, dark=False):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2); await ctx.add_init_script(MOCK)
            pg = await ctx.new_page(); await pg.add_init_script("window.__noWelcome = 1; Date.prototype.getHours = function(){ return 12; }"); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.evaluate(f"localStorage.setItem('dd_state_v1', JSON.stringify({json.dumps(state)})); location.reload()")
            await pg.wait_for_timeout(900); return pg, errs
        J = None
        # ---- existing user with progress: no popup flood on the first start
        pg, errs = await phone({"settings": {"theme": "light"}, "days": [day(0)], "xp": {"base": 4700, "days": {}}, "quiz": {"taken": 12, "pctSum": 900, "best": 100}})
        J = pg.evaluate
        check("first start: no popups for old progress", await pg.locator(".sheet").count() == 0)
        check("first start: old badges are given silently", await J("['q1','q10','perfect'].every(k => ST.badges[k])"))
        check("first start: old badges give no points (no sudden jump)", await J("xpTotal()") == 4700)
        check("badge points: every badge has points, harder ones more", await J("BADGES.length === 44 && new Set(BADGES.map(b => b.id)).size === 44 && BADGES.every(b => badgePts(b.id) > 0 && BADGE_GROUPS.some(g => g[0] === b.group)) && BADGES_V40.every(id => BADGE[id]) && badgePts('w1000') < badgePts('w2000') && badgePts('s100') < badgePts('s365') && badgePts('w1') < badgePts('w50') && badgePts('w50') < badgePts('w1000') && badgePts('s3') < badgePts('s100') && badgePts('q1') < badgePts('q50') && badgePts('lvA2') < badgePts('lvB1')"))
        await J("navTo('me')")
        check("Me shows level and weekly challenge", await pg.locator(".funCard").count() == 1 and "A1 Learner" in await pg.locator(".funCard").inner_text())
        await J("go('extras')")
        check("Daily extras shows the word of the day (A1)", await pg.locator(".wotd").count() == 1 and await J("wotd().lvl") == "A1")
        await pg.screenshot(path=str(SHOTS / "f1_home.png"))
        # level up
        await J("ST.xp.base = 10500; render()"); await pg.wait_for_timeout(800)
        check("level up popup", "Level up" in await pg.locator(".sheet").inner_text() and "A1 Pro" in await pg.locator(".sheet").inner_text())
        await pg.screenshot(path=str(SHOTS / "f2_levelup.png"))
        await J("closeSheet(true)"); await pg.wait_for_timeout(200)
        # first word → badge
        xp0 = await J("xpTotal()")
        await J("ST.learned[WORDS.find(w => w.lvl === 'B1').id] = Date.now(); render()"); await pg.wait_for_timeout(800)
        check("new badge popup", "First word" in await pg.locator(".sheet").inner_text())
        check("new badge popup shows its points (+50)", "+50 points" in await pg.locator(".sheet").inner_text())
        check("new badge gives its points once (+50)", await J("xpTotal()") - xp0 == 50)
        await pg.screenshot(path=str(SHOTS / "f2b_badge_points.png"))
        await J("closeSheet(true); render()"); await pg.wait_for_timeout(800)
        check("a badge pops up only once", await pg.locator(".sheet").count() == 0 and await J("xpTotal()") - xp0 == 50)
        await J("go('badges')"); await pg.wait_for_timeout(300)
        check("badges screen: earned and locked badges", await pg.locator(".bgItem.on").count() == 4 and await pg.locator(".bgItem").count() == 44)
        check("badges screen: each locked badge shows its points", await pg.locator(".bgItem:not(.on) .bgPts").count() == 40 and "+10,000 points" in await pg.locator("#app").inner_text() and await pg.locator(".bgItem.on .bgPts").count() == 0)
        check("badges screen: 6 groups", await pg.locator(".bgCat").count() == 6)
        nx = await J("[...document.querySelectorAll('.bgItem.next')].map(e => e.dataset.bg)")
        check(f"next badge of each kind shows progress ({nx})", "w50" in nx and "w100" not in nx and "q50" in nx and "p5" in nx and await pg.locator(".bgItem[data-bg=w50] .bgProg").count() == 1 and f"{await J('learnedCount()')} of 50" in await pg.locator(".bgItem[data-bg=w50]").inner_text())
        await pg.screenshot(path=str(SHOTS / "f3_badges.png"), full_page=True)
        # ---- v40 counters and badges
        check("existing learner: v40 badges already reached are given silently (q10 user has no surprise points)", await J("ST.flags.bg40 === 1"))
        h = await J("cnt().perfect || 0"); await J("STACK=[{s:'home',tab:'learn'}]; startQuiz('article'); QZ.score = QZ.qs.length; QZ.i = QZ.qs.length - 1; finishQuiz()"); await pg.wait_for_timeout(300)
        check("perfect quiz is counted", await J("cnt().perfect") == h + 1)
        check("night owl / early bird by the clock", await J("(() => { const real = Date.prototype.getHours; Date.prototype.getHours = () => 23; noteLearnTime(); const n = cnt().night; Date.prototype.getHours = () => 5; noteLearnTime(); const e = cnt().early; Date.prototype.getHours = real; return n === 1 && e === 1; })()"))
        check("comeback after 8+ days away", await J("(() => { const keep = ST.days.slice(); ST.days = ['2020-01-01']; delete cnt().comeback; noteLearnTime(); const r = cnt().comeback === 1; ST.days = keep; return r; })()"))
        check("counters are synced (higher number wins, earliest start wins)", await J("(() => { cnt().goals = 2; mergeCloud({cnt: {goals: 7, since: '2020-05-05', night: 1}}); mergeCloud({cnt: {goals: 3}}); return cnt().goals === 7 && cnt().since === '2020-05-05' && (SES = {uid: 't', name: 'T'}, JSON.parse(summary().data).cnt.goals === 7); })().valueOf() && (SES = null, true)"))
        for _ in range(6):   # the counters above unlock badges (Night owl, Early bird, Comeback …): let their popups come and go first
            await J("closeSheet(true); navTo('home')"); await pg.wait_for_timeout(900)
        check("new v40 badges unlock with points (Night owl, Early bird)", await J("!!(ST.badges.night && ST.badges.early)"))
        await J("closeSheet(true)")
        # daily goal
        await J("navTo('home')"); await pg.wait_for_timeout(500)
        xp = await J("xpTotal()")
        # Keep the word-of-the-day card available for the separate level test below.
        await J("""() => {
          const ids = ST.today.ids;
          const i = ids.indexOf(wotd().id);
          if (i !== -1) {
            ids[i] = WORDS.find(w => w.lvl === 'A1' && !ids.includes(w.id) && !isLearned(w.id)).id;
          }
          todayWords().forEach(id => ST.learned[id] = Date.now());
          render();
        }""")
        await pg.wait_for_timeout(900)
        check("daily goal: +50 once", await J("xpTotal()") - xp == 50 and await J("ST.flags.goalDay === todayStr()"))
        await J("render()"); await pg.wait_for_timeout(800)
        check("daily goal: not twice", await J("xpTotal()") - xp == 50)
        await J("closeSheet(true)")
        # weekly challenge: fulfil whichever challenge this week has
        c = await J("challenge().id")
        await J("""id => { const now = Date.now(), s = wkState();
          if (id === 'quiz') s.quiz = 5; if (id === 'perfect') s.perfect = 2;
          if (id === 'words') WORDS.slice(100, 141).filter(w => w.id !== wotd().id).slice(0, 40).forEach(w => ST.learned[w.id] = now);
          if (id === 'stories') READING.slice(0, 3).forEach(r => ST.read[r.id] = {at: now, score: 3, of: 3});
          if (id === 'exam') ['a1-h1','a1-h2'].forEach(k => ST.exam[k] = {at: now});
          if (id === 'days') for (let i = 0; i < 7; i++){ const d = new Date(); d.setDate(d.getDate() - i); const k = dayKey(d); if (k >= weekStart() && !ST.days.includes(k)) ST.days.push(k); } }""", c)
        if c == "days" and await J("challenge().val < challenge().goal"): await J("ST.wk.done = ''")   # early in the week: not enough days yet
        xp = await J("xpTotal()"); await J("closeSheet(true); render()"); await pg.wait_for_timeout(900)
        reached = await J("challenge().val >= challenge().goal")
        if reached:
            check(f"weekly challenge '{c}': popup and +300", "Weekly challenge done" in await pg.locator(".sheet").inner_text() and await J("xpTotal()") - xp >= 300)
            await pg.screenshot(path=str(SHOTS / "f4_challenge.png"))
            await J("closeSheet(true); render()"); await pg.wait_for_timeout(800)
            await J("navTo('me')")
            check("weekly challenge: reward only once, then hidden", await J("challenge().done") and await pg.locator(".funCard .wkCh").count() == 0)
        else: print(f"  (challenge '{c}' can't be finished on this weekday — skipped)")
        # finishing a quiz counts for the week and no popup appears during the quiz
        await J("closeSheet(true); startQuiz('article')"); await pg.wait_for_timeout(300)
        await J("ST.xp.base += 5000"); await pg.wait_for_timeout(700)
        check("no popup during a quiz", await pg.locator(".sheet").count() == 0)
        q0 = await J("wkState().quiz"); await J("QZ.score = QZ.qs.length; QZ.i = QZ.qs.length - 1; finishQuiz()"); await pg.wait_for_timeout(700)
        check("finished quiz counted for the week", await J("wkState().quiz") == q0 + 1 and await J("wkState().perfect") >= 1)
        check("no popup on the result screen", await pg.locator(".sheet").count() == 0)
        await J("navTo('home')"); await pg.wait_for_timeout(800)
        check("level popup comes after the quiz", await pg.locator(".sheet").count() == 1)
        await J("closeSheet(true)")
        await pg.locator(".extras55").click()
        # word of the day level
        await pg.locator(".wotd .link").click(); await pg.wait_for_timeout(300)
        await pg.locator(".sheet .pack", has_text="B1").click(); await pg.wait_for_timeout(400)
        check("word of the day: B1 chosen", await J("S().wotdLv") == "B1" and await J("wotd().lvl") == "B1")
        check("word of the day: same word all day", await J("wotd().id === wotd().id"))
        n = await J("learnedCount()"); await pg.locator(".wotd .btn").click(); await pg.wait_for_timeout(300)
        check("word of the day: mark as learned", await J("learnedCount()") == n + 1 and await J("isLearned(wotd().id)"))
        await J("closeSheet(true); navTo('settings')"); await pg.wait_for_timeout(300)
        check("settings: word of the day level", "Word of the day level" in await pg.locator("#app").inner_text())
        # sync
        d = json.loads(await J("(SES = {name:'x', email:'x'}, summary().data)")); await J("SES = null")
        check("badges, challenge and spent points are synced", all(k in d for k in ["badges", "wk", "spent", "freezes"]))
        check("merge: badges and spent points from another phone", await J("mergeCloud({badges:{s100:'2026-01-01'}, spent:{'2026-01-02':500}}) && ST.badges.s100 && spentTotal() >= 500"))
        check("no JS errors", not errs); errs and print(errs)
        # ---- streak freeze: 3-day streak ended the day before yesterday, 1200 points
        pg2, errs2 = await phone({"settings": {"theme": "dark"}, "days": [day(4), day(3), day(2)], "xp": {"base": 1200, "days": {}}, "badges": {}, "flags": {"lvl": 1}})
        await pg2.wait_for_timeout(600)
        t = await pg2.locator(".sheet").inner_text()
        check("missed one day: freeze offered", "You missed yesterday" in t and "3-day streak" in t)
        await pg2.screenshot(path=str(SHOTS / "f5_freeze.png"))
        await pg2.locator(".sheet .btn", has_text="Save my streak").click(); await pg2.wait_for_timeout(500)
        check("freeze: streak continues (5 days)", await pg2.evaluate("streak()") == 5)
        # A freeze can also complete the five-day challenge late in the week.
        check("freeze: exactly 500 spent, badges and weekly reward credited", await pg2.evaluate("""() => {
          const c = challenge();
          const bonus = c.id === 'days' && c.val >= 5 ? 300 : 0;
          const earned = Object.keys(ST.badges).reduce((a,k) => a + badgePts(k), bonus);
          return spentTotal() === 500 && xpTotal() === 1200 + earned - 500 && xpWeek() === earned;
        }"""))
        await pg2.evaluate("closeSheet(true); streakSheet()"); await pg2.wait_for_timeout(300)
        check("calendar shows the frozen day ❄️", "❄️" in await pg2.locator(".skCal").inner_text())
        await pg2.screenshot(path=str(SHOTS / "f6_frozen.png"))
        check("no JS errors (freeze)", not errs2); errs2 and print(errs2)
        pg3, _ = await phone({"settings": {"theme": "light"}, "days": [day(3), day(2)], "xp": {"base": 100, "days": {}}, "badges": {}, "flags": {"lvl": 0}})
        await pg3.wait_for_timeout(600)
        check("not enough points: freeze explained, no save button", "costs 500 points" in await pg3.locator(".sheet").inner_text() and await pg3.locator(".sheet .btn", has_text="Save my streak").count() == 0)
        pg4, _ = await phone({"settings": {"theme": "light"}, "days": [day(4), day(3)], "xp": {"base": 3000, "days": {}}, "badges": {}, "flags": {"lvl": 3}})
        await pg4.wait_for_timeout(600)
        check("missed two days: no freeze", await pg4.locator(".sheet", has_text="missed yesterday").count() == 0)
        # ---- update to v40: a learner with 120 quizzes gets "100 quizzes" silently, no sudden points, no popup
        pg5, _ = await phone({"settings": {"theme": "light"}, "days": [], "xp": {"base": 3000, "days": {}}, "quiz": {"taken": 120, "pctSum": 9000, "best": 90},
                              "badges": {"q1": "2026-01-01", "q10": "2026-01-01", "q50": "2026-01-01"}, "flags": {"lvl": 0}})
        await pg5.wait_for_timeout(600)
        check("update to v40: reached new badge given silently, no points, no popup", await pg5.evaluate("!!ST.badges.q100 && xpTotal() === 3000 && ST.flags.bg40 === 1") and await pg5.locator(".sheet").count() == 0)
        await b.close()
    print("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails)); raise SystemExit(1 if fails else 0)
asyncio.run(main())
