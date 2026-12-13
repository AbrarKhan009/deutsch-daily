import { $ } from "./dom";
import { cur, render } from "./router";
import { S, save } from "./state";
import { openSheet } from "./ui";
import { expose, exposeVar } from "./bridge";
import { act } from "./act";

/* ---------- sound (Web Audio, no files) ---------- */
let AC: any = null, MASTER: any = null;
function audio(){ if (!S().sound) return null;
  try{ if (!AC){ AC = new (window.AudioContext || window.webkitAudioContext)();
      const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .2;
      MASTER = AC.createGain(); MASTER.connect(comp); comp.connect(AC.destination); }
    if (AC.state === "suspended") AC.resume();
    MASTER.gain.value = {low:.45, medium:.8, high:1.25}[S().volume] || .8; return AC; }catch(e){ return null; } }
function tone(f: any, t0: any, dur: any, {type="sine", vol=.5, f2=null as number | null, attack=.005}={}){
  const o: any = AC.createOscillator(), g: any = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(MASTER); o.start(t0); o.stop(t0 + dur + .02); }
function buzz(f: any, t: any, dur: any, vol: any, f2?: any){ // filtered sawtooth+square: a clear "bzz" that phone speakers reproduce
  const o1: any = AC.createOscillator(), o2: any = AC.createOscillator(), g: any = AC.createGain(), lp: any = AC.createBiquadFilter();
  o1.type = "sawtooth"; o2.type = "square"; o1.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 1.01, t);
  if (f2){ o1.frequency.exponentialRampToValueAtTime(f2, t + dur); o2.frequency.exponentialRampToValueAtTime(f2 * 1.01, t + dur); }
  lp.type = "lowpass"; lp.frequency.value = 2200;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.setValueAtTime(vol, t + dur * .7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(MASTER); o1.start(t); o2.start(t); o1.stop(t + dur + .02); o2.stop(t + dur + .02); }
function bell(f: any, t: any, vol=.5){ tone(f, t, .55, {vol}); tone(f*2.01, t, .3, {vol:vol*.35}); tone(f*3.02, t, .15, {vol:vol*.15}); }
function mallet(f: any, t: any, vol=.45){ tone(f, t, .38, {vol}); tone(f*4, t, .07, {vol:vol*.28}); tone(f*9.8, t, .02, {vol:vol*.1}); }
   // marimba-like
function noise(t: any, dur: any, vol: any, ftype="highpass", freq=4000){ const n: any = Math.floor(AC.sampleRate * dur), buf: any = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src: any = AC.createBufferSource(), f: any = AC.createBiquadFilter(), g: any = AC.createGain(); src.buffer = buf; f.type = ftype; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); src.connect(f); f.connect(g); g.connect(MASTER); src.start(t); src.stop(t + dur + .02); }
function brass(f: any, t: any, dur: any, vol=.25, wobble=false){ // trumpet-like: two detuned saws through an opening filter
  const o1: any = AC.createOscillator(), o2: any = AC.createOscillator(), lp: any = AC.createBiquadFilter(), g: any = AC.createGain();
  o1.type = o2.type = "sawtooth"; o1.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 1.006, t);
  if (wobble){ const lfo: any = AC.createOscillator(), lg: any = AC.createGain(); lfo.frequency.value = 6; lg.gain.value = f * .03; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency); lfo.start(t); lfo.stop(t + dur + .05); }
  lp.type = "lowpass"; lp.frequency.setValueAtTime(700, t); lp.frequency.linearRampToValueAtTime(3200, t + .06); lp.frequency.linearRampToValueAtTime(1800, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .03); g.gain.setValueAtTime(vol, t + dur * .8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .08);
  o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(MASTER); o1.start(t); o2.start(t); o1.stop(t + dur + .1); o2.stop(t + dur + .1); }
function whoosh(t: any, dur: any, vol: any, f1: any, f2: any){ const n: any = Math.floor(AC.sampleRate * dur), buf: any = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src: any = AC.createBufferSource(), f: any = AC.createBiquadFilter(), g: any = AC.createGain(); src.buffer = buf; f.type = "bandpass"; f.Q.value = 1.2;
  f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(MASTER); src.start(t); src.stop(t + dur + .02); }
function chip(f: any, t: any, dur=.09, vol=.18){ tone(f, t, dur, {type:"square", vol, attack:.002}); }
                             // 8-bit
// Sound styles: every style defines the same events. All stay in a range phone speakers can play.
const SOUND_PACKS: any = {
  classic: {name:"Classic bells", desc:"Bright bells and a happy fanfare",
    right: (t: any) => { bell(1318.5, t, .5); bell(1760, t + .11, .55); },
    wrong: (t: any) => { buzz(330, t, .14, .32); buzz(247, t + .16, .42, .36, 196); },
    pop: (t: any, r: any) => { whoosh(t, .16, .22, 900, 4000); bell(1046.5*r, t + .08, .45); bell(1567.98*r, t + .16, .5); tone(3136*r, t + .22, .25, {vol:.07}); },
    celebrate: (t: any) => { const run = [783.99, 1046.5, 1318.5, 1567.98];
      run.forEach((f, i) => { tone(f, t + i*.09, .22, {type:"triangle", vol:.42}); tone(f*2, t + i*.09, .12, {vol:.1}); });
      [1046.5, 1318.5, 1567.98].forEach(f => { tone(f, t + .42, 1.3, {type:"triangle", vol:.26}); tone(f*1.005, t + .42, 1.3, {type:"sine", vol:.12}); });
      tone(2093, t + .42, 1.1, {type:"sine", vol:.16});
      [0, .1, .2, .32, .45, .6].forEach((d, i) => tone(2400 + i*260, t + .5 + d, .14, {vol:.09}));
      bell(2093, t + 1.25, .22); },
    done: (t: any) => { [523.25, 659.25, 783.99].forEach((f, i) => tone(f, t + i*.12, .25, {type:"triangle", vol:.38}));
      [659.25, 783.99, 1046.5].forEach(f => tone(f, t + .4, .8, {type:"triangle", vol:.22})); },
    tick: (t: any) => { tone(1500, t, .04, {type:"square", vol:.07}); tone(3000, t, .02, {vol:.04}); },
    tickUrgent: (t: any) => { tone(1046.5, t, .09, {type:"square", vol:.16}); tone(2093, t, .05, {vol:.1}); },
    timeUp: (t: any) => { buzz(440, t, .18, .3, 415); buzz(392, t + .2, .18, .3, 370); buzz(330, t + .4, .5, .34, 220); },
    soft: (t: any) => { tone(523.25, t, .4, {type:"triangle", vol:.3}); tone(440, t + .28, .6, {type:"triangle", vol:.28}); } },
  marimba: {name:"Soft marimba", desc:"Warm wooden notes, calm and gentle",
    right: (t: any) => { mallet(783.99, t, .5); mallet(1046.5, t + .12, .5); },
    wrong: (t: any) => { mallet(392, t, .45); mallet(370, t + .16, .45); tone(330, t + .16, .3, {type:"triangle", vol:.2}); },
    pop: (t: any, r: any) => { mallet(1046.5*r, t, .42); mallet(1318.5*r, t + .07, .42); mallet(1567.98*r, t + .14, .48); },
    celebrate: (t: any) => { [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => mallet(f, t + i*.11, .45));
      [1046.5, 1318.5, 1567.98].forEach(f => mallet(f, t + .8, .32)); [1046.5, 1318.5, 1567.98].forEach(f => mallet(f, t + 1.15, .38)); },
    done: (t: any) => { [659.25, 783.99, 1046.5].forEach((f, i) => mallet(f, t + i*.14, .42)); },
    tick: (t: any) => { tone(950, t, .03, {vol:.16}); },
    tickUrgent: (t: any) => { mallet(1174.7, t, .32); },
    timeUp: (t: any) => { [783.99, 659.25, 523.25, 392].forEach((f, i) => mallet(f, t + i*.15, .45)); },
    soft: (t: any) => { mallet(659.25, t, .35); mallet(523.25, t + .25, .35); } },
  arcade: {name:"Arcade 8-bit", desc:"Retro video-game coins and blips",
    right: (t: any) => { chip(987.77, t, .07, .2); chip(1318.5, t + .07, .22, .2); },
    wrong: (t: any) => { tone(523.25, t, .35, {type:"square", vol:.18, f2:196, attack:.002}); chip(196, t + .36, .12, .16); },
    pop: (t: any, r: any) => { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => chip(f*r, t + i*.035, .05, .16)); chip(1567.98*r, t + .18, .14, .14); },
    celebrate: (t: any) => { [[523.25,.1],[659.25,.1],[783.99,.1],[1046.5,.2],[783.99,.1],[1046.5,.55]].reduce((d, [f, l]) => { chip(f, t + d, l, .18); chip(f*2, t + d, l*.6, .05); return d + l + .02; }, 0);
      [1046.5, 1318.5, 1567.98].forEach(f => chip(f, t + 1.3, .5, .09)); },
    done: (t: any) => { [659.25, 783.99, 1046.5].forEach((f, i) => chip(f, t + i*.1, .1, .17)); chip(1318.5, t + .32, .3, .15); },
    tick: (t: any) => { chip(1760, t, .025, .06); },
    tickUrgent: (t: any) => { chip(1046.5, t, .06, .15); chip(2093, t + .06, .04, .08); },
    timeUp: (t: any) => { [523.25, 493.88, 466.16, 440].forEach((f, i) => chip(f, t + i*.17, .15, .18)); tone(440, t + .7, .5, {type:"square", vol:.16, f2:220, attack:.002}); },
    soft: (t: any) => { chip(659.25, t, .15, .14); chip(523.25, t + .18, .3, .14); } },
  gameshow: {name:"Game show", desc:"Big wins, buzzers, drumroll and fanfare",
    right: (t: any) => { bell(1567.98, t, .5); bell(2093, t + .09, .5); bell(2637, t + .18, .45); tone(1500, t + .05, .25, {vol:.08, f2:3200}); noise(t + .18, .35, .1, "highpass", 7000); },
    wrong: (t: any) => { buzz(233, t, .55, .38); buzz(311, t, .55, .16); },
    pop: (t: any, r: any) => { noise(t, .05, .3, "highpass", 6000); bell(2637*r, t + .03, .4); bell(3136*r, t + .1, .42); noise(t + .1, .35, .12, "highpass", 8000); tone(1975.5*r, t + .2, .3, {vol:.12}); },
    celebrate: (t: any) => { for (let i = 0; i < 18; i++) noise(t + i*.045, .04, .12 + i*.02, "bandpass", 1800);     // drumroll
      noise(t + .82, 1.3, .32, "highpass", 5000);                                                              // cymbal crash
      [[392,.12],[523.25,.12],[659.25,.12]].forEach(([f, d], i) => brass(f, t + .82 + i*.13, d, .3));
      [523.25, 659.25, 783.99, 1046.5].forEach(f => brass(f, t + 1.22, 1.0, .2)); bell(2093, t + 1.25, .25); },
    done: (t: any) => { noise(t, .5, .1, "bandpass", 1800); brass(523.25, t + .2, .14, .3); [659.25, 783.99, 1046.5].forEach(f => brass(f, t + .38, .7, .2)); },
    tick: (t: any) => { noise(t, .02, .25, "highpass", 3000); },
    tickUrgent: (t: any) => { noise(t, .03, .35, "highpass", 2500); tone(1396.9, t, .06, {vol:.25}); },
    timeUp: (t: any) => { [[392,.28],[369.99,.28],[349.23,.28],[329.63,.9]].reduce((d, [f, l], i) => { brass(f, t + d, l, .32, i === 3); return d + l + .04; }, 0); },
    soft: (t: any) => { brass(392, t, .25, .22); brass(329.63, t + .3, .5, .22); } }
};
export const SFX: any = {};
["right","wrong","pop","celebrate","done","tick","tickUrgent","timeUp","soft"].forEach(k => SFX[k] = () => {
  if ((k === "wrong" || k === "timeUp") && S().vibrate && navigator.vibrate) try{ navigator.vibrate(k === "wrong" ? [70, 40, 120] : [120, 60, 120]); }catch(e){}
  if (!audio()) return;
  const pack = SOUND_PACKS[S().soundPack] || SOUND_PACKS.classic;
  let r = 1;
  if (k === "pop"){ const now = Date.now(); COMBO.n = now - COMBO.at < 10000 ? Math.min(COMBO.n + 1, 6) : 0; COMBO.at = now; r = Math.pow(2, [0, 2, 4, 5, 7, 9, 12][COMBO.n] / 12); }
  const play: any = () => { try{ (pack[k] || SOUND_PACKS.classic[k])(AC.currentTime + .02, r); }catch(e){} };
  if (AC.state !== "running" && AC.resume) AC.resume().then(play, play); else play(); });
// Phones start the audio output only after a touch, and that takes a moment. Start it on the very first touch (before the
// tap's click runs), so the first sound of a session is not lost.
function unlockAudio(){ if (AC && AC.state === "running") return; const a = audio(); if (!a) return;
  try{ const s = a.createBufferSource(); s.buffer = a.createBuffer(1, 1, 22050); s.connect(a.destination); s.start(0); }catch(e){} }
["pointerdown", "touchstart", "keydown"].forEach(ev => document.addEventListener(ev, unlockAudio, {capture: true, passive: true}));
export const COMBO = {n: 0, at: 0};
function previewPack(id: any){ const play: any = (k: any) => { if (!audio()) return; try{ (SOUND_PACKS[id] || SOUND_PACKS.classic)[k](AC.currentTime, 1); }catch(e){} };
  play("right"); setTimeout(() => play("wrong"), 750); setTimeout(() => play("done"), 1700); }
export const curPack = () => SOUND_PACKS[S().soundPack] || SOUND_PACKS.classic;
function packList(){ return Object.entries(SOUND_PACKS).map(([id, p]) => `<div class="pack ${(S().soundPack || "classic") === id ? "on" : ""}" ${act("click", ["pickPack", String(id)])}>
    <span class="radio"></span><div class="grow"><b>${(p as any).name}</b><span>${(p as any).desc}</span></div>
    <button class="play" ${act("click", ["stop"], ["previewPack", String(id)])} aria-label="Preview">▶</button></div>`).join(""); }
function packSheet(){ openSheet(`<h3>Sound style</h3><p class="sub" style="margin:2px 0 0">Tap a style to choose it. Tap ▶ to hear correct, wrong and complete.</p>
  <div class="packs" id="packs">${packList()}</div><button class="btn full" style="margin-top:14px" ${act("click", ["closeSheet"])}>Done</button>`); }
function pickPack(id: any){ S().soundPack = id; save(); SFX.right(); const l = $("#packs"); if (l) l.innerHTML = packList(); if (cur().s === "settings") render(); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ audio, previewPack, packSheet, pickPack });
exposeVar("AC", () => AC, (v: any) => { AC = v; });
