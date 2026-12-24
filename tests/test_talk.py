#!/usr/bin/env python3
"""Content v53–54: 🗣️ Sprich mit Lena, the talk-back chats. The answer checker (many real answers), a whole chat, summary, points, wrong answers,
and answering with the voice (app 1.5.0, a fake Android phone: listen → talkHeard events)."""
import asyncio
import json
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
# chat, turn, answer, should it count, the name Lena should remember ("" = none), a note expected (part of it) or ""
CASES = [
    # the hotel reception: the learner is the receptionist and speaks with Sie
    ("rez-online", 0, "Wie heißen Sie, bitte?", True, "", ""), ("rez-online", 0, "Guten Abend!", False, "", ""),
    ("rez-online", 4, "Darf ich deinen Ausweis sehen?", True, "", "with Sie"), ("rez-online", 5, "um sieben", True, "", ""),
    ("rez-ohne", 3, "Nein, es kostet zwölf Euro", True, "", ""), ("rez-ohne", 6, "bis 11", True, "", ""),
    ("rez-essen", 5, "Heute gibt es Lasagne", True, "", ""), ("rez-essen", 6, "I don't know", False, "", ""),
    ("rez-info", 2, "Es gibt WLAN und ein Fernseher", True, "", "einen Fernseher"), ("rez-info", 4, "Wir haben eine Sauna", True, "", ""),
    ("rez-zahlen", 3, "Ja, wir nehmen Karten", True, "", ""), ("rez-zahlen", 4, "Ja, bitte die Geheimzahl", True, "", ""),
    ("intro", 0, "Ich heiße Abrar.", True, "Abrar", ""), ("intro", 0, "Mein Name ist Sara Khan", True, "Sara", ""), ("intro", 0, "abrar", True, "Abrar", ""),
    ("intro", 0, "Ich bin Ali.", True, "Ali", ""), ("intro", 0, "My name is Ali", False, "", ""), ("intro", 0, "Ich komme aus Pakistan und wohne in Lahore", False, "", ""),
    ("intro", 1, "Ich komme aus Pakistan.", True, "", ""), ("intro", 1, "Pakistan", True, "", ""), ("intro", 1, "aus der Türkei", True, "", ""),
    ("intro", 1, "I am from Pakistan", False, "", ""), ("intro", 1, "nein", False, "", ""), ("intro", 1, "Marokko", True, "", ""),
    ("intro", 2, "Ich wohne in Lahore.", True, "", ""), ("intro", 2, "in Berlin", True, "", ""),
    ("intro", 3, "Ich bin 25 Jahre alt.", True, "", ""), ("intro", 3, "fünfundzwanzig", True, "", ""), ("intro", 3, "Ich bin neunzehn", True, "", ""),
    ("intro", 3, "Ich habe 30 Jahre", True, "", "Ich bin 25 Jahre alt"), ("intro", 3, "Ich bin alt", False, "", ""),
    ("intro", 4, "Ich spreche Urdu und Englisch.", True, "", ""), ("intro", 4, "Punjabi", True, "", ""),
    ("intro", 5, "Ich bin Ingenieur.", True, "", ""), ("intro", 5, "Arzt", True, "", ""), ("intro", 5, "Ich bin ein Lehrer", True, "", "no article"),
    ("intro", 6, "Ich spiele gern Cricket.", True, "", ""), ("intro", 6, "Kochen", True, "", ""),
    ("cafe", 0, "Einen Kaffee, bitte.", True, "", ""), ("cafe", 0, "Ich möchte ein Kaffee", True, "", "einen Kaffee"), ("cafe", 0, "Kafee bitte", True, "", ""),
    ("cafe", 0, "Eine Cola, bitte", True, "", ""), ("cafe", 0, "Ein Wasser", True, "", ""), ("cafe", 0, "Ich weiß nicht", False, "", ""),
    ("cafe", 1, "Nein, danke.", True, "", ""), ("cafe", 1, "Ja, ein Stück Kuchen, bitte.", True, "", ""), ("cafe", 1, "ein Kuchen", True, "", "einen Kuchen"),
    ("cafe", 2, "Zum Mitnehmen", True, "", ""), ("cafe", 3, "Was kostet das?", True, "", ""), ("cafe", 4, "Mit Karte", True, "", ""),
    ("markt", 0, "Ich möchte Äpfel", True, "", ""), ("markt", 0, "Tommaten bitte", True, "", ""), ("markt", 1, "500 Gramm", True, "", ""), ("markt", 1, "zwei", True, "", ""),
    ("markt", 2, "Nein, das ist alles.", True, "", ""), ("markt", 4, "Nein danke", True, "", ""), ("markt", 5, "Tschüß!", True, "", ""),
]

MOCK = """window.__listen = []; window.__stop = 0; window.__cancel = 0; window.__said = [];
window.AndroidApp = { setDark(){}, appInfo(){ return '{"versionName":"1.5.0","versionCode":9}'; }, checkUpdates(){}, reloadApp(){}, openUrl(){},
  speak(t){ window.__said.push(t); }, speakWith(t){ window.__said.push(t); }, ttsVoices(){ return "[]"; }, ttsSettings(){},
  listen(j){ window.__listen.push(j); }, stopListen(){ window.__stop++; }, cancelListen(){ window.__cancel++; }, micSettings(){ window.__micSettings = 1; } };"""


async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852})).new_page()
        await pg.add_init_script("window.__noWelcome = 1; window.__noFun = 1")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto((ROOT / "build" / "index.html").as_uri())
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light', sound:false}})); location.reload()"); await pg.wait_for_timeout(700)
        J = pg.evaluate

        # 1. the answer checker
        res = await J(f"""{json.dumps(CASES)}.map(([c, i, said]) => {{ const t = TALK.find(x => x.id === c).turns[i]; return talkCheck(t, said); }})""")
        bad = [f"{c[0]}#{c[1]} “{c[2]}” → {r}" for c, r in zip(CASES, res, strict=True) if r["ok"] != c[3] or (c[4] and r.get("name") != c[4]) or (c[5] and not any(c[5] in x for x in r["tips"])) or (not c[5] and r["tips"])]
        check(f"{len(CASES)} answers are understood (or not) as expected {bad[:4]}", not bad)
        why = await J("""(() => { const t = TALK[0].turns[1]; return ['wie bitte', 'Noch einmal, bitte', 'ich weiß nicht', 'I am from Pakistan', 'xyz qqq www rrr'].map(s => talkCheck(t, s).why); })()""")
        check(f"repeat, help, English and unclear answers are told apart {why}", why == ["repeat", "repeat", "help", "english", "unclear"])
        ideas = await J("TALK.flatMap(c => c.turns.flatMap(t => t.ideas.map(x => [c.id, x, talkCheck(t, x).ok]))).filter(x => !x[2])")
        check(f"every idea on a button is accepted for its question {ideas[:3]}", not ideas)
        dup = await J("TALK.every(c => c.turns.length >= 5 && c.turns.length <= 8)")
        check("each chat has 5–8 questions", dup)

        # 2. Home card and the list
        check("Home shows the Speak tile", await pg.locator(".tile55[aria-label=Speak]").count() == 1)
        await pg.locator(".tile55[aria-label=Speak]").click(); await pg.wait_for_timeout(300)
        secs = await pg.locator(".sec").all_inner_texts()
        check(f"the list shows all {await J('TALK.length')} chats in two parts {secs}", await J("cur().s") == "talk" and await pg.locator(".rdItem").count() == await J("TALK.length") == 8
              and len(secs) == 2 and "RECEPTION" in secs[1].upper())
        await pg.locator(".rdItem").first.click(); await pg.wait_for_timeout(400)
        check("a chat opens with Lena's first question", await J("cur().s") == "chat" and "Wie heißt du?" in await pg.locator(".tkLog").inner_text())

        # 3. a whole chat: typed answers, one in English, one not understood twice, one tapped idea
        async def send(text):
            await pg.fill("#tkIn", text); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(250)
        await send("Ich heiße Abrar")
        check("Lena remembers the name", "Hallo, Abrar!" in await pg.locator(".tkLog").inner_text() and "Woher kommst du?" in await pg.locator(".tkLog").inner_text())
        await send("I am from Pakistan")
        check("English answer → Bitte auf Deutsch, with a hint", "Bitte auf Deutsch" in await pg.locator(".tkLog").inner_text() and await pg.locator(".tkHint").count() == 1)
        await send("Ich komme aus Pakistan")
        await send("Ich wohne in Lahore"); await send("blau grün gelb rot"); await send("xyz qqq www rrr")
        check("after two misses the example answer can be used", await pg.locator(".tkMore .link:has-text('Use the example answer')").count() == 1)
        await pg.locator(".tkMore .link:has-text('Use the example answer')").click(); await pg.wait_for_timeout(250)
        await pg.locator(".tkChip").first.click(); await pg.wait_for_timeout(250)   # tapped idea: Ich spreche Urdu und Englisch.
        await send("Ich bin ein Lehrer"); await send("Ich spiele gern Cricket")
        t = await pg.locator("#app").inner_text()
        check("the chat ends with a summary", await pg.locator(".tkEnd").count() == 1 and "Gut gemacht" in t and "Bis bald" in t)
        check("summary: 5 of 7 at the first try, tips shown", "5 of 7" in t and "no article" in t)
        boxes = [await pg.locator(".tkEndBtns .btn").nth(i).bounding_box() for i in range(3)]
        check("the summary buttons have space between them (Next chat first)", all(boxes[i]["y"] + boxes[i]["height"] + 6 <= boxes[i + 1]["y"] for i in range(2))
              and "Next chat" in await pg.locator(".tkEndBtns .btn").first.inner_text())
        check("20 points and the day counts", await J("ST.talk.intro.gained === 20 && ST.talk.intro.ok === 5 && ST.days.includes(todayStr())"))
        wr = await J("ST.wrong.filter(q => q.key.startsWith('talk:intro:')).map(q => [q.key, q.options.length, q.options.includes(q.a), q.src && q.src.s])")
        check(f"the two questions that needed help are in the wrong answers {wr}", sorted(w[0] for w in wr) == ["talk:intro:1", "talk:intro:3"] and all(w[1] == 3 and w[2] and w[3] == "chat" for w in wr))
        await pg.locator("button:has-text('Practise again')").click(); await pg.wait_for_timeout(300)
        check("Practise again starts the chat new", await pg.locator(".tkLog .tkMsg").count() == 1 and await pg.locator(".tkEnd").count() == 0)
        for a in ["Ich heiße Abrar", "Pakistan", "in Lahore", "25", "Urdu", "Student", "Lesen"]: await send(a)
        check("a second round on the same day gives no new points, the best result is kept", await J("ST.talk.intro.gained === 0 && ST.talk.intro.ok === 7"))
        check("…and answering right takes the questions out of the wrong answers", await J("!ST.wrong.some(q => q.key.startsWith('talk:intro:'))"))
        await pg.locator("button:has-text('Next chat')").click(); await pg.wait_for_timeout(300)
        check("Next chat opens Im Café", "Was möchten Sie trinken?" in await pg.locator(".tkLog").inner_text())
        await send("wie bitte")
        check("'wie bitte' makes Lena say it again (no miss)", (await pg.locator(".tkLog").inner_text()).count("Was möchten Sie trinken?") == 2 and await pg.locator(".tkHint").count() == 0)
        await pg.locator("button:has-text('Show English')").click(); await pg.wait_for_timeout(200)
        check("Show English shows the translations", "What would you like to drink?" in await pg.locator(".tkLog").inner_text())
        check("no microphone button in a browser or an older app", await pg.locator(".tkMicBtn").count() == 0)
        log0 = await pg.locator(".tkLog").inner_text()
        await J("window.talkHeard(JSON.stringify({ev: 'result', guesses: ['einen Kaffee bitte']}))"); await pg.wait_for_timeout(200)
        check("a voice result nobody asked for is ignored", await pg.locator(".tkLog").inner_text() == log0)
        check("sync keeps the newer chat result and checks the values", await J("(() => { const before = ST.talk.intro.at; const ch = mergeCloud({talk: {intro: {at: before + 1000, ok: 3, of: 7, day: '2026-12-24'}, evil: {at: 1, ok: 9, of: 2, day: 'x'}, '<b>': {at: 1, ok: 1, of: 2, day: 'x'}}}); return ch && ST.talk.intro.ok === 3 && !ST.talk.evil && !ST.talk['<b>']; })()"))
        # the hotel reception: a guest with a face and a voice of his own; the Sie note
        await J("go('chat', {id: 'rez-online'})"); await pg.wait_for_timeout(400)
        spk = await J("TALK.filter(c => c.sec === 'rez').map(c => c.voice).join(' ')")
        check("a reception chat: Herr Weber (👨, a man's voice) starts", "Ich habe ein Zimmer reserviert" in await pg.locator(".tkLog").inner_text()
              and "👨" in await pg.locator(".tkAv").first.inner_text() and spk.startswith("m1") and "f1" not in spk and "Hear Herr Weber again" in await pg.locator(".tkMore").inner_text())
        for a in ["Wie ist dein Name?", "Ja, bitte", "Ja, ein Doppelzimmer", "Ja, schon bezahlt", "Ihren Ausweis, bitte", "Von sieben bis zehn Uhr", "Zimmer 12 im ersten Stock", "Dort links"]: await send(a)
        t = await pg.locator("#app").inner_text()
        check("the reception chat ends with the Sie note and 8 of 8", await pg.locator(".tkEnd").count() == 1 and "8 of 8" in t and "with Sie" in t)
        check(f"no errors {errs[:2]}", not errs)

        # ---------- app 1.5.0: answering with the voice (a fake Android phone) ----------
        mctx = await b.new_context(viewport={"width": 393, "height": 852})
        await mctx.add_init_script(MOCK)
        m = await mctx.new_page(); await m.add_init_script("window.__noWelcome = 1; window.__noFun = 1"); merrs = []; m.on("pageerror", lambda e: merrs.append(str(e)))
        await m.goto((ROOT / "build" / "index.html").as_uri())
        await m.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light', sound:false}})); location.reload()"); await m.wait_for_timeout(700)
        M = m.evaluate
        async def heard(ev): await M(f"window.talkHeard(JSON.stringify({json.dumps(ev)}))"); await m.wait_for_timeout(150)
        async def mic(): await m.locator("#tkMic").click(); await m.wait_for_timeout(150)
        await M("go('talk')"); await m.wait_for_timeout(200)
        check("app 1.5.0: How it works says tap 🎤", "tap 🎤 and say it" in await m.locator(".tip").inner_text())
        await M("go('chat', {id: 'cafe'})"); await m.wait_for_timeout(400)
        box = await m.locator(".tkBox").inner_text()
        check("the chat has a big 'Speak your answer' button and the privacy note", "Speak your answer" in box and "doesn't record or keep your voice" in box and "say one" in box)
        await mic()
        sent = await M("window.__listen.length ? JSON.parse(window.__listen[0]) : null")
        check("tapping 🎤 asks the phone to listen in German, with the answer ideas", sent and sent["lang"] == "de-DE" and "Einen Kaffee, bitte." in sent["hints"] and "Starting" in await m.locator("#tkMic").inner_text())
        await heard({"ev": "start"})
        check("while listening the button says so", "Listening" in await m.locator("#tkMic").inner_text() and await m.locator("#tkMic.on").count() == 1)
        await heard({"ev": "partial", "text": "einen Kaffee"})
        check("what the phone hears so far shows in the answer field", await m.locator("#tkIn").input_value() == "einen Kaffee")
        await mic()
        check("tapping again means done speaking", await M("window.__stop") == 1 and "One moment" in await m.locator("#tkMic").inner_text())
        await heard({"ev": "result", "guesses": ["ein kaffe bitte", "einen Kaffee bitte"]})
        log = await m.locator(".tkLog").inner_text()
        said = await M("window.__said.slice(-1)[0]")
        check(f"after the answer Lena speaks her reply and the next question by herself, nothing stops her ({said!r})", said == "Gern. Möchten Sie auch etwas essen?")
        check("of the five guesses the one that fits is used, marked 🎤", "Möchten Sie auch etwas essen?" in log and await m.locator(".tkMsg.me .tkMicTag").count() == 1 and await m.locator("#tkIn").input_value() == "")
        check("after the first answer by voice the privacy note is gone", await M("ST.flags.micInfo") == 1 and await m.locator(".tkPriv").count() == 0)
        await mic(); await heard({"ev": "start"}); await heard({"ev": "error", "code": "nomatch"})
        check("nothing caught: a friendly note, not a mistake", "didn't catch that" in await m.locator(".tkMicErr").inner_text() and await m.locator(".tkHint").count() == 0 and "Speak your answer" in await m.locator("#tkMic").inner_text())
        await mic()
        check("tapping 🎤 again clears the note", await m.locator(".tkMicErr").count() == 0)
        await heard({"ev": "error", "code": "blocked"})
        await m.locator(".tkMicErr .link").click(); await m.wait_for_timeout(100)
        check("microphone switched off: 'Open settings' opens the app settings", await M("window.__micSettings") == 1)
        await mic(); await heard({"ev": "error", "code": "stopped"})
        check("the app went to the background: no note, the button is ready again", await m.locator(".tkMicErr").count() == 0 and "Speak your answer" in await m.locator("#tkMic").inner_text())
        await heard({"ev": "partial", "text": "hallo"})
        check("a late event when nobody listens stops the microphone", await M("window.__cancel") >= 1 and await m.locator("#tkIn").input_value() == "")
        await mic(); await heard({"ev": "start"}); log = await m.locator(".tkLog").inner_text()
        await M("go('talk')"); await m.wait_for_timeout(150); await heard({"ev": "result", "guesses": ["Ja, mit Milch"]}); await M("appBack()"); await m.wait_for_timeout(250)
        check("a result after leaving the chat is ignored", "Ja, mit Milch" not in await m.locator(".tkLog").inner_text())
        await mic(); await heard({"ev": "result", "guesses": ["Ich möchte ein Brötchen."]})
        await m.fill("#tkIn", "Für hier, bitte"); await m.keyboard.press("Enter"); await m.wait_for_timeout(300)
        check("a typed answer too: Lena's next words are the last thing spoken", await M("window.__said.slice(-1)[0]") == "Gut, einen Moment, bitte. So, bitte schön. Sonst noch etwas?")
        await M("go('talk')"); await m.wait_for_timeout(200)
        check("leaving the chat stops Lena", await M("window.__said.slice(-1)[0]") == "\u200b")
        await M("appBack()"); await m.wait_for_timeout(250)
        await mic(); await heard({"ev": "result", "guesses": ["I want to eat here"]})
        check("a heard answer in English gets 'Bitte auf Deutsch!' like a typed one", "Bitte auf Deutsch" in await m.locator(".tkLog").inner_text())
        await mic(); await heard({"ev": "error", "code": "none"})
        check("no speech service on the phone: a note, and the mic button goes away", "no speech service" in await m.locator(".tkMicErr").inner_text() and await m.locator("#tkMic").count() == 0)
        await M("go('settings')"); await m.wait_for_timeout(250)
        check("Settings → Privacy explains the microphone", "Microphone:" in await m.locator("body").inner_text())
        check(f"no errors with the fake phone {merrs[:2]}", not merrs)
        await b.close()
    print("\n" + ("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails))); raise SystemExit(1 if fails else 0)
asyncio.run(main())
