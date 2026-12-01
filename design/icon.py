import asyncio
from playwright.async_api import async_playwright
BUBBLE = '<path d="M50 52h100a18 18 0 0 1 18 18v50a18 18 0 0 1-18 18H96l-28 22v-22H50a18 18 0 0 1-18-18V70a18 18 0 0 1 18-18z" fill="#F2B705"/><text x="100" y="114" font-family="J" font-weight="800" font-size="50" text-anchor="middle" fill="#1C2132">DE</text>'
FONT = "@font-face{font-family:J;font-weight:800;src:url(file:///home/claude/app/web/src/plus-jakarta-sans-latin-800-normal.woff2)}body{margin:0;background:transparent}"
def page(svg, s): return f'<html><head><style>{FONT}</style></head><body><svg width="{s}" height="{s}" viewBox="0 0 200 200">{svg}</svg></body></html>'
# foreground: bubble scaled into the 66/108 safe zone (center 61%)
FG = '<g transform="translate(100 104) scale(.56) translate(-100 -106)">' + BUBBLE + '</g>'
FULL = '<rect width="200" height="200" rx="44" fill="#1C2132"/>' + BUBBLE
SQUARE = '<rect width="200" height="200" fill="#1C2132"/>' + BUBBLE
async def m():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page()
        async def r(svg, s, out):
            await pg.set_viewport_size({"width": s, "height": s}); await pg.set_content(page(svg, s)); await pg.wait_for_timeout(150)
            await pg.screenshot(path=out, omit_background=True, clip={"x":0,"y":0,"width":s,"height":s})
        for d, f, l in [("mdpi",108,48),("hdpi",162,72),("xhdpi",216,96),("xxhdpi",324,144),("xxxhdpi",432,192)]:
            import os; os.makedirs(f"../android/res/mipmap-{d}", exist_ok=True)
            await r(FG, f, f"../android/res/mipmap-{d}/ic_launcher_fg.png")
            await r(FULL, l, f"../android/res/mipmap-{d}/ic_launcher.png")
        await r(SQUARE, 512, "icon-512.png")
        await r('<rect width="200" height="200" fill="#1C2132"/>' + FG, 432, "adaptive-preview.png")
        await b.close()
asyncio.run(m())
