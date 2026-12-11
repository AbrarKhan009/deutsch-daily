#!/usr/bin/env python3
"""Headless test of the leaderboard against a mocked Firestore."""
import asyncio, json, pathlib, urllib.parse, time
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "build" / "index.html").as_uri(); SHOTS = ROOT / "shots"
def wk():
    import datetime; d = datetime.date.today(); return (d - datetime.timedelta(days=d.weekday())).isoformat()
LB = {"sara": {"name": {"stringValue": "Sara Ahmed"}, "xp": {"integerValue": "1250"}, "weekXp": {"integerValue": "340"}, "week": {"stringValue": wk()}, "words": {"integerValue": "96"}, "streak": {"integerValue": "6"}},
      "ali": {"name": {"stringValue": "Ali Raza"}, "xp": {"integerValue": "2100"}, "weekXp": {"integerValue": "120"}, "week": {"stringValue": wk()}, "words": {"integerValue": "180"}, "streak": {"integerValue": "2"}},
      "old": {"name": {"stringValue": "Hamza"}, "xp": {"integerValue": "900"}, "weekXp": {"integerValue": "500"}, "week": {"stringValue": "2020-01-06"}, "words": {"integerValue": "70"}, "streak": {"integerValue": "0"}}}
PUSH = []
async def handle(route):
    req = route.request; url = req.url
    def ok(o, s=200): return route.fulfill(status=s, content_type="application/json", body=json.dumps(o))
    if "firestore.googleapis.com" in url:
        path = urllib.parse.urlparse(url).path
        if path.endswith("/documents/leaderboard") and req.method == "GET":
            return await ok({"documents": [{"name": "x/leaderboard/" + k, "fields": v} for k, v in LB.items()]})
        if "/leaderboard/" in path:
            uid = path.split("/")[-1]
            if req.method == "PATCH": LB[uid] = json.loads(req.post_data)["fields"]; PUSH.append(LB[uid])
            if req.method == "DELETE": LB.pop(uid, None); PUSH.append("deleted")
            return await ok({})
        if req.method == "PATCH": return await ok({})
        return await ok({"error": {"code": 404}}, 404)
    if "securetoken" in url or "identitytoolkit" in url: return await ok({})
    await route.continue_()
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)
        await ctx.add_init_script("window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.2.0',versionCode:5})},checkUpdates(){},reloadApp(){},openUrl(){}};")   # accounts are app-only
        await ctx.route("**/*", handle); pg = await ctx.new_page(); await pg.add_init_script("window.__noWelcome = 1"); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL)
        # old user from before the leaderboard: 21 learned words, 3 quizzes
        st = {"settings": {"theme": "dark"}, "learned": {}, "quiz": {"taken": 3, "pctSum": 250, "best": 90}, "days": []}
        words = await pg.evaluate("WORDS.slice(0,21).map(w=>w.id)")
        for w in words: st["learned"][w] = 1
        ses = {"uid": "me", "idToken": "id-me", "refreshToken": "rf", "exp": int(time.time() * 1000) + 3600e3, "email": "engrabrar1990@gmail.com", "name": "ABRAR KHAN", "provider": "google", "verified": True}
        await pg.evaluate(f"localStorage.setItem('dd_state_v1', JSON.stringify({json.dumps(st)})); localStorage.setItem('dd_session_v1', JSON.stringify({json.dumps(ses)})); location.reload()")
        await pg.wait_for_timeout(1500)
        check("existing progress turned into points (21×10 + 3×40 = 330)", await pg.evaluate("xpTotal()") == 330)
        check("home shows leaderboard card", await pg.locator(".lbEntry").count() == 1)
        await pg.screenshot(path=str(SHOTS / "lb0_home.png"))
        await pg.locator(".lbEntry").click(); await pg.wait_for_timeout(1200)
        names = await pg.locator(".lbRow .lbName").all_inner_texts()
        check("week: Sara first, old-week Hamza has 0", names[0].startswith("Sara") and "Hamza" in names[-1])
        await pg.screenshot(path=str(SHOTS / "lb1_week.png"))
        await pg.locator(".seg button", has_text="All time").click(); await pg.wait_for_timeout(300)
        names = await pg.locator(".lbRow .lbName").all_inner_texts(); pts = await pg.locator(".lbRow .lbPts").all_inner_texts()
        check("all time: Ali first", names[0].startswith("Ali")); check("me listed with You badge", any("You" in n for n in names))
        await pg.screenshot(path=str(SHOTS / "lb2_all.png"))
        check("my entry pushed without email", PUSH and "name" in PUSH[-1] and "email" not in PUSH[-1] and PUSH[-1]["xp"]["integerValue"] == "330")
        # leaderboard name: tip for existing users, nickname hides the real name, back to real name
        check("existing user sees the new name tip", await pg.locator(".tip", has_text="choose your leaderboard name").count() == 1)
        await pg.locator(".tip .link", has_text="Choose name").click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(SHOTS / "lb4_namesheet.png"))
        await pg.locator(".pack", has_text="A nickname").click()
        for bad in ["a", "me@mail.com", "<b>x</b>"]:
            await pg.fill("#nickInp", bad); await pg.locator(".sheet .btn", has_text="Save").click()
            check(f"nickname '{bad}' refused", await pg.locator("#nickErr").inner_text() != "" and await pg.locator(".sheet").count() == 1)
        await pg.fill("#nickInp", "  Schlauer   Fuchs "); await pg.locator(".sheet .btn", has_text="Save").click(); await pg.wait_for_timeout(1500)
        names = await pg.locator(".lbRow .lbName").all_inner_texts()
        check("list shows the nickname, not the real name", any(n.startswith("Schlauer Fuchs") for n in names) and not any("ABRAR" in n for n in names))
        check("nickname pushed to the leaderboard", LB["me"]["name"]["stringValue"] == "Schlauer Fuchs")
        check("tip gone after choosing", await pg.locator(".tip", has_text="choose your leaderboard name").count() == 0)
        check("nickname is saved with the progress", await pg.evaluate("JSON.parse(summary().data).lbNick.nick") == "Schlauer Fuchs")
        await pg.screenshot(path=str(SHOTS / "lb5_nick.png"))
        await pg.evaluate("navTo('settings')"); await pg.wait_for_timeout(200)
        check("settings shows the leaderboard name", "Schlauer Fuchs" in await pg.locator(".set", has_text="Name on the leaderboard").inner_text())
        await pg.screenshot(path=str(SHOTS / "lb6_settings.png"), full_page=True)
        check("newer name from another phone wins", await pg.evaluate("mergeCloud({lbNick:{on:true,nick:'Eule',at:Date.now()+5000}}) && lbName() === 'Eule'"))
        check("older name from another phone is ignored", await pg.evaluate("!mergeCloud({lbNick:{on:false,nick:'',at:1}}) && lbName() === 'Eule'"))
        await pg.evaluate("go('leaderboard')"); await pg.wait_for_timeout(300)
        await pg.locator(".link", has_text="Change").click(); await pg.wait_for_timeout(300)
        await pg.locator(".pack", has_text="My name").click(); await pg.locator(".sheet .btn", has_text="Save").click(); await pg.wait_for_timeout(1500)
        check("back to the real name", LB["me"]["name"]["stringValue"] == "ABRAR KHAN")
        # learn a word → +10
        await pg.evaluate("addXP(XP.word); save()"); check("learning adds 10", await pg.evaluate("xpTotal()") == 340)
        # hide me
        await pg.evaluate("setS('lbShow', false)"); await pg.wait_for_timeout(5000)
        check("hiding deletes my entry", "deleted" in PUSH and "me" not in LB)
        await pg.evaluate("go('leaderboard')"); await pg.wait_for_timeout(300)
        check("hidden tip shown", await pg.locator(".tip", has_text="You are hidden").count() == 1)
        # result screen shows points
        await pg.evaluate("setS('lbShow', true); startQuiz('article')"); await pg.wait_for_timeout(300)
        await pg.evaluate("QZ.score = QZ.qs.length; QZ.i = QZ.qs.length - 1; finishQuiz()"); await pg.wait_for_timeout(500)
        check("result shows perfect points", "perfect" in (await pg.locator(".xpGain").inner_text()))
        await pg.screenshot(path=str(SHOTS / "lb3_result.png"))
        check("no JS errors", not errs); errs and print(errs)
        await b.close()
    print("FAILED:", fails) if fails else print("ALL PASSED")
asyncio.run(main())
