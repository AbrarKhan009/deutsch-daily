#!/usr/bin/env python3
"""Headless test of accounts + online progress against a mocked Firebase (Auth + Firestore REST)."""
import asyncio
import json
import pathlib
import time
import urllib.parse

from playwright.async_api import async_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / "build" / "index.html").as_uri()
SHOTS = pathlib.Path(__file__).resolve().parent.parent / "shots"
ADMIN_UID = "f2eYUt7mGigX6RAkvvtDkcy8Aet1"   # the developer's Google account (same as cloud.js / firestore.rules)
DB = {"users": {}, "docs": {}, "verified": set(), "patches": 0}
def tok(uid): return {"idToken": "id-" + uid, "refreshToken": "rf-" + uid, "expiresIn": "3600", "localId": uid}
async def handle(route):
    req = route.request; url = req.url; body = req.post_data or ""
    def ok(o, status=200): return route.fulfill(status=status, content_type="application/json", body=json.dumps(o))
    if "identitytoolkit" in url:
        b = json.loads(body or "{}")
        if "accounts:signUp" in url:
            if b["email"] in DB["users"]: return await ok({"error": {"message": "EMAIL_EXISTS"}}, 400)
            uid = "u%d" % (len(DB["users"]) + 1); DB["users"][b["email"]] = {"uid": uid, "pw": b["password"], "name": ""}
            return await ok(dict(tok(uid), email=b["email"]))
        if "accounts:update" in url:
            uid = b["idToken"][3:]; u = next(v for v in DB["users"].values() if v["uid"] == uid); u["name"] = b.get("displayName", "")
            return await ok(dict(tok(uid), displayName=u["name"]))
        if "accounts:signInWithPassword" in url:
            u = DB["users"].get(b["email"])
            if not u or u["pw"] != b["password"]: return await ok({"error": {"message": "INVALID_LOGIN_CREDENTIALS"}}, 400)
            return await ok(dict(tok(u["uid"]), email=b["email"], displayName=u["name"]))
        if "accounts:lookup" in url:
            uid = b["idToken"][3:]; email, u = next((e, v) for e, v in DB["users"].items() if v["uid"] == uid)
            return await ok({"users": [{"localId": uid, "email": email, "displayName": u["name"], "emailVerified": email in DB["verified"]}]})
        if "accounts:sendOobCode" in url: return await ok({})
        if "accounts:signInWithIdp" in url:
            email = "engr.abrar096@gmail.com"; DB["users"].setdefault(email, {"uid": ADMIN_UID, "pw": None, "name": "Abrar Khan"})
            return await ok(dict(tok(ADMIN_UID), email=email, displayName="Abrar Khan"))
    if "securetoken" in url:
        rt = urllib.parse.parse_qs(body)["refresh_token"][0]; uid = rt[3:]
        return await ok({"id_token": "id-" + uid, "refresh_token": rt, "expires_in": "3600", "user_id": uid})
    if "firestore.googleapis.com" in url:
        path = urllib.parse.urlparse(url).path; auth = req.headers.get("authorization", "")
        if "/documents/leaderboard" in path: return await ok({"documents": []} if req.method == "GET" else {})
        if path.endswith("/documents/users"):
            if auth[7:] != "id-" + ADMIN_UID:   # like the rules: only the developer's account IDs
                return await ok({"error": {"message": "Missing or insufficient permissions."}}, 403)
            return await ok({"documents": [{"name": "projects/p/databases/(default)/documents/users/" + k, "fields": v} for k, v in DB["docs"].items()]})
        uid = path.split("/")[-1]
        if auth != "Bearer id-" + uid: return await ok({"error": {"message": "denied"}}, 403)
        if req.method == "PATCH": DB["docs"][uid] = json.loads(body)["fields"]; DB["patches"] += 1; return await ok({"name": uid, "fields": DB["docs"][uid]})
        if uid in DB["docs"]: return await ok({"name": uid, "fields": DB["docs"][uid]})
        return await ok({"error": {"code": 404}}, 404)
    await route.continue_()
CFG = "FIREBASE.apiKey='test-key'; FIREBASE.projectId='deutsch-daily-test'; FIREBASE.webClientId='web-client';"
async def main():
    fails = []
    def check(name, cond): print(("✓ " if cond else "✗ ") + name); cond or fails.append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(native=False, web=False):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)
            if not native and not web: await ctx.add_init_script("window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.0.0',versionCode:1})},checkUpdates(){},reloadApp(){},openUrl(){}};")   # older APK without Google sign-in
            if native: await ctx.add_init_script("window.__g=[];window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.1.0',versionCode:4})},checkUpdates(){},reloadApp(){},openUrl(){},googleSignIn(c,r){__g.push([c,r])}};")
            await ctx.add_init_script("window.__noFun = 1")   # no badge popups here
            await ctx.route("**/*", handle); pg = await ctx.new_page(); await pg.add_init_script("window.__noWelcome = 1"); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.evaluate(CFG + "render()"); await pg.wait_for_timeout(300); return pg, errs
        # ---- phone A: create account with a username, learn, auto-save
        pg, errs = await phone()
        await pg.evaluate("navTo('settings')"); await pg.wait_for_timeout(300)
        check("Account section shown at top of Settings", await pg.locator("text=Save your progress online").count() == 1)
        await pg.screenshot(path=str(SHOTS / "c1_signedout.png"))
        await pg.get_by_role("button", name="Create account", exact=True).click(); await pg.wait_for_timeout(400)
        check("notice shown in sign-up sheet", await pg.locator(".sheet .notice").count() == 1)
        check("no Google button without new APK", await pg.locator(".gbtn").count() == 0)
        await pg.fill("#auName", "Ali Khan"); await pg.fill("#auId", "ali_khan"); await pg.fill("#auPw", "123")
        await pg.click("#auGo"); await pg.wait_for_timeout(200)
        check("short password rejected", "6 characters" in await pg.locator("#auErr").inner_text())
        await pg.fill("#auPw", "secret1"); await pg.screenshot(path=str(SHOTS / "c2_signup.png")); await pg.click("#auGo"); await pg.wait_for_timeout(1200)
        check("username became hidden email", "ali_khan@users.deutsch-daily-525aa.web.app" in DB["users"])
        check("account card shows @username", await pg.locator("text=@ali_khan").count() >= 1)
        check("first sync wrote cloud doc", "u1" in DB["docs"])
        await pg.evaluate("['food:Brot','food:Milch','daily:Tag'].forEach(id => ST.learned[id] = Date.now()); save()")
        n = DB["patches"]; await pg.wait_for_timeout(5000)
        check("auto-save a few seconds after a change", DB["patches"] > n and DB["docs"]["u1"]["words"]["integerValue"] == "3")
        check("'Progress saved online · just now' shown", "just now" in await pg.locator("#savedLine").inner_text())
        await pg.screenshot(path=str(SHOTS / "c3_signedin.png"))
        await pg.evaluate("ST.learned['food:Käse'] = Date.now(); save(); Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange'))")
        await pg.wait_for_timeout(800)
        check("saves immediately when app is minimised", DB["docs"]["u1"]["words"]["integerValue"] == "4")
        check("no JS errors on phone A", not errs)
        # ---- phone B: other local progress, sign in → merged
        pg2, errs2 = await phone()
        await pg2.evaluate("ST.learned['adj:groß'] = 1; ST.quiz = {taken:1, pctSum:50, best:50}; save()")
        await pg2.evaluate("navTo('settings')"); await pg2.get_by_role("button", name="Sign in", exact=True).click(); await pg2.wait_for_timeout(300)
        await pg2.fill("#auId", "ali_khan"); await pg2.fill("#auPw", "wrong"); await pg2.click("#auGo"); await pg2.wait_for_timeout(600)
        check("wrong password message", "Wrong" in await pg2.locator("#auErr").inner_text())
        await pg2.fill("#auPw", "secret1"); await pg2.click("#auGo"); await pg2.wait_for_timeout(1500)
        learned = await pg2.evaluate("Object.keys(ST.learned).sort()")
        check("merge = union of learned words (4 cloud + 1 local)", len(learned) == 5 and "adj:groß" in learned)
        check("merged result pushed back to cloud", DB["docs"]["u1"]["words"]["integerValue"] == "5")
        check("no JS errors on phone B", not errs2)
        # ---- admin: email sign-up, must verify first
        pg3, errs3 = await phone()
        await pg3.evaluate("navTo('settings')"); await pg3.get_by_role("button", name="Create account", exact=True).click(); await pg3.wait_for_timeout(300)
        await pg3.fill("#auName", "Abrar"); await pg3.fill("#auId", "engrabrar1990@gmail.com"); await pg3.fill("#auPw", "secret1")
        await pg3.click("#auGo"); await pg3.wait_for_timeout(1500)
        check("unverified admin email: no admin button", await pg3.locator("text=Learner progress").count() == 0)
        check("verify box with 'Send link again' + 'I have verified'", await pg3.locator("text=Send link again").count() == 1 and await pg3.locator("text=I have verified").count() == 1)
        await pg3.screenshot(path=str(SHOTS / "c4_verify.png"))
        await pg3.click("text=I have verified"); await pg3.wait_for_timeout(800)
        check("still not admin before clicking the email link", await pg3.locator("text=Learner progress").count() == 0)
        DB["verified"].add("engrabrar1990@gmail.com")
        await pg3.click("text=I have verified"); await pg3.wait_for_timeout(800)
        check("verified account with the developer's email is still NOT admin (only the developer's account IDs)", await pg3.locator("text=Learner progress").count() == 0 and await pg3.evaluate("isAdminUser()") is False)
        check("no JS errors on email phone", not errs3)
        # ---- normal user cannot open admin data
        check("non-admin gets no admin access", await pg2.evaluate("isAdminUser()") is False)
        # ---- Google (new APK)
        pg4, errs4 = await phone(native=True)
        await pg4.evaluate("navTo('settings')"); await pg4.get_by_role("button", name="Sign in", exact=True).click(); await pg4.wait_for_timeout(300)
        check("Google button shown with new APK", await pg4.locator(".gbtn").count() == 1)
        await pg4.screenshot(path=str(SHOTS / "c6_google.png"))
        await pg4.click(".gbtn"); await pg4.wait_for_timeout(200)
        check("native googleSignIn called with client id + redirect", await pg4.evaluate("__g[0]") == ["web-client", "https://deutsch-daily-525aa.web.app/auth/"])
        await pg4.evaluate("onGoogleToken('google-id-token')"); await pg4.wait_for_timeout(1500)
        check("Google sign-in with the developer's account → admin", await pg4.locator("text=Learner progress").count() == 1)
        DB["docs"]["u9"] = {"name": {"stringValue": "Sara"}, "email": {"stringValue": "sara@example.com"}, "words": {"integerValue": "120"}, "quizzes": {"integerValue": "14"}, "avg": {"integerValue": "81"}, "best": {"integerValue": "100"}, "streak": {"integerValue": "6"}, "days": {"integerValue": "20"}, "last": {"timestampValue": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() - 3 * 86400))}}
        await pg4.click("text=Learner progress"); await pg4.wait_for_timeout(1200)
        DB["docs"]["evil"] = {"name": {"stringValue": "<img src=x onerror=window.PWNED=1>Eve"}, "words": {"stringValue": "<img src=x onerror=window.PWNED=1>"}, "app": {"stringValue": "<script>window.PWNED=1</script>"}}
        DB["docs"]["bad'id"] = {"name": {"stringValue": "Bad"}}
        await pg4.evaluate("loadAdmin()"); await pg4.wait_for_timeout(800)
        check("booby-trapped record can't run code on the admin page", await pg4.evaluate("!window.PWNED && !document.querySelector('.ucard img')") and "<img" in await pg4.locator(".ucard", has_text="Eve").inner_text())
        check("records with strange ids are ignored", await pg4.locator(".ucard", has_text="Bad").count() == 0)
        del DB["docs"]["evil"], DB["docs"]["bad'id"]; await pg4.evaluate("loadAdmin()"); await pg4.wait_for_timeout(800)
        check("admin page lists all accounts", await pg4.locator(".ucard").count() == len(DB["docs"]))
        check("bottom menu highlights Settings on admin page", await pg4.locator(".nav button.on").inner_text() == "Settings")
        await pg4.screenshot(path=str(SHOTS / "c5_admin.png"))
        check("no JS errors on admin (Google) phone", not errs4)
        check("no JS errors on Google phone", not errs4)
        # ---- browser version: no sign-in at all
        pg5, errs5 = await phone(web=True)
        await pg5.evaluate("localStorage.setItem('dd_session_v1', JSON.stringify({uid:'u1'}))"); await pg5.reload(); await pg5.wait_for_timeout(800)
        check("browser: old session removed", await pg5.evaluate("SES === null && localStorage.getItem('dd_session_v1') === null"))
        await pg5.evaluate("navTo('settings'); authSheet('in')"); await pg5.wait_for_timeout(300)
        check("browser: no password field or sign-in button", await pg5.locator("input[type=password]").count() == 0 and await pg5.get_by_role("button", name="Sign in", exact=True).count() == 0)
        check("no JS errors in browser version", not errs5)
        await b.close()
    print("\n" + ("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails))); raise SystemExit(1 if fails else 0)
asyncio.run(main())
