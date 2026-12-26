"""Voice pack bridge, interrupted playback, fallback and learner data (disposable Chrome profile)."""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MOCK = """window.__noWelcome=1; window.__noFun=1;
window.calls=[]; window.system=[]; window.stops=0; window.pack=true;
window.AndroidApp={
  ttsVoices(){return JSON.stringify([{name:'old-voice',local:true}])},
  speakWith(...args){system.push(args)},
  hasOfflineVoices(){return pack},
  speakOffline(...args){calls.push(args)},
  stopOfflineVoice(){stops++},
  setDark(){}, appInfo(){return '{}'}, checkUpdates(){}
};
window.finish=(ok=true)=>onOfflineEnd(calls.at(-1)[3],ok);
"""
SNAPSHOT = """() => {
  const {learned,bookmarks,saved,wrong,quiz,xp,days,srs,games,today}=ST;
  return {learned,bookmarks,saved,wrong,quiz,xp,days,srs,games,today};
}"""


def run():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--no-sandbox"])
        page = browser.new_page(viewport={"width":360,"height":800})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(MOCK)
        page.goto((ROOT/"build/index.html").as_uri())
        page.context.set_offline(True)
        page.set_default_timeout(5000)
        js = page.evaluate
        js("""() => {
          const id=todayWords()[0]; ST.learned[id]=Date.now(); ST.bookmarks[id]=true;
          ST.games.pts=15; S().voice='old-voice'; S().rate=0.7;
          render(); save();
        }""")
        page.reload()
        before = js(SNAPSHOT)
        js("speakDe('Hallo')")
        assert js("calls.at(-1).slice(0,3)") == ["Hallo","dd-kerstin",0.7]   # a phone voice chosen earlier: Kerstin takes over
        js("finish()")
        assert js("system.length") == 0
        js("navTo('settings'); voiceSheet()")
        for name in ("Kerstin","Thorsten"):
            row = page.locator(".voiceRow", has_text=name)
            row.locator(".spk").click()
            assert js("calls.at(-1)[1]") == "dd-"+name.lower()
            js("finish()")
        page.locator(".voiceRow", has_text="Kerstin").locator(".btn").click()
        assert js("S().voice") == "dd-kerstin"
        page.reload()
        js("speakDe('der Schlüssel')")
        assert js("calls.at(-1).slice(0,3)") == ["der Schlüssel","dd-kerstin",0.7]
        js("finish(); speakAs('Guten Morgen!', 'f1')")
        assert js("calls.at(-1)[1]") == "dd-kerstin"
        js("finish(); window.lines=()=>[{text:'Hallo',who:'f1'},{text:'Guten Tag',who:'m1'}]; playToggle('test',lines)")
        first = js("calls.at(-1)[3]")
        page.wait_for_timeout(1450)
        assert js("TURNS.pos===0 && TURNS.playing")
        js("playToggle('test',lines)")
        assert js("stops>0 && !TURNS.playing")
        js("playToggle('test',lines)")
        js("id=>onOfflineEnd(id,true)",first)
        assert js("TURNS.pos===0 && TURNS.playing")
        js("finish()")
        assert js("calls.at(-1).slice(0,3)") == ["Guten Tag","dd-thorsten",0.7]
        js("finish()")
        assert js("!TURNS.playing")
        js("voicePick('dd-thorsten'); finish(); speakDe('Guten Abend')")
        assert js("calls.at(-1)[1]") == "dd-thorsten"
        js("finish(false)")
        assert js("system.at(-1)") == ["Guten Abend","",0.7]
        js("pack=false; speakDe('Tag')")
        assert js("system.at(-1)") == ["Tag","",0.7]
        js("delete AndroidApp.speakOffline; delete AndroidApp.hasOfflineVoices; closeSheet(); voiceSheet()")
        assert page.locator(".voiceRow").count() == 2
        page.reload()
        assert js(SNAPSHOT) == before
        assert not errors, errors
        browser.close()
        print("Offline voice controls, timing, interruption, fallback and progress: ALL PASSED")


if __name__ == "__main__":
    run()
