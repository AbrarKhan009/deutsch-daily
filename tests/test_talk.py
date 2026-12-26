#!/usr/bin/env python3
"""🗣️ Sprich mit Lena, the talk-back chats: levels A1, A2, B1, the answer checker (many real answers), follow-up questions, a whole chat, summary, points, wrong answers,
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
    # difficult situations: a caller gets no information, guests hear Sie, colleagues du
    ("rez-daten", 0, "Zimmer 12", True, "", "information about a guest"), ("rez-daten", 0, "Das darf ich nicht sagen", True, "", ""), ("rez-daten", 2, "Nein, sie wohnt nicht hier", True, "", "yes and no"), ("rez-daten", 2, "Nein", False, "", ""),
    ("rez-daten", 5, "Ja, ich sage es ihr, das ist eine gute Nachricht", True, "", "tells the caller"), ("rez-kollege", 0, "Gut, und wie geht es dir?", True, "", ""), ("rez-kollege", 3, "Du musst noch die Rechnungen schreiben", True, "", ""),
    ("rez-laut", 0, "Mach bitte deine Musik leise", True, "", "with Sie"), ("rez-laut", 4, "Ich rufe die Polizei", True, "", ""), ("rez-notruf", 1, "Ein Mann ist gefallen", True, "", ""), ("rez-notruf", 0, "Hilfe", False, "", ""), ("rez-notruf", 0, "Hotel Lindenhof", True, "", ""),
    ("rez-diebstahl", 2, "Ja, wie sieht sie aus? Beschreiben Sie bitte", True, "", "say doch"), ("rez-storno", 2, "176 Euro", True, "", ""), ("rez-wuetend", 2, "Ich lerne noch Deutsch", True, "", ""), ("rez-krank", 2, "116 117", True, "", ""), ("rez-ueberbucht", 0, "Willkommen im Hotel", False, "", ""),
    ("rez-wuensche", 3, "Ja, um wie viel Uhr?", True, "", ""), ("rez-weg", 0, "Sie gehen links und dann geradeaus", True, "", ""), ("rez-regeln", 0, "Nein, das ist verboten", True, "", ""), ("rez-karte", 3, "Sie können bar bezahlen", True, "", ""),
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
    # ein Croissant is right (das), it once got the note for der-words
    ("cafe", 1, "Ja, ein Croissant, bitte.", True, "", ""),
    # A1: spelling, asking back, gentle notes
    ("intro", 7, "A L I", True, "", ""), ("intro", 7, "S – A – R – A", True, "", ""), ("intro", 8, "Hast du einen Bruder", True, "", ""), ("a1-termin", 2, "KHAN", True, "", ""),
    ("a1-tag", 3, "ich fahre mit bus", True, "", "mit dem Bus"), ("a1-tag", 5, "am abend ich koche und lese", True, "", "second place"), ("a1-familie", 0, "ich habe ein Bruder", True, "", "einen Bruder"),
    ("a1-termin", 0, "ich brauche ein Termin", True, "", "einen Termin"), ("a1-weg", 4, "ich fahre in Berlin", True, "", "nach Berlin"), ("a1-weg", 5, "am 15 Uhr", True, "", "um acht Uhr"),
    ("a1-bitten", 6, "Ich brauche Hilfe", True, "", ""), ("a1-bitten", 6, "Kannst du mir helfen", True, "", "Können Sie"), ("a1-bitten", 2, "it is hot", False, "", ""), ("rez-ankunft", 2, "dein Ausweis bitte", True, "", "with Sie"),
    # A2: Perfekt with sein, weil, seit and vor
    ("a2-wochenende", 1, "ich habe nach Hause gegangen", True, "", "take sein"), ("a2-wochenende", 1, "ich habe gegessen und bin nach Hause gegangen", True, "", ""),
    ("a2-wohnung", 7, "weil sie ist schön und hell", True, "", "verb goes to the end"), ("a2-wohnung", 7, "weil sie schön und hell ist", True, "", ""),
    ("a2-arzt", 1, "vor drei Tagen", True, "", "seit drei Tagen"), ("a2-umtausch", 2, "seit drei Tagen", True, "", "vor fünf Tagen"), ("a2-restaurant", 4, "Das Essen ist kalt", True, "", ""),
    # B1: open answers, really in German
    ("b1-meinung", 1, "man spart Zeit und Geld und man ist flexibel", True, "", ""), ("b1-meinung", 1, "I think you save time and money because you do not travel", False, "", ""),
    ("b1-planen", 3, "xyz abc qqq www eee rrr", False, "", ""), ("b1-nachbar", 6, "leider habe ich keine Zeit", True, "", ""), ("rez-telefon", 0, "wie ist deine Nummer", True, "", "with Sie"),
]
# chat, turn, answer, does Lena ask for more?
MORE = [("intro", 1, "Pakistan", True), ("intro", 1, "Ich komme aus Pakistan", False), ("a1-tag", 5, "Ich spiele Cricket", False), ("a1-tag", 0, "um sieben Uhr", True), ("a1-weg", 1, "Ja, ich verstehe", True),
    ("a1-kleidung", 4, "Nein, zu groß", False), ("a2-wochenende", 6, "Das Essen", True), ("a2-wochenende", 6, "Das Essen, weil alle da waren", False), ("a2-restaurant", 4, "Das Essen ist kalt", False),
    ("b1-meinung", 0, "Zu Hause", True), ("b1-meinung", 0, "Zu Hause, denn dort ist es ruhig", False), ("b1-praesentation", 3, "Es gibt viele Jobs und gute Schulen", True), ("cafe", 0, "Einen Kaffee, bitte", False)]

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
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light', sound:false}}))"); await pg.reload(); await pg.wait_for_timeout(700)
        J = pg.evaluate

        # 1. the answer checker
        res = await J(f"""{json.dumps(CASES)}.map(([c, i, said]) => {{ const t = TALK.find(x => x.id === c).turns[i]; return talkCheck(t, said); }})""")
        bad = [f"{c[0]}#{c[1]} “{c[2]}” → {r}" for c, r in zip(CASES, res, strict=True) if r["ok"] != c[3] or (c[4] and r.get("name") != c[4]) or (c[5] and not any(c[5] in x for x in r["tips"])) or (not c[5] and r["tips"])]
        check(f"{len(CASES)} answers are understood (or not) as expected {bad[:4]}", not bad)
        why = await J("""(() => { const t = TALK[0].turns[1]; return ['wie bitte', 'Noch einmal, bitte', 'ich weiß nicht', 'I am from Pakistan', 'xyz qqq www rrr'].map(s => talkCheck(t, s).why); })()""")
        check(f"repeat, help, English and unclear answers are told apart {why}", why == ["repeat", "repeat", "help", "english", "unclear"])
        ideas = await J("TALK.flatMap(c => c.turns.flatMap(t => t.ideas.map(x => [c.id, x, talkCheck(t, x)]))).filter(x => !x[2].ok || x[2].tips.length)")
        check(f"every idea on a button is accepted for its question and gets no correction {ideas[:3]}", not ideas)
        short = await J("TALK.flatMap(c => c.turns.flatMap(t => t.ideas.filter(x => talkWantsMore(t, x)).map(x => [c.id, x])))")
        check(f"every idea is long enough: no follow-up question {short[:3]}", not short)
        more = await J(f"{json.dumps(MORE)}.filter(([c, i, said, want]) => talkWantsMore(TALK.find(x => x.id === c).turns[i], said) !== want)")
        check(f"short answers get a follow-up question, good ones don't {more[:3]}", not more)
        check("each chat has 5–9 questions, all ids are different and can be synced", await J("TALK.every(c => c.turns.length >= 5 && c.turns.length <= 9 && /^[a-z0-9-]{1,30}$/.test(c.id)) && new Set(TALK.map(c => c.id)).size === TALK.length"))
        keys = await J("TALK.flatMap(c => c.turns.flatMap(t => [...t.ok, ...(t.alt || []).flatMap(a => a[0]), ...((t.more && t.more.one) || [])].filter(k => !k.startsWith('#') && tNorm(k) !== k)))")
        check(f"the key words are written as the checker sees them {keys[:5]}", not keys)

        # 2. Home card and the list
        check("Home shows the Speak tile", await pg.locator(".tile55[aria-label=Speak]").count() == 1)
        await pg.locator(".tile55[aria-label=Speak]").click(); await pg.wait_for_timeout(300)
        for lv, least in (("B1", 15), ("A2", 17), ("A1", 12)):
            await pg.locator(".tkLv button", has_text=lv).click(); await pg.wait_for_timeout(200)
            secs = await pg.locator(".sec").all_inner_texts(); n = await pg.locator(".rdItem").count()
            check(f"level {lv}: {n} chats, everyday and hotel reception", await J("cur().s") == "talk" and n >= least and n == await J(f"TALK.filter(c => c.lvl === '{lv}').length")
                  and len(secs) == 2 and "RECEPTION" in secs[1].upper() and await pg.locator(".tkLv button.on").inner_text() == lv and await J("S().talkLv") == lv)
        check("before a choice the learner's own level is open", await J("(() => { delete S().talkLv; S().myLv = 'A2'; go('talk'); const on = document.querySelector('.tkLv .on').textContent; S().myLv = 'A1'; go('talk'); return on; })()") == "A2")
        await pg.wait_for_timeout(200)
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
        await send("Ich bin ein Lehrer"); await send("Ich spiele gern Cricket"); await send("A B R A R"); await send("Hast du Geschwister?")
        t = await pg.locator("#app").inner_text()
        check("the chat ends with a summary", await pg.locator(".tkEnd").count() == 1 and "Gut gemacht" in t and "Bis bald" in t)
        check("summary: 7 of 9 at the first try, tips and sample answers shown", "7 of 9" in t and "no article" in t and "Sample answer: Ich komme aus Pakistan." not in t and "Sample answer: Ich bin Student." in t)
        boxes = [await pg.locator(".tkEndBtns .btn").nth(i).bounding_box() for i in range(3)]
        check("the summary buttons have space between them (Next chat first)", all(boxes[i]["y"] + boxes[i]["height"] + 6 <= boxes[i + 1]["y"] for i in range(2))
              and "Next chat" in await pg.locator(".tkEndBtns .btn").first.inner_text())
        check("20 points and the day counts", await J("ST.talk.intro.gained === 20 && ST.talk.intro.ok === 7 && ST.days.includes(todayStr())"))
        wr = await J("ST.wrong.filter(q => q.key.startsWith('talk:intro:')).map(q => [q.key, q.options.length, q.options.includes(q.a), q.src && q.src.s])")
        check(f"the two questions that needed help are in the wrong answers {wr}", sorted(w[0] for w in wr) == ["talk:intro:1", "talk:intro:3"] and all(w[1] == 3 and w[2] and w[3] == "chat" for w in wr))
        await pg.locator("button:has-text('Practise again')").click(); await pg.wait_for_timeout(300)
        check("Practise again starts the chat new", await pg.locator(".tkLog .tkMsg").count() == 1 and await pg.locator(".tkEnd").count() == 0)
        await send("Ich heiße Abrar"); await send("Pakistan")
        t = await pg.locator(".tkLog").inner_text()
        check("a one-word answer: Lena asks for a full sentence, no mistake", "im ganzen Satz" in t and "wohnst du" not in t and await pg.locator(".tkHint").count() == 0)
        for a in ["Ich komme aus Pakistan", "Ich wohne in Lahore", "Ich bin 25 Jahre alt", "Ich spreche Urdu und Deutsch", "Ich bin Student", "Ich lese gern", "Abrar", "Was machst du am Wochenende?"]: await send(a)
        check("a second round on the same day gives no new points, the best result is kept", await J("ST.talk.intro.gained === 0 && ST.talk.intro.ok === 9"))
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
        # a new chat: the ideas are hidden, a reason is wanted
        await J("go('chat', {id: 'b1-meinung'})"); await pg.wait_for_timeout(400)
        check("B1 chat: the ideas are hidden until you ask for them", await pg.locator(".tkChip").count() == 0 and await pg.locator(".tkHelp").count() == 1)
        await pg.locator(".tkHelp").click(); await pg.wait_for_timeout(200)
        check("💡 Show ideas opens them", await pg.locator(".tkChip").count() == 2)
        await send("Ich arbeite lieber zu Hause")
        t = await pg.locator(".tkLog").inner_text()
        check("an opinion without a reason: Lena asks why, no mistake", "Und warum?" in t and "Vorteile" not in t and await pg.locator(".tkHint").count() == 0)
        await send("ich bin dort mehr ruhig")
        t = await pg.locator(".tkLog").inner_text()
        check("the second answer counts, the next question has its ideas hidden again", "Welche Vorteile" in t and await pg.locator(".tkChip").count() == 0 and await J("cur().res[0].ok === true && cur().res[0].said.includes('zu Hause ich bin')"))
        check("the summary will show a fuller answer", await J("cur().tips.some(x => x.startsWith('A fuller answer'))"))
        await send("Man spart Zeit"); await send("I don't know more")
        check("English after a follow-up question is still English", "Bitte auf Deutsch" in await pg.locator(".tkLog").inner_text())
        await J("(() => { const c = cur(); c.i = 7; c.part = undefined; for (let i = 1; i < 7; i++) c.res[i] = {ok: true, said: 'x'}; talkSend('Ich finde Homeoffice gut, weil man flexibel ist. Trotzdem ist das Büro wichtig.'); })()"); await pg.wait_for_timeout(300)
        check("a finished chat leads to the next one of the level", "Das Vorstellungsgespräch" in await pg.locator(".tkEndBtns .btn").first.inner_text())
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
        await m.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light', sound:false}}))"); await m.reload(); await m.wait_for_timeout(700)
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
