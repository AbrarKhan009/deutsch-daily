import asyncio, os
from playwright.async_api import async_playwright
ART = open("logo.svg.part").read()
import base64
def ff(w): return "@font-face{font-family:J;font-weight:%d;src:url(data:font/woff2;base64,%s)}" % (w, base64.b64encode(open("/home/claude/app/web/src/plus-jakarta-sans-latin-%d-normal.woff2" % w,"rb").read()).decode())
FONT = ff(800) + ff(700) + "body{margin:0;background:transparent}"
BG = "#F4F5F7"
def page(svg, s): return f'<html><head><style>{FONT}</style></head><body><svg width="{s}" height="{s}" viewBox="0 0 200 200">{svg}</svg></body></html>'
FG = '<g transform="translate(100 104) scale(.7) translate(-100 -107)">' + ART + '</g>'     # inside adaptive safe zone
LEGACY = f'<rect width="200" height="200" rx="44" fill="{BG}"/><g transform="translate(100 102) scale(.86) translate(-100 -107)">' + ART + '</g>'
STORE = f'<rect width="200" height="200" fill="{BG}"/><g transform="translate(100 102) scale(.86) translate(-100 -107)">' + ART + '</g>'
async def m():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page()
        async def r(svg, s, out):
            await pg.set_viewport_size({"width": s, "height": s}); await pg.set_content(page(svg, s)); await pg.wait_for_timeout(200)
            await pg.screenshot(path=out, omit_background=True, clip={"x":0,"y":0,"width":s,"height":s})
        for d, f, l in [("mdpi",108,48),("hdpi",162,72),("xhdpi",216,96),("xxhdpi",324,144),("xxxhdpi",432,192)]:
            await r(FG, f, f"../android/res/mipmap-{d}/ic_launcher_fg.png")
            await r(LEGACY, l, f"../android/res/mipmap-{d}/ic_launcher.png")
        await r(STORE, 512, "icon-512.png")
        await r(LEGACY, 512, "icon-rounded-512.png")
        # preview: Samsung squircle mask + circle mask + small sizes
        prev = f'''<html><head><style>{FONT} body{{background:#2b2f3a;display:flex;gap:28px;align-items:center;padding:30px;font-family:J;color:#fff}}
          .m{{width:180px;height:180px;background:{BG};overflow:hidden;display:grid;place-items:center}} .m svg{{width:100%;height:100%}}
          small{{display:block;text-align:center;margin-top:8px;font-size:14px}}</style></head><body>
          <div><div class="m" style="border-radius:38%"><svg viewBox="0 0 200 200">{FG}</svg></div><small>Samsung shape</small></div>
          <div><div class="m" style="border-radius:50%"><svg viewBox="0 0 200 200">{FG}</svg></div><small>Circle mask</small></div>
          <div><div class="m" style="border-radius:22%"><svg viewBox="0 0 200 200">{FG}</svg></div><small>Rounded</small></div>
          <div><div class="m" style="border-radius:38%;width:64px;height:64px"><svg viewBox="0 0 200 200" >{FG}</svg></div><small>Home-screen size</small></div>
          </body></html>'''
        await pg.set_viewport_size({"width": 900, "height": 260}); await pg.set_content(prev); await pg.wait_for_timeout(300)
        await pg.screenshot(path="icon_preview.png")
        await b.close()
asyncio.run(m())
