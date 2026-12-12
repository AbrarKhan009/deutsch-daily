// Deutsch Daily — app logic
"use strict";
const APP = {name:"Deutsch Daily", contentVersion: CONTENT_VERSION, contentDate: CONTENT_DATE,
  email:"engr.abrar096@gmail.com", feedbackTo:"engrabrar1990@gmail.com",
  dev:"Muhammad Abrar Khan", linkedin:"https://www.linkedin.com/in/abrar-khan-35b456b0",
  github:"https://github.com/AbrarKhan009/deutsch-daily"};
const WEB3FORMS_KEY = "8377995b-2048-462f-be21-3fd451de001d";
const GOATCOUNTER = "deutschdaily";  // deutschdaily.goatcounter.com
const native = window.AndroidApp || null;

/* ---------- storage ---------- */
const KEY = "dd_state_v1";
const DEFAULTS = {settings:{sound:true, volume:"medium", vibrate:true, daily:10, qlen:10, colors:true,
  theme:"light", text:"medium", stats:true, timer:true, timerSecs:30, soundPack:"classic", lbShow:false, examLv:"A1", picSkip:true, voice:"", rate:0.9, wotdLv:"A1", myLv:"A1", hWotd:false, hTip:false, hExam:false, remOn:false, remH:19}, learned:{}, bookmarks:{}, saved:[], wrong:[],
  quiz:{taken:0, pctSum:0}, days:[], today:null, flags:{}, xp:{days:{}}, read:{}, exam:{}, exText:{}, picOk:{}, storyWords:{}, tricks:{}, spent:{}, freezes:{}, lsDone:{}, paid:{}, srs:{}};
let ST;
function load(){ try{ ST = JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ ST = {}; }
  // home screen cards (v36): off for new learners, on for people who already used the app (they had them before)
  if (ST.settings) for (const k of HOME_CARDS) if (ST.settings[k] === undefined) ST.settings[k] = true;
  for (const k in DEFAULTS) if (ST[k] === undefined) ST[k] = JSON.parse(JSON.stringify(DEFAULTS[k]));
  for (const k in DEFAULTS.settings) if (ST.settings[k] === undefined) ST.settings[k] = DEFAULTS.settings[k]; }
// Another account signs in on this phone: start with empty progress (only the settings stay), then that account's online progress is added.
function freshProgress(){ const keep = ST.settings, welcomed = ST.flags && ST.flags.welcomed; ST = {settings: keep};
  for (const k in DEFAULTS) if (ST[k] === undefined) ST[k] = JSON.parse(JSON.stringify(DEFAULTS[k]));
  Object.assign(ST.flags, {xpLv: Date.now(), bg40: 1}, welcomed ? {welcomed} : {}); ST.xp.base = 0; ST.settings.lbShow = false;
  try{ localStorage.setItem(KEY, JSON.stringify(ST)); }catch(e){} }
function migrate(){ if (ST.settings.soundPack === "bubbly") ST.settings.soundPack = "gameshow";
  if (!ST.flags.xpLv) ST.flags.xpLv = Date.now();
  // Points for progress made before the leaderboard existed: 10 per learned word, about 40 per finished quiz
  if (ST.xp.base == null){ ST.xp.base = learnedCount() * 10 + (ST.quiz.taken || 0) * 40; save(); } }
/* ---------- points (XP) for the leaderboard ---------- */
const XP = {word: 10, correct: 10, quiz: 20, perfect: 30};
// learning a word: harder levels give more points (A1 10, A2 15, B1 20). Words learned before this rule came (ST.flags.xpLv) were worth 10.
const WORD_XP = {A1: 10, A2: 15, B1: 20};
const wordXP = id => ST.learned[id] && ST.learned[id] < (ST.flags.xpLv || 0) ? XP.word : (WORD_XP[(W[id] || {}).lvl] || XP.word);
function addXP(n){ const d = todayStr(); ST.xp.days[d] = (ST.xp.days[d] || 0) + n; }
const xpTotal = () => Math.max(0, (ST.xp.base || 0) + Object.values(ST.xp.days).reduce((a, b) => a + b, 0) - spentTotal());
function weekStart(){ const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7);   // Monday of this week
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
// All answers right: 5 questions = 100 points, 10 = 200, 20 = 300 (lengths in between are scaled); fewer right = that share
const quizFull = n => n <= 5 ? 20 * n : n <= 10 ? 100 + 20 * (n - 5) : n <= 20 ? 200 + 10 * (n - 10) : 300;
// The question timer changes the points: no timer = fewer points, a shorter time per question = more points (30 s is the normal amount)
const TIME_MULT = {0: 0.6, 30: 1, 20: 1.2, 15: 1.4, 10: 1.7, 5: 2};
const quizMult = secs => TIME_MULT[secs] || 1;
const quizSecs = () => S().timer ? timeLimit() : 0;
const quizShare = right => Math.round(quizFull(QZ.qs.length) * quizMult(QZ.secs == null ? quizSecs() : QZ.secs) * right / QZ.qs.length);
function timePtsNote(){ const n = +S().qlen || 10, row = s => `<span class="${quizSecs() === s ? "on" : ""}">${s ? s + " s" : "No timer"} <b>${Math.round(quizFull(n) * quizMult(s))}</b></span>`;
  return `<div class="tpNote"><div class="sub">Points for a ${n}-question quiz with all answers right. Less time per question = more points:</div><div class="tpRow">${[5, 10, 15, 20, 30, 0].map(row).join("")}</div></div>`; }
const quizXP = () => quizShare(QZ.score);
const xpWeek = () => { const w = weekStart(); return Math.max(0, Object.entries(ST.xp.days).filter(([d]) => d >= w).reduce((a, [, n]) => a + n, 0)); };
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(ST)); }catch(e){} if (typeof cloudDirty === "function") cloudDirty(); if (typeof remSync === "function") remSync(); }
const S = () => ST.settings;
const todayStr = () => { const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// a text as a JavaScript string inside onclick="…": quotes and backslashes can't break out (use instead of '${esc(x)}')
const jsq = s => esc(JSON.stringify(String(s)));
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const W = {}; WORDS.forEach(w => W[w.id] = w);
const CAT = {}; CATEGORIES.forEach(c => CAT[c.id] = c);
const GENDER = {der:"masculine", die:"feminine", das:"neuter"};
const TYPE = {n:"noun", v:"verb", a:"adjective", p:"phrase", d:"adverb", c:"linking word", q:"number / quantity", w:"small word"};
const label = w => w.type === "n" ? w.art + " " + w.de : w.de;
function gw(w){ return w.type === "n" ? `<span class="g-${w.pl === "PL" ? "pl" : w.art}"><span class="art">${w.art}</span> ${esc(w.de)}</span>` : esc(w.de); }
function relHtml(w){ if (!w.rel) return ""; const opp = w.rel.startsWith("≠"); return `<div class="wrel">${opp?"Opposite":"Similar"}: <b>${esc(w.rel.slice(1).trim())}</b></div>`; }
function senses(s){ return s.toLowerCase().replace(/\(.*?\)/g,"").split(/[,;\/]/).map(x => x.replace(/^to /,"").trim()).filter(Boolean); }
function sameMeaning(a, b){ const A = senses(a); return senses(b).some(x => A.includes(x)); }
const LESSON_TOPICS = {}; GRAMMAR_GROUPS.forEach(g => g.topics.forEach(t => { t.group = g.id; LESSON_TOPICS[t.id] = t; }));
const hasLesson = id => !!LESSONS[id];
const ICON = {
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/></svg>',
  words:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8.5h8M8 12.5h8M8 16.5h5"/></svg>',
  grammar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5.5C6.5 4 9.5 4 12 5.5v14C9.5 18 6.5 18 4 19.5zM20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0z"/></svg>',
  quiz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 3.5M12 17h.01"/></svg>',
  settings:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  linkedin:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.4H3.6V9h3.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z"/></svg>',
  github:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>'};

/* ---------- sound (Web Audio, no files) ---------- */
let AC = null, MASTER = null;
function audio(){ if (!S().sound) return null;
  try{ if (!AC){ AC = new (window.AudioContext || window.webkitAudioContext)();
      const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .2;
      MASTER = AC.createGain(); MASTER.connect(comp); comp.connect(AC.destination); }
    if (AC.state === "suspended") AC.resume();
    MASTER.gain.value = {low:.45, medium:.8, high:1.25}[S().volume] || .8; return AC; }catch(e){ return null; } }
function tone(f, t0, dur, {type="sine", vol=.5, f2=null, attack=.005}={}){
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(MASTER); o.start(t0); o.stop(t0 + dur + .02); }
function buzz(f, t, dur, vol, f2){ // filtered sawtooth+square: a clear "bzz" that phone speakers reproduce
  const o1 = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter();
  o1.type = "sawtooth"; o2.type = "square"; o1.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 1.01, t);
  if (f2){ o1.frequency.exponentialRampToValueAtTime(f2, t + dur); o2.frequency.exponentialRampToValueAtTime(f2 * 1.01, t + dur); }
  lp.type = "lowpass"; lp.frequency.value = 2200;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.setValueAtTime(vol, t + dur * .7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(MASTER); o1.start(t); o2.start(t); o1.stop(t + dur + .02); o2.stop(t + dur + .02); }
function bell(f, t, vol=.5){ tone(f, t, .55, {vol}); tone(f*2.01, t, .3, {vol:vol*.35}); tone(f*3.02, t, .15, {vol:vol*.15}); }
function mallet(f, t, vol=.45){ tone(f, t, .38, {vol}); tone(f*4, t, .07, {vol:vol*.28}); tone(f*9.8, t, .02, {vol:vol*.1}); }   // marimba-like
function noise(t, dur, vol, ftype="highpass", freq=4000){ const n = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = buf; f.type = ftype; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); src.connect(f); f.connect(g); g.connect(MASTER); src.start(t); src.stop(t + dur + .02); }
function brass(f, t, dur, vol=.25, wobble=false){ // trumpet-like: two detuned saws through an opening filter
  const o1 = AC.createOscillator(), o2 = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain();
  o1.type = o2.type = "sawtooth"; o1.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 1.006, t);
  if (wobble){ const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 6; lg.gain.value = f * .03; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency); lfo.start(t); lfo.stop(t + dur + .05); }
  lp.type = "lowpass"; lp.frequency.setValueAtTime(700, t); lp.frequency.linearRampToValueAtTime(3200, t + .06); lp.frequency.linearRampToValueAtTime(1800, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .03); g.gain.setValueAtTime(vol, t + dur * .8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .08);
  o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(MASTER); o1.start(t); o2.start(t); o1.stop(t + dur + .1); o2.stop(t + dur + .1); }
function whoosh(t, dur, vol, f1, f2){ const n = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = buf; f.type = "bandpass"; f.Q.value = 1.2;
  f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(MASTER); src.start(t); src.stop(t + dur + .02); }
function chip(f, t, dur=.09, vol=.18){ tone(f, t, dur, {type:"square", vol, attack:.002}); }                             // 8-bit
// Sound styles: every style defines the same events. All stay in a range phone speakers can play.
const SOUND_PACKS = {
  classic: {name:"Classic bells", desc:"Bright bells and a happy fanfare",
    right: t => { bell(1318.5, t, .5); bell(1760, t + .11, .55); },
    wrong: t => { buzz(330, t, .14, .32); buzz(247, t + .16, .42, .36, 196); },
    pop: (t, r) => { whoosh(t, .16, .22, 900, 4000); bell(1046.5*r, t + .08, .45); bell(1567.98*r, t + .16, .5); tone(3136*r, t + .22, .25, {vol:.07}); },
    celebrate: t => { const run = [783.99, 1046.5, 1318.5, 1567.98];
      run.forEach((f, i) => { tone(f, t + i*.09, .22, {type:"triangle", vol:.42}); tone(f*2, t + i*.09, .12, {vol:.1}); });
      [1046.5, 1318.5, 1567.98].forEach(f => { tone(f, t + .42, 1.3, {type:"triangle", vol:.26}); tone(f*1.005, t + .42, 1.3, {type:"sine", vol:.12}); });
      tone(2093, t + .42, 1.1, {type:"sine", vol:.16});
      [0, .1, .2, .32, .45, .6].forEach((d, i) => tone(2400 + i*260, t + .5 + d, .14, {vol:.09}));
      bell(2093, t + 1.25, .22); },
    done: t => { [523.25, 659.25, 783.99].forEach((f, i) => tone(f, t + i*.12, .25, {type:"triangle", vol:.38}));
      [659.25, 783.99, 1046.5].forEach(f => tone(f, t + .4, .8, {type:"triangle", vol:.22})); },
    tick: t => { tone(1500, t, .04, {type:"square", vol:.07}); tone(3000, t, .02, {vol:.04}); },
    tickUrgent: t => { tone(1046.5, t, .09, {type:"square", vol:.16}); tone(2093, t, .05, {vol:.1}); },
    timeUp: t => { buzz(440, t, .18, .3, 415); buzz(392, t + .2, .18, .3, 370); buzz(330, t + .4, .5, .34, 220); },
    soft: t => { tone(523.25, t, .4, {type:"triangle", vol:.3}); tone(440, t + .28, .6, {type:"triangle", vol:.28}); } },
  marimba: {name:"Soft marimba", desc:"Warm wooden notes, calm and gentle",
    right: t => { mallet(783.99, t, .5); mallet(1046.5, t + .12, .5); },
    wrong: t => { mallet(392, t, .45); mallet(370, t + .16, .45); tone(330, t + .16, .3, {type:"triangle", vol:.2}); },
    pop: (t, r) => { mallet(1046.5*r, t, .42); mallet(1318.5*r, t + .07, .42); mallet(1567.98*r, t + .14, .48); },
    celebrate: t => { [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => mallet(f, t + i*.11, .45));
      [1046.5, 1318.5, 1567.98].forEach(f => mallet(f, t + .8, .32)); [1046.5, 1318.5, 1567.98].forEach(f => mallet(f, t + 1.15, .38)); },
    done: t => { [659.25, 783.99, 1046.5].forEach((f, i) => mallet(f, t + i*.14, .42)); },
    tick: t => { tone(950, t, .03, {vol:.16}); },
    tickUrgent: t => { mallet(1174.7, t, .32); },
    timeUp: t => { [783.99, 659.25, 523.25, 392].forEach((f, i) => mallet(f, t + i*.15, .45)); },
    soft: t => { mallet(659.25, t, .35); mallet(523.25, t + .25, .35); } },
  arcade: {name:"Arcade 8-bit", desc:"Retro video-game coins and blips",
    right: t => { chip(987.77, t, .07, .2); chip(1318.5, t + .07, .22, .2); },
    wrong: t => { tone(523.25, t, .35, {type:"square", vol:.18, f2:196, attack:.002}); chip(196, t + .36, .12, .16); },
    pop: (t, r) => { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => chip(f*r, t + i*.035, .05, .16)); chip(1567.98*r, t + .18, .14, .14); },
    celebrate: t => { [[523.25,.1],[659.25,.1],[783.99,.1],[1046.5,.2],[783.99,.1],[1046.5,.55]].reduce((d, [f, l]) => { chip(f, t + d, l, .18); chip(f*2, t + d, l*.6, .05); return d + l + .02; }, 0);
      [1046.5, 1318.5, 1567.98].forEach(f => chip(f, t + 1.3, .5, .09)); },
    done: t => { [659.25, 783.99, 1046.5].forEach((f, i) => chip(f, t + i*.1, .1, .17)); chip(1318.5, t + .32, .3, .15); },
    tick: t => { chip(1760, t, .025, .06); },
    tickUrgent: t => { chip(1046.5, t, .06, .15); chip(2093, t + .06, .04, .08); },
    timeUp: t => { [523.25, 493.88, 466.16, 440].forEach((f, i) => chip(f, t + i*.17, .15, .18)); tone(440, t + .7, .5, {type:"square", vol:.16, f2:220, attack:.002}); },
    soft: t => { chip(659.25, t, .15, .14); chip(523.25, t + .18, .3, .14); } },
  gameshow: {name:"Game show", desc:"Big wins, buzzers, drumroll and fanfare",
    right: t => { bell(1567.98, t, .5); bell(2093, t + .09, .5); bell(2637, t + .18, .45); tone(1500, t + .05, .25, {vol:.08, f2:3200}); noise(t + .18, .35, .1, "highpass", 7000); },
    wrong: t => { buzz(233, t, .55, .38); buzz(311, t, .55, .16); },
    pop: (t, r) => { noise(t, .05, .3, "highpass", 6000); bell(2637*r, t + .03, .4); bell(3136*r, t + .1, .42); noise(t + .1, .35, .12, "highpass", 8000); tone(1975.5*r, t + .2, .3, {vol:.12}); },
    celebrate: t => { for (let i = 0; i < 18; i++) noise(t + i*.045, .04, .12 + i*.02, "bandpass", 1800);     // drumroll
      noise(t + .82, 1.3, .32, "highpass", 5000);                                                              // cymbal crash
      [[392,.12],[523.25,.12],[659.25,.12]].forEach(([f, d], i) => brass(f, t + .82 + i*.13, d, .3));
      [523.25, 659.25, 783.99, 1046.5].forEach(f => brass(f, t + 1.22, 1.0, .2)); bell(2093, t + 1.25, .25); },
    done: t => { noise(t, .5, .1, "bandpass", 1800); brass(523.25, t + .2, .14, .3); [659.25, 783.99, 1046.5].forEach(f => brass(f, t + .38, .7, .2)); },
    tick: t => { noise(t, .02, .25, "highpass", 3000); },
    tickUrgent: t => { noise(t, .03, .35, "highpass", 2500); tone(1396.9, t, .06, {vol:.25}); },
    timeUp: t => { [[392,.28],[369.99,.28],[349.23,.28],[329.63,.9]].reduce((d, [f, l], i) => { brass(f, t + d, l, .32, i === 3); return d + l + .04; }, 0); },
    soft: t => { brass(392, t, .25, .22); brass(329.63, t + .3, .5, .22); } }
};
const SFX = {};
["right","wrong","pop","celebrate","done","tick","tickUrgent","timeUp","soft"].forEach(k => SFX[k] = () => {
  if ((k === "wrong" || k === "timeUp") && S().vibrate && navigator.vibrate) try{ navigator.vibrate(k === "wrong" ? [70, 40, 120] : [120, 60, 120]); }catch(e){}
  if (!audio()) return;
  const pack = SOUND_PACKS[S().soundPack] || SOUND_PACKS.classic;
  let r = 1;
  if (k === "pop"){ const now = Date.now(); COMBO.n = now - COMBO.at < 10000 ? Math.min(COMBO.n + 1, 6) : 0; COMBO.at = now; r = Math.pow(2, [0, 2, 4, 5, 7, 9, 12][COMBO.n] / 12); }
  const play = () => { try{ (pack[k] || SOUND_PACKS.classic[k])(AC.currentTime + .02, r); }catch(e){} };
  if (AC.state !== "running" && AC.resume) AC.resume().then(play, play); else play(); });
// Phones start the audio output only after a touch, and that takes a moment. Start it on the very first touch (before the
// tap's click runs), so the first sound of a session is not lost.
function unlockAudio(){ if (AC && AC.state === "running") return; const a = audio(); if (!a) return;
  try{ const s = a.createBufferSource(); s.buffer = a.createBuffer(1, 1, 22050); s.connect(a.destination); s.start(0); }catch(e){} }
["pointerdown", "touchstart", "keydown"].forEach(ev => document.addEventListener(ev, unlockAudio, {capture: true, passive: true}));
const COMBO = {n: 0, at: 0};
function previewPack(id){ const play = k => { if (!audio()) return; try{ (SOUND_PACKS[id] || SOUND_PACKS.classic)[k](AC.currentTime, 1); }catch(e){} };
  play("right"); setTimeout(() => play("wrong"), 750); setTimeout(() => play("done"), 1700); }
const curPack = () => SOUND_PACKS[S().soundPack] || SOUND_PACKS.classic;
function packList(){ return Object.entries(SOUND_PACKS).map(([id, p]) => `<div class="pack ${(S().soundPack || "classic") === id ? "on" : ""}" onclick="pickPack('${id}')">
    <span class="radio"></span><div class="grow"><b>${p.name}</b><span>${p.desc}</span></div>
    <button class="play" onclick="event.stopPropagation();previewPack('${id}')" aria-label="Preview">▶</button></div>`).join(""); }
function packSheet(){ openSheet(`<h3>Sound style</h3><p class="sub" style="margin:2px 0 0">Tap a style to choose it. Tap ▶ to hear correct, wrong and complete.</p>
  <div class="packs" id="packs">${packList()}</div><button class="btn full" style="margin-top:14px" onclick="closeSheet()">Done</button>`); }
function pickPack(id){ S().soundPack = id; save(); SFX.right(); const l = $("#packs"); if (l) l.innerHTML = packList(); if (cur().s === "settings") render(); }

/* ---------- confetti ---------- */
function confetti(){ const c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c);
  const x = c.getContext("2d"), dpr = window.devicePixelRatio || 1; c.width = innerWidth*dpr; c.height = innerHeight*dpr; x.scale(dpr, dpr);
  const cols = ["#F2B705","#2563EB","#DC2F45","#14955A","#1C2132","#FFD84D"];
  const P = Array.from({length:140}, () => ({x:innerWidth/2 + (Math.random()-.5)*80, y:innerHeight*.35, vx:(Math.random()-.5)*13, vy:-Math.random()*13-4,
    s:5+Math.random()*6, r:Math.random()*6, vr:(Math.random()-.5)*.4, c:cols[Math.floor(Math.random()*cols.length)]}));
  const t0 = performance.now();
  (function f(now){ const el = now - t0; x.clearRect(0,0,innerWidth,innerHeight);
    P.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = Math.max(0, 1 - el/2400); x.fillStyle = p.c; x.fillRect(-p.s/2, -p.s/4, p.s, p.s/2); x.restore(); });
    if (el < 2400) requestAnimationFrame(f); else c.remove(); })(t0); }

/* ---------- toast / sheet ---------- */
function toast(msg){ let t = $(".toast"); if (!t){ t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2000); }
let sheetOpen = false;
function openSheet(html){ closeSheet(true);
  const s = document.createElement("div"); s.className = "scrim"; s.onclick = () => closeSheet();
  const sh = document.createElement("div"); sh.className = "sheet"; sh.innerHTML = '<div class="grab"></div>' + html;
  document.body.append(s, sh); requestAnimationFrame(() => { s.classList.add("show"); sh.classList.add("show"); }); sheetOpen = true; return sh; }
function closeSheet(now){ const s = $(".scrim"), sh = $(".sheet"); sheetOpen = false; if (!sh) return;
  if (now){ s && s.remove(); sh.remove(); return; }
  s && s.classList.remove("show"); sh.classList.remove("show"); setTimeout(() => { s && s.remove(); sh.remove(); }, 250); }

/* ---------- theme ---------- */
function systemDark(){ if (window.__systemDark !== undefined) return !!window.__systemDark; return matchMedia && matchMedia("(prefers-color-scheme: dark)").matches; }
function applyTheme(){ const t = S().theme; const dark = t === "dark" || (t === "system" && systemDark());
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.classList.remove("ts-small","ts-large"); if (S().text !== "medium") document.documentElement.classList.add("ts-" + S().text);
  document.documentElement.classList.toggle("nocolor", !S().colors);
  if (native && native.setDark) try{ native.setDark(dark); }catch(e){} }
window.setSystemDark = d => { window.__systemDark = !!d; applyTheme(); };

/* ---------- analytics (anonymous) ---------- */
function track(path){ if (!S().stats || !GOATCOUNTER || !native) return;
  try{ new Image().src = `https://${GOATCOUNTER}.goatcounter.com/count?p=${encodeURIComponent(path)}&t=${encodeURIComponent(path)}&rnd=${Math.random().toString(36).slice(2)}`; }catch(e){} }
function trackStart(){ const f = ST.flags, d = todayStr();
  if (!f.installed){ f.installed = 1; track("/android/install"); }
  if (f.openDay !== d){ f.openDay = d; track("/android/daily-open"); }
  if (f.contentSeen !== APP.contentVersion){ f.contentSeen = APP.contentVersion; track("/android/content-v" + APP.contentVersion); }
  save(); }

/* ---------- progress ---------- */
function markDay(){ const d = todayStr(); noteLearnTime(); if (!ST.days.includes(d)){ ST.days.push(d); if (ST.days.length > 400) ST.days = ST.days.slice(-400); save(); checkStreakBonus(); } }
// Every full week of the streak (7, 14, 21 … days in a row) gives a bonus, once per day
const STREAK_BONUS = 1000;
function checkStreakBonus(){ const s = streak(), d = todayStr(); ST.bonus = ST.bonus || {};
  if (s > 0 && s % 7 === 0 && ST.days.includes(d) && !ST.bonus[d]){ ST.bonus[d] = s; addXP(STREAK_BONUS); save(); setTimeout(() => streakBonusSheet(s), 900); } }
function bestStreak(){ const ds = [...new Set(ST.days)].sort(); let best = 0, run = 0, prev = null;
  for (const k of ds){ const t = new Date(k + "T12:00:00"); run = prev && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1; prev = t; best = Math.max(best, run); }
  return Math.max(best, streak()); }
const dayKey = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
function streakSheet(){ const s = streak(), today = ST.days.includes(todayStr()), set = new Set(ST.days);
  const inWeek = s % 7 === 0 && s > 0 && today ? 7 : s % 7, left = 7 - inWeek;
  const dots = Array.from({length: 7}, (_, i) => `<span class="skDot ${i < inWeek ? "on" : ""}">${i === 6 ? "🎁" : i + 1}</span>`).join("");
  const cells = Array.from({length: 28}, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 27 + i); const k = dayKey(d);
    return `<span class="skDay ${set.has(k) ? "on" : ""} ${k === todayStr() ? "today" : ""}" title="${k}">${set.has(k) ? (ST.freezes && ST.freezes[k] ? "❄️" : "🔥") : d.getDate()}</span>`; }).join("");
  const bonuses = Object.keys(ST.bonus || {}).length;
  openSheet(`<div class="skTop"><div class="skFire">🔥</div><div><div class="skNum">${s} day${s === 1 ? "" : "s"}</div><div class="sub">${s ? "in a row — keep it going!" : "Start your streak today"}</div></div></div>
    <div class="card skCard"><div style="font-weight:800">${inWeek === 7 ? "🎉 Week complete! +" + STREAK_BONUS + " bonus points" : `${left} more day${left === 1 ? "" : "s"} to a +${STREAK_BONUS} points bonus`}</div>
      <div class="skDots">${dots}</div><div class="sub" style="font-size:.8rem">Every 7 days in a row (day 7, 14, 21 …) gives +${STREAK_BONUS} points.</div></div>
    ${today ? "" : `<div class="tip" style="margin:10px 0 0"><b>Keep your streak!</b>Open the app and learn something today, or your streak starts again at 0.</div>`}
    <div class="skCal">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = new Date(); d.setDate(d.getDate() - 27 + i); return `<b>${["Su","Mo","Tu","We","Th","Fr","Sa"][d.getDay()]}</b>`; }).join("")}${cells}</div>
    <div class="stats" style="margin-top:12px"><div class="stat"><b>${bestStreak()}</b><span>Best streak</span></div><div class="stat"><b>${bonuses}</b><span>Week bonuses</span></div></div>
    <button class="btn full" style="margin-top:12px" onclick="closeSheet();startQuiz('mixed')">Practise now</button>`); }
function streakBonusSheet(s){ SFX.celebrate(); confetti();
  openSheet(`<div style="text-align:center"><div style="font-size:3.4rem">🔥🎁</div><h3>${s}-day streak!</h3>
    <p class="sub">You learned ${s} days in a row. Here is your bonus:</p><div class="skBonus">+${STREAK_BONUS} points</div>
    <button class="btn full" style="margin-top:14px" onclick="closeSheet()">Great!</button></div>`); }
function streak(){ const set = new Set(ST.days); let n = 0; const d = new Date();
  if (!set.has(todayStr())) d.setDate(d.getDate() - 1);
  for (;;){ const k = d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); if (set.has(k)){ n++; d.setDate(d.getDate()-1); } else break; }
  return n; }
const isLearned = id => !!ST.learned[id];
const learnedCount = () => Object.keys(ST.learned).filter(id => W[id]).length;
function todayWords(){ const d = todayStr();
  if (!ST.today || ST.today.date !== d || ST.today.n !== S().daily){
    // the learner's level first, then the harder ones, the easier ones last (level A1: A1, A2, B1 as before)
    const lvl = {A1:0, A2:1, B1:2}, me = lvl[S().myLv] || 0, rank = w => lvl[w.lvl] >= me ? lvl[w.lvl] - me : 3 + me - lvl[w.lvl];
    const pool = shuffle(WORDS.filter(w => !isLearned(w.id))).sort((a,b) => rank(a) - rank(b));
    ST.today = {date:d, n:S().daily, ids:pool.slice(0, S().daily).map(w => w.id)}; save(); }
  return ST.today.ids.filter(id => W[id]); }
function catProgress(c){ const n = c.words.filter(isLearned).length; return {n, t:c.words.length, p:Math.round(n*100/c.words.length)}; }

/* ---------- router ---------- */
let STACK = [{s:"home", tab:"learn"}];
const cur = () => STACK[STACK.length - 1];
// Each screen remembers how far down it was scrolled, and each bottom-nav section keeps its own screens,
// so Back and switching sections bring you to the same place you left.
const NAV_KEEP = {};
function go(s, p={}){ cur().y = window.scrollY; STACK.push(Object.assign({s}, p)); render(true); }
function restoreView(){ const y = cur().y || 0; render(); window.scrollTo(0, y); setTimeout(() => window.scrollTo(0, y), 80); }
function back(){ if (STACK.length > 1){ STACK.pop(); restoreView(); return true; } return false; }
function navTo(root){ const from = section(), to = root === "quizhub" ? "quiz" : root;
  cur().y = window.scrollY;
  if (from !== to){ NAV_KEEP[from] = STACK.filter(x => x.s !== "quiz" && x.s !== "result");   // a running quiz is not kept
    const saved = NAV_KEEP[to]; if (saved && saved.length){ STACK = saved.slice(); if (section() === to){ restoreView(); return; } } }   // a copy: screens opened later must not change the saved list
  STACK = root === "home" ? [{s:"home", tab:"learn"}] : [{s:"home", tab:"learn"}, {s:root}]; render(true); }   // tapping the open section again goes to its start
window.appBack = function(){
  if (sheetOpen){ closeSheet(); return true; }
  if (cur().s === "quiz"){ quitQuiz(); return true; }
  if (back()) return true;
  if (cur().s === "home" && cur().tab !== "learn"){ cur().tab = "learn"; render(); return true; }
  return false; };
function section(){ for (let i = STACK.length - 1; i >= 0; i--){ const s = STACK[i].s;
    if (["words","category","today","learned","bookmarks"].includes(s)) return "words";
    if (["grammar","group","lesson","tricks","tgroup","trick"].includes(s)) return "grammar";
    if (s === "quizhub") return "quiz"; if (s === "settings" || s === "admin") return "settings"; }
  return cur().tab === "quiz" ? "quiz" : "home"; }

function render(scrollTop){ const c = cur(); const app = $("#app");
  const R = {welcome:vWelcome, lvtest:vLvTest, badges:vBadges, tricks:vTricks, tgroup:vTGroup, trick:vTrick, admin:vAdmin, leaderboard:vLeaderboard, dict:vDict, reading:vReading, story:vStory, exam:vExam, exset:vExSet, exwrite:vExWrite, exspeak:vExSpeak, home:vHome, words:vWords, bookmarks:vBookmarks, category:vCategory, today:vToday, learned:vLearned, grammar:vGrammar, group:vGroup,
    lesson:vLesson, quizhub:vQuizHub, settings:vSettings, quiz:vQuiz, result:vResult}[c.s];
  app.innerHTML = R(c);
  const noNav = c.s === "quiz" || c.s === "result" || c.s === "welcome" || c.s === "lvtest";
  app.classList.toggle("noNav", noNav);
  let nav = $(".nav"); if (!nav){ nav = document.createElement("nav"); nav.className = "nav"; document.body.appendChild(nav); }
  nav.classList.toggle("hide", noNav);
  const sec = section();
  nav.innerHTML = [["home","Home"],["words","Words"],["grammar","Grammar"],["quiz","Quiz"],["settings","Settings"]].map(([k,l]) =>
    `<button class="${sec===k?"on":""}" onclick="navTo('${k==="quiz"?"quizhub":k}')"><span class="pill">${ICON[k]}</span>${l}</button>`).join("");
  document.documentElement.style.setProperty("--navH", noNav ? "0px" : nav.offsetHeight + "px");   // bottom buttons (Start quiz) sit above the menu, never on top of it
  if (scrollTop) window.scrollTo(0, 0);
  if (c.s !== "exset" && c.s !== "story") stopTurns(); else if (TURNS.key && !TURNS.key.endsWith("-" + c.id) && !TURNS.key.includes("-" + c.id + "-")) stopTurns();   // left the text: stop the voice (before a quiz question speaks its word)
  if (c.s === "quiz"){ startTimer(); picAutoSay(); if (QZ.qs[QZ.i].kind === "build") bDraw(); } else { stopTimer(); flushUpdates(); }
  if (FUN_SCREENS.includes(c.s)) setTimeout(funCheck, 350);   // levels, badges, goals: only on calm screens, never mid-task   // leaving the screen stops a conversation
  if (c.s === "trick") tSwipe();
  if (c.after){ const f = c.after; c.after = null; f(); } }
const header = (title, sub) => `<div class="top"><div class="hdr"><button class="iconBtn" onclick="appBack()" aria-label="Back">${ICON.back}</button><h2>${esc(title)}</h2></div>${sub?`<div class="sub" style="padding-left:48px">${sub}</div>`:""}</div>`;

/* ---------- HOME ---------- */
function greeting(){ const h = new Date().getHours(), n = ST.profile && ST.profile.name ? ", " + esc(ST.profile.name) : ""; return (h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend") + n + "!"; }
function vHome(c){
  const tabs = [["learn","Learn"],["quiz","Quiz"],["saved","Saved",ST.saved.length + bmIds().length],["wrong","Wrong",ST.wrong.length]];
  let body = c.tab === "learn" ? learnTab() : c.tab === "quiz" ? quizHubBody() : c.tab === "saved" ? qListTab("saved") : qListTab("wrong");
  return `<div class="top"><div class="row"><div class="grow"><h1><svg class="logo" viewBox="28 26 146 160">${LOGO_SVG.replace(/font-family="J"/g,'font-family="Plus Jakarta Sans"')}</svg>${APP.name}</h1><div class="sub">${greeting()} Ready to learn?</div></div>
    <button class="chip skChip" onclick="streakSheet()" aria-label="Your streak">🔥 ${streak()} day${streak()===1?"":"s"}</button></div>
    <div class="tabs">${tabs.map(([k,l,n]) => `<button class="tab ${c.tab===k?"on":""}" onclick="cur().tab='${k}';render(true)">${l}${n?`<span class="cnt">${n}</span>`:""}</button>`).join("")}</div></div>
    <div class="wrap">${body}</div>`; }
function todayCard(){ const ids = todayWords(); const done = ids.filter(isLearned).length; if (ids.length && done >= ids.length) return "";   // all learned: make room
  const p = Math.round(done*100/Math.max(1, ids.length));
  return `<div class="hero"><div class="flag"></div><div class="row"><div class="grow"><h3>Today's words</h3><p>${done} of ${ids.length} learned · daily goal ${S().daily}</p></div>
    <div class="ring" style="--p:${p}"><b>${p}%</b></div></div>
    <button class="btn gold full" onclick="go('today')">${done >= ids.length && ids.length ? "Review today's words" : done ? "Continue" : "Start learning"}</button></div>`; }
function learnTab(){
  const total = WORDS.length, n = learnedCount();
  let h = dictBar() + funCard() + remCard() + lbAskCard() + lbCard() + (S().hWotd ? wotdCard() : "") + (S().hTip ? tipCard() : "") + (S().hExam ? examCard() : "") + `<div class="sec" style="margin-top:12px">Vocabulary</div>` + todayCard() + reviewCard() +
    `<div class="card" onclick="navTo('words')" style="cursor:pointer"><div class="row"><div class="ico">📚</div><div class="grow"><div style="font-weight:800">All words & categories</div>
    <div class="sub">${n} of ${total} learned · ${CATEGORIES.length} categories</div><div class="bar" style="margin-top:8px"><i style="width:${n*100/total}%"></i></div></div><span class="chev">›</span></div></div>`;
  h += readingCard() + `<div class="sec">Grammar</div>` + tricksEntry() + prepEntry() + groupCards();
  return h; }
function groupCards(){ return GRAMMAR_GROUPS.map(g => { const av = g.topics.filter(t => hasLesson(t.id)).length;
  return `<div class="card" style="cursor:pointer;padding:6px 16px" onclick="go('group',{id:'${g.id}'})"><div class="list"><div class="item" style="border:0">
    <div class="ico">${g.icon}</div><div class="grow"><div class="t">${g.name}</div><div class="d">${g.topics.length} topics${av?` · ${av} ready`:" · coming soon"}${av ? ` · <span class="${g.topics.filter(t => lsDone(t.id)).length === av ? "okTxt" : ""}">${g.topics.filter(t => lsDone(t.id)).length} done</span>` : ""}</div>
    <div class="gEx">${esc(g.topics[0].ex)}</div></div><span class="chev">›</span></div></div></div>`; }).join(""); }

/* ---------- VOCABULARY ---------- */
let searchQ = "";
function vWords(){
  const n = learnedCount(), t = WORDS.length;
  return `<div class="top"><h1>Words</h1><div class="sub">${n} of ${t} words learned</div><div class="bar" style="margin-top:10px"><i style="width:${n*100/t}%"></i></div>
    <input class="search" style="margin-top:12px" placeholder="Search German or English…" value="${esc(searchQ)}" oninput="searchQ=this.value;doSearch()"></div>
    <div class="wrap" id="wordsBody">${wordsBody()}</div>`; }
function wordsBody(){
  const q = searchQ.trim().toLowerCase().replace(/^(der|die|das|to)\s+/, "");
  if (q){ const r = WORDS.filter(w => w.de.toLowerCase().includes(q) || w.en.toLowerCase().includes(q) || (w.pl||"").toLowerCase().includes(q)).slice(0, 40);
    if (!r.length) return `<div class="empty"><div class="e">🔍</div>No words found for “${esc(searchQ)}”.</div>`;
    return `<div class="card">${r.map(w => `<div class="mini"><div class="row"><div class="grow"><div class="wde">${gw(w)}</div>
      <div class="wen" style="margin-top:2px">${esc(w.en)}</div><div class="wpl">${esc(w.ex)}</div></div>
      <span class="lvl">${w.lvl}</span>${isLearned(w.id)?' <span title="learned">✅</span>':""}${bmBtn(w.id)}</div></div>`).join("")}</div>`; }
  return todayCard() +
    `<div class="card" style="cursor:pointer" onclick="go('learned')"><div class="row"><div class="ico">✅</div><div class="grow"><div style="font-weight:800">Learned words</div><div class="sub">${learnedCount()} words · review quiz & undo</div></div><span class="chev">›</span></div></div>
    <div class="card" style="cursor:pointer" onclick="go('bookmarks')"><div class="row"><div class="ico">⭐</div><div class="grow"><div style="font-weight:800">Bookmarked words</div><div class="sub">${bmCount()} words · your favourites</div></div><span class="chev">›</span></div></div>
    <div class="sec">Categories</div><div class="catGrid">${CATEGORIES.map(c => { const p = catProgress(c);
      return `<div class="cat" onclick="go('category',{id:'${c.id}'})"><div class="e">${c.icon}</div><div class="n">${c.name}</div><div class="g">${c.de} · ${p.n}/${p.t}</div><div class="bar"><i style="width:${p.p}%"></i></div></div>`; }).join("")}</div>`; }
function doSearch(){ $("#wordsBody").innerHTML = wordsBody(); }

function wordCard(w, cls=""){ const g = w.type === "n" ? (w.pl === "PL" ? " · plural only" : ` · ${GENDER[w.art]}`) : "";
  return `<div class="wcard ${w.type==="n"&&w.pl!=="PL"?"b-"+w.art:""} ${cls}" data-id="${esc(w.id)}">
    <div class="wtop"><span class="lvl">${w.lvl}</span><span class="typ">${TYPE[w.type]}${g}</span>${bmBtn(w.id)}</div>
    ${wdeRow(w)}${w.type==="n"?`<div class="wpl">${w.pl==="PL"?"Only used in the plural":w.pl==="–"?"Plural: usually no plural":"Plural: die "+esc(w.pl)}</div>`:""}
    <div class="wen">${esc(w.en)}</div>
    ${wexBox(w)}${relHtml(w)}
    <button class="btn full" onclick="learnWord(this)">✓ Mark as learned</button></div>`; }
function cardList(ids, doneHtml){ const un = ids.filter(id => !isLearned(id));
  if (!un.length) return doneHtml;
  return `<div id="cards">${un.slice(0, 10).map(id => wordCard(W[id])).join("")}</div>`; }
let CARD_CTX = null;
function vCategory(c){ const cat = CAT[c.id], p = catProgress(cat); CARD_CTX = {ids:cat.words, done:catDone(cat)};
  return header(cat.name, `${cat.de} · ${p.n} of ${p.t} learned`) + `<div class="wrap"><div class="bar" style="margin-bottom:14px"><i id="pbar" style="width:${p.p}%"></i></div>
    ${cardList(cat.words, catDone(cat))}${p.n >= 4 ? `<button class="btn ghost full" style="margin-top:6px" onclick="startQuiz('cat','${cat.id}')">Quiz this category</button>`:""}</div>`; }
function catDone(cat){ return `<div class="done card"><div class="e">🎉</div><h3>Category complete!</h3><p class="sub">You learned all ${cat.words.length} words in ${cat.name}.</p>
  <button class="btn full" style="margin-top:14px" onclick="startQuiz('cat','${cat.id}')">Test yourself</button>
  <button class="btn ghost full" style="margin-top:8px" onclick="appBack()">Back to categories</button></div>`; }
function vToday(){ const ids = todayWords(); const done = ids.filter(isLearned).length;
  const fin = `<div class="done card"><div class="e">🏆</div><h3>Daily goal reached!</h3><p class="sub">You learned ${ids.length} new words today. Come back tomorrow for more.</p>
    <button class="btn full" style="margin-top:14px" onclick="startQuiz('today')">Quiz today's words</button>
    <button class="btn ghost full" style="margin-top:8px" onclick="navTo('words')">Browse categories</button></div>`;
  CARD_CTX = {ids, done:fin, today:true};
  return header("Today's words", `${done} of ${ids.length} learned`) + `<div class="wrap"><div class="bar" style="margin-bottom:14px"><i id="pbar" style="width:${done*100/Math.max(1,ids.length)}%"></i></div>${cardList(ids, fin)}</div>`; }
function learnWord(btn){ const card = btn.closest(".wcard"); const id = card.dataset.id; if (isLearned(id)) return;
  addXP(wordXP(id)); ST.learned[id] = Date.now(); srsSet(id, 0); markDay(); save(); SFX.pop();
  btn.classList.add("learned"); btn.innerHTML = "✓ Learned!";
  const plus = document.createElement("span"); plus.className = "plusOne"; plus.textContent = COMBO.n >= 2 ? `+1 · ${COMBO.n + 1} in a row 🔥` : "+1 ⭐"; btn.appendChild(plus);
  setTimeout(() => card.classList.add("out"), 260);
  const ctx = CARD_CTX; const n = ctx.ids.filter(isLearned).length;
  const pb = $("#pbar"); if (pb) pb.style.width = (n*100/ctx.ids.length) + "%";
  const sub = $(".top .sub"); if (sub) sub.textContent = sub.textContent.replace(/\d+ of (\d+) learned/, `${n} of $1 learned`);
  setTimeout(() => { card.remove(); const box = $("#cards"); if (!box) return;
    const shown = new Set([...box.querySelectorAll(".wcard")].map(e => e.dataset.id));
    const next = ctx.ids.find(i => !isLearned(i) && !shown.has(i));
    if (next) box.insertAdjacentHTML("beforeend", wordCard(W[next], "in"));
    if (!box.children.length){ box.outerHTML = ctx.done; SFX.celebrate(); confetti(); } }, 820); }
function vLearned(){ const ids = Object.keys(ST.learned).filter(id => W[id]).sort((a,b) => ST.learned[b] - ST.learned[a]);
  if (!ids.length) return header("Learned words") + `<div class="wrap"><div class="empty"><div class="e">📖</div>No learned words yet.<br>Tap “Mark as learned” on a word card.</div></div>`;
  return header("Learned words", `${ids.length} words`) + `<div class="wrap">
    <button class="btn full" style="margin-bottom:12px" onclick="startQuiz('learned')" ${ids.length<4?"disabled":""}>Review quiz</button>
    <div class="card">${ids.map(id => { const w = W[id]; return `<div class="mini row"><div class="grow"><div class="wde">${gw(w)}</div><div class="sub">${esc(w.en)}</div></div>
      ${bmBtn(id)}<button class="btn ghost small" onclick="unlearn(${jsq(id)})">Undo</button></div>`; }).join("")}</div></div>`; }
/* ---------- bookmarked words ---------- */
function bmIds(){ return Object.keys(ST.bookmarks || {}).filter(id => W[id]).sort((a,b) => ST.bookmarks[b] - ST.bookmarks[a]); }
const isBm = id => !!(ST.bookmarks && ST.bookmarks[id]);
function bmBtn(id){ return `<button class="bm ${isBm(id)?"on":""}" data-bm="${esc(id)}" onclick="event.stopPropagation();toggleBm(this)" aria-label="Bookmark word">${ICON.star}</button>`; }
function toggleBm(btn){ const id = btn.dataset.bm;
  if (isBm(id)){ delete ST.bookmarks[id]; toast("Bookmark removed"); } else { ST.bookmarks[id] = Date.now(); toast("Word bookmarked ⭐"); SFX.pop(); }
  save(); document.querySelectorAll(`[data-bm="${CSS.escape(id)}"]`).forEach(b => b.classList.toggle("on", isBm(id)));
  if (cur().s === "bookmarks" && !isBm(id)) render(); }
// Bookmarks: filter by level (A1/A2/B1) and by word type; with "All types" the list is grouped by type
const BM_TYPES = [["n","Nouns"],["v","Verbs"],["a","Adjectives"],["d","Adverbs"],["p","Phrases"],["o","Small words"],["s","From stories"]];
const bmType = w => ["n","v","a","d","p"].includes(w.type) ? w.type : "o";
let BM_SEL = null;
function bmSet(k, v){ const c = cur(); c[k] = v; if (k === "lv") c.ty = "all"; render(); }
function vBookmarks(c){ const ids = bmIds(), sw = swList(), n = ids.length + sw.length;
  if (!n) return header("Bookmarked words") + `<div class="wrap"><div class="empty"><div class="e">⭐</div>No bookmarked words yet.<br>Tap the star on any word card – or on any word in a story – to save it here.</div></div>`;
  const lv = c.lv || "all", ty = c.ty || "all";
  const inLv = ids.filter(id => lv === "all" || W[id].lvl === lv), swLv = lv === "all" ? sw : [];
  const count = k => k === "s" ? swLv.length : inLv.filter(id => bmType(W[id]) === k).length;
  const lvCount = l => l === "all" ? n : ids.filter(id => W[id].lvl === l).length;
  const pick = ty === "all" ? inLv : ty === "s" ? [] : inLv.filter(id => bmType(W[id]) === ty);
  const swPick = ty === "all" || ty === "s" ? swLv : [];
  BM_SEL = pick;
  const tyName = (BM_TYPES.find(x => x[0] === ty) || [0, ""])[1];
  const segBtn = (v, l) => `<button class="${lv === v ? "on" : ""}" onclick="bmSet('lv','${v}')">${l}<span class="bmN">${lvCount(v)}</span></button>`;
  const chip = (k, l, cnt) => `<button class="${ty === k ? "on" : ""}" onclick="bmSet('ty','${k}')">${l} · ${cnt}</button>`;
  const groups = ty === "all" ? BM_TYPES.filter(([k]) => k !== "s").map(([k, l]) => [l, pick.filter(id => bmType(W[id]) === k)]).filter(g => g[1].length) : [[null, pick]];
  const label = `${lv === "all" ? "" : lv + " "}${ty === "all" ? "words" : tyName.toLowerCase()}`;
  return header("Bookmarked words", `${n} word${n===1?"":"s"}`) + `<div class="wrap">
    <div class="seg bmLv">${segBtn("all", "All")}${segBtn("A1", "A1")}${segBtn("A2", "A2")}${segBtn("B1", "B1")}</div>
    <div class="chips bmTy">${chip("all", "All types", inLv.length + swLv.length)}${BM_TYPES.filter(([k]) => count(k)).map(([k, l]) => chip(k, l, count(k))).join("")}</div>
    ${pick.length ? `<button class="btn full" style="margin-bottom:12px" onclick="startQuiz('bookmarks')" ${pick.length<4?"disabled":""}>Quiz ${pick.length === ids.length ? "my bookmarks" : `these ${pick.length} ${label}`}${pick.length<4?" (needs 4 words)":""}</button>` : ""}
    ${groups.map(([l, g]) => (l ? `<div class="sec">${l} · ${g.length}</div>` : "") + g.map(id => bmCard(W[id])).join("")).join("")}
    ${swPick.length ? `<div class="sec">From the stories · ${swPick.length}</div>${swPick.map(swCard).join("")}` : ""}
    ${!pick.length && !swPick.length ? `<div class="empty"><div class="e">⭐</div>No ${label} bookmarked yet.</div>` : ""}</div>`; }
function bmCard(w){ const g = w.type === "n" ? (w.pl === "PL" ? " · plural only" : ` · ${GENDER[w.art]}`) : "";
  return `<div class="wcard ${w.type==="n"&&w.pl!=="PL"?"b-"+w.art:""}" data-id="${esc(w.id)}"><div class="wtop"><span class="lvl">${w.lvl}</span><span class="typ">${TYPE[w.type]}${g} · ${esc(CAT[w.cat].name)}</span>${bmBtn(w.id)}</div>
    ${wdeRow(w)}${w.type==="n"?`<div class="wpl">${w.pl==="PL"?"Only used in the plural":w.pl==="–"?"Plural: usually no plural":"Plural: die "+esc(w.pl)}</div>`:""}
    <div class="wen">${esc(w.en)}</div>${wexBox(w)}${relHtml(w)}</div>`; }
// 🔊 on every word card: the word (nouns with their article) and the example sentence
const spokenWord = w => w.type === "n" ? (w.pl === "PL" ? "die " : w.art + " ") + w.de : w.de;
function wdeRow(w){ return canSpeak() ? `<div class="row wdeRow"><div class="wde grow">${gw(w)}</div><button class="spk" onclick="speakW(this,'w')" aria-label="Listen to the word">🔊</button></div>` : `<div class="wde">${gw(w)}</div>`; }
function wexBox(w){ return `<div class="wex">${canSpeak() ? `<button class="spk spkS" onclick="speakW(this,'ex')" aria-label="Listen to the example">🔊</button>` : ""}<div class="a">${esc(w.ex)}</div><div class="b">${esc(w.exEn)}</div></div>`; }
function speakW(el, part){ const card = el.closest("[data-id]"), w = card && W[card.dataset.id]; if (w) speakDe(part === "ex" ? w.ex : spokenWord(w)); }
function unlearn(id){ addXP(-wordXP(id)); delete ST.learned[id]; if (ST.srs) delete ST.srs[id]; save(); toast("Moved back to new words"); render(); }

/* ---------- GRAMMAR ---------- */
function vGrammar(){ return `<div class="top"><h1>Grammar</h1><div class="sub">Clear rules with examples, then a short quiz</div></div><div class="wrap">${tricksEntry()}${prepEntry()}${groupCards()}</div>`; }
function vGroup(c){ const g = GRAMMAR_GROUPS.find(x => x.id === c.id);
  return header(g.name, `${g.topics.length} topics`) + `<div class="wrap"><div class="card list" style="padding:4px 16px">${g.topics.map(t => hasLesson(t.id)
    ? `<div class="item" onclick="go('lesson',{id:'${t.id}'})">${lsDone(t.id) ? `<div class="tNum ok lsTick">✓</div>` : ""}<div class="grow"><div class="t">${esc(t.title)}</div><div class="gEx">${esc(t.ex)}</div></div><span class="chev">›</span></div>`
    : `<div class="item dis"><div class="grow"><div class="t">${esc(t.title)}</div><div class="gEx">${esc(t.ex)}</div></div><span class="soon">SOON</span></div>`).join("")}</div></div>`; }
function vLesson(c){ const t = LESSON_TOPICS[c.id], L = LESSONS[c.id];
  const tb = `<div class="tblWrap"><table class="tb"><tr>${L.table.head.map(h => `<th>${h}</th>`).join("")}</tr>${L.table.rows.map(r => `<tr>${r.map((x,i) => { const col = c.id === "articles" ? artColor : (v => v); return `<td>${i===0?`<b>${col(esc(x))}</b>`:col(esc(x))}</td>`; }).join("")}</tr>`).join("")}</table></div>`;
  const done = lsDone(c.id);
  return header(t.title) + `<div class="wrap lesson" style="padding-bottom:calc(90px + var(--navH, 0px))">${done ? `<div class="lsDoneBox">✓ Lesson learned · you can revise it any time (points are only given once)</div>` : ""}
    <div class="card"><h4>When to use</h4><p>${esc(L.when)}</p></div>
    <div class="card"><h4>Forms</h4>${tb}${L.formula?`<p style="margin-top:12px;font-size:.92rem">${esc(L.formula)}</p>`:""}</div>
    ${L.rules?`<div class="card"><h4>Gender hints</h4>${L.rules.map(r => `<div class="rule"><div class="k c-${r[0]}">${r[0]}</div><div class="v">${esc(r[1])}<i>${esc(r[2])}</i></div></div>`).join("")}</div>`:""}
    <div class="card"><h4>Examples</h4>${L.examples.map(e => `<div class="ex"><div class="a">${esc(e[0])}</div><div class="b">${esc(e[1])}</div></div>`).join("")}</div>
    <div class="tip"><b>💡 Remember</b>${esc(L.remember)}</div>
    <div class="card mist"><h4>Common mistake</h4><div class="w">✗ ${esc(L.mistake.wrong)}</div><div class="r">✓ ${esc(L.mistake.right)}</div><div class="y">${esc(L.mistake.why)}</div></div>
    </div><div class="sticky"><button class="btn full" onclick="startQuiz('lesson','${c.id}')">${done ? "Revise quiz" : "Start Quiz"} · ${L.quiz.length} questions</button></div>`; }
function artColor(s){ return String(s).replace(/^(der|die|das)\b/, m => `<span class="c-${m}" style="font-weight:800">${m}</span>`); }

/* ---------- QUESTION GENERATORS ---------- */
const SUFFIX = [[/(ung|heit|keit|schaft|ion|tät)$/, "die", "Nouns ending in -ung, -heit, -keit, -schaft, -ion or -tät are always feminine."],
  [/(chen|lein)$/, "das", "Nouns ending in -chen or -lein are always neuter."],
  [/(ment|um)$/, "das", "Most nouns ending in -ment or -um are neuter."],
  [/(ling|ismus)$/, "der", "Nouns ending in -ling or -ismus are masculine."]];
function qArticle(w){ return withEx(w, qArticle0(w)); }
function qArticle0(w){ let tip = ""; for (const [re, a, t] of SUFFIX) if (re.test(w.de) && a === w.art){ tip = " Tip: " + t; break; }
  return {key:"art:"+w.id, kind:"art", sub:"der, die or das?", q:w.de, hint:w.en, options:["der","die","das"], a:w.art,
    explain:`${w.de} is ${GENDER[w.art]}, so it is “${w.art} ${w.de}”.${w.pl!=="–"&&w.pl!=="PL"?` Plural: die ${w.pl}.`:""}${tip}`}; }
function distract(w, n, key, filter=()=>true){ const used = new Set([key(w)]); const out = [], picked = [];
  for (const x of shuffle(WORDS.filter(x => x.id !== w.id && x.type === w.type && filter(x))).concat(shuffle(WORDS.filter(x => x.id !== w.id && x.type !== w.type)))){
    const k = key(x); if (used.has(k) || [w, ...picked].some(y => sameMeaning(x.en, y.en))) continue; used.add(k); picked.push(x); out.push(k); if (out.length >= n) break; }
  return out; }
function qDeEn(w){ return withEx(w, qDeEn0(w)); }
function qDeEn0(w){ return {key:"de:"+w.id, kind:"mc", sub:"What does this mean?", q:label(w), options:shuffle([w.en, ...distract(w, 3, x => x.en)]), a:w.en,
  explain:`${label(w)} = ${w.en}.`}; }
function qEnDe(w){ return withEx(w, qEnDe0(w)); }
function qEnDe0(w){ return {key:"en:"+w.id, kind:"mc", sub:"How do you say this in German?", q:w.en, options:shuffle([label(w), ...distract(w, 3, label)]), a:label(w),
  explain:`“${w.en}” is ${label(w)}${w.type==="n"?` (${GENDER[w.art]})`:""}.`}; }
function qOpp(w){ return withEx(w, qOpp0(w)); }
function qOpp0(w){ if (!w.rel.startsWith("≠")) return null; const target = w.rel.slice(1).trim();
  const tw = WORDS.find(x => label(x) === target);
  const opts = distract(w, 3, label, x => label(x) !== target);
  return {key:"op:"+w.id, kind:"mc", sub:"Choose the opposite", q:label(w), hint:w.en, options:shuffle([target, ...opts]), a:target,
    explain:`${label(w)} (${w.en}) is the opposite of ${target}${tw?` (${tw.en})`:""}.`}; }
function qGap(w){ return withEx(w, qGap0(w)); }
function qGap0(w){ if (w.type === "p") return null; const re = new RegExp("(^|[^\\wäöüßÄÖÜ])(" + w.de.replace(/[.*+?^${}()|[\]\\]/g,"\\$&") + ")(?=[^\\wäöüßÄÖÜ]|$)");
  if (!re.test(w.ex)) return null;
  const gap = w.ex.replace(re, "$1_____");
  return {key:"gap:"+w.id, kind:"mc", sub:"Fill the gap", q:gap, hint:w.exEn, options:shuffle([w.de, ...distract(w, 3, x => x.de)]), a:w.de,
    explain:`“${w.de}” means “${w.en}”.`}; }
function withEx(w, q){ if (q){ q.full = w.ex; q.tr = w.exEn; } return q; }
const REG_VERBS = ["wohnen","lernen","machen","spielen","kaufen","arbeiten","brauchen","suchen","hören","kommen","trinken","schreiben","gehen","finden","bezahlen","kosten"];
const PERSONS = [["ich","e"],["du","st"],["er","t"],["sie (she)","t"],["wir","en"],["ihr","t"],["Sie","en"]];
function conj(v, end){ const stem = v.slice(0, -2); const extra = /[td]$/.test(stem) && (end === "st" || end === "t") ? "e" : ""; return stem + extra + end; }
function qConj(v, pi){ const [p, end] = PERSONS[pi]; const ans = conj(v, end);
  const forms = [...new Set(["e","st","t","en"].map(e => conj(v, e)))];
  const w = WORDS.find(x => x.de === v);
  const why = end === "st" ? "With du the ending is -st" : end === "e" ? "With ich the ending is -e" : end === "en" ? `With ${p} the form is the same as the infinitive` : `With ${p} the ending is -t`;
  return {key:`cj:${v}:${pi}`, kind:"mc", sub:"Conjugate the verb", q:`${p} ___ (${v})`, hint:w?w.en:"", options:shuffle(forms), a:ans,
    full:`${p.replace(" (she)","")} ${ans}`, tr: w ? `${v} = ${w.en}` : "",
    explain:`${why}: ${p.replace(" (she)","")} ${ans}.${/[td]$/.test(v.slice(0,-2)) && (end==="st"||end==="t") ? " The stem ends in -t/-d, so add an extra -e-." : ""}`}; }
function lessonQs(id){ return LESSONS[id].quiz.map((q, i) => ({key:`ls:${id}:${i}`, kind: q.options.length === 3 && ["der","die","das"].includes(q.options[0].toLowerCase()) ? "art" : "mc",
  sub:LESSON_TOPICS[id].title, q:q.q, options:shuffle(q.options), a:q.a, explain:q.explain, lesson:id,
  full:(LESSON_TR[id] && LESSON_TR[id][i] || [])[0] || "", tr:(LESSON_TR[id] && LESSON_TR[id][i] || [])[1] || ""})); }
function vocabQs(words, n){ const gens = [qDeEn, qEnDe, qOpp, qGap, w => w.type === "n" && w.pl !== "PL" ? qArticle(w) : null];
  const out = []; const seen = new Set();
  for (const w of shuffle(words)){ for (const g of shuffle(gens)){ const q = g(w); if (q && !seen.has(q.key)){ seen.add(q.key); out.push(q); break; } } if (out.length >= n) break; }
  return out; }

/* ---------- QUIZ ---------- */
let QZ = null;
function startQuiz(type, id){ const n = S().qlen; let qs = [], title = "Quiz";
  const nouns = WORDS.filter(w => w.type === "n" && w.pl !== "PL");
  if (type === "article"){ title = "der · die · das"; qs = shuffle(nouns).slice(0, n).map(qArticle); }
  else if (type === "vocab"){ title = "Vocabulary quiz"; qs = vocabQs(WORDS, n); }
  else if (type === "meaning"){ title = "Word meanings"; qs = shuffle(WORDS).slice(0, n).map(w => Math.random() < .5 ? qDeEn(w) : qEnDe(w)); }
  else if (type === "opp"){ title = "Opposites"; qs = shuffle(WORDS.filter(w => w.rel.startsWith("≠"))).slice(0, n).map(qOpp); }
  else if (type === "gap"){ title = "Fill the gap"; qs = shuffle(WORDS).map(qGap).filter(Boolean).slice(0, n); }
  else if (type === "conj"){ title = "Conjugation quiz"; const all = []; REG_VERBS.forEach(v => PERSONS.forEach((p, i) => all.push([v, i]))); qs = shuffle(all).slice(0, n).map(([v, i]) => qConj(v, i)); }
  else if (["pics","picword","wordpic","piclisten"].includes(type)){ title = "Picture quiz"; qs = picQs(type, n); }
  else if (type === "lesson"){ title = LESSON_TOPICS[id].title; qs = lessonQs(id); }
  else if (type === "trick"){ title = TRICK[id].title; qs = trickQs(TRICK[id], n); }
  else if (type === "trickgrp"){ const g = TRICK_GROUPS.find(x => x.id === id); title = g.name + " · mix"; qs = trickGroupQs(g, n); }
  else if (type === "group"){ const g = GRAMMAR_GROUPS.find(x => x.id === id); title = g.name + " · mix";
    qs = shuffle(g.topics.filter(t => hasLesson(t.id)).flatMap(t => lessonQs(t.id))).slice(0, Math.max(n, 5)); }
  else if (type === "cat"){ title = CAT[id].name; qs = vocabQs(CAT[id].words.map(i => W[i]), n); }
  else if (type === "today"){ title = "Today's words"; qs = vocabQs(todayWords().map(i => W[i]), n); }
  else if (type === "bookmarks"){ const sel = (BM_SEL && BM_SEL.length >= 4 ? BM_SEL : bmIds()).filter(i => W[i]); title = "My bookmarks"; qs = vocabQs(sel.map(i => W[i]), n); }
  else if (type === "review"){ title = "Smart review"; qs = reviewQs(); }
  else if (type === "learned"){ title = "Review"; qs = vocabQs(Object.keys(ST.learned).filter(i => W[i]).map(i => W[i]), n); }
  else if (type === "mixed"){ title = "Mixed quiz"; const g = Object.keys(LESSONS).flatMap(lessonQs);
    const cj = shuffle(REG_VERBS).slice(0, 2).map(v => qConj(v, Math.floor(Math.random()*PERSONS.length)));
    qs = shuffle([...vocabQs(WORDS, Math.ceil(n*.6)), ...shuffle(g).slice(0, Math.floor(n*.3)), ...cj]).slice(0, n); }
  else if (type === "saved" || type === "wrong"){ title = type === "saved" ? "Saved questions" : "Wrong answers"; qs = shuffle(ST[type]).map(q => Object.assign({}, q, {options:shuffle(q.options)})); }
  if (!qs.length){ toast("No questions available yet"); return; }
  QZ = {type, id, title, qs, i:0, score:0, answered:false, secs: quizSecs()};
  go("quiz"); }
function vQuiz(){ const q = QZ.qs[QZ.i]; const saved = ST.saved.some(x => x.key === q.key);
  const isArt = q.kind === "art";
  const qq = isArt && !q.lesson ? `<span class="${S().colors?"":""}">${esc(q.q)}</span>` : esc(q.q);
  const low = q.kind !== "build" && picOpts(q);   // picture answers: placed low, near the thumb
  return `${low ? `<div class="picScreen">` : ""}<div class="qtop"><button class="iconBtn" onclick="quitQuiz()" aria-label="Close">${ICON.close}</button>
    <div class="qprog"><div class="bar"><i style="width:${QZ.i*100/QZ.qs.length}%"></i></div></div><div class="qcount">${QZ.i+1}/${QZ.qs.length}</div>
    <button class="iconBtn star ${saved?"on":""}" onclick="toggleSave(this)" aria-label="Save question">${ICON.star}</button></div>
    ${S().timer ? `<div class="timer" id="timer"><span class="tclock">⏱</span><div class="tbar"><i id="tbar"></i></div><b id="tsec">${timeLimit()}</b></div>` : ""}
    ${q.kind === "build" ? buildView(q) : `<div class="qcard"><div class="qsub">${esc(q.sub)}</div>${q.scene ? `<div class="pScene qScene">${prepSvg(q.scene)}</div>` : ""}${isPicQ(q) ? picQuestion(q) : `<div class="qq">${qq}</div>`}${q.hint?`<div class="qhint">${esc(q.hint)}</div>`:'<div class="qhint"></div>'}</div>
    <div class="opts ${isArt && q.options.length===3 && !q.lesson ? "artOpts":""}${picOpts(q) ? "picOpts" : ""}">${q.options.map((o, i) => `<button class="opt o-${esc(o.toLowerCase())}" data-i="${i}" onclick="answer(${i})">${esc(o)}</button>`).join("")}</div>${low ? picFoot(q) : ""}
    <div class="fb" id="fb"></div>`}${low ? "</div>" : ""}`; }
function answer(i){ if (QZ.answered) return; QZ.answered = true; stopTimer();
  const q = QZ.qs[QZ.i], timeout = i < 0, pick = timeout ? null : typeof i === "string" ? i : q.options[i], ok = !timeout && (pick === q.a || (q.alt || []).includes(pick));
  document.querySelectorAll(".opt").forEach((b, j) => { const o = q.options[j];
    if (o === q.a) b.classList.add("ok"); else if (j === i) b.classList.add("bad"); else b.classList.add("dim"); });
  if (ok){ QZ.score++; (QZ.ok = QZ.ok || []).push(q.key); SFX.right(); if (isPicQ(q)) picMark(q); const k = ST.wrong.findIndex(x => x.key === q.key); if (k >= 0) ST.wrong.splice(k, 1); }
  else { if (timeout) SFX.timeUp(); else SFX.wrong(); if (!ST.wrong.some(x => x.key === q.key)) ST.wrong.unshift(stripQ(q)); }
  if (QZ.type === "review"){ const wid = qWordId(q); if (wid) srsAnswer(wid, ok); }
  save();
  const fb = $("#fb"); fb.className = "fb " + (ok ? "good" : "wrong");
  const title = ok ? "✓ Correct!" : timeout ? "⏰ Time's up!" : "✗ Wrong";
  const wid = qWordId(q), spk = isPicQ(q) && canSpeak();
  fb.innerHTML = `<div class="ttl">${title}${wid || spk ? `<span class="fbBtns">${wid ? bmBtn(wid) : ""}${spk ? `<button class="spk" onclick="speakDe(QZ.qs[QZ.i].kind === 'pw' ? QZ.qs[QZ.i].a : QZ.qs[QZ.i].q)" aria-label="Listen">🔊</button>` : ""}</span>` : ""}</div>
    <div class="ans">${ok ? `Your answer: <b>${esc(optText(q, pick))}</b>` : `Your answer: <b style="color:var(--bad)">${timeout ? "— (no answer)" : esc(optText(q, pick))}</b><br>Correct answer: <b style="color:var(--ok)">${esc(optText(q, q.a))}</b>`}</div>
    ${q.full ? `<div class="sent"><div class="de">${esc(q.full)}</div>${q.tr ? `<div class="en">🇬🇧 ${esc(q.tr)}</div>` : ""}</div>` : ""}
    <div class="why">${esc(q.explain)}</div>${ok ? "" : tenseTip(q, pick)}
    <button class="btn full" onclick="nextQ()">${QZ.i + 1 < QZ.qs.length ? "Next" : "See result"}</button>`;
  if (q.kind === "build"){ bDraw(); const ba = $("#bAns"); if (ba) ba.classList.add(ok ? "ok" : "bad"); }
  requestAnimationFrame(() => fb.classList.add("show")); }
/* ---------- question timer ---------- */
const TIME_OPTIONS = [5, 10, 15, 20, 30];
const timeLimit = () => TIME_OPTIONS.includes(+S().timerSecs) ? +S().timerSecs : 30;
const softWin = () => Math.min(10, Math.floor(timeLimit() / 2));    // soft ticks + red bar
const urgentWin = () => Math.min(5, Math.ceil(timeLimit() / 3));    // loud ticks + pulse
let TMR = null;
function startTimer(){ stopTimer(); if (!S().timer || !QZ || QZ.answered) return;
  TMR = {left: timeLimit() * 1000, last: performance.now(), sec: timeLimit(), h: setInterval(tickTimer, 100)}; }
function stopTimer(){ if (TMR){ clearInterval(TMR.h); TMR = null; } }
function tickTimer(){ if (!TMR) return; const now = performance.now();
  if (!document.hidden && !sheetOpen) TMR.left -= now - TMR.last;   // pause while app is hidden or a sheet is open
  TMR.last = now;
  const left = Math.max(0, TMR.left), sec = Math.ceil(left / 1000);
  const bar = $("#tbar"), num = $("#tsec"), box = $("#timer");
  if (!bar){ stopTimer(); return; }
  bar.style.width = (left / (timeLimit() * 10)) + "%";
  if (sec !== TMR.sec){ TMR.sec = sec; num.textContent = sec;
    if (sec <= urgentWin() && sec > 0){ SFX.tickUrgent(); box.classList.add("pulse"); setTimeout(() => box && box.classList.remove("pulse"), 250); }
    else if (sec <= softWin() && sec > 0) SFX.tick(); }
  box.classList.toggle("low", sec <= softWin());
  if (left <= 0) answer(-1); }
const stripQ = q => ({key:q.key, kind:q.kind, sub:q.sub, q:q.q, hint:q.hint||"", options:q.options.slice(), a:q.a, explain:q.explain, lesson:q.lesson||null, full:q.full||"", tr:q.tr||"", alt:q.alt||[], scene:q.scene||""});
function nextQ(){ QZ.i++; QZ.answered = false; if (QZ.i < QZ.qs.length){ render(true); return; } finishQuiz(); }
function toggleSave(btn){ const q = QZ.qs[QZ.i]; const k = ST.saved.findIndex(x => x.key === q.key);
  if (k >= 0){ ST.saved.splice(k, 1); btn.classList.remove("on"); toast("Removed from Saved"); }
  else { ST.saved.unshift(stripQ(q)); btn.classList.add("on"); toast("Saved ⭐"); } save(); }
function quitQuiz(){ if (QZ && QZ.i > 0 && !confirmQuit()) return; STACK.pop(); restoreView(); }
function confirmQuit(){ openSheet(`<h3>Leave the quiz?</h3><p class="sub">Your progress in this quiz will be lost.</p>
  <button class="btn full" style="margin-top:16px" onclick="closeSheet();STACK.pop();restoreView()">Leave quiz</button>
  <button class="btn ghost full" style="margin-top:8px" onclick="closeSheet()">Keep going</button>`); return false; }
function finishQuiz(){ const pct = Math.round(QZ.score*100/QZ.qs.length), P = quizPoints();
  const revise = P.fixed && !P.xp && !P.first;   // a fixed quiz done again with nothing new: revision only, no points and it doesn't count as a new quiz
  if (!revise){ ST.quiz.taken++; ST.quiz.pctSum += pct; if (pct === 100) cnt().perfect = (cnt().perfect || 0) + 1; funQuiz(pct); }
  if (QZ.type === "trick"){ ST.tricks = ST.tricks || {}; ST.tricks[QZ.id] = Math.max(ST.tricks[QZ.id] || 0, pct); }
  if (QZ.type === "lesson"){ ST.lsDone = ST.lsDone || {}; ST.lsDone[QZ.id] = ST.lsDone[QZ.id] || todayStr(); }
  if (QZ.type === "review") ST.revDay = todayStr();
  ST.quiz.best = Math.max(ST.quiz.best || 0, pct); addXP(P.xp); markDay(); save();
  STACK[STACK.length-1] = {s:"result", pct, xp: P.xp, perfect: QZ.score === QZ.qs.length && P.xp > 0, revise, done: QZ.type === "lesson" || QZ.type === "trick", secs: QZ.secs}; render(true);
  setTimeout(() => { const r = $(".bigRing"); if (r) r.style.setProperty("--p", pct); }, 60);
  if (pct >= 70){ SFX.celebrate(); confetti(); } else if (pct >= 40) SFX.done(); else SFX.soft(); }
function vResult(c){ const pct = c.pct; const col = pct >= 70 ? "var(--ok)" : pct >= 40 ? "var(--gold)" : "var(--bad)";
  const msg = pct === 100 ? ["Perfekt! 🏆","Every answer was right."] : pct >= 70 ? ["Sehr gut! 🎉","Great work — keep it up."] : pct >= 40 ? ["Nicht schlecht! 💪","Good effort. Practise a bit more."] : ["Weiter üben! 🌱","Read the lesson again and try once more."];
  const lessonId = QZ.type === "lesson" ? QZ.id : null;
  return `<div class="result"><div class="bigRing" style="--p:0;--c:${col}"><b><span>${pct}%<small>${QZ.score} of ${QZ.qs.length}</small></span></b></div>
    <h2>${msg[0]}</h2><p class="sub">${msg[1]}</p>${c.done ? `<div class="lsDoneBox" style="display:inline-block">✓ ${QZ.type === "trick" ? "Trick" : "Lesson"} learned</div><br>` : ""}${c.xp ? `<div class="xpGain">+${c.xp} points${c.perfect ? " · all right 🏆" : ""}${c.secs !== 30 ? ` · ${c.secs ? "⏱ " + c.secs + " s" : "no timer"} ×${quizMult(c.secs)}` : ""}</div>` : ""}${c.revise ? `<div class="xpGain rev">↻ Revision · no new points</div>` : ""}
    ${QZ.type !== "review" ? `<button class="btn full" style="margin-top:22px" onclick="retry()">Try again</button>` : srsDue().length ? `<button class="btn full" style="margin-top:22px" onclick="retry()">Review more (${srsDue().length} due)</button>` : `<div class="xpGain" style="margin-top:14px">🧠 Review done for today</div>`}
    ${lessonId ? `<button class="btn ghost full" onclick="STACK.pop();render(true)">Read lesson</button>` : ""}
    ${ST.wrong.length && QZ.type !== "wrong" ? `<button class="btn ghost full" onclick="STACK=[{s:'home',tab:'wrong'}];render(true)">Review wrong answers (${ST.wrong.length})</button>` : ""}
    <button class="btn ghost full" onclick="navTo('home')">Back to home</button></div>`; }
function retry(){ STACK.pop(); startQuiz(QZ.type, QZ.id); }
// Quizzes whose questions never change (grammar lessons, tricks, mixes of them, saved and wrong questions):
// each question gives points only the first time it is answered right; finishing a lesson or trick gives its bonus once.
const FIXED_QZ = ["lesson", "trick", "group", "trickgrp", "saved", "wrong"];
const lsDone = id => !!(ST.lsDone && ST.lsDone[id]);
function quizPoints(){ if (!FIXED_QZ.includes(QZ.type)) return {xp: quizXP(), fixed: false};
  ST.paid = ST.paid || {}; const fresh = [...new Set(QZ.ok || [])].filter(k => !ST.paid[k]); fresh.forEach(k => ST.paid[k] = 1);
  const first = QZ.type === "lesson" ? !lsDone(QZ.id) : QZ.type === "trick" ? tBest(QZ.id) === undefined : fresh.length > 0;
  return {xp: quizShare(fresh.length), fixed: true, first}; }
// the word a quiz question is about (for the bookmark star), or null for grammar questions
function qWordId(q){ const p = String(q.key || "").split(":"); if (p.length < 2 || ["ls", "cj", "tr", "trb"].includes(p[0])) return null;
  const id = p.slice(p[0] === "trw" ? 2 : 1).join(":"); return W[id] ? id : null; }
// Bars animate on result ring
(function(){ try{ CSS.registerProperty({name:"--p", syntax:"<number>", inherits:false, initialValue:"0"}); }catch(e){} })();

/* ---------- QUIZ HUB / SAVED / WRONG ---------- */
function vQuizHub(){ return `<div class="top"><h1>Quiz</h1><div class="sub">Practise with instant explanations</div></div><div class="wrap">${quizHubBody()}</div>`; }
function quizHubBody(){
  const row = (ico, t, d, on) => `<div class="item" onclick="${on}"><div class="ico">${ico}</div><div class="grow"><div class="t">${t}</div><div class="d">${d}</div></div><span class="chev">›</span></div>`;
  return examCard() + lbCard() + `<div class="sigCard" onclick="startQuiz('article')" style="margin-top:12px"><div class="arts"><span class="c-der">der</span><span class="c-die">die</span><span class="c-das">das</span></div>
      <div style="font-weight:800;margin-top:4px">Article quiz</div><div class="sub">The #1 skill in German — guess the gender of each noun</div></div>
    <div class="card list" style="padding:4px 16px">
      ${row("🖼️","Picture quiz","See it, read it or hear it","picPicker()")}
      ${row("🧠","Smart review",(n => n ? n + " learned word" + (n === 1 ? "" : "s") + " due today" : "Nothing due · learned words come back after 1, 3, 7, 30, 90 days")((srsFill(), srsDue().length)),"startQuiz('review')")}
      ${row("🎲","Mixed quiz","Words + grammar + verbs","startQuiz('mixed')")}
      ${row("📚","Vocabulary quiz","Meanings, opposites, fill the gap","startQuiz('vocab')")}
      ${row("🔤","Word meanings","German → English and English → German","startQuiz('meaning')")}
      ${row("↔️","Opposites","groß ≠ klein","startQuiz('opp')")}
      ${row("✏️","Fill the gap","Complete real sentences","startQuiz('gap')")}
      ${row("⚡","Conjugation quiz","ich lerne, du lernst …","startQuiz('conj')")}
      ${row("🎯","Case quiz","Nominativ, Akkusativ, Dativ, Genitiv","startQuiz('group','cases')")}
    </div>
    <div class="sec">Grammar by group</div><div class="card list" style="padding:4px 16px">${GRAMMAR_GROUPS.map(g => { const av = g.topics.filter(t => hasLesson(t.id));
      return row(g.icon, g.name, av.length ? `${av.length} quiz${av.length>1?"zes":""} ready` : "Coming soon", av.length ? `groupPicker('${g.id}')` : "toast('Coming soon')"); }).join("")}</div>
    <div class="sec">By topic</div><div class="card list" style="padding:4px 16px">${Object.keys(LESSONS).map(id => row("📝", esc(LESSON_TOPICS[id].title), esc(LESSON_TOPICS[id].ex), `startQuiz('lesson','${id}')`)).join("")}</div>`; }
function groupPicker(gid){ const g = GRAMMAR_GROUPS.find(x => x.id === gid);
  openSheet(`<h3>${g.icon} ${g.name}</h3><p class="sub">Pick a topic or mix them all</p><div class="list" style="margin-top:10px">
    <div class="item" onclick="closeSheet();startQuiz('group','${gid}')"><div class="ico">🎲</div><div class="grow"><div class="t">Mix all</div><div class="d">Questions from every ready topic</div></div><span class="chev">›</span></div>
    ${g.topics.map(t => hasLesson(t.id) ? `<div class="item" onclick="closeSheet();startQuiz('lesson','${t.id}')"><div class="ico">📝</div><div class="grow"><div class="t">${esc(t.title)}</div><div class="d">${esc(t.ex)}</div></div><span class="chev">›</span></div>`
      : `<div class="item dis"><div class="ico">🔒</div><div class="grow"><div class="t">${esc(t.title)}</div><div class="d">Coming soon</div></div></div>`).join("")}</div>`); }
function qListTab(kind){ const L = ST[kind];
  if (kind === "saved"){ const n = bmCount();
    const bmRow = `<div class="card" style="cursor:pointer;margin-top:12px" onclick="go('bookmarks')"><div class="row"><div class="ico">⭐</div><div class="grow"><div style="font-weight:800">Bookmarked words</div><div class="sub">${n} word${n===1?"":"s"}${n>=4?" · tap to review or quiz":""}</div></div><span class="chev">›</span></div></div>
      <div class="sec">Saved questions</div>`;
    if (!L.length) return bmRow + `<div class="empty" style="padding-top:16px"><div class="e">❔</div>No saved questions yet.<br>Tap the star during a quiz to save one.</div>`;
    return bmRow + savedList(kind, L); }
  return savedList(kind, L); }
function savedList(kind, L){
  if (!L.length) return kind === "saved" ? `<div class="empty"><div class="e">⭐</div>No saved questions yet.<br>Tap the star during a quiz to save one.</div>`
    : `<div class="empty"><div class="e">🎯</div>No wrong answers — great!<br>Questions you miss will appear here.</div>`;
  return `<button class="btn full" style="margin:12px 0" onclick="startQuiz('${kind}')">Practice all (${L.length})</button>
    <div class="card" style="padding:4px 16px">${L.map((q, i) => `<div class="qitem"><div class="grow"><div class="t">${esc(q.q)}</div><div class="d">✓ ${esc(q.a)}</div><div class="sub" style="font-size:.8rem">${esc(q.sub)}</div></div>
      <button class="iconBtn" style="width:34px;height:34px" onclick="ST.${kind}.splice(${i},1);save();render()" aria-label="Remove">${ICON.close}</button></div>`).join("")}</div>
    ${kind==="wrong"?`<p class="sub" style="text-align:center">Answer a question correctly to remove it from this list.</p>`:""}`; }

/* ---------- SETTINGS ---------- */
function sw(key, label, desc){ return `<div class="set"><div class="l"><b>${label}</b>${desc?`<span>${desc}</span>`:""}</div><button class="sw ${S()[key]?"on":""}" onclick="setS('${key}',!S().${key})" aria-label="${label}"></button></div>`; }
function seg(key, label, opts){ return `<div class="setBlock"><b>${label}</b><div class="seg">${opts.map(([v, l]) => `<button class="${String(S()[key])===String(v)?"on":""}" onclick='setS("${key}",${JSON.stringify(v)})'>${l}</button>`).join("")}</div></div>`; }
function setS(k, v){ S()[k] = v; if (k === "myLv") ST.today = null; save(); if (["theme","text","colors"].includes(k)) applyTheme(); if (k === "sound" && v) SFX.pop(); if (k === "volume") SFX.right(); render(); }
function appInfo(){ try{ if (native && native.appInfo) return JSON.parse(native.appInfo()); }catch(e){} return null; }
function vSettings(){ const ai = appInfo(); const avg = ST.quiz.taken ? Math.round(ST.quiz.pctSum/ST.quiz.taken) : 0;
  const lessons = Object.keys(LESSONS).length;
  return `<div class="top"><h1>Settings</h1></div><div class="wrap">${accountSection()}
  <button class="card shareRow" onclick="shareSheet()"><span class="shIco">📤</span><span class="grow"><b>Share this app</b><span>Send Deutsch Daily to friends: WhatsApp, Gmail, Messenger or a QR code</span></span><span class="chev">›</span></button>
  <div class="sec" style="margin-top:8px">Sound & feedback</div><div class="card" style="padding:4px 16px">
    <div class="set"><div class="l" style="cursor:pointer" onclick="${S().sound ? "packSheet()" : "toast('Turn on sound effects first')"}"><b>Sound effects</b><span>${S().sound ? `Style: ${esc(curPack().name)} · <u>change</u> ›` : "Off"}</span></div><button class="sw ${S().sound?"on":""}" onclick="setS('sound',!S().sound)" aria-label="Sound effects"></button></div>${seg("volume","Volume",[["low","Low"],["medium","Medium"],["high","High"]])}${sw("vibrate","Vibrate on wrong answer","")}</div>
  <div class="sec">Pronunciation</div><div class="card" style="padding:4px 16px">
    <div class="set"><div class="l" style="cursor:pointer" onclick="voiceSheet()"><b>Voice</b><span>${esc(voiceLabel())} · <u>change</u> ›</span></div></div>
    ${seg("rate","Speaking speed",[[0.7,"Slow"],[0.9,"Normal"],[1.05,"Fast"]])}</div>
  <div class="sec">Learning</div><div class="card" style="padding:4px 16px">
    ${seg("myLv","My level (new words start here)",[["A1","A1"],["A2","A2"],["B1","B1"]])}${seg("daily","Daily new words",[[5,"5"],[10,"10"],[15,"15"],[20,"20"]])}${seg("qlen","Quiz length (all right with the 30 s timer: 5 → 100 points, 10 → 200, 20 → 300)",[[5,"5"],[10,"10"],[20,"20"]])}
    ${sw("timer","Question timer",`${timeLimit()} seconds per question, with ticking sound`)}${S().timer ? seg("timerSecs","Time per question",TIME_OPTIONS.map(n => [n, n + " s"])) : ""}${timePtsNote()}${sw("colors","Show article colours",'<span class="c-der">der</span> · <span class="c-die">die</span> · <span class="c-das">das</span>')}</div>
  ${remSection()}
  <div class="sec">Home screen</div><div class="card" style="padding:4px 16px">
    ${sw("hWotd","⭐ Word of the day","One new word every day")}${S().hWotd ? seg("wotdLv","Word of the day level",[["A1","A1"],["A2","A2"],["B1","B1"]]) : ""}
    ${sw("hTip","💡 Tipp des Tages","A short German tip every day")}${sw("hExam","🎓 Exam preparation","Goethe and telc practice: Lesen, Hören, Schreiben, Sprechen")}</div>
  <div class="sec">Appearance</div><div class="card" style="padding:4px 16px">
    ${seg("theme","Theme",[["system","System"],["light","Light"],["dark","Dark"]])}${seg("text","Text size",[["small","Small"],["medium","Medium"],["large","Large"]])}</div>
  <div class="sec">My progress</div><div class="card"><div class="stats">
    <div class="stat"><b>${learnedCount()}</b><span>Words learned</span></div><div class="stat"><b>${ST.quiz.taken}</b><span>Quizzes taken</span></div>
    <div class="stat"><b>${avg}%</b><span>Average score</span></div><div class="stat" onclick="streakSheet()" style="cursor:pointer"><b>🔥 ${streak()}</b><span>Day streak ›</span></div></div>
    <button class="btn ghost full" onclick="confirmReset()">Reset progress</button></div>
  <div class="sec">Privacy</div><div class="card" style="padding:4px 16px">${sw("stats","Share anonymous usage stats","Only counts like “app opened”. No personal data, no cookies.")}</div>
  <div class="sec">Feedback</div><div class="card"><p class="sub" style="margin:0 0 12px">Found a mistake or have an idea? I read every message.</p><button class="btn full" onclick="feedbackSheet()">✍️ Write feedback</button></div>
  <div class="sec">About</div><div class="card about" style="padding:4px 16px">
    <div class="set"><div class="l"><b>${APP.name}</b><span>Learn German in simple English</span></div></div>
    <div class="set"><div class="l"><b>App version</b></div><div class="v">${ai ? esc(ai.versionName)+" ("+esc(ai.versionCode)+")" : "Web version"}</div></div>
    <div class="set"><div class="l"><b>Content version</b></div><div class="v">v${APP.contentVersion} · ${APP.contentDate}</div></div>
    <div class="set"><div class="l"><b>Content</b></div><div class="v">${WORDS.length} words · ${lessons} lessons</div></div>
    <div class="setBlock"><button class="btn ghost full" onclick="checkUpdates()">Check for updates</button></div>
    <div class="set"><div class="l"><b>Contact</b></div><span class="link" onclick="openUrl('mailto:${APP.email}')">${APP.email}</span></div>
    <div class="set"><div class="l"><b>Developer</b><span>${APP.dev}</span></div><span class="link" onclick="openUrl('${APP.linkedin}')">${ICON.linkedin} LinkedIn</span></div>
    <div class="set"><div class="l"><b>Dictionary data</b><span>Wiktionary · CC BY-SA 4.0</span></div><span class="link" onclick="dictAbout()">Details</span></div>
    <div class="set"><div class="l"><b>Font</b><span>Plus Jakarta Sans · © 2020 The Plus Jakarta Sans Project Authors · SIL Open Font License 1.1</span></div><span class="link" onclick="openUrl('https://openfontlicense.org')">Licence</span></div>
    <div class="set"><div class="l"><b>Source code</b><span>Open source on GitHub</span></div><span class="link" onclick="openUrl('${APP.github}')">${ICON.github} GitHub</span></div>
  </div><p class="sub" style="text-align:center;margin:18px 0 6px">Made with ❤️ in Chemnitz</p></div>`; }
function confirmReset(){ openSheet(`<h3>Reset all progress?</h3><p class="sub">Learned words, points, badges, streak, leaderboard name, quiz stats, saved questions and wrong answers will be deleted (also online). Your settings stay. This cannot be undone.</p>
  <label class="rsBm"><input type="checkbox" id="rsBm"> Also delete my bookmarked words (words and story words)</label>
  <button class="btn full" style="margin-top:16px;background:var(--bad);color:#fff" onclick="doReset()">Yes, reset everything</button>
  <button class="btn ghost full" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`); }
function doReset(){ const all = !!($("#rsBm") && $("#rsBm").checked), bm = ST.bookmarks, sw = ST.storyWords, prof = ST.profile, show = S().lbShow, at = ST.lbShowAt;
  freshProgress(); Object.assign(ST, all ? {} : {bookmarks: bm || {}, storyWords: sw || {}}, prof ? {profile: prof} : {}); S().lbShow = show; if (at != null) ST.lbShowAt = at; markDay(); save(); closeSheet(); toast("Progress reset"); render(); }
function openUrl(u){ if (native && native.openUrl){ try{ native.openUrl(u); return; }catch(e){} } if (u.startsWith("mailto:")) location.href = u; else window.open(u, "_blank"); }
function checkUpdates(){ if (native && native.checkUpdates){ try{ native.checkUpdates(); toast("Checking for updates…"); return; }catch(e){} } toast("You have the latest version"); }

/* ---------- feedback (Web3Forms) ---------- */
let FB = {type:"Suggestion"};
function feedbackSheet(){ const sh = openSheet(`<h3>Write feedback</h3><p class="sub">Your message goes straight to the developer.</p>
  <div class="chips">${["Suggestion","Problem","Content mistake","Other"].map(t => `<button class="${FB.type===t?"on":""}" onclick="FB.type='${t}';this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))">${t}</button>`).join("")}</div>
  <textarea class="inp" id="fbMsg" placeholder="Your message…"></textarea>
  <input class="inp" id="fbName" placeholder="Your name (optional)">
  <input class="inp" id="fbMail" type="email" placeholder="Your email (optional, for a reply)">
  <div id="fbErr"></div><button class="btn full" id="fbSend" onclick="sendFeedback()">Send</button>`); }
function mailtoFallback(){ const m = $("#fbMsg") ? $("#fbMsg").value : "";
  const body = `${m}\n\n— ${$("#fbName")?.value || ""} ${$("#fbMail")?.value || ""}\n${APP.name} · content v${APP.contentVersion}`;
  openUrl(`mailto:${APP.feedbackTo}?subject=${encodeURIComponent(APP.name + " feedback: " + FB.type)}&body=${encodeURIComponent(body)}`); }
async function sendFeedback(){ const msg = $("#fbMsg").value.trim(), err = $("#fbErr"), btn = $("#fbSend");
  if (msg.length < 3){ err.innerHTML = `<div class="err">Please write a short message first.</div>`; return; }
  const fail = why => { btn.disabled = false; btn.textContent = "Send"; err.innerHTML = `<div class="err">Could not send: ${esc(why)}<br><button class="btn ghost small" style="margin-top:8px" onclick="mailtoFallback()">Send by email app</button></div>`; };
  if (!WEB3FORMS_KEY) return fail("feedback service is not set up yet.");
  btn.disabled = true; btn.textContent = "Sending…";
  try{ const ai = appInfo();
    const r = await fetch("https://api.web3forms.com/submit", {method:"POST", headers:{"Content-Type":"application/json", Accept:"application/json"},
      body:JSON.stringify({access_key:WEB3FORMS_KEY, subject:`${APP.name} feedback: ${FB.type}`, from_name:$("#fbName").value.trim() || "Anonymous user",
        email:$("#fbMail").value.trim() || undefined, type:FB.type, message:msg, app_version: ai ? ai.versionName : "web", content_version:APP.contentVersion})});
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.success) return fail(j.message || ("server error " + r.status));
    closeSheet(); SFX.right(); toast("Thank you! Feedback sent 💛");
  }catch(e){ fail(navigator.onLine === false ? "no internet connection." : "network error."); } }

/* ---------- update banner (called from Android) ---------- */
// Called from Android on every app open/resume when an update exists.
// kind "content": new lessons/words are downloaded -> restart to apply.
// kind "apk": a new app version must be installed.
let UPD_PENDING = [];
const UPD_LATER = {};   // "Later" only hides the message until the app is opened again
const APK_URL = "https://abrarkhan009.github.io/deutsch-daily/download/DeutschDaily.apk";
window.showUpdateBanner = function(kind, info, url, version, manual, notes){
  if (!manual && UPD_LATER[kind + version]) return;
  if (cur().s === "quiz"){ UPD_PENDING.push([kind, info, url, version, true, notes]); return; }   // don't interrupt a quiz
  if (kind === "apk") return showApkUpdate(info, url, version, notes);
  if (UPD_SHOWING === "apk") return;   // the app update is more important; new content comes with it anyway
  UPD_SHOWING = "content";
  const sh = updateModal(`<div class="updIcon">✨</div>
      <h2>New update available</h2>
      <p>New lessons, words and fixes are ready. Tap <b>Update now</b> — it only takes a second.</p>
    <div class="tip updNotes" id="updNotes" style="display:none"></div>
    <button class="btn gold full big" id="uYes">Update now</button>
    <button class="btn ghost full big" id="uNo">Later</button>`);
  sh.querySelector("#uYes").onclick = () => { UPD_SHOWING = ""; closeSheet(); if (native && native.reloadApp) native.reloadApp(); };
  loadWhatsNew(sh.querySelector("#updNotes"));
  sh.querySelector("#uNo").onclick = () => { UPD_SHOWING = ""; closeSheet(); UPD_LATER[kind + version] = 1; };
};
let UPD_SHOWING = "";
// "What's new": read the changelog from version.json and list every change newer than the content on this phone
function loadWhatsNew(box){ if (!box) return;
  fetch("https://abrarkhan009.github.io/deutsch-daily/version.json?t=" + Date.now(), {cache:"no-store"}).then(r => r.json()).then(v => {
    const items = ((v.content && v.content.changelog) || []).filter(c => c.version > APP.contentVersion).slice(0, 4).flatMap(c => c.notes || []);
    if (!items.length) return;
    box.innerHTML = `<b>What's new</b><ul>${items.slice(0, 6).map(n => `<li>${esc(n)}</li>`).join("")}</ul>`; box.style.display = "";
  }).catch(() => {}); }
function updateModal(html){ const sh = openSheet(html); sh.classList.add("center"); const g = sh.querySelector(".grab"); if (g) g.remove(); return sh; }
function showApkUpdate(info, url, version, notes){
  const name = /^\d/.test(info || "") ? info : ((info || "").match(/\d+(\.\d+)+/) || [""])[0];
  UPD_SHOWING = "apk";
  const sh = updateModal(`<svg class="logo updLogo" viewBox="28 26 146 160">${LOGO_SVG.replace(/font-family="J"/g,'font-family="Plus Jakarta Sans"')}</svg>
      <h2>Update available</h2>
      <p>Deutsch Daily <b>${esc(name)}</b> is ready. Please update the app to get the newest features and fixes.</p>
    ${notes ? `<div class="tip updNotes"><b>What's new</b>${esc(notes)}</div>` : ""}
    <p class="updSmall">✅ Your progress is kept. After the download, open the file and tap <b>Install</b>.</p>
    <button class="btn gold full big" id="uYes">Update now</button>
    <button class="btn ghost full big" id="uNo">Later</button>`);
  sh.querySelector("#uYes").onclick = () => { UPD_SHOWING = ""; closeSheet(); openUrl(APK_URL); };   // always the official download page, never a link from version.json
  sh.querySelector("#uNo").onclick = () => { UPD_SHOWING = ""; closeSheet(); UPD_LATER["apk" + version] = 1; };
}
function flushUpdates(){ if (!UPD_PENDING.length || cur().s === "quiz") return;
  const list = UPD_PENDING; UPD_PENDING = []; setTimeout(() => list.forEach(a => window.showUpdateBanner(...a)), 600); }

/* ---------- start ---------- */
load(); migrate(); sesLoad(); welcomeCheck(); applyTheme(); checkFreeze(); markDay(); srsFill(); remSync(); trackStart();
if (matchMedia) try{ matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme); }catch(e){}
render();
cloudInit();
