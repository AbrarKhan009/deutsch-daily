#!/usr/bin/env python3
"""🔊 on word cards, and the voice chooser (with a simulated Android speech bridge)."""
import asyncio
import functools
import http.server
import pathlib
import threading

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8774), functools.partial(Q, directory=str(ROOT / "build")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
MOCK = """window.__said = []; let calls = 0;
window.AndroidApp = { setDark(){}, appInfo(){ return '{"versionName":"1.3.0","versionCode":6}'; }, checkUpdates(){}, reloadApp(){}, openUrl(){},
  speak(t){ window.__said.push([t, null, null]); },
  speakWith(t, v, r){ window.__said.push([t, v, r]); },
  ttsVoices(){ return ++calls < 3 ? "" : JSON.stringify([{name:"de-de-x-deb-local", local:true}, {name:"de-de-x-deg-local", local:true}, {name:"de-de-x-nfh-network", local:false}]); },
  ttsSettings(){ window.__ttsSettings = 1; } };"""
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)
        await ctx.add_init_script(MOCK)
        pg = await ctx.new_page(); await pg.add_init_script("window.__noWelcome = 1"); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8774/index.html")
        await pg.evaluate("localStorage.clear(); localStorage.setItem('dd_state_v1', JSON.stringify({settings:{theme:'light'}})); location.reload()"); await pg.wait_for_timeout(600)
        J = pg.evaluate
        await J("go('category',{id:'transport'})"); await pg.wait_for_timeout(300)
        check("word cards have 🔊 for the word and the example", await pg.locator(".wcard .wdeRow .spk").count() >= 5 and await pg.locator(".wcard .wex .spkS").count() >= 5)
        w = await J("(() => { const c = document.querySelector('.wcard'); return W[c.dataset.id]; })()")
        await pg.locator(".wcard .wdeRow .spk").first.click(); await pg.locator(".wcard .wex .spkS").first.click()
        said = await J("window.__said")
        want = (("die " if w["pl"] == "PL" else w["art"] + " ") + w["de"]) if w["type"] == "n" else w["de"]
        check(f"says the word with its article ({want}) and the example", said[0][0] == want and said[1][0] == w["ex"] and said[0][1] == "" and abs(said[0][2] - 0.9) < .01)
        await pg.screenshot(path=str(SHOTS / "v1_card_speaker.png"))
        await J("ST.bookmarks = {[WORDS[0].id]: 1}; save(); go('bookmarks')"); await pg.wait_for_timeout(300)
        check("bookmark cards have 🔊 too", await pg.locator(".wcard .wdeRow .spk").count() == 1)
        await J("go('settings')"); await pg.wait_for_timeout(300)
        t = await pg.locator("#app").inner_text()
        check("Settings: Pronunciation with Voice and speed", "Voice" in t and "Speaking speed" in t and "Phone default" in t)
        await pg.locator(".set .l", has_text="Voice").click(); await pg.wait_for_timeout(1600)
        check("voice sheet lists the phone's German voices", await pg.locator(".voiceRow").count() == 4)
        await pg.screenshot(path=str(SHOTS / "v2_voices.png"))
        await pg.locator(".voiceRow").nth(2).locator(".spk").click()
        check("▶ plays a sample with that voice", (await J("window.__said.at(-1)"))[1] == "de-de-x-deg-local")
        await pg.locator(".voiceRow").nth(2).locator(".btn").click(); await pg.wait_for_timeout(300)
        check("Use saves the voice", await J("S().voice") == "de-de-x-deg-local" and await pg.locator(".voiceRow.on").count() == 1)
        await J("closeSheet()"); await pg.wait_for_timeout(200)
        check("Settings shows Voice 2", "Voice 2" in await pg.locator("#app").inner_text())
        await pg.locator(".seg button", has_text="Slow").click(); await pg.wait_for_timeout(200)
        await J("speakDe('Hallo')")
        check("words then use the chosen voice and speed", (await J("window.__said.at(-1)")) == ["Hallo", "de-de-x-deg-local", 0.7])
        await pg.screenshot(path=str(SHOTS / "v3_settings.png"))
        # old app without the new bridge: still speaks, voice sheet asks to update
        await J("delete AndroidApp.speakWith; delete AndroidApp.ttsVoices; speakDe('Alt')")
        check("old app (1.2.0) still speaks with the default voice", (await J("window.__said.at(-1)"))[0] == "Alt")
        await J("voiceSheet()"); await pg.wait_for_timeout(200)
        check("old app: voice sheet says to update", "1.3.0" in await pg.locator(".sheet").inner_text())
        check("no JS errors", not errs); errs and print(errs[:3])
        await b.close()
    print("ALL PASSED" if not fails else f"FAILED: {fails}")
    if fails:
        raise SystemExit(1)

asyncio.run(main())
