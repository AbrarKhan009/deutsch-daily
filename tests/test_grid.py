'''B4 navigation and upgrade from the shipped app, using disposable browser storage.'''
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT / "shots"
SHOTS.mkdir(exist_ok=True)
STATE = '''() => {
 const {learned,bookmarks,srs,days,wrong,saved,quiz,games,xp,today,settings} = ST;
 return {learned,bookmarks,srs,days,wrong,saved,quiz,games,xp,today,settings};
}'''

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--no-sandbox"])
    for theme in ("light", "dark"):
        page = browser.new_page(viewport={"width":393,"height":852}, color_scheme=theme)
        page.add_init_script("window.__noWelcome=1;window.__noFun=1")
        errors = []
        page.on("pageerror", lambda e, sink=errors: sink.append(str(e)))
        page.set_default_timeout(5000)
        page.goto((ROOT/"docs/app/index.html").as_uri())
        page.evaluate('''() => {
          Object.assign(S(),{hExam:true,hTip:true,hWotd:true,daily:10});
          const ids=todayWords();
          for(const id of ids.slice(0,4)) {ST.learned[id]=Date.now(); ST.bookmarks[id]=true}
          for(const w of WORDS.filter(w=>!ids.includes(w.id)).slice(0,6)){
            ST.learned[w.id]=Date.now(); ST.srs[w.id]='0|200101|1';
          }
          ST.days=[todayStr()]; ST.games.pts=30; ST.xp.base=750;
          const qs=WORDS.filter(w=>w.type==='n' && w.pl!=='PL').slice(0,4).map(w=>({key:'mean:'+w.id,q:w.de,a:w.en,options:[w.en],sub:'Vocabulary'}));
          ST.saved.push(qs.pop()); ST.wrong.push(...qs);
          render();save()
        }''')
        before = page.evaluate(STATE)
        raw = page.evaluate("localStorage.dd_state_v1")
        page.evaluate("localStorage.clear()")
        page.goto((ROOT/"build/index.html").as_uri())
        assert page.locator(".grid55").count(), errors
        assert page.locator(".extras55").count() == 0
        page.evaluate("s=>localStorage.dd_state_v1=s",raw)
        page.reload()
        page.wait_for_timeout(600)
        assert page.evaluate("document.documentElement.classList.contains('dark')") == (theme=="dark")
        assert page.locator(".full55").count() == 4
        page.screenshot(path=SHOTS/f"b4-{theme}.png")
        for width in (320,360,393):
            page.set_viewport_size({"width":width,"height":852})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),width
        for i,key in enumerate(["words","grammar","talk","reading","games","exam"]):
            page.locator(".tile55").nth(i).click()
            assert page.evaluate("cur().s")==key
            page.locator(".hdr .iconBtn").first.click()
            page.wait_for_timeout(110)
        for selector,key in [(".stars55","bookmarks"),(".round55:last-child","dict"),(".primary55","today"),(".extras55","extras"),(".wrong55","wrong")]:
            page.locator(selector).click()
            assert page.evaluate("cur().s")==key
            page.locator(".nav button").first.click()
        page.locator(".tile55").first.click()
        assert page.evaluate("cur().s")=="words"
        for i,key in enumerate(["home","practice","saved","me","settings","home"]):
            page.locator(".nav button").nth(i%5).click()
            assert page.evaluate("cur().s")==key
        page.reload()
        after = page.evaluate(STATE)
        before["settings"].setdefault("hHotel", True)   # switch added in v57: an older published version gets it switched on; everything else stays as it was
        assert before == after, [k for k in before if before[k]!=after[k]]
        page.locator(".nav button").nth(2).click()
        page.locator(".qitem button").first.click()
        page.reload()
        remaining = page.evaluate(STATE)
        assert remaining == {**before, "saved": []}
        assert not errors, errors
        print(theme,"passed")
        page.close()
    browser.close()
