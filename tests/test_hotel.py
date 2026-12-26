"""Hotel job page: listening trainer (questions, checking, rounds), writing tasks with "Check my text", hub, home row, saving and sync."""
import functools
import http.server
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

from test_auto_voices import MOCK

ROOT = Path(__file__).resolve().parents[1]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


# [kind of field, right answer, what the learner writes, both halves of the day count, expected]
ANSWERS = [
    ["date", "3.1", "03.01.", 0, 1], ["date", "3.1", "3. Januar", 0, 1], ["date", "3.1", "3.1.2027", 0, 1], ["date", "3.1", "0301", 0, 1], ["date", "3.1", "1.3.", 0, 0],
    ["date", "12.3", "12. maerz", 0, 1], ["date", "5.7", "5. Juli", 0, 1], ["date", "5.7", "5. Juni", 0, 0], ["date", "21.12", "21/12", 0, 1],
    ["time", "8:30", "8.30", 1, 1], ["time", "8:30", "20:30", 1, 1], ["time", "8:30", "8 Uhr 30", 1, 1], ["time", "8:30", "9:30", 1, 0], ["time", "21:10", "9:10", 0, 0], ["time", "7:00", "7 Uhr", 1, 1],
    ["price", "27,50", "27.5", 0, 1], ["price", "27,50", "27,50 €", 0, 1], ["price", "27,50", "72,50", 0, 0], ["price", "45", "45 Euro", 0, 1],
    ["name", "Müller", "mueller", 0, 1], ["name", "Müller", "Muller", 0, 0], ["name", "Weiß", "Weiss", 0, 1], ["num", "24", "24", 0, 1], ["num", "24", "42", 0, 0],
    ["phone", "03023125640", "030 23125 640", 0, 1], ["phone", "03023125640", "+49 30 23125640", 0, 1], ["phone", "03023125640", "030 23125 604", 0, 0],
    ["code", "AB1234", "ab 12 34", 0, 1], ["mail", "anna.kim@beispiel.de", "Anna.Kim@beispiel.de", 0, 1], ["mail", "anna.kim@beispiel.de", "anna-kim@beispiel.de", 0, 0]]
WORDS = r"""async () => { const NUMBER = /^(ein|zwei|zwo|drei|vier|fünf|sech|sieb|acht|neun|zehn|elf|zwölf|hundert|zwanzig|dreißig|und|s|zig|t|en|ten|sten|sieben|sechs|zweit|dritt|viert|fünft)+$/, miss = new Set(), t = HOTEL_WRITE.flatMap(x => [x.task, x.model, ...x.points, ...x.phrases.map(p => p[0])]);
  for (const lv of ["A1","A2","B1"]) for (const k of HEAR_KINDS) if (!["name","code","mail"].includes(k.id)) for (let i = 0; i < 6; i++) t.push(...hearRound(k.id, lv).map(q => k.id === "call" ? q.de.split(". ").filter((_, i) => i !== 1).join(". ").replace(new RegExp(q.f[0].ans, "g"), "") : q.de));
  for (const s of t) for (const m of s.matchAll(RD_TOKEN)) { const w = m[0]; if (/^\d+$/.test(w) || /^.$/.test(w) || NUMBER.test(w)) continue;
    if (READING_COMMON[w] || READING_COMMON[w.toLowerCase()] || READING_NAMES[w] || rdApp(w).length || (await rdDict(w)).length) continue; miss.add(w); }
  return [...miss]; }"""


def run():
    fails = []

    def check(name, ok):
        print(("✓ " if ok else "✗ ") + name)
        ok or fails.append(name)

    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": 360, "height": 780})
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.add_init_script(MOCK)
        # an older saved state without the new setting
        pg.add_init_script("if (!localStorage.dd_state_v1) localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light', hTip:false, hWotd:false, hExam:false}, flags:{welcomed:1}}))")
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT / "build")))   # served, so the dictionary loads
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html")
        pg.wait_for_timeout(500)
        J = pg.evaluate

        # ---------- home, settings, practice ----------
        row = pg.locator(".study55 .row55", has_text="Hotel job")
        check("home shows 'Hotel job' for people who already used the app", J("S().hHotel") is True and row.count() == 1 and "0 / 80" in row.inner_text())
        J("go('settings')")
        pg.locator('button.sw[data-s="hHotel"]').click()
        J("navTo('home')")
        off = row.count()
        J("navTo('practice')")
        check("the setting hides it on the home screen, Practice always has it", off == 0 and pg.locator(".row55", has_text="Hotel job").count() == 1)
        J("S().hHotel = true; save(); navTo('home')")
        row.click()
        check("the page has words, listening, speaking, stories and writing", J("cur().s") == "hotel" and [x for x in pg.locator(".hoN").all_inner_texts()] == ["0/260", "0/26", "0/21", "0/23", "0/10"])
        check("the next step fits the learner's level", J("hotelNext().lv") == "A1" and J("(() => { S().myLv = 'B1'; const n = hotelNext().lv; S().myLv = 'A1'; return n; })()") == "B1")
        pg.locator(".rdItem", has_text="Words").click()
        opened = [J("cur().s + ':' + cur().id")]
        for part, n in (("Speaking", 21), ("Stories", 23), ("Writing", 10)):
            J("appBack()")
            pg.locator(".rdItem", has_text=part).last.click()
            opened.append([J("cur().s"), pg.locator(".rdItem").count() == n, J("document.documentElement.scrollWidth") <= 360])
        check("every part opens with its exercises", opened == ["category:hotel"] + [["hotelpart", True, True]] * 3)

        # ---------- difficult situations: first the story, then the same situation as a chat ----------
        J("STACK.length = 1; go('hotel'); go('hotelpart', {id: 'talk'})")
        text = pg.locator(".wrap").inner_text()
        check("difficult situations have their own part at the end of the list", "Read the story first" in text and text.index("Eine Buchung am Telefon ändern") < text.upper().index("DIFFICULT SITUATIONS") < text.index("Den Notruf wählen") and text.index("Eine Beschwerde lösen") > text.upper().index("DIFFICULT SITUATIONS"))
        lost = J("RD && Object.keys(RD).filter(id => /^h-/.test(id)).map(id => { STACK.length = 1; go('story', {id}); RD[id].q.forEach((q, i) => rdAns(i, q[2])); const b = document.querySelector('.rdEnd [data-click*=rdTalk], .rdEnd .btn.ghost'); if (!b) return [id, '']; b.click(); return [id, cur().s === 'chat' && TALK.some(c => c.id === cur().id && c.sec === 'rez') ? cur().id : '?', !!ST.read[id]]; })")
        check(f"the end of a story leads to the chat with the same situation, the story counts as read {[x for x in lost if x[1] == '?']}", len([x for x in lost if x[1]]) == 16 and all(x[1] != "?" and (not x[1] or x[2]) for x in lost) and len({x[1] for x in lost if x[1]}) == 16)
        J("ST.read = {}; STACK.length = 1; go('hotelpart', {id: 'talk'}); go('chat', {id: 'rez-ueberbucht'})")
        pg.locator("button", has_text="Read the story first").click()
        opened = J("cur().s + ':' + cur().id")
        J("ST.read['h-ueberbucht'] = {at: 1, score: 7, of: 7}; appBack(); render()")
        check("a chat offers its story until it is read", opened == "story:h-ueberbucht" and J("cur().id") == "rez-ueberbucht" and pg.locator("button", has_text="Read the story first").count() == 0 and J("document.documentElement.scrollWidth") <= 360)
        J("ST.read = {}; ST.wrong = Array.isArray(ST.wrong) ? [] : ST.wrong; save(); STACK.length = 1; navTo('home')")

        # ---------- questions: thousands of random ones ----------
        bad = J(r"""() => { const bad = []; for (let r = 0; r < 60; r++) for (const lv of ["A1","A2","B1"]) for (const k of HEAR_KINDS.filter(k => !k.from || lv >= k.from)) { const qs = hearRound(k.id, lv);
            if (qs.length !== (k.id === "call" ? 3 : 8) || new Set(qs.map(q => q.f[0].ans)).size !== qs.length) bad.push(k.id + lv + " count");
            for (const q of qs) { const say = [...q.say, ...q.slow], text = say.map(t => t.text).join(" ");
              if (/undefined|NaN|[{}\d@]/.test(text + "") || /undefined|NaN|[{}]/.test(q.de + q.en) || say.some(t => !t.text.trim() || t.who !== q.say[0].who)) bad.push(k.id + lv + ": " + text);
              for (const f of q.f) if (!hearFits(f, f.ans) || hearFits(f, "") || hearFits(f, "x")) bad.push(k.id + lv + ": " + f.ans);
              for (const f of q.f) if (f.check === "phone" && !/^(03023125\d{3}|06990009\d{3}|04066969\d{3}|02214710\d{3}|08999998\d{3}|017139200\d\d|0176040690\d\d)$/.test(f.ans)) bad.push("phone " + f.ans); } }
          return bad; }""")
        check(f"random questions are complete, spoken in words, and their own answer is right {bad[:3]}", not bad)
        alone = J(r"""() => { const LETTERS = /^(Ah|Beh|Zeh|Deh|Eh|Eff|Geh|Hah|Ih|Jott|Kah|Ell|Emm|Enn|Oh|Peh|Kuh|Err|Ess|Teh|Uh|Fau|Weh|Ix|Zett)[.,]?$/, bad = [];
          for (let r = 0; r < 20; r++) for (const lv of ["A1","A2","B1"]) for (const k of ["name","code","mail","call"].filter(k => k !== "mail" || lv !== "A1")) for (const q of hearRound(k, lv)) for (const l of [q.say, q.slow]) {
            const lines = l.flatMap(letterTurns); for (const t of lines) { if (LETTERS.test(t.text) || t.text.split(", ").some(x => LETTERS.test(x)) || (t.text.match(/ wie [A-ZÄÖÜ]/g) || []).length > 1) bad.push(k + lv + ": " + t.text);
              if (/ wie [A-ZÄÖÜ]/.test(t.text) && !(t.pause >= 300 && t.rate <= 0.9)) bad.push("no pause " + t.text); } }
          return bad; }""")
        check(f"letters are never said alone or run together: one line with a word and a pause each {alone[:3]}", not alone)
        wrong = J("l => l.filter(([check, ans, v, day, ok]) => hearFits({check, ans, show: ans, label: '', day: !!day}, v) !== !!ok)", ANSWERS)
        check(f"dates, times, prices, names and numbers count in every usual spelling {wrong}", not wrong)
        check("numbers, dates and times in German words", J("[21, 101, 217, 66].map(hearNum).join() + '|' + [1, 3, 7, 16, 21].map(hearOrd).join() + '|' + [390, 445, 455, 470, 780, 775, 725].map(hearSpoken).join() + '|' + hearOfficial(1270)")
              == "einundzwanzig,einhunderteins,zweihundertsiebzehn,sechsundsechzig|ersten,dritten,siebten,sechzehnten,einundzwanzigsten|halb sieben,fünf vor halb acht,fünf nach halb acht,zehn vor acht,ein Uhr,fünf vor eins,fünf nach zwölf|einundzwanzig Uhr zehn")
        why = J("[['num','24','42'], ['num','14','40'], ['time','8:30','9:30'], ['date','5.7','5.6.'], ['name','Müller','Muler']].map(([check, ans, v]) => hearWhy({check, ans, show: ans, label: ''}, v))")
        check(f"typical mistakes are explained {why}", ["ones first" in why[0], "-zehn" in why[1], "BEFORE" in why[2], "Juno" in why[3], "ae, oe, ue" in why[4]] == [True] * 5)
        plain = b.new_page()   # without the simulated phone the dictionary comes from the server
        plain.add_init_script("window.__noWelcome=1; window.__noFun=1")
        plain.goto(pg.url)
        plain.wait_for_timeout(500)
        miss = plain.evaluate(WORDS)
        plain.close()
        check(f"every word has a meaning {miss}", not miss)

        # ---------- one round on the screen ----------
        J("STACK.length = 1; S().hearLv = 'A1'; go('hear', {id: 'name', lv: 'A1'})")
        pg.wait_for_timeout(100)
        check("the names exercise explains the spelling", "N wie Nordpol = N" in pg.locator(".hrSpell").inner_text() and J("document.documentElement.scrollWidth") <= 360)
        pg.wait_for_timeout(300)
        J("STACK.length = 1; stopTurns(); calls.length = 0; go('hearlist')")
        pg.locator(".rdItem", has_text="Zimmernummern").click()
        pg.wait_for_timeout(450)
        q = J("cur().qs[0]")
        check("the guest speaks first, without a tap", J("calls.length") == 1 and J("calls[0][0]") == q["say"][0]["text"] and J("calls[0][1]").endswith("woman" if q["say"][0]["who"] == "f1" else "man") or J("calls[0][0]") == q["say"][0]["text"])
        pg.locator("#hr0").fill("7")
        pg.locator("#hr0").press("Enter")
        first = J("[cur().tries, cur().open, calls.at(-1)[0], +calls.at(-1)[2] < +calls[0][2]]")
        check("a mistake: one more try, and the guest says it slowly", first[0] == 1 and first[1] is False and first[3] is True and pg.locator(".hrAgain").count() == 1 and pg.locator("#hr0").input_value() == "7")
        pg.locator("button:has-text('Check')").click()
        check("a second mistake shows the answer and what the guest said", pg.locator(".exField small.bad").inner_text().endswith(q["f"][0]["show"]) and q["de"] in pg.locator(".exText").inner_text())
        pg.locator("button:has-text('Next')").click()
        xp = J("ST.xp.base || 0")
        for i in range(1, 8):
            pg.locator("#hr0").fill(J("cur().qs[cur().i].f[0].ans"))
            pg.locator("#hr0").press("Enter")
            pg.locator("button.full", has_text="See your result" if i == 7 else "Next").click()
        saved = J("ST.talk['hear-room-a1']")
        check("the result counts the first try and is saved", "7 / 8 right" in pg.locator(".rdScore").inner_text() and [saved["ok"], saved["of"]] == [7, 8] and "+" in pg.locator(".xpGain").inner_text() and xp is not None)
        J("(() => { hearAgain(); for (let i = 0; i < 8; i++) { hearSet(0, 'x'); hearCheck(); hearCheck(); hearNext(); } })()")
        check("a worse round keeps the best result and gives no points", J("ST.talk['hear-room-a1'].ok") == 7 and pg.locator(".xpGain").count() == 0)
        J("appBack()")
        check("the list shows the best result", "✓ 7/8" in pg.locator(".rdItem", has_text="Zimmernummern").inner_text())
        J("go('hear', {id: 'date', lv: 'A2'})")
        pg.locator("#hr0").fill("1.1.")
        pg.locator("#hr0").press("Enter")
        moved = J("document.activeElement.id")
        pg.locator("button:has-text('Check')").click()
        check("Enter goes to the next empty field, an unfinished form is not a mistake", moved == "hr1" and J("cur().tries") == 0)
        J("appBack(); go('hear', {id: 'call', lv: 'B1'})")
        pg.wait_for_timeout(400)
        playing = J("TURNS.playing")
        width = J("document.documentElement.scrollWidth")
        J("appBack()")
        check("a whole call has five fields; leaving the screen stops the voice", playing and not J("TURNS.playing") and width <= 360)
        J("go('hear', {id: 'call', lv: 'A1'})")
        pg.wait_for_timeout(100)
        room = J("cur().qs[0].f[1].ans")
        pg.locator(".hrPick button", has_text=room.replace("zimmer", "")).click()
        J("cur().qs[0].f.forEach((f, i) => i !== 1 && hearSet(i, f.ans))")
        pg.locator("button:has-text('Check')").click()
        check("the kind of room is a choice", J("cur().res") == [True] * 4)

        # ---------- stuck: hint, answer and transcript ----------
        J("(() => { stopTurns(); STACK.length = 1; go('hear', {id: 'name', lv: 'A1'}); })()")
        pg.wait_for_timeout(400)   # the first question starts to speak by itself
        J("(() => { stopTurns(); const at = cur().qs.findIndex(q => q.f[0].ans === 'Nowak'); if (at !== 0) cur().qs[0] = (() => { for (;;) { const q = hearRound('name', 'A1').find(q => q.f[0].ans === 'Nowak'); if (q) return q; } })(); cur().qs.length = 2; render(); })()")
        hints = []
        for _ in range(2):
            pg.locator("button", has_text="Hint").click()
            hints.append(pg.locator(".hrHint").inner_text())
        check(f"a hint shows one letter at a time, with its word {hints}", "N____" in hints[0] and "5 letters" in hints[0] and "N wie Nordpol" in hints[0] and "No___" in hints[1] and "O wie Otto" in hints[1] and J("cur().open") is False)
        pg.locator("#hr0").fill("Nowak")
        pg.locator("#hr0").press("Enter")
        check("right with a hint: fine, but not counted as heard at the first try", J("[cur().open, cur().first, cur().res[0]]") == [True, 0, True] and "✓ Nowak" in pg.locator(".exForm").inner_text())
        pg.locator("button.full", has_text="Next").click()
        q = J("cur().qs[1]")
        before = pg.locator(".wrap").inner_text()
        pg.locator("button", has_text="Show answer").click()
        text = pg.locator(".wrap").inner_text()
        check("Show answer shows the name and every word the guest said, in German and English", q["de"] not in before and q["en"] not in before and q["de"] in text and q["en"] in text and f"Answer: {q['f'][0]['ans']}" in text and "✗" not in text
              and J("[cur().open, cur().first, TURNS.playing]") == [True, 0, False] and J("document.documentElement.scrollWidth") <= 360)
        J("calls.length = 0")
        pg.locator("button", has_text="Listen").first.click()
        check("then you can listen again and read along", J("calls.length") == 1 and J("cur().open") is True)
        pg.locator("button.full", has_text="See your result").click()
        check("the round can be finished with help", "0 / 2 right" in pg.locator(".rdScore").inner_text())
        J("go('hear', {id: 'call', lv: 'B1'})")
        J("(() => { const c = cur(); hearSet(0, c.qs[0].f[0].ans); hearSet(1, '?'); hearShow(); })()")
        check("what was already right still counts when the answer is shown", J("[cur().first, cur().res]") == [1, [True, False, False, False, False]])
        bad = J("""() => { const bad = []; for (const lv of ["A1","A2","B1"]) for (const k of HEAR_KINDS.filter(k => !k.from || lv >= k.from)) { STACK.length = 1; go('hear', {id: k.id, lv}); let n = 0;
            const all = () => [...document.querySelectorAll('.hrMask')].map(x => x.textContent); while (!document.querySelector('.hrHelp button').disabled && n < 90) { hearHint(); n++; }
            if (n > 80 || !n || all().length !== cur().qs[0].f.length || all().some(x => x.includes('_') && !/_/.test(cur().qs[0].f[0].ans))) bad.push([k.id, lv, n, all()]); } stopTurns(); return bad; }""")
        check(f"hints lead to the full answer in every exercise and then stop {bad[:3]}", not bad)
        J("STACK.length = 1; navTo('home')")
        pg.wait_for_timeout(400)   # the last exercise would still start to speak

        # ---------- spelling table ----------
        J("spellSheet()")
        pg.locator("#spIn").fill("Weiß<b>")
        check("your own name is spelled for you", pg.locator("#spOut .exText").inner_text() == "W wie Wilhelm, E wie Emil, I wie Ida, Eszett, B wie Berta" and pg.locator(".spList button").count() == 30)
        J("calls.length = 0")
        pg.locator("#spOut .spk").click()
        first = J("[calls.length, calls[0][0]]")
        J("onOfflineEnd(calls.at(-1)[3], true)")
        soon = J("calls.length")
        pg.wait_for_timeout(500)
        check("and read aloud, one letter after the other with a pause", first == [1, "Weh wie Wilhelm,"] and soon == 1 and J("calls.length") == 2 and J("calls[1][0]") == "Eh wie Emiel,")
        J("stopTurns()")
        J("closeSheet(true)")

        # ---------- writing ----------
        poor = J("HOTEL_WRITE.flatMap(t => hotelCheck(t.id, t.model).filter(x => !x.ok).map(x => t.id + ': ' + x.label))")
        check(f"every model answer passes its own check {poor}", not poor)
        J("STACK.length = 1; go('hotel'); go('hotelpart', {id: 'write'})")
        pg.locator(".rdItem", has_text="Reservierung bestätigen").click()
        pg.locator(".exArea").fill("Sehr geehrte Herr Petrov,\nVielen Dank für deine Reservierung. Wir haben ein Doppelzimmer für ihnen.")
        pg.locator("button:has-text('Check my text')").click()
        res = " ".join(pg.locator(".hoRow.bad").all_inner_texts())
        good = " ".join(pg.locator(".hoRow.ok").all_inner_texts())
        check("Check my text finds du, small ihnen, the capital letter, Herr/Frau and missing points", all(x in res for x in ("Sie, not du", "Capital letters", "Small letter after the greeting", "Herr = der", "Both dates", "The price", "Ending")) and all(x in good for x in ("Greeting", "A thank you", "The room")))
        check("a clean text raises none of these", J("""['Sehr geehrte Frau Haddad,\\nwir haben Ihre Jacke gefunden. Die Gäste und ihre Koffer sind da. Können Sie uns schreiben?', 'Liebe Gäste,\\nIhr Aufzug ist kaputt.']
            .flatMap(t => hotelCheck('hw-fund', t)).filter(x => !x.ok && /du|Capital|Small|Herr =|Frau =/.test(x.label)).map(x => x.label)""") == [])
        J("calls.length = 0")
        pg.locator("button:has-text('Show model answer')").click()
        pg.locator("[aria-label=Listen]").click()
        woman = J("calls[0][1]")
        pg.locator("button:has-text(\"I've finished\")").click()
        check("finishing saves the task and goes back to the list", J("!!ST.exam['hw-bestaetigung'] && cur().s") == "hotelpart" and "✓" in pg.locator(".rdItem", has_text="Reservierung bestätigen").inner_text())
        J("calls.length = 0; go('exwrite', {lv: 'hotel', id: 'hw-notiz'}); exSpeakModel()")
        check("Anna's texts have the woman's voice, Mehmet's the man's", woman != J("calls[0][1]"))
        check("the text stays on the phone", "deine Reservierung" in J("ST.exText['hw-bestaetigung']"))

        # ---------- cloud ----------
        merged = J("""() => { delete ST.talk['hear-date-a2']; mergeCloud({talk: {'hear-date-a2': {at: 5, ok: 6, of: 8, day: '2026-12-25'}, 'hear-<b>': {at: 5, ok: 6, of: 8, day: 'x'}}, exam: {'hw-fund': {at: 7}}}); return [ST.talk['hear-date-a2'].ok, 'hear-<b>' in ST.talk, ST.exam['hw-fund'].at]; }""")
        check("results come back from the online copy", merged == [6, False, 7])
        check(f"no page errors {errors[:2]}", not errors)
        b.close()
    print("\nRESULT:", "ALL PASS" if not fails else f"{len(fails)} FAILED: {fails}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(run())
