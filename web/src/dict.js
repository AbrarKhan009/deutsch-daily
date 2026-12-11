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
  if (isLearned(id)){ delete ST.learned[id]; addXP(-XP.word); save(); btn.className = "btn gold full"; btn.textContent = "Mark as learned"; toast("Moved back to new words"); return; }
  ST.learned[id] = Date.now(); addXP(XP.word); markDay(); save(); SFX.pop();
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
function speakDe(text){ stopTurns();
  if (native && native.speakWith){ native.speakWith(text, S().voice || "", +S().rate || 0.9); return; }
  if (native && native.speak){ native.speak(text); return; }
  if (window.speechSynthesis && window.SpeechSynthesisUtterance){ const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = +S().rate || .9;
    speechSynthesis.cancel(); speechSynthesis.speak(u); return; }
  toast(native ? "Update the app to hear words" : "Speech isn't available here"); }
/* ---------- conversations: each person gets their own voice ----------
   turns = [{text, who}] (who = 0, 1, 2 … one number per person). In the app every person gets a different German voice of
   the phone (if it has several); with only one voice the speed differs. The app (1.3.0) can't tell us when a sentence is
   finished, so the next one starts after an estimated time. */
let TURNS = {id: 0, timer: null};
function stopTurns(){ TURNS.id++; clearTimeout(TURNS.timer); }
const speechMs = (t, rate) => Math.round(t.length * 78 / rate) + 650;
function turnVoices(n){ const rate = +S().rate || 0.9, list = VOICES || (VOICES = voiceList()) || [];
  const local = list.filter(v => v.local), pool = (local.length >= 2 ? local : list).map(v => v.name);
  const mine = S().voice && pool.includes(S().voice) ? S().voice : (pool[0] || S().voice || "");
  const order = [mine, ...pool.filter(v => v !== mine)];
  const speed = [1, 1.12, 0.9, 1.06];
  return Array.from({length: n}, (_, k) => order.length > 1 ? {name: order[k % order.length], rate: rate * speed[Math.floor(k / order.length) % 4]}
                                                            : {name: order[0] || "", rate: rate * speed[k % 4]}); }
function speakTurns(turns){ stopTurns(); const id = TURNS.id, n = Math.max(...turns.map(t => t.who)) + 1, rate = +S().rate || 0.9;
  if (native && native.speakWith){ const vs = turnVoices(n); let i = 0;
    const next = () => { if (id !== TURNS.id || i >= turns.length) return; const t = turns[i++], v = vs[t.who];
      native.speakWith(t.text, v.name, v.rate); TURNS.timer = setTimeout(next, speechMs(t.text, v.rate)); };
    next(); return; }
  if (!native && window.speechSynthesis && window.SpeechSynthesisUtterance){ speechSynthesis.cancel();
    const de = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang));
    turns.forEach(t => { const u = new SpeechSynthesisUtterance(t.text); u.lang = "de-DE"; u.rate = rate;
      if (de.length) u.voice = de[t.who % de.length]; u.pitch = [1, 1.45, 0.75, 1.2][t.who % 4]; speechSynthesis.speak(u); });
    return; }
  speakDe(turns.map(t => t.text).join(" … ")); }
// "A – B – A" (exam listening texts): the speakers take turns
const dashTurns = s => s.split(/ – /).map((text, i) => ({text, who: i % 2}));
// "Name: text" lines (conversation stories): one voice per name
function nameTurns(lines){ const names = [];
  return lines.map(l => { const m = l.match(/^([^:]{1,20}):\s/); const who = m ? (names.includes(m[1]) ? names.indexOf(m[1]) : names.push(m[1]) - 1) : 0; return {text: l, who}; }); }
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
    ${native.ttsSettings ? `<button class="btn ghost full" style="margin-top:12px" onclick="native.ttsSettings()">More voices: phone text-to-speech settings ›</button>` : ""}`); }
function voiceTry(name){ native.speakWith(VOICE_SAMPLE, name, +S().rate || 0.9); }
function voicePick(name){ S().voice = name; save(); voiceTry(name); voiceSheet(); if (cur().s === "settings") render(); }
