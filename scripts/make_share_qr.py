#!/usr/bin/env python3
"""Makes web/src/share_qr.js: the QR code (SVG) for the app's download page, shown in Settings → Share this app.
Run again only if the link changes. Needs: pip install segno"""
import pathlib, segno, io
URL = "https://abrarkhan009.github.io/deutsch-daily/"
qr = segno.make(URL, error="m")
buf = io.BytesIO(); qr.save(buf, kind="svg", scale=1, border=2, dark="#1C2132", light="#FFFFFF", xmldecl=False, svgns=True, nl=False)
n = qr.symbol_size(scale=1, border=2)[0]
svg = buf.getvalue().decode().replace(f'width="{n}" height="{n}"', f'viewBox="0 0 {n} {n}"').replace("<svg ", '<svg shape-rendering="crispEdges" ', 1)
assert "viewBox" in svg
out = pathlib.Path(__file__).resolve().parent.parent / "web" / "src" / "share_qr.js"
out.write_text(f"/* made by scripts/make_share_qr.py: QR code for {URL} */\nconst SHARE_URL = {URL!r};\nconst SHARE_QR = {svg!r};\n", "utf-8", newline="\n")
print("wrote", out, qr.version, qr.error)
