#!/usr/bin/env python3
"""Two accounts on one phone: progress of one account must never be given to another account (content v43).
Mocked Firebase (Auth + Firestore REST), like test_cloud.py."""
import asyncio, json, pathlib, urllib.parse
from playwright.async_api import async_playwright
URL = (pathlib.Path(__file__).resolve().parent.parent / "build" / "index.html").as_uri()
DB = {"users": {}, "docs": {}, "failPull": False}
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
            return await ok({"users": [{"localId": uid, "email": email, "displayName": u["name"], "emailVerified": False}]})
        return await ok({})
    if "securetoken" in url:
        rt = urllib.parse.parse_qs(body)["refresh_token"][0]; uid = rt[3:]
        return await ok({"id_token": "id-" + uid, "refresh_token": rt, "expires_in": "3600", "user_id": uid})
    if "firestore.googleapis.com" in url:
        path = urllib.parse.urlparse(url).path; auth = req.headers.get("authorization", "")
        if "/documents/leaderboard" in path or ":commit" in path: return await ok({"documents": []} if req.method == "GET" else {})
        uid = path.split("/")[-1]
        if auth != "Bearer id-" + uid: return await ok({"error": {"message": "denied"}}, 403)
        if req.method == "PATCH": DB["docs"][uid] = json.loads(body)["fields"]; return await ok({"name": uid, "fields": DB["docs"][uid]})
        if DB["failPull"]: return await ok({"error": {"message": "offline"}}, 503)
        if uid in DB["docs"]: return await ok({"name": uid, "fields": DB["docs"][uid]})
        return await ok({"error": {"code": 404}}, 404)
    await route.continue_()
CFG = "FIREBASE.apiKey='test-key'; FIREBASE.projectId='deutsch-daily-test';"
APK = "window.AndroidApp={setDark(){},appInfo(){return JSON.stringify({versionName:'1.3.0',versionCode:6})},checkUpdates(){},reloadApp(){},openUrl(){}};window.__noFun=1;window.__noWelcome=1;"
def words(uid): d = DB["docs"].get(uid); return int(d["words"]["integerValue"]) if d else None
def xp(uid): d = DB["docs"].get(uid); return int(d["xp"]["integerValue"]) if d else None
async def main():
    fails = []
    def check(name, cond): print(("✓ " if cond else "✗ ") + name); cond or fails.append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        async def phone(pre=""):
            ctx = await b.new_context(viewport={"width": 393, "height": 852})
            await ctx.add_init_script(APK + pre); await ctx.route("**/*", handle)
            pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.evaluate(CFG + "render()"); await pg.wait_for_timeout(300); return pg, errs
        async def signup(pg, user, name):
            await pg.evaluate("authSheet('up')"); await pg.wait_for_timeout(200)
            await pg.fill("#auName", name); await pg.fill("#auId", user); await pg.fill("#auPw", "secret1"); await pg.click("#auGo"); await pg.wait_for_timeout(1200)
        async def signin(pg, user):
            await pg.evaluate("authSheet('in')"); await pg.wait_for_timeout(200)
            await pg.fill("#auId", user); await pg.fill("#auPw", "secret1"); await pg.click("#auGo"); await pg.wait_for_timeout(1200)
        async def signout(pg): await pg.evaluate("doSignOut()"); await pg.wait_for_timeout(600)
        st = lambda pg: pg.evaluate("({words: learnedCount(), xp: xpTotal(), nick: ST.lbNick ? ST.lbNick.name : '', owner: ownerGet(), bm: Object.keys(ST.bookmarks||{}).length, theme: S().theme})")

        # ---- 1. guest progress goes to the first account
        pg, errs = await phone()
        await pg.evaluate("['food:Brot','food:Milch'].forEach(id => ST.learned[id] = Date.now()); save()")
        await signup(pg, "anna_a", "Anna")
        a_uid = DB["users"]["anna_a@users.deutschdaily.app"]["uid"]
        s = await st(pg)
        check("guest progress kept by the first account", s["words"] == 2 and words(a_uid) == 2)
        check("phone remembers whose progress it is", s["owner"] == a_uid)
        # account A learns more, earns points, sets a nickname and a theme
        await pg.evaluate("ST.learned['daily:Tag'] = Date.now(); addXP(9000); ST.lbNick = {name:'AnnaStar', at: Date.now()}; ST.bookmarks['food:Brot'] = 1; S().theme = 'dark'; save()")
        await pg.wait_for_timeout(5000)
        check("account A saved online (3 words, 9000+ points)", words(a_uid) == 3 and xp(a_uid) >= 9000)

        # ---- 2. sign out, a second account signs in on the same phone
        await signout(pg)
        await signup(pg, "bob_b", "Bob")
        b_uid = DB["users"]["bob_b@users.deutschdaily.app"]["uid"]
        s = await st(pg)
        check("second account does not get A's words", s["words"] == 0 and words(b_uid) == 0)
        check("second account does not get A's points", s["xp"] < 100 and xp(b_uid) < 100)
        check("second account does not get A's leaderboard name", s["nick"] == "")
        check("second account does not get A's bookmarks", s["bm"] == 0)
        check("settings stay on the phone", s["theme"] == "dark")
        check("A's online progress untouched", words(a_uid) == 3 and xp(a_uid) >= 9000)
        await pg.evaluate("ST.learned['food:Käse'] = Date.now(); save()"); await pg.wait_for_timeout(5000)
        check("B saves its own progress", words(b_uid) == 1)

        # ---- 3. back to account A: A's progress comes back, B's does not
        await signout(pg)
        await signin(pg, "anna_a")
        s = await st(pg)
        check("account A gets its own progress back", s["words"] == 3 and s["xp"] >= 9000 and s["nick"] == "AnnaStar")
        check("B's word not given to A", await pg.evaluate("!ST.learned['food:Käse']") and words(a_uid) == 3)

        # ---- 4. same account signs out and in again: progress made in between is kept
        await signout(pg)
        await pg.evaluate("ST.learned['daily:Nacht'] = Date.now(); save()")
        await signin(pg, "anna_a")
        check("same account again: offline progress kept", (await st(pg))["words"] == 4 and words(a_uid) == 4)

        # ---- 5. reading the online progress fails: nothing is saved over it
        await signout(pg)
        DB["failPull"] = True; before = DB["docs"][b_uid]
        await signin(pg, "bob_b")
        await pg.evaluate("ST.learned['food:Ei'] = Date.now(); save()"); await pg.wait_for_timeout(5000)
        check("no save before the online progress was read", DB["docs"][b_uid] is before)
        DB["failPull"] = False
        await pg.evaluate("syncNow()"); await pg.wait_for_timeout(800)
        check("after reading it, both are merged and saved", words(b_uid) == 2)

        # ---- 6. reset clears points, name and badges too (also online); bookmarks stay
        await pg.evaluate("addXP(500); ST.lbNick = {name:'Bobby', at: Date.now()}; ST.badges = {w10: 1}; ST.bookmarks['food:Ei'] = 1; save()"); await pg.wait_for_timeout(5000)
        await pg.evaluate("confirmReset()"); await pg.wait_for_timeout(200)
        check("reset text mentions points", "points" in await pg.locator(".sheet").inner_text())
        await pg.evaluate("doReset()"); await pg.wait_for_timeout(5000)
        s = await st(pg)
        check("reset: words, points and name gone", s["words"] == 0 and s["xp"] == 0 and s["nick"] == "" and await pg.evaluate("!Object.keys(ST.badges||{}).length"))
        check("reset: bookmarks stay", s["bm"] == 1)
        check("reset saved online", words(b_uid) == 0 and xp(b_uid) == 0)
        check("no JS errors", not errs)

        # ---- 7. phone that was signed in before this update: it belongs to that account
        sess = json.dumps({"uid": a_uid, "idToken": "id-" + a_uid, "refreshToken": "rf-" + a_uid, "exp": 9e15, "email": "anna_a@users.deutschdaily.app"})
        pg2, errs2 = await phone("localStorage.setItem('dd_session_v1', %s);" % json.dumps(sess))
        check("old session: phone belongs to that account", await pg2.evaluate("ownerGet()") == a_uid)
        check("no JS errors (old session)", not errs2)
        await b.close()
    print("\n" + ("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails))); raise SystemExit(1 if fails else 0)
asyncio.run(main())
