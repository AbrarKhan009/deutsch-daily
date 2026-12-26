#!/usr/bin/env python3
"""The right voice by itself: a woman speaks with Kerstin, a man with Thorsten (stories, quotes, conversations, listening texts, Lena's chats).
Every story has a decided speaker. The voice list shows only the two voices. Phones without the voice pack keep their own voices."""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
F, M = "dd-kerstin", "dd-thorsten"
MOCK = """window.__noWelcome=1; window.__noFun=1; window.calls=[]; window.system=[]; window.pack=true;
window.AndroidApp={ ttsVoices(){return JSON.stringify([{name:'old-voice',local:true},{name:'second-voice',local:true},{name:'third-voice',local:true}])}, ttsSettings(){},
  speak(){}, speakWith(...a){system.push(a)}, hasOfflineVoices(){return pack}, speakOffline(...a){calls.push(a)}, stopOfflineVoice(){},
  setDark(){}, appInfo(){return '{}'}, checkUpdates(){} };
// plays a text to its end and returns [text, voice] of every line
window.hear=()=>{ const from=calls.length-1; for(let i=0;i<200 && TURNS.playing;i++) onOfflineEnd(calls.at(-1)[3],true); return calls.slice(from).map(c=>[c[0],c[1]]); };"""


def run():
    fails = []

    def check(name, ok):
        print(("✓ " if ok else "✗ ") + name)
        ok or fails.append(name)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 393, "height": 852})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(MOCK)
        page.goto((ROOT / "build/index.html").as_uri())
        page.wait_for_timeout(500)
        js = page.evaluate

        # 1. the list of speakers is complete
        bad = js("""() => { const bad = [], ids = Object.keys(RD);
          for (const id of Object.keys(STORY_VOICES)) if (!RD[id]) bad.push('no story ' + id);
          for (const id of ids){ const v = STORY_VOICES[id], text = RD[id].s.map(x => x[0]).join(' '); if (!v){ bad.push('missing ' + id); continue; }
            const [teller, say = ''] = v.split(' ');
            if (teller === 'names'){ for (const [l] of RD[id].s){ const m = l.match(/^([^:„]{1,34}):\\s/); if (m && !nameGender(m[1].replace(/,.*$/, '').trim())) bad.push(id + ' name ' + m[1]); } continue; }
            if (!/^[fmn]$/.test(teller) || !/^[fm-]*$/.test(say)) bad.push('format ' + id);
            const quotes = (text.match(/„[^“]*“/g) || []).length; if (quotes !== say.length) bad.push(`${id}: ${quotes} quotes, ${say.length} speakers`); }
          return bad; }""")
        check(f"every one of the {js('Object.keys(RD).length')} stories has a speaker, every quote too {bad[:5]}", not bad)
        lost = js("""() => Object.values(RD).filter(r => { const f = s => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
          return f(rdTurns(r).map(t => t.text).join(' ')) !== f(r.s.map(x => x[0]).join(' ')); }).map(r => r.id)""")
        check(f"no word of a story gets lost when the voices change {lost[:5]}", not lost)
        cut = js("Object.values(RD).flatMap(r => rdTurns(r).filter(t => /(^|\\s)(\\d{1,2}|Dr)\\.$/.test(t.text) && !r.s.some(x => x[0].endsWith(t.text))).map(t => r.id + ': ' + t.text)).slice(0, 5)")
        check(f"dates and titles stay in one piece (am 12. März, Dr. Berg) {cut}", not cut)

        # 2. stories, played with the button
        def play(story):
            js("id => { go('story', {id}); }", story)
            page.wait_for_timeout(120)
            page.locator(f"[data-play='rd-{story}']").click()
            return js("hear()")
        check("Ahmad's morning: the man's voice reads all of it", {v for _, v in play("r-morgen")} == {M})
        check("Fatima introduces herself: the woman's voice", {v for _, v in play("x-vorstellen")} == {F})
        said = play("r-supermarkt")
        check("Maria at the supermarket: a woman tells it, the man who works there answers with the man's voice",
              said[0][1] == F and ["Die Milch ist dort hinten, neben dem Käse.", M] in said and ["sagt er.", F] in said and sum(v == M for _, v in said) == 1)
        said = play("x-termin")
        check("on the phone the two people have two voices", [v for t, v in said if t.lstrip("„").startswith("Guten Morgen, hier spricht")] == [F] and [v for t, v in said if t.startswith("Praxis Doktor Berg")] == [M])
        said = play("b-handy")
        check("forum: Sabine, Frank, Leonie and Dr. Petra Hahn", [v for _, v in said] == [F, F, M, F, F])
        said = play("h-checkin")
        check("hotel conversation: Mehmet a man, Frau Novak a woman", all(v == (M if t.startswith("Mehmet:") else F) for t, v in said[1:]))
        js("S().voice = 'dd-thorsten'; save()")
        check("a text about nobody uses the chosen voice", {v for _, v in play("r-muell")} == {M})
        check("…but a woman's story stays with the woman's voice", {v for _, v in play("x-vorstellen")} == {F})

        # 3. listening texts of the exam and Lena's chats
        ex = js("""() => { const out = {}; for (const lv of EX_LV) for (const id of exAll(lv)) (exFind(lv, id)[1].items || []).forEach(it => { if (it.audio) out[it.audio.slice(0, 28)] = exTurns(it).map(t => t.who[0]).join(''); }); return out; }""")
        one = {k: set(v) for k, v in ex.items()}
        check(f"exam listening: Sara and Julia Krause are women, Klaus Berger a man ({len(ex)} texts)", len(ex) >= 15 and one["Hallo Tim, hier ist Sara. Wi"] == {"f"}
              and one["Herzlich willkommen bei Bäck"] == {"f"} and one["Hallo Frau Ahmadi, hier ist "] == {"m"} and "fm" in ex["Hallo Murat, hier ist Lena. "])
        for chat, voice in (("a1-tag", F), ("a1-weg", M), ("b1-bewerbung", M), ("b1-reklamation", F), ("rez-online", M)):
            js("id => go('chat', {id})", chat)
            page.wait_for_timeout(400)
            check(f"chat {chat}: {'a man' if voice == M else 'a woman'} speaks", js("calls.at(-1)[1]") == voice)
        names = js("TALK.filter(c => c.name).map(c => [c.id, c.name, (c.voice || 'f1')[0], nameGender(c.name)]).filter(x => x[3] && x[2] !== x[3])")
        check(f"every chat partner has a voice that fits the name {names}", not names and js("TALK.every(c => !c.name || c.voice)"))

        # 4. the short voice list
        js("S().voice = 'old-voice'; S().voiceM = 'second-voice'; save(); go('settings'); voiceSheet()")
        rows = page.locator(".sheet .voiceRow .t").all_inner_texts()
        sheet = page.locator(".sheet").inner_text()
        check(f"only two voices to choose from {rows}", len(rows) == 2 and rows[0].startswith("Kerstin") and rows[1].startswith("Thorsten") and "Phone default" not in sheet and "More voices" not in sheet and "automatic" in sheet)
        js("speakDe('Haus')")
        check("a phone voice chosen earlier isn't used any more, Kerstin speaks", js("calls.at(-1)[1]") == F and js("system.length") == 0 and "Kerstin" in page.locator("#app").inner_text())
        page.locator(".sheet .voiceRow", has_text="Thorsten").locator(".btn").click()
        js("speakDe('Haus')")
        check("choosing Thorsten: he reads the words", js("S().voice") == M and js("calls.at(-1)[1]") == M and page.locator(".sheet .voiceRow.on").count() == 1)

        # 5. who made the voices: needed because the app contains free software with conditions (GPL)
        js("closeSheet(true); go('settings')")
        page.locator(".set", has_text="Offline voices").locator(".link").click()
        about = page.locator(".sheet").inner_text()
        check("the credits name both voices, eSpeak NG with the GPL, and the source code", all(x in about for x in ("Kerstin", "Thorsten Müller", "eSpeak NG", "GPL-3.0", "Hi-Fi TTS", "NOTICE on GitHub")))

        # 6. a phone without the voice pack: app 1.5.0, or a 32-bit phone with app 1.6.0
        js("closeSheet(true); window.pack = false; render()")
        check("without the voices there are no voice credits", page.locator(".set", has_text="Offline voices").count() == 0)
        check("the app's own licence is always there", "GPL-3.0" in page.locator(".set", has_text="Licence").last.inner_text() or "GPL-3.0" in page.locator(".about").inner_text())
        js("closeSheet(); window.pack = false; S().voice = 'old-voice'; S().voiceM = 'second-voice'; save(); window.system.length = 0")
        js("go('story', {id: 'r-morgen'})")
        page.wait_for_timeout(120)
        page.locator("[data-play='rd-r-morgen']").click()
        a = js("system.at(-1)[1]")
        js("playToggle('rd-r-morgen'); go('story', {id: 'x-vorstellen'})")
        page.wait_for_timeout(120)
        page.locator("[data-play='rd-x-vorstellen']").click()
        check("without the pack: a man's story uses the chosen man's voice, a woman's the main voice", a == "second-voice" and js("system.at(-1)[1]") == "old-voice")
        js("voiceSheet()")
        page.wait_for_timeout(100)
        check("…and the voice list still shows the phone's voices", page.locator(".sheet .voiceRow").count() == 4)
        check(f"no errors {errors[:2]}", not errors)
        browser.close()
    print("ALL PASSED" if not fails else f"FAILED: {fails}")
    if fails:
        raise SystemExit(1)


if __name__ == "__main__":
    run()
