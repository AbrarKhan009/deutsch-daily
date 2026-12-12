#!/usr/bin/env python3
"""Assemble web/src into a single self-contained index.html."""
import base64, json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "web" / "src"
rel = json.loads((ROOT / "release.json").read_text(encoding="utf-8"))
fonts = ""
for w in (400, 600, 700, 800):
    b = base64.b64encode((SRC / f"plus-jakarta-sans-latin-{w}-normal.woff2").read_bytes()).decode()
    fonts += f"@font-face{{font-family:'Plus Jakarta Sans';font-weight:{w};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
logo = (SRC / "logo.svg.part").read_text(encoding="utf-8").replace("`", "")
js = "const LOGO_SVG = `" + logo + "`;\n" + "\n".join((SRC / p).read_text(encoding="utf-8") for p in ["content/words.js"] + sorted(str(x.relative_to(SRC)) for x in (SRC/"content").glob("words_*.js")) + ["content/parse.js", "content/grammar.js"] + sorted(str(x.relative_to(SRC)) for x in (SRC/"content").glob("lessons_*.js")) + ["content/reading.js", "content/reading_exam.js", "content/reading_train.js", "content/reading_a2.js", "content/reading_b1.js", "content/reading_long.js", "content/reading_more.js", "content/reading_de.js", "content/reading_talk.js", "content/exam.js", "content/pics.js", "content/tricks.js", "content/prep.js", "cloud.js", "dict.js", "conj.js", "read.js", "exam.js", "pics.js", "tricks.js", "fun.js", "share_qr.js", "welcome.js", "review.js", "app.js"])
html = (ROOT / "web" / "template.html").read_text(encoding="utf-8")
html = (html.replace("{{FONTS}}", fonts).replace("{{CSS}}", (SRC / "style.css").read_text(encoding="utf-8"))
        .replace("{{JS}}", js).replace("{{CONTENT_VERSION}}", str(rel["content"]["version"]))
        .replace("{{CONTENT_DATE}}", rel["content"]["date"]))
out = ROOT / "build" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8", newline="\n")
print(f"built {out} ({len(html)//1024} KB), content v{rel['content']['version']}")
