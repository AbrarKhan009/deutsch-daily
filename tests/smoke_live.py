#!/usr/bin/env python3
"""Post-deploy smoke test against the LIVE site (GitHub Pages + Firebase Hosting).
Checks what the phones download: version.json, the signed app update, and that the app starts without errors.
Usage: python tests/smoke_live.py   (needs playwright + Chrome, and openssl)"""
import asyncio
import base64
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import urllib.request

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from sign_content import app_public_key, openssl  # noqa: E402

SITE = "https://abrarkhan009.github.io/deutsch-daily/"
AUTH_PAGE = "https://deutsch-daily-525aa.web.app/auth/"
fails = []


def check(name, ok):
    print(("✓ " if ok else "✗ ") + name)
    if not ok: fails.append(name)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "deutsch-daily-smoke-test", "Cache-Control": "no-cache"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status, r.read()


def signature_ok(html: bytes, sig_b64: bytes) -> bool:
    with tempfile.TemporaryDirectory() as t:
        f, sig, pub = (pathlib.Path(t) / n for n in ("app.html", "sig.der", "pub.pem"))
        f.write_bytes(html); sig.write_bytes(base64.b64decode(sig_b64)); pub.write_text(app_public_key(), encoding="ascii")
        v = subprocess.run([openssl(), "dgst", "-sha256", "-verify", str(pub), "-signature", str(sig), str(f)], capture_output=True, text=True)
        return "Verified OK" in v.stdout


async def app_starts(url):
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        pg = await (await b.new_context(viewport={"width": 393, "height": 852})).new_page()
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("window.__noWelcome = 1")
        await pg.goto(url); await pg.wait_for_timeout(1500)
        nav = await pg.locator(".nav").count()
        await b.close()
        return nav == 1 and not errs, errs


def main():
    status, raw = get(SITE + "version.json"); v = json.loads(raw)
    check("version.json loads", status == 200 and isinstance(v.get("content", {}).get("version"), int))
    status, html = get(SITE + "app/index.html")
    check("app update loads", status == 200 and len(html) > 100_000)
    m = re.search(rb'<meta name="content-version" content="(\d+)">', html)
    check("app update has the version in version.json", bool(m) and int(m.group(1)) == v["content"]["version"])
    _, sig = get(SITE + "app/index.html.sig")
    check("app update signature matches the key inside the Android app", signature_ok(html, sig))
    for name, url in [("home page", SITE), ("privacy page", SITE + "privacy/"), ("Google sign-in return page", AUTH_PAGE)]:
        try: check(f"{name} is online", get(url)[0] == 200)
        except Exception as e: check(f"{name} is online ({e})", False)
    ok, errs = asyncio.run(app_starts(SITE + "app/index.html"))
    check("live app starts without errors" + (f" {errs[:2]}" if errs else ""), ok)
    print("FAILED: " + str(fails) if fails else "ALL PASSED"); sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
