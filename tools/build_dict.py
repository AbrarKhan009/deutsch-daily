#!/usr/bin/env python3
"""Builds the offline German–English dictionary: docs/app/dict/de-<letter>.json and en-<letter>.json.

Sources (all CC BY-SA 4.0, see docs/app/dict/LICENSE.txt):
  * English meanings + word types: English Wiktionary (German entries) via kaikki.org/wiktextract,
    as packaged in the npm package @langle/de-en
  * inflected form -> base word: English Wiktionary via kaikki.org, npm package @langle/de (lemmas/)
  * word frequency: Wiktionary frequency list (TV/movie subtitles), @langle/de freq.json (CC BY-SA 3.0)
  * noun gender + plural: German Wiktionary, PyPI package german-nouns (nouns.csv)
Usage: build_dict.py <langle-de-en dir> <langle-de dir> <german-nouns nouns.csv> <out dir>
"""
import csv
import json
import os
import re
import sys
import unicodedata
from collections import defaultdict

DE_EN, DE, NOUNS, OUT = sys.argv[1:5]
MAX_SENSES, MAX_GLOSS = 5, 130
POS = {"noun": "n", "verb": "v", "adjective": "a", "adverb": "d", "reflexive": "r", "interjection": "i", "phrase": "ph",
       "pronoun": "pr", "preposition": "p", "proverb": "pv", "prepositional phrase": "pp", "conjunction": "c",
       "proper noun": "pn", "numeral": "q", "determiner": "dt", "contraction": "ct", "auxiliary": "x",
       "dative reflexive": "r", "article": "ar", "particle": "pt", "postposition": "po"}
SKIP = {"character", "symbol"}
# The source lost Wiktionary's "offensive/derogatory" labels, so known slurs are marked here (shown with a warning, kept out of
# the English index). DROP: entries removed completely (a name wrongly glossed as a slur; an extremely vulgar word).
OFFENSIVE = set(["Zigeuner", "Zigeunerin", "Kanake", "Kanacke", "Neger", "Negerin", "Kameltreiber", "Polacke", "Fidschi", "Itaker", "Spaghettifresser", "Kartoffelfresser", "Mohr", "Schlitzauge", "Kaffer", "Schwuchtel", "Tunte", "Spast", "Spasti", "Krüppel", "Bimbo", "Fotze", "Hurensohn", "Missgeburt", "Transe"])
DROP = {"Ali", "Kinderficker"}

def norm(s):
    s = s.lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")
    s = unicodedata.normalize("NFKD", s)
    return "".join(c for c in s if not unicodedata.combining(c))

def letter(k):
    c = k[:1]
    return c if "a" <= c <= "z" else "0"

def trim(g):
    g = re.sub(r"\s+", " ", g).strip()
    if len(g) > MAX_GLOSS: g = g[:MAX_GLOSS].rsplit(" ", 1)[0].rstrip(",;:") + "…"
    return g

def shards(d):
    out = {}
    for f in json.load(open(os.path.join(d, "index.json")))["shards"]:
        out.update(json.load(open(os.path.join(d, f["file"]))))
    return out

D = shards(DE_EN)
L = shards(os.path.join(DE, "lemmas"))
FREQ = {w: i + 1 for i, w in enumerate(json.load(open(os.path.join(DE, "freq.json"))))}

# German Wiktionary nouns: lemma -> [[gender, plural], ...] in Wiktionary order
GEN = {}
PL_KEYS = ["nominativ plural", "nominativ plural*", "nominativ plural 1", "nominativ plural 2", "nominativ plural stark"]
with open(NOUNS, newline="") as f:
    for r in csv.DictReader(f):
        if "Substantiv" not in r["pos"] or r["lemma"].startswith("-"): continue
        gs = [r["genus"]] if r["genus"] else [r[f"genus {i}"] for i in range(1, 5) if r[f"genus {i}"]]
        pl = next((r[k] for k in PL_KEYS if r.get(k)), "")
        lst = GEN.setdefault(r["lemma"], [])
        if not gs and pl and not any(x[0] == "pl" for x in lst): lst.append(["pl", ""])          # plural-only word (die Eltern)
        for g in gs:
            if g in "mfn" and g and not any(x[0] == g for x in lst): lst.append([g, pl])
NOUN_LOWER = defaultdict(list)
for lem in GEN: NOUN_LOWER[lem.lower()].append(lem)

def noun_form(key):
    """proper spelling of a noun key (lowercase in the source)"""
    c = NOUN_LOWER.get(key, [])
    cap = key[:1].upper() + key[1:]
    if cap in c: return cap
    return c[0] if c else cap

entries = defaultdict(list)   # norm key -> records
eng = defaultdict(dict)       # english term -> {lemma key: score}
for key, senses in D.items():
    if len(key.split()) > 4: continue
    groups = {}
    for s in senses:
        pos = s[0]
        if pos in SKIP or pos not in POS: continue
        cap = len(s) > 2 and s[2] == "capital"
        grp = ("n" if pos == "noun" and (cap or key.capitalize() in GEN) else POS[pos], cap or pos in ("noun", "proper noun"))
        g = groups.setdefault(grp, [])
        gl = trim(s[1])
        if gl and gl not in g: g.append(gl)
    for (pc, cap), gls in groups.items():
        gls = gls[:MAX_SENSES]
        if pc == "n": word = noun_form(key)
        elif cap: word = key[:1].upper() + key[1:]
        else: word = key
        if word in DROP: continue
        gend = GEN.get(word) if pc == "n" else None
        rec = [word, pc, gend or 0, gls, FREQ.get(key, 0)]
        if word in OFFENSIVE: rec.append(1); entries[norm(key)].append(rec); continue
        entries[norm(key)].append(rec)
        # English index
        for si, gl in enumerate(gls[:4]):
            gl2 = re.sub(r"\([^)]*\)|\[[^\]]*\]", "", gl)
            for ti, t in enumerate(re.split(r"[;,/]", gl2)):
                t = t.strip().lower().rstrip(".!?…")
                t = re.sub(r"^(to|a|an|the)\s+", "", t)
                if not t or len(t) < 2 or len(t.split()) > 2 or not re.fullmatch(r"[a-z][a-z' \-]*", t): continue
                if t.startswith(("of ", "abbreviation", "alternative", "plural", "inflection", "obsolete", "used ")): continue
                score = si * 10 + ti * 2 + (0 if FREQ.get(key) else 40) + min(FREQ.get(key, 30000), 30000) / 1500
                d = eng[t]
                if word not in d or score < d[word][0]: d[word] = (score, pc)

# order records: frequent first, nouns before others of the same key
for k in entries: entries[k].sort(key=lambda r: (r[4] or 99999, r[1] != "n"))

# forms -> base words. To keep the files small: only common words (frequency list) and the app's own words,
# only the first (main) base word, plus other common ones. Stored inverted per file: {base: "form1 form2 …"}
APP = set(json.load(open(sys.argv[5]))) if len(sys.argv) > 5 else set()
have = {r[0].lower() for rs in entries.values() for r in rs}
keep = lambda x: x in have and (FREQ.get(x, 99999) <= 25000 or x in APP)
# one base word per (normalised) form; the most common base wins: arbeitet → arbeiten (not zusammenarbeiten),
# großen → groß (not the Swiss spelling gross, which has the same normalised form "grossen")
best = {}
for f, lem in L.items():
    lems = [lem] if isinstance(lem, str) else lem
    nf = norm(f)
    for i, x in enumerate(lems):
        if not keep(x) or norm(x) == nf: continue
        score = (FREQ.get(x, 99999), i)
        if nf not in best or score < best[nf][0]: best[nf] = (score, x)
forms = defaultdict(lambda: defaultdict(list))   # letter -> base -> [forms]
for nf, (_, x) in best.items(): forms[letter(nf)][x].append(nf)
nforms = len(best)
os.makedirs(OUT, exist_ok=True)
for fn in os.listdir(OUT):
    if fn.endswith(".json"): os.remove(os.path.join(OUT, fn))
by = defaultdict(lambda: {"e": {}, "f": {}})
for k, v in entries.items(): by[letter(k)]["e"][k] = v
for l, d in forms.items(): by[l]["f"] = {b: " ".join(sorted(set(fs))) for b, fs in d.items()}
tot = 0
for l, d in sorted(by.items()):
    p = os.path.join(OUT, f"de-{l}.json"); json.dump(d, open(p, "w"), ensure_ascii=False, separators=(",", ":")); tot += os.path.getsize(p)
eby = defaultdict(dict)
for t, d in eng.items():
    best = sorted(d.items(), key=lambda kv: kv[1][0])[:8]
    eby[letter(t)][t] = [w for w, _ in best]
for l, d in sorted(eby.items()):
    p = os.path.join(OUT, f"en-{l}.json"); json.dump(d, open(p, "w"), ensure_ascii=False, separators=(",", ":")); tot += os.path.getsize(p)
print(f"records {sum(len(v) for v in entries.values())}, keys {len(entries)}, forms {nforms}, english terms {len(eng)}, total {tot/1e6:.2f} MB")
