#!/usr/bin/env python3
"""Headless test of the leaderboard against a mocked Firestore."""
import asyncio
import json
import pathlib
import time
import urllib.parse

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "build" / "index.html").as_uri(); SHOTS = ROOT / "shots"
def wk():
    import datetime; d = datetime.date.today(); return (d - datetime.timedelta(days=d.weekday())).isoformat()
LB = {"sara": {"name": {"stringValue": "Sara Ahmed"}, "xp": {"integerValue": "1250"}, "weekXp": {"integerValue": "340"}, "week": {"stringValue": wk()}, "words": {"integerValue": "96"}, "streak": {"integerValue": "6"},
               "quizzes": {"integerValue": "64"}, "avg": {"integerValue": "86"}, "perfect": {"integerValue": "11"}, "stories": {"integerValue": "18"}, "badges": {"integerValue": "14"},
               "top": {"stringValue": "s14,w100,p5,night"}, "since": {"stringValue": "2026-03-04"}, "updated": {"timestampValue": "2020-01-01T10:00:00Z"}},
      "ali": {"name": {"stringValue": "Ali Raza"}, "xp": {"integerValue": "2100"}, "weekXp": {"integerValue": "120"}, "week": {"stringValue": wk()}, "words": {"integerValue": "180"}, "streak": {"integerValue": "2"}},
      "old": {"name": {"stringValue": "Hamza"}, "xp": {"integerValue": "900"}, "weekXp": {"integerValue": "500"}, "week": {"stringValue": "2020-01-06"}, "words": {"integerValue": "70"}, "streak": {"integerValue": "0"}}}
PUSH = []
COMMITS = []
BANS = {}
OLD_RULES = False
async def handle(route):
    req = route.request; url = req.url
    def ok(o, s=200): return route.fulfill(status=s, content_type="application/json", body=json.dumps(o))
    if "firestore.googleapis.com" in url:
        path = urllib.parse.urlparse(url).path
        if path.endswith("/documents/leaderboard") and req.method == "GET":
            return await ok({"documents": [{"name": "x/leaderboard/" + k, "fields": v} for k, v in LB.items()]})
        if path.endswith(":commit") and req.method == "POST":   # writes go through commit (server time for "updated")
            writes = json.loads(req.post_data)["writes"]; COMMITS.append(writes)
            for w in writes:
                if "update" in w:
                    coll, uid = w["update"]["name"].split("/")[-2:]; fields = dict(w["update"]["fields"])
                    if coll == "leaderboard":
                        if OLD_RULES and "quizzes" in fields: PUSH.append("refused"); return await ok({"error": {"code": 403}}, 403)
                        if [t["fieldPath"] for t in w.get("updateTransforms", [])] != ["updated"] or "updated" in fields: PUSH.append("bad-time"); return await ok({"error": {"code": 400}}, 400)
                        fields["updated"] = {"timestampValue": "2026-12-12T10:00:00Z"}; LB[uid] = fields; PUSH.append(fields)
                    else: BANS[uid] = fields
                elif "delete" in w: LB.pop(w["delete"].split("/")[-1], None)
            return await ok({})
        if "/leaderboard/" in path:
            uid = path.split("/")[-1]
            if req.method == "PATCH":
                fields = json.loads(req.post_data)["fields"]
                if OLD_RULES and "quizzes" in fields: PUSH.append("refused"); return await ok({"error": {"code": 403}}, 403)
                LB[uid] = fields; PUSH.append(LB[uid])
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
        await pg.evaluate("navTo('me')")
        check("Me shows leaderboard card", await pg.locator(".lbEntry").count() == 1)
        check("old user is asked once whether to join the leaderboard", await pg.locator(".lbAsk").count() == 1)
        check("...and is only saved as hidden before saying yes", all(isinstance(f, dict) and "hidden" in f for f in PUSH))
        await pg.locator(".lbAsk button", has_text="Yes, show me").click(); await pg.wait_for_timeout(400)
        check("yes → choose the leaderboard name (real name or nickname)", await pg.locator("h3", has_text="Name on the leaderboard").count() == 1)
        await pg.evaluate("closeSheet()"); await pg.wait_for_timeout(4500)
        check("question not shown again", await pg.locator(".lbAsk").count() == 0)
        check("leaderboard card comes right after the level card", await pg.evaluate("(() => { const f = document.querySelector('.funCard'); return f.nextElementSibling.classList.contains('lbEntry'); })()"))
        await pg.screenshot(path=str(SHOTS / "lb0_home.png"))
        await pg.screenshot(path=str(SHOTS / "lb0_home.png"))
        await pg.locator(".lbEntry").click(); await pg.wait_for_timeout(1200)
        names = await pg.locator(".lbRow .lbName").all_inner_texts()
        check("week: Sara first, old-week Hamza has 0", names[0].startswith("Sara") and "Hamza" in names[-1])
        await pg.screenshot(path=str(SHOTS / "lb1_week.png"))
        await pg.locator(".seg button", has_text="All time").click(); await pg.wait_for_timeout(300)
        names = await pg.locator(".lbRow .lbName").all_inner_texts()
        check("all time: Ali first", names[0].startswith("Ali")); check("me listed with You badge", any("You" in n for n in names))
        await pg.screenshot(path=str(SHOTS / "lb2_all.png"))
        check("my entry pushed without email", PUSH and "name" in PUSH[-1] and "email" not in PUSH[-1] and PUSH[-1]["xp"]["integerValue"] == "330")
        f = PUSH[-1]
        global OLD_RULES; OLD_RULES = True; n = len(PUSH); await pg.evaluate("lbPush()"); await pg.wait_for_timeout(800); OLD_RULES = False
        after = PUSH[n:]; k = after.index("refused") if "refused" in after else -1
        check("old database rules: extra numbers refused, normal entry still saved", k >= 0 and any(isinstance(x, dict) and "quizzes" not in x and x["xp"]["integerValue"] == "330" for x in after[k + 1:]))
        await pg.evaluate("lbPush()"); await pg.wait_for_timeout(800); f = PUSH[-1]
        check("my entry has the new numbers (and only allowed fields)", set(f) <= {"name","xp","weekXp","week","words","streak","updated","quizzes","avg","perfect","stories","badges","top","since"}
              and f["quizzes"]["integerValue"] == "3" and f["avg"]["integerValue"] == "83" and "integerValue" in f["badges"] and "stringValue" in f["top"] and len(f["since"]["stringValue"]) == 10)
        check("rows show level and quizzes", "64 quizzes" in await pg.locator(".lbRow", has_text="Sara").inner_text() and await pg.locator(".lbRow .lvChip").count() == 4)
        await pg.locator(".lbRow", has_text="Sara").click(); await pg.wait_for_timeout(400)
        t = await pg.locator(".sheet").inner_text()
        check("tap a learner: profile card with all numbers", all(x in t for x in ["Sara Ahmed", "A1 Beginner", "March 2026", "64", "86%", "18", "11", "14", "Latest badges", "not active for a while"]))
        check("profile shows the latest badges' icons", await pg.locator(".pfBadges span").count() == 4)
        await pg.screenshot(path=str(SHOTS / "lb3_profile.png")); await pg.evaluate("closeSheet(true)"); await pg.wait_for_timeout(200)
        await pg.locator(".lbRow", has_text="Ali").click(); await pg.wait_for_timeout(400)
        t = await pg.locator(".sheet").inner_text()
        check("learner on an old app: dashes and a note, no errors", "—" in t and "updates the app" in t); await pg.evaluate("closeSheet(true)")
        await pg.locator(".lbRow.me").click(); await pg.wait_for_timeout(400)
        check("my own card says You and active today", "You" in await pg.locator(".sheet").inner_text() and "active today" in await pg.locator(".sheet").inner_text()); await pg.evaluate("closeSheet(true)")
        # leaderboard name: tip for existing users, nickname hides the real name, back to real name
        check("name tip not shown again (name was chosen after saying yes)", await pg.locator(".tip", has_text="choose your leaderboard name").count() == 0)
        check("leaderboard shows how I appear, with a Change link", await pg.locator(".sub .link", has_text="Change").count() == 1)
        await pg.locator(".sub .link", has_text="Change").click(); await pg.wait_for_timeout(300)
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
        check("hiding deletes my entry (nothing about me stays readable)", "me" not in LB and any(w.get("delete", "").endswith("/leaderboard/me") for c in COMMITS for w in c))
        check("hidden learners are not listed", await pg.evaluate("loadBoard().then(() => lbRows().every(u => u.uid !== 'me'))"))
        await pg.evaluate("go('leaderboard')"); await pg.wait_for_timeout(300)
        check("hidden tip shown", await pg.locator(".tip", has_text="You are hidden").count() == 1)
        # result screen shows points
        await pg.evaluate("setS('lbShow', true); startQuiz('article')"); await pg.wait_for_timeout(300)
        await pg.evaluate("QZ.score = QZ.qs.length; QZ.i = QZ.qs.length - 1; finishQuiz()"); await pg.wait_for_timeout(500)
        check("result shows all-right points", "all right" in (await pg.locator(".xpGain").inner_text()))
        await pg.screenshot(path=str(SHOTS / "lb3_result.png"))
        # developer: remove and block a learner (two taps)
        await pg.evaluate("window.__noFun = 1; closeSheet(true); STACK = [{s: 'home', tab: 'learn'}]; SES.email = 'engrabrar1990@gmail.com'; SES.verified = true; go('leaderboard')"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=str(SHOTS / "lb7_dev.png"))
        await pg.locator(".lbRow", has_text="Sara").first.click(); await pg.wait_for_timeout(400)
        check("the developer's email alone gives no remove button", await pg.locator("#lbBanBtn").count() == 0)
        await pg.evaluate("closeSheet(true); ADMIN_UIDS.push(SES.uid)"); await pg.wait_for_timeout(200)   # now signed in with a developer account (by ID)
        await pg.locator(".lbRow", has_text="Sara").first.click(); await pg.wait_for_timeout(400)
        check("developer sees the remove button", await pg.locator("#lbBanBtn").count() == 1)
        await pg.locator("#lbBanBtn").click(); await pg.wait_for_timeout(300)
        check("first tap only asks", "sara" in LB and "Tap again" in await pg.locator("#lbBanBtn").inner_text())
        await pg.locator("#lbBanBtn").click(); await pg.wait_for_timeout(800)
        check("second tap: blocked and removed in one write", "sara" in BANS and "sara" not in LB and await pg.locator(".lbRow", has_text="Sara").count() == 0)
        await pg.evaluate("closeSheet(true); ADMIN_UIDS.pop(); render()"); await pg.wait_for_timeout(600)
        await pg.locator(".lbRow", has_text="Ali").first.click(); await pg.wait_for_timeout(400)
        check("normal learners don't see the remove button", await pg.locator("#lbBanBtn").count() == 0); await pg.evaluate("closeSheet(true)")
        check("no JS errors", not errs); errs and print(errs)
        await b.close()
    print("FAILED:", fails) if fails else print("ALL PASSED")
    if fails:
        raise SystemExit(1)

asyncio.run(main())
