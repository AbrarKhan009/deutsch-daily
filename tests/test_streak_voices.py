#!/usr/bin/env python3
"""Content v34: tappable streak with a 7-day bonus, first-tap sound, and one voice per person in conversations."""
import asyncio
import datetime
import json
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
URL = (ROOT / "build" / "index.html").as_uri()
MOCK = """window.__said = []; window.AndroidApp = { setDark(){}, appInfo(){ return '{"versionName":"1.3.0","versionCode":6}'; }, checkUpdates(){}, reloadApp(){}, openUrl(){},
  speak(t){ __said.push([t, '', 0]); }, speakWith(t, v, r){ __said.push([t, v, r]); },
  ttsVoices(){ return JSON.stringify([{name:"de-de-x-deb-local", local:true}, {name:"de-de-x-deg-local", local:true}, {name:"de-de-x-dea-local", local:true}]); } };"""
def days(n, end=0, t=None):   # the n days up to `end` days ago (or before the day t), as YYYY-MM-DD
    t = t or datetime.date.today(); return [(t - datetime.timedelta(days=end + i)).isoformat() for i in range(n)][::-1]
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox", "--autoplay-policy=user-gesture-required"])
        async def phone(state, mock=MOCK, when=None):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2); await ctx.add_init_script(mock)
            pg = await ctx.new_page(); await pg.add_init_script("window.__noWelcome = 1"); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            if when: await pg.clock.install(time=when)
            await pg.goto(URL); await pg.evaluate(f"localStorage.setItem('dd_state_v1', JSON.stringify({json.dumps(state)}))"); await pg.reload()
            await pg.wait_for_timeout(700); return pg, errs
        # ---- 6 days in a row before today: opening the app today makes 7 → bonus (without points for badges and the weekly challenge: from Friday 7 days in a row can also finish "Practise on 5 different days")
        pg, errs = await phone({"settings": {"theme": "light"}, "days": days(6, 1)}, MOCK + "window.__noFun = 1;")
        await pg.wait_for_timeout(800)
        check("7th day: bonus sheet appears", await pg.locator(".sheet", has_text="7-day streak").count() == 1)
        check("7th day: +1000 points", await pg.evaluate("ST.xp.days[todayStr()]") == 1000 and await pg.evaluate("ST.bonus[todayStr()]") == 7)
        await pg.screenshot(path=str(SHOTS / "s1_bonus.png"))
        await pg.evaluate("closeSheet(true)")
        await pg.evaluate("checkStreakBonus(); markDay()"); await pg.wait_for_timeout(1000)
        check("bonus only once per day", await pg.evaluate("ST.xp.days[todayStr()]") == 1000 and await pg.locator(".sheet").count() == 0)
        await pg.locator(".skChip").click(); await pg.wait_for_timeout(400)
        t = await pg.locator(".sheet").inner_text()
        check("tapping the streak opens the streak sheet", "7 days" in t and "Week complete" in t and await pg.locator(".skDay.on").count() == 7)
        check("best streak and bonus count shown", "Best streak" in t and await pg.locator(".stat b").nth(1).inner_text() == "1")
        await pg.screenshot(path=str(SHOTS / "s2_streak.png"))
        check("bonus is saved with the progress", json.loads(await pg.evaluate("(SES = {name:'x', email:'x'}, summary().data)"))["bonus"] == {await pg.evaluate("todayStr()"): 7})
        await pg.evaluate("SES = null")
        check("bonus from another phone is merged", await pg.evaluate("mergeCloud({bonus:{'2026-01-07':7}}) && ST.bonus['2026-01-07'] === 7"))
        check("no JS errors", not errs); errs and print(errs)
        # ---- a Saturday in a week with the challenge "Practise on 5 different days": its 300 points and the badge's 100 come on top, the streak bonus stays 1000, all of it only once
        sat = datetime.datetime(2026, 12, 26, 12)
        pg5, errs5 = await phone({"settings": {"theme": "light"}, "days": days(6, 1, sat.date())}, MOCK, sat)
        for _ in range(40):
            if await pg5.evaluate("(ST.wk || {}).done"): break
            await pg5.evaluate("closeSheet(true)"); await pg5.wait_for_timeout(150)
        check("7th day in a '5 different days' week: +1000 for the streak, +300 and +100 for the challenge", await pg5.evaluate("[challenge().id, ST.bonus[todayStr()], ST.xp.days[todayStr()]]") == ["days", 7, 1400])
        await pg5.evaluate("closeSheet(true); checkStreakBonus(); markDay(); go('home')"); await pg5.wait_for_timeout(1000)
        check("streak bonus and challenge points only once", await pg5.evaluate("ST.xp.days[todayStr()]") == 1400)
        check("no JS errors (challenge week)", not errs5); errs5 and print(errs5)
        # ---- 3 days, today not yet counted (old state, app opened yesterday): sheet shows 4 more days, dark mode
        pg2, errs2 = await phone({"settings": {"theme": "dark"}, "days": days(3, 0)})
        await pg2.locator(".skChip").click(); await pg2.wait_for_timeout(400)
        t = await pg2.locator(".sheet").inner_text()
        check("3 days: 4 more days to the bonus", "4 more days" in t and await pg2.locator(".skDot.on").count() == 3)
        check("no bonus at 3 days", not await pg2.evaluate("ST.xp.days[todayStr()]"))
        await pg2.screenshot(path=str(SHOTS / "s3_streak_dark.png"))
        await pg2.evaluate("closeSheet(true); navTo('settings')"); await pg2.wait_for_timeout(300)
        await pg2.locator(".stat", has_text="Day streak").click(); await pg2.wait_for_timeout(300)
        check("streak in Settings → My progress is tappable too", await pg2.locator(".skCal").count() == 1)
        check("no JS errors (dark)", not errs2); errs2 and print(errs2)
        # ---- first tap makes a sound
        pg3, errs3 = await phone({"settings": {"theme": "light"}, "days": []}, MOCK + """
          window.__osc = 0; const O = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function(){ __osc++; return O.call(this); };""")
        await pg3.evaluate("closeSheet(true); go('category',{id:'food'})"); await pg3.wait_for_timeout(300)
        check("no audio before the first touch", await pg3.evaluate("AC === null"))
        await pg3.locator("button", has_text="Mark as learned").first.click(); await pg3.wait_for_timeout(400)
        check("first tap: audio started and the sound played", await pg3.evaluate("AC && AC.state === 'running' && __osc > 0"))
        check("no JS errors (sound)", not errs3); errs3 and print(errs3)
        # ---- conversations: one voice per person (fast clock so we don't wait for the speech)
        ctx = await b.new_context(viewport={"width": 393, "height": 852}); await ctx.add_init_script(MOCK)
        pg4 = await ctx.new_page(); await pg4.add_init_script("window.__noWelcome = 1"); errs4 = []; pg4.on("pageerror", lambda e: errs4.append(str(e)))
        await pg4.clock.install(); await pg4.goto(URL); await pg4.clock.run_for(800)
        await pg4.evaluate("closeSheet(true); go('exset',{lv:'A1',id:'a1-h1'})"); await pg4.clock.run_for(300)
        await pg4.evaluate("__said = []"); await pg4.locator(".exAudio .btn").first.click()
        check("listening: first speaker starts at once", await pg4.evaluate("__said.length") == 1)
        await pg4.clock.run_for(60000)
        s = await pg4.evaluate("__said")
        check(f"listening: 3 turns, speakers alternate voices ({[x[1][-9:] for x in s]})", len(s) == 3 and s[0][1] != s[1][1] and s[0][1] == s[2][1] and "–" not in "".join(x[0] for x in s))
        check("listening: words in the order of the text", s[0][0].startswith("Entschuldigung") and s[2][0].startswith("Gut"))
        await pg4.evaluate("__said = []"); await pg4.locator(".exAudio .btn").first.click(); await pg4.clock.run_for(500)
        await pg4.evaluate("navTo('home')"); await pg4.clock.run_for(60000)
        s = await pg4.evaluate("__said")
        check("leaving the screen stops the conversation (voice silenced at once)", len(s) == 2 and s[1][0] == "\u200b")
        await pg4.evaluate("go('story',{id:'t-schluessel'})"); await pg4.clock.run_for(300)
        await pg4.evaluate("__said = []"); await pg4.locator("button", has_text="Read aloud").click(); await pg4.clock.run_for(600000)
        s = await pg4.evaluate("__said"); who = {}
        ok = all(who.setdefault(x[0].split(":")[0], (x[1], x[2])) == (x[1], x[2]) for x in s if x[0] != "\u200b")
        s = [x for x in s if x[0] != "\u200b"]
        check(f"story: every line read, each person always the same voice ({len(s)} lines)", len(s) >= 6 and ok)
        check("story: different people, different voices", len(set(who.values())) == min(3, len(who)))
        await pg4.evaluate("go('story',{id:READING.find(r => !r.dlg).id})"); await pg4.clock.run_for(300)
        await pg4.evaluate("__said = []"); await pg4.locator("button", has_text="Read aloud").click(); await pg4.clock.run_for(1000)
        check("normal story: read in one go as before", await pg4.evaluate("__said.length") == 1)
        check("no JS errors (voices)", not errs4); errs4 and print(errs4)
        await b.close()
    print("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails)); raise SystemExit(1 if fails else 0)
asyncio.run(main())
