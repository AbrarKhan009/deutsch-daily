import { WORDS } from "../content/parse";
import { esc } from "../core/dom";

/* ---------- Verb conjugation: why this form, and all forms ---------- */
// strong / irregular verbs: infinitive → [du/er stem with vowel change or "", Präteritum stem, Partizip II, aux h|s]
const CJ_STRONG = Object.fromEntries(`beginnen,,begann,begonnen,h;beißen,,biss,gebissen,h;bieten,,bot,geboten,h;binden,,band,gebunden,h;bitten,,bat,gebeten,h;
blasen,bläs,blies,geblasen,h;bleiben,,blieb,geblieben,s;braten,brät,briet,gebraten,h;brechen,brich,brach,gebrochen,h;empfehlen,empfiehl,empfahl,empfohlen,h;
essen,iss,aß,gegessen,h;fahren,fähr,fuhr,gefahren,s;fallen,fäll,fiel,gefallen,s;fangen,fäng,fing,gefangen,h;finden,,fand,gefunden,h;fliegen,,flog,geflogen,s;
fliehen,,floh,geflohen,s;fließen,,floss,geflossen,s;fressen,friss,fraß,gefressen,h;frieren,,fror,gefroren,h;geben,gib,gab,gegeben,h;gehen,,ging,gegangen,s;
gelingen,,gelang,gelungen,s;gelten,gilt,galt,gegolten,h;genießen,,genoss,genossen,h;geschehen,geschieh,geschah,geschehen,s;gewinnen,,gewann,gewonnen,h;
gießen,,goss,gegossen,h;gleichen,,glich,geglichen,h;greifen,,griff,gegriffen,h;halten,hält,hielt,gehalten,h;heben,,hob,gehoben,h;heißen,,hieß,geheißen,h;
helfen,hilf,half,geholfen,h;kommen,,kam,gekommen,s;klingen,,klang,geklungen,h;laden,läd,lud,geladen,h;lassen,läss,ließ,gelassen,h;laufen,läuf,lief,gelaufen,s;
leiden,,litt,gelitten,h;leihen,,lieh,geliehen,h;lesen,lies,las,gelesen,h;liegen,,lag,gelegen,h;lügen,,log,gelogen,h;messen,miss,maß,gemessen,h;nehmen,nimm,nahm,genommen,h;
raten,rät,riet,geraten,h;reißen,,riss,gerissen,h;reiten,,ritt,geritten,s;riechen,,roch,gerochen,h;rufen,,rief,gerufen,h;scheinen,,schien,geschienen,h;
schieben,,schob,geschoben,h;schießen,,schoss,geschossen,h;schlafen,schläf,schlief,geschlafen,h;schlagen,schläg,schlug,geschlagen,h;schließen,,schloss,geschlossen,h;
schneiden,,schnitt,geschnitten,h;schreiben,,schrieb,geschrieben,h;schreien,,schrie,geschrien,h;schweigen,,schwieg,geschwiegen,h;schwimmen,,schwamm,geschwommen,s;
schwinden,,schwand,geschwunden,s;sehen,sieh,sah,gesehen,h;singen,,sang,gesungen,h;sinken,,sank,gesunken,s;sitzen,,saß,gesessen,h;sprechen,sprich,sprach,gesprochen,h;
springen,,sprang,gesprungen,s;stechen,stich,stach,gestochen,h;stehen,,stand,gestanden,h;stehlen,stiehl,stahl,gestohlen,h;steigen,,stieg,gestiegen,s;
sterben,stirb,starb,gestorben,s;stinken,,stank,gestunken,h;stoßen,stöß,stieß,gestoßen,h;streichen,,strich,gestrichen,h;streiten,,stritt,gestritten,h;
tragen,träg,trug,getragen,h;treffen,triff,traf,getroffen,h;treiben,,trieb,getrieben,h;treten,tritt,trat,getreten,h;trinken,,trank,getrunken,h;
vergessen,vergiss,vergaß,vergessen,h;verlieren,,verlor,verloren,h;verzeihen,,verzieh,verziehen,h;wachsen,wächs,wuchs,gewachsen,s;waschen,wäsch,wusch,gewaschen,h;
werben,wirb,warb,geworben,h;werfen,wirf,warf,geworfen,h;weisen,,wies,gewiesen,h;scheiden,,schied,geschieden,h;trügen,,trog,getrogen,h;gleiten,,glitt,geglitten,s;wiegen,,wog,gewogen,h;ziehen,,zog,gezogen,h;zwingen,,zwang,gezwungen,h;
bringen,,brachte,gebracht,h;denken,,dachte,gedacht,h;kennen,,kannte,gekannt,h;nennen,,nannte,genannt,h;rennen,,rannte,gerannt,s;brennen,,brannte,gebrannt,h;backen,,backte,gebacken,h`
  .split(";").map(l => l.trim().split(",")).map(([i, c, p, pp, a]) => [i, {c, p, pp, a}]));
// a few verbs that use "sein" although they are not in the list above (or whose prefix changes it)
const CJ_SEIN = new Set("reisen wandern joggen klettern rennen fliegen fallen passieren sterben wachsen aufwachen einschlafen aufstehen umziehen umsteigen einsteigen aussteigen ankommen abfahren losfahren zurückkommen zurückfahren mitkommen weggehen ausgehen eintreten verschwinden entstehen erscheinen begegnen gelingen geschehen bleiben sein werden folgen stürzen ausrutschen auswandern einziehen ausziehen zurückkehren landen starten aufwachsen auftauchen springen schwimmen spazieren zusammenbrechen abstürzen verreisen".split(" "));
const CJ_HABEN = new Set("bekommen verstehen besuchen gehören anziehen beziehen erziehen anrufen aufgeben".split(" "));
const CJ_FULL: any = {
  sein:{pr:["bin","bist","ist","sind","seid","sind"], pt:["war","warst","war","waren","wart","waren"], pp:"gewesen", a:"s", imp:["sei","seid","seien Sie"]},
  haben:{pr:["habe","hast","hat","haben","habt","haben"], pt:["hatte","hattest","hatte","hatten","hattet","hatten"], pp:"gehabt", a:"h", imp:["hab","habt","haben Sie"]},
  werden:{pr:["werde","wirst","wird","werden","werdet","werden"], pt:["wurde","wurdest","wurde","wurden","wurdet","wurden"], pp:"geworden", a:"s", imp:["werde","werdet","werden Sie"]},
  wissen:{pr:["weiß","weißt","weiß","wissen","wisst","wissen"], pt:["wusste","wusstest","wusste","wussten","wusstet","wussten"], pp:"gewusst", a:"h", imp:["wisse","wisst","wissen Sie"]},
  tun:{pr:["tue","tust","tut","tun","tut","tun"], pt:["tat","tatest","tat","taten","tatet","taten"], pp:"getan", a:"h", imp:["tu","tut","tun Sie"]},
  können:{pr:["kann","kannst","kann","können","könnt","können"], pt:["konnte","konntest","konnte","konnten","konntet","konnten"], pp:"gekonnt", a:"h", modal:1},
  müssen:{pr:["muss","musst","muss","müssen","müsst","müssen"], pt:["musste","musstest","musste","mussten","musstet","mussten"], pp:"gemusst", a:"h", modal:1},
  dürfen:{pr:["darf","darfst","darf","dürfen","dürft","dürfen"], pt:["durfte","durftest","durfte","durften","durftet","durften"], pp:"gedurft", a:"h", modal:1},
  sollen:{pr:["soll","sollst","soll","sollen","sollt","sollen"], pt:["sollte","solltest","sollte","sollten","solltet","sollten"], pp:"gesollt", a:"h", modal:1},
  wollen:{pr:["will","willst","will","wollen","wollt","wollen"], pt:["wollte","wolltest","wollte","wollten","wolltet","wollten"], pp:"gewollt", a:"h", modal:1},
  mögen:{pr:["mag","magst","mag","mögen","mögt","mögen"], pt:["mochte","mochtest","mochte","mochten","mochtet","mochten"], pp:"gemocht", a:"h", modal:1},
  möchten:{pr:["möchte","möchtest","möchte","möchten","möchtet","möchten"], pt:["wollte","wolltest","wollte","wollten","wolltet","wollten"], pp:"gewollt", a:"h", modal:1}
};
// Konjunktiv II forms people meet early
const CJ_K2: any = {hätte:"haben",hättest:"haben",hätten:"haben",hättet:"haben",wäre:"sein",wärst:"sein",wären:"sein",wärt:"sein",würde:"werden",würdest:"werden",würden:"werden",würdet:"werden",
  könnte:"können",könntest:"können",könnten:"können",müsste:"müssen",müssten:"müssen",dürfte:"dürfen",dürften:"dürfen",sollte:"sollen",sollten:"sollen",möchte:"mögen"};
const CJ_SEP = ["wohl","weh","zusammen","zurück","vorbei","weiter","heraus","herein","herunter","hinaus","kennen","statt","fest","frei","fern","teil","hoch","los","weg","mit","nach","vor","zu","ab","an","auf","aus","bei","ein","her","hin","um","dabei","wieder"];
const CJ_INSEP = ["miss","emp","ent","ver","zer","be","er","ge","über","unter","hinter","wider"];
const CJ_WEAK: any = {bereiten:"be", begleiten:"be", verbreiten:"ver", bearbeiten:"be", verarbeiten:"ver", erarbeiten:"er"};
const CJ_NOT_PREFIXED = new Set("abonnieren anrichten einigen beten bellen erben ernten enden gehen geben gelten genießen geschehen gewinnen gelingen gleichen umarmen wiederholen antworten angeln ändern".split(" "));
const CJ_P = ["ich","du","er/sie/es","wir","ihr","sie/Sie"];
const CJ_PL = ["1st person singular","2nd person singular (informal)","3rd person singular","1st person plural","2nd person plural (informal)","3rd person plural / formal “Sie”"];
let CJ_KNOWN: any = null;
function cjKnown(v: any){ if (!CJ_KNOWN){ CJ_KNOWN = new Set([...Object.keys(CJ_STRONG), ...Object.keys(CJ_FULL)]);
  WORDS.forEach(w => { if (w.type === "v") w.de.replace(/^sich /, "").split(/[ ,(]/).slice(0, 1).forEach(x => CJ_KNOWN.add(x.toLowerCase())); });
  "bereiten arbeiten machen holen hören kaufen legen stellen setzen packen räumen schalten füllen lernen leben bauen schauen sagen fragen zeigen spielen ziehen kochen putzen ruhen zahlen hängen melden nutzen passen teilen tauschen richten bilden decken kleben lösen".split(" ").forEach(x => CJ_KNOWN.add(x)); }
  return CJ_KNOWN.has(v); }
// split an infinitive into separable prefix, inseparable prefix and base verb
function cjSplit(inf: any): any { inf = inf.toLowerCase().replace(/^sich /, "");
  if (CJ_WEAK[inf]) return {sep:"", insep:CJ_WEAK[inf], base:inf.slice(CJ_WEAK[inf].length), inf, weak:true};
  if (CJ_FULL[inf] || CJ_STRONG[inf] || CJ_NOT_PREFIXED.has(inf)) return {sep:"", insep:"", base:inf, inf};
  for (const p of CJ_SEP) if (inf.startsWith(p) && inf.length > p.length + 2){ const rest = inf.slice(p.length);
    if (p === "wieder" && rest === "holen") break;
    if (cjKnown(rest) || CJ_STRONG[rest] || CJ_FULL[rest] || (rest.length >= 5 && /(en|ern|eln)$/.test(rest) && !/ieren$/.test(inf) && p.length >= 2 && !["her","hin","um","zu","vor","nach","wieder","fern","frei","hoch"].includes(p))){ const s = cjSplit(rest); return {sep:p, insep:s.insep, base:s.base, inf, weak:s.weak}; } }
  for (const p of CJ_INSEP) if (inf.startsWith(p) && inf.length - p.length >= 4){ const rest = inf.slice(p.length);
    if (p === "ge" && !cjKnown(rest) && !CJ_STRONG[rest]) continue;
    if (CJ_STRONG[rest] || CJ_FULL[rest] || cjKnown(rest) || ["be","er","ver","ent","emp","zer","miss"].includes(p)) return {sep:"", insep:p, base:CJ_STRONG[rest] || CJ_FULL[rest] ? rest : rest, inf}; }
  return {sep:"", insep:"", base:inf, inf}; }
// all forms of a verb (without a separable prefix; that is added where needed)
function cjForms(inf: any){ const sp = cjSplit(inf), base = sp.base, full = CJ_FULL[base], st = sp.weak ? null : CJ_STRONG[base];
  const pre = sp.insep;   // inseparable prefix stays on every form
  let pr, pt, pp, imp;
  if (full){ pr = full.pr.map((f: any) => pre + f); pt = full.pt.map((f: any) => pre + f); pp = full.pp; imp = full.imp || null; }
  else {
    const ern = /[^aeiouäöü](e[lr])n$/.test(base) || /(el|er)n$/.test(base) && !/[aeiouäöü]en$/.test(base);
    const stem = ern ? base.slice(0, -1) : base.replace(/e?n$/, "");
    const needE = (s: any) => /(t|d)$/.test(s) || (/[^lrhaeiouäöü](m|n)$/.test(s) && !/(mm|nn)$/.test(s));
    const sib = (s: any) => /(s|ß|z|x)$/.test(s);
    const ich = ern && /el$/.test(stem) ? stem.slice(0, -2) + "le" : stem + (ern ? "e" : "e");
    const t = (s: any) => s + (needE(s) ? "et" : "t"), st2 = (s: any) => s + (sib(s) ? "t" : needE(s) ? "est" : "st");
    const c = st && st.c;
    const du = c ? c + (sib(c) ? "t" : "st") : st2(stem);
    const er = c ? (/t$/.test(c) ? c : c + "t") : t(stem);
    const wir = ern ? stem + "n" : stem + "en";
    pr = [ich, du, er, wir, t(stem), wir].map(f => pre + f);
    if (st){ const p = st.p, weak = /te$/.test(p);
      pt = weak ? [p, p + "st", p, p + "n", p + "t", p + "n"] : [p, p + (sib(p) ? "est" : "st"), p, p + (/e$/.test(p) ? "n" : "en"), p + (/(t|d)$/.test(p) ? "et" : "t"), p + (/e$/.test(p) ? "n" : "en")];
      pt = pt.map(f => pre + f); }
    else { const ts = stem + (needE(stem) ? "ete" : "te"); pt = [ts, ts + "st", ts, ts + "n", ts + "t", ts + "n"].map(f => pre + f); }
    if (st) pp = pre ? pre + st.pp.replace(/^ge/, "") : st.pp;
    else { const pt3 = stem + (needE(stem) ? "et" : "t"); pp = pre ? pre + pt3 : (/ieren$/.test(base) ? "" : "ge") + pt3; }
    const iDu = c && /i/.test(c) && !/i/.test(stem) ? c : ern ? ich : stem + (needE(stem) ? "e" : "");
    imp = [pre + iDu, pre + t(stem), pre + base + " Sie"];
  }
  if (!imp) imp = ["–", "–", "–"];
  // separable verbs: Partizip with -ge- after the prefix (an-ge-fangen); zu-infinitive an-zu-fangen
  const sep = sp.sep;
  if (sep) pp = sep + pp;
  const aux = CJ_HABEN.has(sp.inf) ? "h" : CJ_SEIN.has(sp.inf) ? "s" : sp.insep ? "h" : full ? full.a : st ? st.a : "h";
  return {inf:sp.inf, sep, pre, base, pr, pt, pp, imp, aux, strong:!!st && !/te$/.test(st.p), mixed:!!st && /te$/.test(st.p), change:st && st.c ? st.c : "", modal:full && full.modal, full:!!full,
    zu: sep ? sep + "zu" + sp.inf.slice(sep.length) : "zu " + sp.inf}; }
// which forms does the tapped word match?
function cjMatch(f: any, word: any){ const w = word.toLowerCase(), out: any[] = [], sep = f.sep;
  const test = (list: any, tense: any, _joined?: any) => list.forEach((x: any, i: any) => { if (x.toLowerCase() === w) out.push({tense, i, joined:false}); else if (sep && (sep + x).toLowerCase() === w) out.push({tense, i, joined:true}); });
  test(f.pr, "pr"); test(f.pt, "pt");
  if (f.pp.toLowerCase() === w) out.push({tense:"pp"});
  if (f.inf.toLowerCase() === w) out.push({tense:"inf"});
  if (f.zu.toLowerCase() === w) out.push({tense:"zu"});
  if (!out.length) f.imp.slice(0, 2).forEach((x: any, i: any) => { if (x.toLowerCase() === w) out.push({tense:"imp", i}); });
  return out; }
const CJ_PRON: any = {ich:[0], du:[1], er:[2], es:[2], man:[2], wir:[3], ihr:[4], sie:[2, 5], Sie:[5]};
function cjSubject(sentence: any, word: any, cands: any){ const toks = String(sentence).replace(/[„“”"',.!?:;…–()]/g, " ").split(/\s+/).filter(Boolean);
  const k = toks.findIndex(t => t.toLowerCase() === word.toLowerCase()); if (k < 0) return null;
  for (const d of [1, -1, 2, -2, 3, -3]){ const t = toks[k + d]; if (!t) continue; const key = t === "Sie" ? (k + d === 0 ? "sie" : "Sie") : t.toLowerCase();
    if (CJ_PRON[key]){ const hit = cands.filter((c: any) => CJ_PRON[key].includes(c)); if (hit.length) return {p: hit[0], word: t}; } }
  return null; }
function cjTable(f: any){ const sep = f.sep ? " " + f.sep : "";
  const aux = f.aux === "s" ? ["bin","bist","ist","sind","seid","sind"] : ["habe","hast","hat","haben","habt","haben"];
  const list = (forms: any, s = sep) => forms.map((x: any, i: any) => `<div><span class="cjP">${CJ_P[i]}</span> ${esc(x)}${s}</div>`).join("");
  return `<div class="cjGrid"><div class="cjCol"><div class="cjH">Präsens</div>${list(f.pr)}</div><div class="cjCol"><div class="cjH">Präteritum</div>${list(f.pt)}</div></div>
    <div class="cjGrid"><div class="cjCol"><div class="cjH">Perfekt</div>${aux.map((a, i) => `<div><span class="cjP">${CJ_P[i]}</span> ${a} … ${esc(f.pp)}</div>`).join("")}</div>
    <div class="cjCol"><div class="cjH">Imperativ</div><div><span class="cjP">du</span> ${esc(f.imp[0])}${sep}!</div><div><span class="cjP">ihr</span> ${esc(f.imp[1])}${sep}!</div><div><span class="cjP">Sie</span> ${esc(f.imp[2].replace(" Sie", ""))} Sie${sep}!</div>
    <div class="cjH" style="margin-top:8px">Partizip II</div><div>${esc(f.pp)}</div><div class="cjH" style="margin-top:8px">mit „zu“</div><div>${esc(f.zu)}</div></div></div>`; }
// the box shown when a verb is tapped in a story
const CJ_REFL: any = {mich:"ich … mich", dich:"du … dich", sich:"er/sie/es … sich · sie/Sie … sich", uns:"wir … uns", euch:"ihr … euch", mir:"ich … mir", dir:"du … dir"};
const CJ_MODAL = /\b(kann|kannst|können|könnt|konnte|konnten|muss|musst|müssen|müsst|musste|mussten|darf|darfst|dürfen|durfte|soll|sollst|sollen|sollte|sollten|will|willst|wollen|wollte|wollten|möchte|möchtest|möchten|werde|wirst|wird|werden|würde|würdest|würden|lass|lasse|lässt|lassen|könnte|könnten)\b/gi;
const cjToks = (sentence: any) => String(sentence).replace(/[„“”"',.!?:;…–()]/g, " ").split(/\s+/).filter(Boolean);
function cjAtEnd(sentence: any, word: any){ const re = new RegExp("(^|[^A-Za-zÄÖÜäöüß])" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*([.,!?;:“”\"]|$)"); return re.test(sentence); }
export function cjBox(inf: any, word: any, sentence: any){ if (!inf) return ""; const refl = /^sich /.test(inf); inf = inf.replace(/^sich /, ""); if (!/n$/.test(inf)) return "";
  const lw = word.toLowerCase(), toks = cjToks(sentence), k = toks.findIndex(t => t.toLowerCase() === lw);
  // possessive "sein/seine …" is not the verb sein
  if (inf === "sein" && /^sein(e|en|em|er|es)?$/.test(lw) && toks[k + 1] && /^[A-ZÄÖÜ]/.test(toks[k + 1]) && lw !== "sein") return "";
  if (inf === "sein" && lw === "sein" && toks[k + 1] && /^[A-ZÄÖÜ]/.test(toks[k + 1])) return "";
  // a capitalised word in the middle of a sentence is a noun (das Essen, die Schmerzen)
  if (/^[A-ZÄÖÜ]/.test(word) && !/^(Sie|Ihr)$/.test(word)){ const mm = new RegExp("(^|[^A-Za-zÄÖÜäöüß])" + word + "(?![A-Za-zÄÖÜäöüß])").exec(String(sentence));
    const before = mm ? String(sentence).slice(0, mm.index + mm[1].length).replace(/[\s„“"»«‚‘(–-]+$/, "") : "";
    if (before && !/[.!?:]$/.test(before)) return ""; }
  const f0 = cjForms(inf);
  // the separable prefix itself (an … in "fängt … an")
  if (f0.sep && lw === f0.sep){ const v = toks.find(t => [...f0.pr, ...f0.pt].some(x => x.toLowerCase() === t.toLowerCase()));
    return cjWrap(word, `<b>${esc(word)}</b> is the separable prefix of <b>${esc(f0.inf)}</b>.`, `In a main clause the verb stands in position 2 and the prefix goes to the end${v ? `: <b>${esc(v)} … ${esc(f0.sep)}</b>` : ""}. In the infinitive, the Perfekt (${esc(f0.pp)}) and after weil/dass it is written as one word.`, f0); }
  if (refl && CJ_REFL[lw]) return cjWrap(word, `<b>${esc(word)}</b> is the reflexive pronoun of <b>sich ${esc(f0.inf)}</b>.`, `It changes with the subject: ${Object.entries(CJ_REFL).slice(0, 5).map(([, v]) => v).join(" · ")}.`, f0);
  const kw = CJ_K2[word.toLowerCase()];
  if (kw && (inf.replace(/^sich /, "") === kw || cjSplit(inf).base === kw)){ const f = cjForms(kw);
    return cjWrap(word, `<b>${esc(word)}</b> is the <b>Konjunktiv II</b> of <b>${esc(kw)}</b> – the polite or “would” form.`, kw === "werden" ? "würde + infinitive = would: Ich würde gern kommen." : kw === "haben" ? "Ich hätte gern … = I would like … (polite)." : kw === "sein" ? "Das wäre schön. = That would be nice." : "It makes a sentence polite or hypothetical: Könnten Sie mir helfen?", f); }
  const f = f0; let m = cjMatch(f, word); if (!m.length) return "";
  const auxRe = /\b(habe|hast|hat|haben|habt|hatte|hattest|hatten|bin|bist|ist|sind|seid|war|warst|waren|wurde|wurden|wird|werden)\b/i;
  const others = String(sentence).replace(new RegExp("\\b" + word + "\\b"), " ");
  if (m.some(x => x.tense === "pp") && auxRe.test(others)) m = m.filter(x => x.tense === "pp");
  else if (m.some(x => x.tense === "inf") && cjAtEnd(sentence, word) && (others.match(CJ_MODAL) || []).length) m = m.filter(x => x.tense === "inf");
  const why = [], tip = [];
  const pr: any[] = m.filter(x => x.tense === "pr" || x.tense === "pt");
  if (pr.length){ const tense = pr[0].tense, cands = [...new Set(pr.filter(x => x.tense === tense).map(x => x.i))];
    const sub = cjSubject(sentence, word, cands), joined = pr[0].joined;
    if (!sub && /^[A-ZÄÖÜ]/.test(word) && m.some(x => x.tense === "inf") && !cands.includes(2))
      return cjWrap(word, `<b>${esc(word)}</b> is the infinitive of <b>${esc(f.inf)}</b> used as a noun: <b>das ${esc(word)}</b> (the activity) – that's why it has a capital letter.`, "", f);
    const tName = tense === "pr" ? "Präsens (present tense)" : "Präteritum (simple past)";
    let p = sub ? sub.p : cands.length === 1 ? cands[0] : null;
    if (p === null && cands.includes(2)) p = 2;
    const pLabel = p !== null ? `<b>${CJ_P[p]}</b> form – ${CJ_PL[p]}` : cands.map(i => CJ_P[i]).join(" / ") + " form";
    why.push(`<b>${esc(word)}</b> = ${tName} of <b>${esc(f.inf)}</b>, ${pLabel}.`);
    if (sub) why.push(`The subject here is <b>${esc(sub.word)}</b>, so the verb takes the ${CJ_P[p]} form.`);
    else if (p === 2) why.push(`The subject here is a noun, a name or es/das (= er, sie or es), so the verb takes the er/sie/es form.`);
    else if (cands.length > 1) why.push(`This form is the same for ${cands.map(i => CJ_P[i]).join(" and ")} – look at the subject to see which one.`);
    if (tense === "pr" && f.change && (p === 1 || p === 2)) tip.push(`${esc(f.base)} is irregular: the vowel changes in the du and er/sie/es forms (du ${esc(f.pr[1])}, er ${esc(f.pr[2])}).`);
    if (tense === "pt" && (f.strong || f.full)) tip.push(`${esc(f.base)} has an irregular past: ${esc(f.pt[0])} (not “${esc(f.base.replace(/e?n$/, ""))}te”).`);
    if (tense === "pt" && !f.strong && !f.full) tip.push(`Regular verbs make the Präteritum with -te-: ${esc(f.pt[0])}. In speaking, Germans usually use the Perfekt instead.`);
    if (f.sep && !joined) tip.push(`<b>${esc(f.inf)}</b> is separable: in a normal sentence the prefix <b>${esc(f.sep)}</b> goes to the end (${esc(f.pr[2])} … ${esc(f.sep)}).`);
    if (f.sep && joined) tip.push(`<b>${esc(f.inf)}</b> is separable, but here it stays together because the verb is at the end of the clause (after weil, dass, wenn …).`);
    if (f.modal) tip.push(`${esc(f.inf)} is a modal verb: the main verb goes to the end as an infinitive (Ich ${esc(f.pr[0])} heute arbeiten.).`); }
  else if (m[0].tense === "pp"){ const pick = (re: any) => (others.match(re) || [])[1];
    const auxW = pick(f.aux === "s" ? /\b(bin|bist|ist|sind|seid|war|warst|waren)\b/i : /\b(habe|hast|hat|haben|habt|hatte|hattest|hatten)\b/i) || pick(/\b(wurde|wurden|wird|werden|worden)\b/i) || pick(auxRe);
    why.push(`<b>${esc(word)}</b> = Partizip II of <b>${esc(f.inf)}</b>.`);
    if (auxW && /^(w(u|e|i)r)/i.test(auxW)) why.push(`Here it is used with <b>${esc(auxW)}</b> (werden) – that's the passive or a future.`);
    else if (auxW && /^(hatte|hattest|hatten|hattet|war|warst|waren|wart)$/i.test(auxW)) why.push(`Here it comes with <b>${esc(auxW)}</b> → that's the <b>Plusquamperfekt</b> (past perfect: something happened even earlier). ${esc(f.inf)} uses <b>${f.aux === "s" ? "sein" : "haben"}</b>.`);
    else if (auxW) why.push(`Here it comes with <b>${esc(auxW)}</b> → that's the <b>Perfekt</b> (past tense). ${esc(f.inf)} uses <b>${f.aux === "s" ? "sein" : "haben"}</b>.`);
    else why.push(`It's used for the Perfekt (${f.aux === "s" ? "ist" : "hat"} … ${esc(word)}) or as an adjective.`);
    if (f.sep) tip.push(`Separable verb: -ge- goes after the prefix: ${esc(f.sep)}-ge-${esc(word.slice(f.sep.length + 2))}.`);
    else if (f.pre || /ieren$/.test(f.base)) tip.push(`No ge- here: ${f.pre ? `verbs with ${esc(f.pre)}- never get ge-` : `verbs ending in -ieren never get ge-`}.`);
    if (f.strong) tip.push(`${esc(f.base)} is irregular, so the Partizip ends in -en.`); }
  else if (m[0].tense === "inf"){ why.push(`<b>${esc(word)}</b> is the <b>infinitive</b> (the dictionary form).`);
    if ((others.match(CJ_MODAL) || []).length)
      why.push(`It stands at the end because of a modal verb or werden/lassen in the sentence (e.g. „… kann … ${esc(word)}“).`);
    else why.push(`It's used after zu, after modal verbs, or as the wir / sie / Sie form (wir ${esc(f.pr[3])}).`); }
  else if (m[0].tense === "zu") why.push(`<b>${esc(word)}</b> is the infinitive with <b>zu</b>${f.sep ? " – with separable verbs zu goes between the prefix and the verb" : ""}.`);
  else if (m[0].tense === "imp") why.push(`<b>${esc(word)}</b> is the <b>Imperativ</b> (an instruction) for ${m[0].i === 0 ? "du" : "ihr"}.`);
  return cjWrap(word, why.join(" "), tip.join(" "), f); }
const cjWrap = (_word: any, why: any, tip: any, f: any) => `<div class="cjBox"><div class="typ">Verb form</div><div class="cjWhy">${why}</div>${tip ? `<div class="cjTip">💡 ${tip}</div>` : ""}
  <details class="cjMore"><summary>All forms of ${esc(f.inf)} ›</summary>${cjTable(f)}</details></div>`;
export function cjIsVerb(inf: any){ if (!inf) return false; const v = inf.toLowerCase().replace(/^sich /, ""); if (/\s/.test(v) || !/n$/.test(v)) return false;
  if (CJ_FULL[v] || CJ_STRONG[v] || cjKnown(v)) return true; const sp = cjSplit(v); return sp.base !== v && (cjKnown(sp.base) || !!CJ_STRONG[sp.base] || !!CJ_FULL[sp.base]); }
