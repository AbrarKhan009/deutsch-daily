/* ---------- Picture quiz ----------
   Three question kinds built from content/pics.js:
   pw = picture → word, wp = word → picture, lp = listen → picture */
const PIC_ALL = PICTURES.trim().split("\n").map(l => { const [e, art, ...r] = l.trim().split(" ");
  const de = r.filter(x => !x.startsWith("#")).join(" ");
  return {e, name: art + " " + de, groups: r.filter(x => x.startsWith("#")), w: WORDS.find(w => w.type === "n" && w.art === art && w.de === de)}; });
const PIC_NAME = {}; PIC_ALL.forEach(p => PIC_NAME[p.e] = p.name);
// Older phones don't have every emoji: draw each one and leave out those that look like the "missing character" box (or nothing)
let PIC_LIST = null;
function pics(){ if (PIC_LIST) return PIC_LIST;
  let ok = () => true;
  try{ const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d", {willReadFrequently:true});
    const draw = s => { x.clearRect(0, 0, 32, 32); x.font = "22px sans-serif"; x.textBaseline = "top"; x.fillText(s, 2, 4); return x.getImageData(0, 0, 32, 32).data.join(); };
    const blank = draw(""), box = draw("\u{10FFFD}"); ok = e => { const d = draw(e.replace("️", "")), v = draw(e); return d !== blank && d !== box && v !== blank && v !== box; };
  }catch(e){}
  return PIC_LIST = PIC_ALL.filter(p => p.w && ok(p.e)); }
const canSpeak = () => native ? !!native.speak : !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
function picOthers(p, n){ const out = [];
  for (const x of shuffle(pics())){ if (x === p || [p, ...out].some(y => y.groups.some(g => x.groups.includes(g)) || sameMeaning(x.w.en, y.w.en))) continue;
    out.push(x); if (out.length >= n) break; }
  return out; }
function qPic(p, kind){ const all = shuffle([p, ...picOthers(p, 3)]), w = p.w, word = kind === "pw";
  return withEx(w, {key: kind + ":" + w.id, kind, sub: {pw:"What is this in German?", wp:"Which picture is it?", lp:"Listen and choose the picture"}[kind],
    q: word ? p.e : label(w), options: all.map(x => word ? label(x.w) : x.e), a: word ? label(w) : p.e,
    explain: `${label(w)} = ${w.en}.${w.pl !== "–" && w.pl !== "PL" ? ` Plural: die ${w.pl}.` : ""}`}); }
function picQs(type, n){ const kinds = {picword:["pw"], wordpic:["wp"], piclisten:["lp"]}[type] || (canSpeak() ? ["pw", "wp", "lp"] : ["pw", "wp"]);
  return shuffle(pics()).slice(0, n).map((p, i) => qPic(p, kinds[i % kinds.length])); }

/* ---------- display (used by the quiz screen in app.js) ---------- */
const isPicQ = q => q.kind === "pw" || q.kind === "wp" || q.kind === "lp";
const picOpts = q => q.kind === "wp" || q.kind === "lp";
const optText = (q, o) => picOpts(q) && PIC_NAME[o] ? o + " " + PIC_NAME[o] : o;    // in the answer box also name the picture
const picSay = () => speakDe(QZ.qs[QZ.i].q);
function picQuestion(q){
  if (q.kind === "pw") return `<div class="picBig">${esc(q.q)}</div>`;
  if (q.kind === "lp") return `<div class="picListen"><button class="spk big" onclick="picSay()" aria-label="Listen again">🔊</button>
    <div id="picWord"><span class="link" onclick="picReveal()">Can't hear it? Show the word</span></div></div>`;
  return `<div class="qq">${esc(q.q)}</div>`; }
function picReveal(){ const b = $("#picWord"); if (b) b.innerHTML = `<b>${esc(QZ.qs[QZ.i].q)}</b>`; }
function picAutoSay(){ if (QZ.qs[QZ.i].kind !== "lp" || QZ.said === QZ.i) return; QZ.said = QZ.i; if (canSpeak()) picSay(); else picReveal(); }
function picPicker(){ const row = (ico, t, d, type) => `<div class="item" onclick="closeSheet();startQuiz('${type}')"><div class="ico">${ico}</div><div class="grow"><div class="t">${t}</div><div class="d">${d}</div></div><span class="chev">›</span></div>`;
  openSheet(`<h3>🖼️ Picture quiz</h3><p class="sub">${pics().length} everyday words with pictures</p><div class="list" style="margin-top:10px">
    ${row("🎲", "Mix all", "A bit of everything", "pics")}
    ${row("🔑", "Picture → word", "See a picture, choose the German word", "picword")}
    ${row("🔤", "Word → picture", "Read the word, choose the picture", "wordpic")}
    ${canSpeak() ? row("🔊", "Listen → picture", "Hear the word, choose the picture", "piclisten") : ""}</div>`); }
