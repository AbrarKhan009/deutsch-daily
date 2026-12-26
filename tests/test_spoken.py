#!/usr/bin/env python3
"""What the offline voices get to read: Chemnitz with K, dates, times and prices the way people say them. The screen and phone voices keep the normal text."""
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MOCK = """window.__noWelcome=1; window.__noFun=1; window.calls=[]; window.system=[]; window.pack=true;
window.AndroidApp={ ttsVoices(){return '[{"name":"old-voice","local":true}]'}, ttsSettings(){}, speak(){}, speakWith(...a){system.push(a[0])}, hasOfflineVoices(){return pack},
  speakOffline(...a){calls.push(a[0])}, stopOfflineVoice(){}, setDark(){}, appInfo(){return '{}'}, checkUpdates(){} };"""
# written → spoken
SAID = {
    "Zeh wie Chemnitz": "Zeh wie Kemnitz",
    "Das Hotel ist in Chemnitz.": "Das Hotell ist in Kemnitz.",
    "am 13. März": "am dreizehnten März",
    "Der 3. Mai ist frei.": "Der dritte Mai ist frei.",
    "3. Mai": "dritter Mai",
    "vom 12. bis zum 15. März": "vom zwölften bis zum fünfzehnten März",
    "vom 2. bis 13. August": "vom zweiten bis dreizehnten August",
    "der 4. Stock": "der vierte Stock",
    "im 4. Stock": "im vierten Stock",
    "am 24.12.": "am vierundzwanzigsten zwölften",
    "Raum 4. Bitte warten!": "Raum 4. Bitte warten!",
    "Ich bin 23.": "Ich bin 23.",
    "geboren 1995": "geboren neunzehnhundertfünfundneunzig",
    "1995 Euro": "1995 Euro",
    "um 6:15 Uhr": "um 6 Uhr 15",
    "um 6:30, dann": "um 6 Uhr 30, dann",
    "19:00 Uhr": "19 Uhr",
    "um 1 Uhr": "um ein Uhr",
    "Montag, 8:30–12:00 Uhr": "Montag, 8 Uhr 30 bis 12 Uhr",
    "von 7–21 Uhr, Mo–Fr": "von 7 bis 21 Uhr, Montag bis Freitag",
    "8,50 Euro": "8 Euro 50",
    "2,00 €": "2 Euro",
    "0,99 €": "99 Cent",
    "1.150,50 Euro": "1.150 Euro 50",
    "38,9 Grad": "38,9 Grad",
    "Dr. Berg, Tel. 0371 223344": "Doktor Berg, Telefon 0 3 7 1, 2 2 3 3 4 4",
    "ca. 20 km, z. B. morgen usw.": "zirka 20 Kilometer, zum Beispiel morgen und so weiter",
    "18 °C": "18 Grad",
    "Wo? → Dativ": "Wo?, Daatif",
    "Ich bin um 6 Uhr ___.": "Ich bin um 6 Uhr.",
    "Bitte warten Sie … gleich komme ich.": "Bitte warten Sie, gleich komme ich.",
    "Ein Handtuch für das Einzelzimmer": "Ein Handthouch für das Ainzelzimmer",
    "die Hansestadt, der Hotelhund, nachsteigen": "die Hanseschtadt, der Hotell-hund, naachsteigen",
    "Online-Buchung per E-Mail": "Online-Bouchung per Ieh-Mail",
    "Super 👍🏽 bis morgen!": "Super bis morgen!",
}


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

        got = js("l => l.map(t => forVoice(t))", list(SAID))
        wrong = [(t, g) for (t, want), g in zip(SAID.items(), got, strict=True) if g != want]
        check(f"numbers, dates, times, prices and short forms are said in words ({len(SAID)} examples) {wrong[:3]}", not wrong)

        words = re.search(r"`([^`]+)`", (ROOT / "web/src/content/spoken_words.ts").read_text(encoding="utf-8"))[1].split()
        pairs = [w.split("=") for w in words]
        bad = [p for p in pairs if len(p) != 2 or p[0] == p[1] or not all(re.fullmatch(r"[^\W\d_]+(-[^\W\d_]+)*", x) for x in p)]
        check(f"the word list has one good spelling per word ({len(pairs)} words) {bad[:5]}", not bad and len({p[0] for p in pairs}) == len(pairs))
        empty = js("""() => Object.values(RD).flatMap(r => r.s.map(x => x[0])).filter(t => { const s = forVoice(t); return !s || /undefined|NaN|  /.test(s) || s.split(/\\s+/).length < t.split(/\\s+/).length * .6; }).slice(0, 5)""")
        check(f"every sentence of the stories stays complete {empty}", not empty)

        # the voice gets the spoken text, the learner sees the normal one
        js("go('story', {id: 'r-morgen'})")
        page.wait_for_timeout(200)
        js("speakDe('Ich wohne in Chemnitz.')")
        check("Kerstin reads Kemnitz", js("calls.at(-1)") == "Ich wohne in Kemnitz.")
        check("on the screen it is still Chemnitz", "Chemnitz" in page.inner_text("body") and "Kemnitz" not in page.inner_text("body"))
        js("pack = false; speakDe('Ich wohne seit dem 3. Mai in Chemnitz.')")
        check("a phone voice gets the normal text", js("system.at(-1)") == "Ich wohne seit dem 3. Mai in Chemnitz.")
        check(f"no errors on the page {errors[:2]}", not errors)
        browser.close()
    print("\nFAILED: " + "; ".join(fails) if fails else "\nAll spoken text checks passed.")
    return not fails


if __name__ == "__main__":
    raise SystemExit(0 if run() else 1)
