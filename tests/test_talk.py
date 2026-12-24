#!/usr/bin/env python3
"""Content v53: 🗣️ Sprich mit Lena, the talk-back chats. The answer checker (many real answers), a whole chat, summary, points, wrong answers."""
import asyncio
import json
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
# chat, turn, answer, should it count, the name Lena should remember ("" = none), a note expected (part of it) or ""
CASES = [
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
        check("Home shows the Sprich mit Lena card", await pg.locator(".tkCard").count() == 1)
        await pg.locator(".tkCard").click(); await pg.wait_for_timeout(300)
        check("the list shows the 3 chats", await J("cur().s") == "talk" and await pg.locator(".rdItem").count() == 3)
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
        check("no microphone button with this app version", await pg.locator(".tkMic").count() == 0)
        # a later app version: the phone sends what it heard; the first guess that fits counts
        await J("window.talkHeard(JSON.stringify(['ein kaffe bitte', 'einen Kaffee bitte']))"); await pg.wait_for_timeout(250)
        check("heard guesses: the one that fits is used", "Möchten Sie auch etwas essen?" in await pg.locator(".tkLog").inner_text())
        check("sync keeps the newer chat result and checks the values", await J("(() => { const before = ST.talk.intro.at; const ch = mergeCloud({talk: {intro: {at: before + 1000, ok: 3, of: 7, day: '2026-12-24'}, evil: {at: 1, ok: 9, of: 2, day: 'x'}, '<b>': {at: 1, ok: 1, of: 2, day: 'x'}}}); return ch && ST.talk.intro.ok === 3 && !ST.talk.evil && !ST.talk['<b>']; })()"))
        check(f"no errors {errs[:2]}", not errs)
        await b.close()
    print("\n" + ("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails))); raise SystemExit(1 if fails else 0)
asyncio.run(main())
