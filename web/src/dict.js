/* ---------- Offline German–English dictionary ----------
   Data: android/assets/dict/de-<letter>.json, en-<letter>.json (built by scripts/dict/build_dict.py)
   de file: {e: {normKey: [[word, pos, genders, senses, freqRank], …]}, f: {baseWord: "form1 form2 …"}}
   en file: {englishTerm: [germanWord, …]}
   Sources: Wiktionary via kaikki.org/wiktextract and german-nouns (German Wiktionary), CC BY-SA 4.0 */
const DICT_POS = {n:"noun", v:"verb", a:"adjective", d:"adverb", r:"reflexive verb", i:"interjection", ph:"phrase", pr:"pronoun",
  p:"preposition", pv:"proverb", pp:"prepositional phrase", c:"conjunction", pn:"proper noun", q:"number", dt:"determiner",
  ct:"contraction", x:"auxiliary verb", ar:"article", pt:"particle", po:"postposition"};
const DICT_ART = {m:"der", f:"die", n:"das", pl:"die"};
const DICT_CACHE = {}, DICT_FORMS = {};
const dictNorm = s => String(s).toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss")
  .normalize("NFKD").replace(/[̀-ͯ]/g, "").trim().replace(/\s+/g, " ");
const dictLetter = k => /^[a-z]/.test(k) ? k[0] : "0";
const dictAvailable = () => native ? !!native.dictLoad : true;
async function dictFile(name){
  if (name in DICT_CACHE) return DICT_CACHE[name];
  let d = {};
  try {
    if (native && native.dictLoad){ const s = native.dictLoad(name); d = s ? JSON.parse(s) : {}; }
    else { const r = await fetch("dict/" + name); if (!r.ok && r.status !== 404) throw new Error("HTTP " + r.status); d = r.ok ? await r.json() : {}; }
  } catch(e){ d = {}; if (!native) return d; }   // browser: connection problem, so try again next time
  return DICT_CACHE[name] = d; }
async function dictDe(letter){ const d = await dictFile(`de-${letter}.json`);
  if (!DICT_FORMS[letter] || DICT_FORMS[letter].src !== d){ const m = new Map(); m.src = d;                           // form -> [base words]
    for (const [base, fs] of Object.entries(d.f || {})) for (const f of fs.split(" ")){ const a = m.get(f); if (a) a.push(base); else m.set(f, [base]); }
    DICT_FORMS[letter] = m; }
  return d; }
async function dictRecords(word){ const k = dictNorm(word), d = await dictDe(dictLetter(k));   // records whose headword is `word`
  return ((d.e || {})[k] || []).filter(r => r[0].toLowerCase() === word.toLowerCase()); }

let DICT_Q = "", DICT_TIMER = 0, DICT_SEQ = 0;
async function dictSearch(q){
  const raw = q.trim(), n = dictNorm(raw); if (!n) return null;
  const upper = /^[A-ZÄÖÜ]/.test(raw), out = {app: [], de: [], en: [], q: raw};
  // 1) the app's own words
  const strip = s => dictNorm(s).replace(/^(der|die|das|sich) /, "");
  const qEn = n.replace(/^(to|a|an|the) /, "");
  const scored = [];
  for (const w of WORDS){ const de = strip(w.de); let s = -1;
    if (de === n) s = 0; else if (de.startsWith(n) && n.length >= 2) s = 2 + de.length / 100;
    else if (qEn.length >= 2 && w.en.toLowerCase().replace(/\([^)]*\)/g, "").split(/[,;/]/).some(x => x.trim().replace(/^(to|a|an|the) /, "") === qEn)) s = 1;
    if (s >= 0) scored.push([s, w]); }
  out.app = scored.sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1]);
  // 2) German → English: exact word, inflected forms → base word, then words starting with the text
  const d = await dictDe(dictLetter(n)); const seen = new Set();
  const add = (r, how) => { const key = r[0] + "|" + r[1]; if (seen.has(key)) return; seen.add(key); out.de.push({r, how}); };
  const pri = r => (r[0] === raw ? 0 : 1);
  const posOrder = r => (upper ? (r[1] === "n" || r[1] === "pn" ? 0 : 1) : (r[1] === "n" || r[1] === "pn" ? 1 : 0));
  let hits = ((d.e || {})[n] || []).map(r => ({r, how: ""}));
  for (const base of (DICT_FORMS[dictLetter(n)].get(n) || []).slice(0, 1)) for (const r of await dictRecords(base)) hits.push({r, how: base});
  hits.sort((a, b) => pri(a.r) - pri(b.r) || (a.r[4] || 99999) - (b.r[4] || 99999) || posOrder(a.r) - posOrder(b.r));
  hits.forEach(h => add(h.r, h.how));
  // the app's own card for the base word too (ging → gehen, Häuser → Haus, Straßen → Straße)
  for (const h of hits.slice(0, 3)) for (const w of rdApp(h.r[0])) if (!out.app.includes(w)) out.app.unshift(w);
  if (n.length >= 2){ const pre = [];
    for (const [k, rs] of Object.entries(d.e || {})) if (k !== n && k.startsWith(n)) for (const r of rs) pre.push(r);
    pre.sort((a, b) => (a[4] || 99999) - (b[4] || 99999) || a[0].length - b[0].length).slice(0, 12).forEach(r => add(r, ""));
  }
  // 3) English → German
  if (/^[a-z][a-z' -]*$/.test(qEn)){ const e = await dictFile(`en-${dictLetter(qEn)}.json`);
    let words = e[qEn] || [];
    // guess from a partial English word only if nothing else was found
    if (!words.length && qEn.length >= 3 && !out.de.length && !out.app.length){ const k = Object.keys(e).filter(t => t.startsWith(qEn)).sort((a, b) => a.length - b.length)[0]; if (k){ words = e[k]; out.enTerm = k; } }
    for (const w of words.slice(0, 8)) for (const r of await dictRecords(w)) out.en.push({r, how: ""});
    if (/^to /.test(n)) out.en.sort((a, b) => (a.r[1] === "v" ? 0 : 1) - (b.r[1] === "v" ? 0 : 1));
  }
  return out; }

function dictGenders(r){ const g = r[2]; if (!g || !g.length) return "";
  return g.map(([gd, pl]) => gd === "pl" ? `<div class="dGen"><span class="g-die"><span class="art">die</span> ${esc(r[0])}</span> <small>plural only</small></div>`
    : `<div class="dGen"><span class="g-${DICT_ART[gd]}"><span class="art">${DICT_ART[gd]}</span> ${esc(r[0])}</span>${pl ? ` <small>· plural: die ${esc(pl)}</small>` : ` <small>· no plural</small>`}</div>`).join(""); }
function dictCard({r, how}){ const art = r[1] === "n" && r[2] && r[2][0] ? DICT_ART[r[2][0][0]] : "";
  const head = r[1] === "n" && r[2] && r[2].length ? dictGenders(r) : `<div class="dGen"><b>${esc(r[0])}</b></div>`;
  return `<div class="dcard ${art && r[2][0][0] !== "pl" ? "b-" + art : ""}"><div class="row" style="align-items:flex-start"><div class="grow">
      <div class="typ">${DICT_POS[r[1]] || ""}${how ? ` · <i>${esc(DICT_Q)}</i> is a form of <b>${esc(r[0])}</b>` : ""}</div>${head}</div>
      <button class="spk" onclick="speakDe('${esc(r[0]).replace(/'/g, "\\'")}')" aria-label="Listen">🔊</button></div>
    ${r[5] ? `<div class="dWarn">⚠️ Offensive word. Don't use it; it is listed so you can understand it.</div>` : ""}
    <ol class="dSenses">${r[3].map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>`; }
function dictAppCard(w){ const learned = isLearned(w.id);
  return `<div class="wcard dApp ${w.type==="n"&&w.pl!=="PL"?"b-"+w.art:""}" data-id="${esc(w.id)}"><div class="wtop"><span class="lvl">${w.lvl}</span><span class="typ">${TYPE[w.type]} · ${esc(CAT[w.cat].name)}</span>${bmBtn(w.id)}</div>
    <div class="row"><div class="wde grow">${gw(w)}</div><button class="spk" onclick="speakDe('${esc(w.de).replace(/'/g, "\\'")}')" aria-label="Listen">🔊</button></div>
    ${w.type==="n"?`<div class="wpl">${w.pl==="PL"?"Only used in the plural":w.pl==="–"?"Plural: usually no plural":"Plural: die "+esc(w.pl)}</div>`:""}
    <div class="wen">${esc(w.en)}</div><div class="wex"><div class="a">${esc(w.ex)}</div><div class="b">${esc(w.exEn)}</div></div>
    <button class="btn ${learned ? "learned" : "gold"} full" onclick="dictLearn(this)">${learned ? "Learned ✓" : "Mark as learned"}</button></div>`; }
function dictLearn(btn){ const id = btn.closest(".wcard").dataset.id;
  if (isLearned(id)){ addXP(-wordXP(id)); delete ST.learned[id]; save(); btn.className = "btn gold full"; btn.textContent = "Mark as learned"; toast("Moved back to new words"); return; }
  addXP(wordXP(id)); ST.learned[id] = Date.now(); markDay(); save(); SFX.pop();
  btn.className = "btn learned full"; btn.innerHTML = `Learned ✓<span class="plusOne">+1 ⭐</span>`; }
async function dictRun(q){ const seq = ++DICT_SEQ; DICT_Q = q.trim(); cur().q = q;
  const box = $("#dres"); if (!box) return;
  if (!DICT_Q){ box.innerHTML = dictHint(); return; }
  const res = await dictSearch(q); if (seq !== DICT_SEQ || !$("#dres")) return;
  let h = "";
  if (res.app.length) h += `<div class="sec">In the app</div>` + res.app.map(dictAppCard).join("");
  if (res.de.length) h += `<div class="sec">Dictionary</div>` + res.de.slice(0, 15).map(dictCard).join("");
  if (res.en.length) h += `<div class="sec">English → German${res.enTerm ? ` · “${esc(res.enTerm)}”` : ""}</div>` + res.en.slice(0, 10).map(dictCard).join("");
  box.innerHTML = h || `<div class="empty"><div class="e">🔍</div>No results for “${esc(DICT_Q)}”.<br>Check the spelling, or try the base form (e.g. <i>gehen</i> instead of <i>ging</i>).</div>`;
  box.insertAdjacentHTML("beforeend", dictCredit()); }
function dictInput(el){ clearTimeout(DICT_TIMER); const v = el.value; $("#dclr").style.display = v ? "" : "none"; DICT_TIMER = setTimeout(() => dictRun(v), 160); }
function dictClear(){ const i = $("#dq"); i.value = ""; dictInput(i); i.focus(); }
const dictHint = () => `<div class="tip"><b>Search in German or English</b>Try <span class="link" onclick="dictTry('ging')">ging</span>, <span class="link" onclick="dictTry('Häuser')">Häuser</span>, <span class="link" onclick="dictTry('strasse')">strasse</span> or <span class="link" onclick="dictTry('house')">house</span>.${native ? " Works without internet." : ""} You can type ä ö ü ß as ae oe ue ss.</div>` + dictCredit();
function dictTry(q){ const i = $("#dq"); i.value = q; dictInput(i); }
const dictCredit = () => `<p class="dCredit">Dictionary data: <span class="link" onclick="dictAbout()">Wiktionary contributors · CC BY-SA 4.0</span></p>`;
function dictAbout(){ openSheet(`<h3>Dictionary data</h3>
  <p class="sub" style="margin-top:8px">The offline dictionary is built from:</p>
  <ul class="dSrc"><li><b>English Wiktionary</b> (German entries), extracted by <i>wiktextract</i> and published by kaikki.org: English meanings, word types and word forms.</li>
  <li><b>German Wiktionary</b>, via the <i>german-nouns</i> list by Gregor Weichbrodt: articles and plurals of nouns.</li>
  <li><b>Wiktionary frequency list</b> (TV and movie subtitles): which words come first.</li></ul>
  <p class="sub">By the contributors to Wiktionary. Licence: <span class="link" onclick="openUrl('https://creativecommons.org/licenses/by-sa/4.0/')">CC BY-SA 4.0</span>. The data was selected, shortened and reformatted for this app. Meanings come from a volunteer dictionary, so they can contain mistakes.</p>
  <button class="btn ghost full" style="margin-top:14px" onclick="closeSheet()">Close</button>`); }
function vDict(c){
  const head = header("📖 Dictionary", "German ⇄ English" + (native ? " · works offline" : ""));
  if (!dictAvailable()) return head + `<div class="wrap"><div class="empty"><div class="e">📖</div>The offline dictionary needs the newest version of the app.</div>
    <button class="btn gold full" onclick="native.checkUpdates()">Check for app update</button></div>`;
  setTimeout(() => { const i = $("#dq"); if (!i) return; if (c.q){ i.value = c.q; dictInput(i); } else i.focus(); }, 30);
  return head + `<div class="wrap"><div class="dSearch"><span>🔍</span><input id="dq" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"
    placeholder="Search any word… (ging, Häuser, house)" oninput="dictInput(this)" onkeydown="if(event.key==='Enter')this.blur()"><button id="dclr" class="dClr" style="display:none" onclick="dictClear()" aria-label="Clear">✕</button></div>
    <div id="dres">${dictHint()}</div></div>`; }
const dictBar = () => `<div class="dictBar" onclick="go('dict')" role="button"><span>🔍</span><span class="grow">Dictionary: search any word…</span>${native ? `<span class="dOff">offline</span>` : ""}</div>`;

/* ---------- German text-to-speech ---------- */
function speakDe(text){ stopTurns(true);
  if (native && native.speakWith){ native.speakWith(text, S().voice || "", +S().rate || 0.9); TURNS.busy = Date.now() + speechMs(text, +S().rate || 0.9); return; }
  if (native && native.speak){ native.speak(text); return; }
  if (window.speechSynthesis && window.SpeechSynthesisUtterance){ const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = +S().rate || .9;
    speechSynthesis.cancel(); speechSynthesis.speak(u); return; }
  toast(native ? "Update the app to hear words" : "Speech isn't available here"); }
/* ---------- conversations and listening texts: one voice per person, women and men sound different ----------
   turns = [{text, who}], who = "f1", "f2" … (women), "m1", "m2" … (men) or "n" (narrator, the main voice).
   Android doesn't say which voice is a man's: voice names that say so are used, and the learner can pick one
   (Settings → Voice → Man's voice, S().voiceM). App 1.3.0 can't tell us when a sentence ends (the next one starts after an
   estimated time) and can't pause: Pause stops the sentence, Weiter starts that sentence again. */
let TURNS = {id: 0, timer: null, key: "", list: null, pos: 0, playing: false, busy: 0};
const HUSH = "\u200b";   // an invisible character: speaking it stops the voice (the app ignores empty text)
function hush(){ if (native && native.speakWith){ if (Date.now() < TURNS.busy) native.speakWith(HUSH, S().voice || "", +S().rate || 0.9); }
  else if (!native && window.speechSynthesis) speechSynthesis.cancel();
  TURNS.busy = 0; }
function stopTurns(keepSound){ TURNS.id++; clearTimeout(TURNS.timer); if (!keepSound) hush();
  if (TURNS.key){ TURNS.key = ""; TURNS.playing = false; TURNS.pos = 0; playUi(); } }
const speechMs = (t, rate) => Math.round(t.length * 78 / rate) + 650;
const saysMale = n => /(^|[^e])male|smtm\d/i.test(n);
function voicePool(){ const list = VOICES || (VOICES = voiceList()) || [], local = list.filter(v => v.local); return (local.length >= 2 ? local : list).map(v => v.name); }
function manVoice(pool){ const m = S().voiceM; return m && pool.includes(m) ? m : (pool.find(saysMale) || ""); }
function voiceFor(who, pool){ const rate = +S().rate || 0.9, g = who[0], k = +who.slice(1) || 1;
  const main = S().voice && pool.includes(S().voice) && S().voice !== S().voiceM ? S().voice : (pool.find(n => !saysMale(n) && n !== S().voiceM) || pool[0] || S().voice || "");
  const man = manVoice(pool) !== main ? manVoice(pool) : "", others = pool.filter(n => n !== main && n !== man && !saysMale(n));
  if (g === "m"){ if (man) return {name: man, rate: rate * [1, 0.88, 1.1][(k - 1) % 3]};
    return {name: others[others.length - 1] || main, rate: rate * [0.86, 0.8, 0.95][(k - 1) % 3]}; }   // no man's voice known: another voice, slower
  if (g === "f" && k > 1) return others[k - 2] && (man || others.length > 1) ? {name: others[k - 2], rate} : {name: main, rate: rate * [1.12, 0.94, 1.06][(k - 2) % 3]};
  return {name: main, rate}; }
/* play / pause / continue: key = which text (one button per text, data-play="key") */
function playTurns(key, turns, from){ stopTurns(true); hush();
  TURNS.key = key; TURNS.list = turns; TURNS.pos = from || 0; TURNS.playing = true; const id = TURNS.id, pool = voicePool();
  if (!(native && native.speakWith) && !(window.speechSynthesis && !native)){ TURNS.key = ""; TURNS.playing = false; speakDe(turns.map(t => t.text).join(" … ")); return; }
  const end = () => { TURNS.key = ""; TURNS.playing = false; TURNS.pos = 0; TURNS.busy = 0; playUi(); };
  const next = () => { if (id !== TURNS.id) return; if (TURNS.pos >= turns.length) return end();
    const t = turns[TURNS.pos], v = voiceFor(t.who, pool), go = () => { if (id === TURNS.id){ TURNS.pos++; next(); } };
    if (native){ const ms = speechMs(t.text, v.rate); native.speakWith(t.text, v.name, v.rate); TURNS.busy = Date.now() + ms; TURNS.timer = setTimeout(go, ms); return; }
    const u = new SpeechSynthesisUtterance(t.text), de = speechSynthesis.getVoices().filter(x => /^de/i.test(x.lang)); u.lang = "de-DE"; u.rate = v.rate;
    if (de.length) u.voice = de[(pool.indexOf(v.name) + 1) % de.length]; u.pitch = t.who[0] === "m" ? 0.7 : t.who === "f2" ? 1.35 : 1; u.onend = go; speechSynthesis.speak(u); };
  next(); playUi(); }
function pauseTurns(){ if (!TURNS.key) return; TURNS.id++; clearTimeout(TURNS.timer); hush(); TURNS.playing = false; playUi(); }
function playToggle(key, make){ if (TURNS.key === key && TURNS.playing) return pauseTurns();
  if (TURNS.key === key && TURNS.list) return playTurns(key, TURNS.list, TURNS.pos);
  playTurns(key, make()); }
function playBtn(key, label, make, cls){ const on = TURNS.key === key;
  return `<button class="btn ${cls || "gold"}" data-play="${key}" data-label="${label}" onclick="playToggle('${key}', ${make})">${on && TURNS.playing ? "⏸ Pause" : on ? "▶ Weiter" : label}</button>
    <button class="btn ghost small" data-replay="${key}" ${on ? "" : "hidden"} onclick="playTurns('${key}', (${make})())" aria-label="Start again">↺</button>`; }
function playUi(){ document.querySelectorAll("[data-play]").forEach(b => { const on = TURNS.key === b.dataset.play;
    b.textContent = on && TURNS.playing ? "⏸ Pause" : on ? "▶ Weiter" : b.dataset.label; });
  document.querySelectorAll("[data-replay]").forEach(b => b.hidden = TURNS.key !== b.dataset.replay); }
function speakTurns(turns){ playTurns("say", turns); }
document.addEventListener("visibilitychange", () => { if (document.hidden) stopTurns(); });   // app closed or phone locked: stop talking
// "A – B – A" (exam listening texts): sp = one tag per turn, e.g. ["f1","m1","f1"] (default: a woman and a man take turns)
const dashTurns = (s, sp) => s.split(/ – /).map((text, i) => ({text, who: sp ? sp[i % sp.length] : ["f1", "m1"][i % 2]}));
// one speaker: sentence by sentence, so Pause and Weiter work
const sentTurns = s => (s.match(/[^.!?]+[.!?]+[“”"]?\s*|[^.!?]+$/g) || [s]).map(text => ({text: text.trim(), who: "n"})).filter(t => t.text);
// "Name: text" lines (conversation stories): women and men by name, one voice per person
const NAMES_F = /^(Frau|Lena|Amira|Sara|Maria|Jana|Leyla|Sophie|Claudia|Elif|Sabine|Leonie|Anna|Julia|Lisa|Laura|Emma|Mia|Nina|Eva|Hanna|Sandra|Petra|Aylin|Fatma)\b|(in|innen)$/;
const NAMES_M = /^(Dr\. |(Herr|Murat|Tom|Ali|Jonas|Karim|Kofi|Daniel|Ben|Markus|Jan|Frank|Max|Paul|Lukas|Felix|Peter|Thomas|Stefan|Ahmed|Omar|Kellner|Kunde|Hausmeister|Verkäufer|Lehrer|Arzt|Chef)\b)/;
const NAMES_N = /^(Durchsage|Thema der Woche|Anzeige|Person|Situation|Tipp|Alle)\b/;
function nameTurns(lines){ const tag = {}, n = {f: 0, m: 0}; let alt = 0;
  return lines.map(l => { const m = l.match(/^([^:]{1,20}):\s/); if (!m) return {text: l, who: "n"};
    const name = m[1].replace(/,.*$/, "").trim();
    if (!(name in tag)){ const g = NAMES_N.test(name) ? "n" : NAMES_F.test(name) ? "f" : NAMES_M.test(name) ? "m" : ["f", "m"][alt++ % 2];
      tag[name] = g === "n" ? "n" : g + (++n[g]); }
    return {text: l, who: tag[name]}; }); }
window.onTtsError = msg => toast(msg || "German voice not available on this phone");

/* ---------- choosing the German voice (needs app 1.3.0: AndroidApp.ttsVoices / speakWith) ----------
   Android does not say whether a voice is male or female, so the person listens (▶) and picks. */
let VOICES = null, VOICE_TRIES = 0;
const VOICE_SAMPLE = "Guten Tag! Ich heiße Max. Ich spreche Deutsch.";
function voiceList(){ if (!(native && native.ttsVoices)) return null;
  try { const v = JSON.parse(native.ttsVoices() || "[]"); return v.length ? v : null; } catch (e) { return null; } }
function voiceLabel(){ if (!S().voice) return "Phone default";
  const v = VOICES || voiceList() || [], i = v.findIndex(x => x.name === S().voice); return i >= 0 ? "Voice " + (i + 1) : "Chosen voice"; }
function voiceSheet(){
  if (!(native && native.ttsVoices)) { openSheet(`<h3>🗣️ Voice</h3><p class="sub">${native ? "Update the app (version 1.3.0 or newer) to choose a voice. Settings → About → Check for updates." : "Choosing a voice works in the Android app."}</p>`); return; }
  VOICES = voiceList();
  if (!VOICES){ openSheet(`<h3>🗣️ Voice</h3><p class="sub">Loading the German voices on your phone…</p>`);
    if (VOICE_TRIES++ < 12) setTimeout(() => { if ($(".sheet")) voiceSheet(); }, 450);
    else $(".sheet .sub").textContent = "No German voices found. Install one in your phone's Settings → Text-to-speech, then try again.";
    return; }
  VOICE_TRIES = 0;
  const row = (name, label, sub) => { const on = (S().voice || "") === name;
    return `<div class="item voiceRow ${on ? "on" : ""}"><button class="spk" onclick="voiceTry('${esc(name)}')" aria-label="Listen to ${esc(label)}">▶</button>
      <div class="grow" style="cursor:pointer" onclick="voicePick('${esc(name)}')"><div class="t">${esc(label)}${on ? " ✓" : ""}</div><div class="d">${sub}</div></div>
      <button class="btn small ${on ? "" : "ghost"}" onclick="voicePick('${esc(name)}')">${on ? "Chosen" : "Use"}</button></div>`; };
  openSheet(`<h3>🗣️ Choose a voice</h3><p class="sub">Tap ▶ to listen. Android doesn't say which voices are male or female, so pick the one that sounds clearest to you.</p>
    <div class="list" style="margin-top:10px">${row("", "Phone default", "The voice your phone normally uses")}
    ${VOICES.map((v, i) => row(v.name, "Voice " + (i + 1), `${v.local ? "Works offline" : "Needs internet"} · <span style="opacity:.7">${esc(v.name)}</span>`)).join("")}</div>
    <button class="btn ghost full" style="margin-top:12px" onclick="manVoiceSheet()">♂ Man's voice in conversations: ${manVoiceLabel()} ›</button>
    ${native.ttsSettings ? `<button class="btn ghost full" style="margin-top:12px" onclick="native.ttsSettings()">More voices: phone text-to-speech settings ›</button>` : ""}`); }
function manVoiceLabel(){ const pool = voicePool(), m = manVoice(pool), i = (VOICES || []).findIndex(x => x.name === m);
  return m ? (S().voiceM ? "" : "auto · ") + "Voice " + (i + 1) : "not chosen"; }
const MAN_SAMPLE = "Hallo, ich bin Murat. Ich komme aus Berlin.";
function manVoiceSheet(){ VOICES = voiceList(); if (!VOICES) return voiceSheet();
  const row = (v, i) => { const on = S().voiceM === v.name;
    return `<div class="item voiceRow ${on ? "on" : ""}"><button class="spk" onclick="native.speakWith(MAN_SAMPLE, '${esc(v.name)}', +S().rate || 0.9)" aria-label="Listen to voice ${i + 1}">▶</button>
      <div class="grow" style="cursor:pointer" onclick="manVoicePick('${esc(v.name)}')"><div class="t">Voice ${i + 1}${on ? " ✓" : ""}</div><div class="d">${v.local ? "Works offline" : "Needs internet"} · <span style="opacity:.7">${esc(v.name)}</span></div></div>
      <button class="btn small ${on ? "" : "ghost"}" onclick="manVoicePick('${esc(v.name)}')">${on ? "Chosen" : "Man"}</button></div>`; };
  openSheet(`<h3>♂ Man's voice</h3><p class="sub">In listening texts and conversations, men speak with this voice and women with your main voice. Tap ▶ and choose the voice that sounds like a man.</p>
    <div class="list" style="margin-top:10px">${VOICES.map(row).join("")}</div>
    ${VOICES.length < 2 ? `<p class="sub" style="margin-top:10px">Your phone has only one German voice. Men will speak more slowly so you can tell them apart. More voices: phone text-to-speech settings.</p>` : ""}
    ${S().voiceM ? `<button class="btn ghost full" style="margin-top:10px" onclick="manVoicePick('')">Choose automatically</button>` : ""}
    ${native.ttsSettings ? `<button class="btn ghost full" style="margin-top:8px" onclick="native.ttsSettings()">More voices: phone text-to-speech settings ›</button>` : ""}`); }
function manVoicePick(name){ S().voiceM = name; save(); if (name) native.speakWith(MAN_SAMPLE, name, +S().rate || 0.9); manVoiceSheet(); }
function voiceTry(name){ native.speakWith(VOICE_SAMPLE, name, +S().rate || 0.9); }
function voicePick(name){ S().voice = name; save(); voiceTry(name); voiceSheet(); if (cur().s === "settings") render(); }
