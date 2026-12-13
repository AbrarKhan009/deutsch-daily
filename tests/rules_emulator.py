"""Checks firebase/firestore.rules in the local Firestore emulator (no real data is touched).
Run: npx firebase-tools@15.39.0 emulators:exec --config firebase/firebase.json --only firestore --project demo-dd "python tests/rules_emulator.py"
"""
import base64, json, urllib.request, urllib.error, datetime, sys
P = "demo-dd"; HOST = "http://127.0.0.1:8085"
BASE = f"{HOST}/v1/projects/{P}/databases/(default)/documents"
fails = []
def check(n, c): print(("OK   " if c else "FAIL ") + n); c or fails.append(n)
def tok(uid, email=None, verified=False):
    b = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip("=")
    claims = {"sub": uid, "user_id": uid, "aud": P, "iss": f"https://securetoken.google.com/{P}", "iat": 1, "exp": 9999999999, "auth_time": 1}
    if email: claims.update(email=email, email_verified=verified)
    return b({"alg": "none", "typ": "JWT"}) + "." + b(claims) + "."
def req(method, url, body=None, token=None):
    r = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None, headers={"Content-Type": "application/json"})
    if token: r.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(r) as f: return f.status
    except urllib.error.HTTPError as e: return e.code
def val(v):
    if isinstance(v, bool): return {"booleanValue": v}
    if isinstance(v, int): return {"integerValue": str(v)}
    if isinstance(v, datetime.datetime): return {"timestampValue": v.isoformat().replace("+00:00", "Z")}
    return {"stringValue": v}
def entry(xp=500, week=100, **extra):
    d = {"name": "Sana", "xp": xp, "weekXp": week, "week": "2026-12-07", "words": 40, "streak": 3}; d.update(extra); return d
def commit(uid, d, token, server_time=True, path="leaderboard"):
    w = {"update": {"name": f"projects/{P}/databases/(default)/documents/{path}/{uid}", "fields": {k: val(v) for k, v in d.items()}}}
    if server_time: w["updateTransforms"] = [{"fieldPath": "updated", "setToServerValue": "REQUEST_TIME"}]
    return req("POST", f"{BASE}:commit", {"writes": [w]}, token)
now = lambda: datetime.datetime.now(datetime.timezone.utc)
A, B = tok("alice"), tok("bob"); ADMIN = tok("f2eYUt7mGigX6RAkvvtDkcy8Aet1", "a@b.de", True); ADMIN2 = tok("iAxu8q7dhjQPaz945lNF5zMtq612"); FAKE = tok("eve", "engrabrar1990@gmail.com", True)
req("DELETE", f"{HOST}/emulator/v1/projects/{P}/databases/(default)/documents")
# ---- creating and normal saving
check("create own entry with server time", commit("alice", entry(500, 100, quizzes=3, avg=80, perfect=1, stories=2, badges=4, top="w1,q1", since="2026-12-01"), A) == 200)
check("anyone signed in can read", req("GET", f"{BASE}/leaderboard/alice", token=B) == 200)
check("not signed in: can't read", req("GET", f"{BASE}/leaderboard/alice") in (401, 403))
check("saving again right away with the same points works", commit("alice", entry(500, 100), A) == 200)
check("a few seconds later: +10 points not yet (1 point per 5 seconds)", (__import__("time").sleep(3), commit("alice", entry(510, 110), A))[1] == 403)
# last save 2 minutes ago (seeded by the emulator owner): a quiz + bonus at once is fine
seed = lambda uid, xp, ago: req("PATCH", f"{BASE}/leaderboard/{uid}", {"fields": {k: val(v) for k, v in dict(entry(xp, xp), updated=now() - ago).items()}}, "owner")
seed("alice", 510, datetime.timedelta(hours=2))
check("2 hours after the last save: +1,400 allowed", commit("alice", entry(1910, 1910), A) == 200)
check("right after that another +250 is refused (the entry catches up later)", commit("alice", entry(2160, 2160), A) == 403)
seed("alice", 1910, datetime.timedelta(seconds=61))
check("a minute later: +12 allowed", commit("alice", entry(1922, 1922), A) == 200)
seed("alice", 1910, datetime.timedelta(seconds=61))
check("a minute later: +1,000 refused (old rules allowed it every minute)", commit("alice", entry(2910, 2910), A) == 403)
seed("alice", 2010, datetime.timedelta(seconds=1))
# ---- cheating attempts
check("script saving +1000 every second refused", all(commit("alice", entry(2010 + 1000 * i, 2010 + 1000 * i), A) == 403 for i in (1, 2, 3)))
check("fake jump (+50,000 points at once) refused", commit("alice", entry(52010, 2010), A) == 403)
check("fake weekly jump refused", commit("alice", entry(2010, 40000), A) == 403)
check("save time chosen by the phone (not the server) refused", req("PATCH", f"{BASE}/leaderboard/alice", {"fields": {k: val(v) for k, v in dict(entry(2010, 2010), updated=now()).items()}}, A) == 403)
check("old 'updated' time (10 min ago) to get more allowance refused", req("PATCH", f"{BASE}/leaderboard/alice", {"fields": {k: val(v) for k, v in dict(entry(3010, 2010), updated=now() - datetime.timedelta(minutes=10)).items()}}, A) == 403)
check("future 'updated' time refused", req("PATCH", f"{BASE}/leaderboard/alice", {"fields": {k: val(v) for k, v in dict(entry(2010, 2010), updated=now() + datetime.timedelta(days=1)).items()}}, A) == 403)
check("huge 'week' text (to slow down everyone's leaderboard) refused", commit("alice", dict(entry(2010, 2010), week="x" * 5000), A) == 403)
check("'week' as a number refused", commit("alice", dict(entry(2010, 2010), week=5), A) == 403)
check("writing someone else's entry refused", commit("alice", entry(100, 10), B) == 403)
check("learner can't delete someone else's entry", req("DELETE", f"{BASE}/leaderboard/alice", token=B) == 403)
check("new entry with huge points refused", commit("bob", entry(500000, 100), B) == 403)
check("new entry with more than 30,000 points this week refused", commit("bob", entry(40000, 40000), B) == 403)
check("impossible numbers refused (average 150%)", commit("alice", entry(2010, 2010, avg=150), A) == 403)
check("impossible numbers refused (more perfect quizzes than quizzes)", commit("alice", entry(2010, 2010, quizzes=3, perfect=9), A) == 403)
check("impossible numbers refused (10,000 words)", commit("alice", entry(2010, 2010, words=10000), A) == 403)
check("unknown field refused", commit("alice", entry(2010, 2010, coins=5), A) == 403)
check("negative points refused", commit("alice", entry(-5, 0), A) == 403)
# ---- hiding
check("learner hides themselves (empty name, hidden)", commit("alice", {"name": "", "hidden": True, "xp": 2010, "weekXp": 2010, "week": "2026-12-07"}, A) == 200)
check("and shows again", commit("alice", entry(2010, 2010), A) == 200)
# ---- after time passes, more growth is fine (entry last saved 1 hour ago, written directly by the emulator owner)
req("PATCH", f"{BASE}/leaderboard/carl", {"fields": {k: val(v) for k, v in dict(entry(1000, 1000), updated=now() - datetime.timedelta(days=1)).items()}}, "owner")
C = tok("carl")
check("1 day later: +15,000 allowed (offline learning)", commit("carl", entry(16000, 16000), C) == 200)
check("then right away another +5,000 refused", commit("carl", entry(21000, 21000), C) == 403)
# ---- developer controls
check("someone else can't block a learner", commit("alice", {"name": "x"}, B, server_time=False, path="lbban") == 403)
check("account with the developer's email but another ID can't block", commit("alice", {"name": "x"}, FAKE, server_time=False, path="lbban") == 403)
check("developer's second account can read the block list", req("GET", f"{BASE}/lbban/zed", token=ADMIN2) in (200, 404))
check("developer can delete an entry", req("DELETE", f"{BASE}/leaderboard/carl", token=ADMIN) == 200)
check("developer can block a learner", commit("alice", {"name": "Sana"}, ADMIN, server_time=False, path="lbban") == 200)
check("learners can't read the block list", req("GET", f"{BASE}/lbban/alice", token=B) == 403)
check("developer can read the block list", req("GET", f"{BASE}/lbban/alice", token=ADMIN) == 200)
check("blocked learner can't write their entry any more", commit("alice", entry(2010, 2010), A) == 403)
check("blocked learner can't create a new entry", req("DELETE", f"{BASE}/leaderboard/alice", token=ADMIN) == 200 and commit("alice", entry(100, 100), A) == 403)
# ---- the rest stays closed
check("users can't touch other collections", req("GET", f"{BASE}/secret/x", token=A) == 403)
check("own progress document works", commit("alice", {"data": "{}"}, A, server_time=False, path="users") == 200)
AE = tok("amy", "amy@x.de", True)
full = {"name": "Amy", "email": "amy@x.de", "words": 40, "quizzes": 3, "avg": 80, "best": 100, "streak": 2, "days": 5, "xp": -20, "weekXp": 0, "last": now(), "app": "1.3.0 · content v41", "data": "{}"}
check("normal save (all fields, like the app) works", commit("amy", full, AE, server_time=False, path="users") == 200)
check("old app save (no xp fields) works", commit("amy", {k: v for k, v in full.items() if k not in ("xp", "weekXp")}, AE, server_time=False, path="users") == 200)
check("username account (no email claim, empty email) works", commit("bob", dict(full, email=""), B, server_time=False, path="users") == 200)
check("code hidden in a number refused", commit("amy", dict(full, words="<img src=x onerror=alert(1)>"), AE, server_time=False, path="users") == 403)
check("unverified real email refused (someone else's address)", commit("amy", full, tok("amy", "amy@x.de", False), server_time=False, path="users") == 403)
check("unverified account saving with an empty email works", commit("amy", dict(full, email=""), tok("amy", "amy@x.de", False), server_time=False, path="users") == 200)
check("username account email works", commit("uli", dict(full, email="uli@users.deutsch-daily-525aa.web.app"), tok("uli", "uli@users.deutsch-daily-525aa.web.app", False), server_time=False, path="users") == 200)
check("look-alike username domain refused", commit("ulo", dict(full, email="ulo@users.deutsch-daily-525aa.web.app.evil.de"), tok("ulo", "ulo@users.deutsch-daily-525aa.web.app.evil.de", False), server_time=False, path="users") == 403)
check("fake email in own record refused", commit("amy", dict(full, email="engrabrar1990@gmail.com"), AE, server_time=False, path="users") == 403)
check("huge name refused", commit("amy", dict(full, name="x" * 500), AE, server_time=False, path="users") == 403)
check("unknown field in progress refused", commit("amy", dict(full, coins=5), AE, server_time=False, path="users") == 403)
check("someone else's progress can't be read", req("GET", f"{BASE}/users/alice", token=B) == 403)
check("developer can read progress", req("GET", f"{BASE}/users/alice", token=ADMIN) == 200)
check("fake developer email can't read progress", req("GET", f"{BASE}/users/alice", token=FAKE) == 403)
# ---- "Delete my account": a learner deletes their own leaderboard entry and progress
commit("dora", entry(300, 300), tok("dora")); commit("dora", {"data": "{}"}, tok("dora"), server_time=False, path="users")
check("learner deletes own leaderboard entry", req("DELETE", f"{BASE}/leaderboard/dora", token=tok("dora")) == 200)
# ---- hiding (content v49+): the app deletes its own entry in a commit, even when there is none
gone = lambda uid, token: req("POST", f"{BASE}:commit", {"writes": [{"delete": f"projects/{P}/databases/(default)/documents/leaderboard/{uid}"}]}, token)
check("hiding deletes own entry", (commit("hana", entry(), tok("hana")), gone("hana", tok("hana")))[1] == 200 and req("GET", f"{BASE}/leaderboard/hana", token=B) == 404)
check("hiding without an entry works", gone("hana", tok("hana")) == 200)
check("learner can't hide someone else", gone("alice", tok("hana")) == 403)
check("learner deletes own progress", req("DELETE", f"{BASE}/users/dora", token=tok("dora")) == 200)
check("both are gone", req("GET", f"{BASE}/leaderboard/dora", token=B) == 404 and req("GET", f"{BASE}/users/dora", token=ADMIN) == 404)
# ---- feedback (content v49+): one message a minute, 5 in 24 hours, only the developer reads them
DOC = f"projects/{P}/databases/(default)/documents"
T = lambda *f: [{"fieldPath": x, "setToServerValue": "REQUEST_TIME"} for x in f]
def fb(uid, w, n, mode, token=None, fid=None, meta=True, **extra):
    mw = {"new": {"update": {"name": f"{DOC}/fbmeta/{uid}", "fields": {"n": val(1), "w": val(1)}}, "updateTransforms": T("start", "last")},
          "next": {"update": {"name": f"{DOC}/fbmeta/{uid}", "fields": {"n": val(n)}}, "updateMask": {"fieldPaths": ["n"]}, "updateTransforms": T("last")},
          "window": {"update": {"name": f"{DOC}/fbmeta/{uid}", "fields": {"n": val(1), "w": val(w)}}, "updateMask": {"fieldPaths": ["n", "w"]}, "updateTransforms": T("start", "last")}}[mode]
    fields = {"type": val("Bug"), "message": val("Die App ist super!"), "app": val("1.4.1 · content v49")}; fields.update({k: val(v) for k, v in extra.items()})
    fw = {"update": {"name": f"{DOC}/feedback/{fid or f'{uid}_{w}_{n}'}", "fields": fields}, "updateTransforms": T("at"), "currentDocument": {"exists": False}}
    return req("POST", f"{BASE}:commit", {"writes": ([mw] if meta else []) + [fw]}, tok(uid) if token is None else token)
fseed = lambda uid, n, w, start_ago, last_ago: req("PATCH", f"{BASE}/fbmeta/{uid}", {"fields": {"n": val(n), "w": val(w), "start": val(now() - start_ago), "last": val(now() - last_ago)}}, "owner")
H, M = datetime.timedelta(hours=1), datetime.timedelta(minutes=1)
check("feedback: not signed in refused", fb("fay", 1, 1, "new", token="") in (401, 403))
check("feedback: first message works", fb("fay", 1, 1, "new") == 200)
check("feedback: a second message within a minute refused", fb("fay", 1, 2, "next") == 403)
fseed("fay", 1, 1, H, 2 * M)
check("feedback: a minute later the next message works", fb("fay", 1, 2, "next") == 200)
fseed("fay", 2, 1, H, 2 * M)
check("feedback: message without a counter step refused", fb("fay", 1, 3, "next", meta=False) == 403)
check("feedback: message id not matching the counter refused", fb("fay", 1, 3, "next", fid="fay_1_9") == 403)
check("feedback: counter jumping ahead refused", fb("fay", 1, 4, "next") == 403)
check("feedback: unknown field refused", fb("fay", 1, 3, "next", coins=5) == 403)
check("feedback: huge message refused", fb("fay", 1, 3, "next", message="x" * 3001) == 403)
check("feedback: someone else's counter refused", fb("fay", 1, 3, "next", token=tok("eve")) == 403)
fseed("fay", 5, 1, H, 2 * M)
check("feedback: a 6th message in 24 hours refused", fb("fay", 1, 6, "next") == 403 and fb("fay", 2, 1, "window") == 403)
fseed("fay", 5, 1, 25 * H, 2 * M)
check("feedback: 24 hours later a new window works", fb("fay", 2, 1, "window") == 200)
check("feedback: learners can't read messages", req("GET", f"{BASE}/feedback/fay_1_1", token=tok("fay")) == 403 and req("GET", f"{BASE}/feedback/fay_1_1", token=B) == 403)
check("feedback: developer can read and delete messages", req("GET", f"{BASE}/feedback/fay_1_1", token=ADMIN) == 200 and req("DELETE", f"{BASE}/feedback/fay_1_1", token=ADMIN) == 200)
check("feedback: learners can't delete messages", req("DELETE", f"{BASE}/feedback/fay_1_2", token=tok("fay")) == 403)
check("feedback: own counter readable, others' not", req("GET", f"{BASE}/fbmeta/fay", token=tok("fay")) == 200 and req("GET", f"{BASE}/fbmeta/fay", token=B) == 403)
print("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
