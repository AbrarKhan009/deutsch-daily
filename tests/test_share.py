#!/usr/bin/env python3
"""Settings → Share this app: QR code (scanned with jsQR from node_modules), WhatsApp / Gmail / Messenger / Telegram / SMS links, copy link."""
import asyncio
import base64
import pathlib
import urllib.parse

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; SHOTS = ROOT / "shots"
URL = (ROOT / "build" / "index.html").as_uri(); SITE = "https://abrarkhan009.github.io/deutsch-daily/"
JSQR = (ROOT / "node_modules" / "jsqr" / "dist" / "jsQR.js").read_text(encoding="utf-8")
DECODE = """async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r ? r.data : ''; }"""
MOCK = "window.__noFun = 1; window.__opened = []; window.AndroidApp = { setDark(){}, appInfo(){ return '{\"versionName\":\"1.3.0\",\"versionCode\":6}'; }, checkUpdates(){}, reloadApp(){}, openUrl(u){ __opened.push(u); }, speak(){}, speakWith(){} };"
async def main():
    fails = []
    def check(n, c): print(("✓ " if c else "✗ ") + n); c or fails.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        for dark in (False, True):
            ctx = await b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)
            await ctx.add_init_script(MOCK); pg = await ctx.new_page(); await pg.add_init_script("window.__noWelcome = 1"); errs = []; pg.on("pageerror", lambda e, errs=errs: errs.append(str(e)))
            await pg.goto(URL); await pg.evaluate(f"localStorage.setItem('dd_state_v1', JSON.stringify({{settings: {{theme: '{'dark' if dark else 'light'}'}}}})); location.reload()")
            await pg.wait_for_timeout(700); await pg.evaluate("navTo('settings')"); await pg.wait_for_timeout(300)
            row = pg.locator(".shareRow")
            check("settings: Share this app button near the top", await row.count() == 1 and await row.is_visible())
            await row.click(); await pg.wait_for_timeout(500)
            name = SHOTS / f"sh{'2_dark' if dark else '1'}.png"; await pg.screenshot(path=str(name))
            png = await pg.locator(".shQr").screenshot(path=str(SHOTS / "sh_qr.png"))
            await pg.evaluate("src => (0, eval)(src)", JSQR)   # the test's QR reader (an inline <script> is blocked by the app's CSP)
            data = await pg.evaluate(DECODE, base64.b64encode(png).decode())
            check(f"QR code scans to the download page ({data})", data == SITE)
            if dark: break
            opened = []
            for i in range(5):
                await pg.locator(".shApp").nth(i).click(); opened = await pg.evaluate("__opened")
            text = await pg.evaluate("SHARE_TEXT")
            check("WhatsApp opens with the message and link", opened[0] == "https://wa.me/?text=" + urllib.parse.quote(text, safe="") .replace("%27", "'").replace("%28", "(").replace("%29", ")").replace("%21", "!").replace("%2A", "*") or (opened[0].startswith("https://wa.me/?text=") and urllib.parse.unquote(opened[0].split("=", 1)[1]) == text))
            q = urllib.parse.parse_qs(urllib.parse.urlparse(opened[1]).query)
            check("Gmail/Email: subject and message", opened[1].startswith("mailto:?") and q["subject"] == ["Learn German with Deutsch Daily"] and q["body"] == [text])
            check("Messenger gets the link", opened[2] == "fb-messenger://share/?link=" + urllib.parse.quote(SITE, safe=""))
            q = urllib.parse.parse_qs(urllib.parse.urlparse(opened[3]).query)
            check("Telegram gets link and text", opened[3].startswith("https://t.me/share/url?") and q["url"] == [SITE] and SITE not in q["text"][0])
            check("SMS gets the message", opened[4].startswith("sms:?body=") and urllib.parse.unquote(opened[4].split("=", 1)[1]) == text)
            check("message: correct German flag text and link", SITE in text and "A1–B1" in text)
            await pg.evaluate("window.__copied = ''; navigator.clipboard.writeText = t => (__copied = t, Promise.resolve())")
            await pg.locator(".shLink .btn").click(); await pg.wait_for_timeout(300)
            check("Copy puts the message with the link on the clipboard", await pg.evaluate("__copied") == text)
            # Android WebView may refuse the clipboard: the older way is used then
            await pg.evaluate("window.__copied = ''; navigator.clipboard.writeText = () => Promise.reject(new Error('no')); document.execCommand = c => { __copied = document.activeElement.value; return true; }")
            await pg.locator(".shLink .btn").click(); await pg.wait_for_timeout(300)
            check("Copy still works when the clipboard is refused", await pg.evaluate("__copied") == text)
            check("no JS errors", not errs); errs and print(errs)
            await ctx.close()
        await b.close()
    print("ALL PASSED" if not fails else "FAILED: " + ", ".join(fails)); raise SystemExit(1 if fails else 0)
asyncio.run(main())
