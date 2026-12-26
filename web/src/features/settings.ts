import { accountSection } from "../cloud/account";
import { LESSONS } from "../content/grammar";
import { WORDS } from "../content/parse";
import { APP } from "../core/config";
import { $, esc } from "../core/dom";
import { learnedCount } from "../core/lexicon";
import { appInfo, native } from "../core/native";
import { TIME_OPTIONS, timeLimit, timePtsNote } from "../core/points";
import { render } from "../core/router";
import { curPack } from "../core/sound";
import { voiceCredit, voiceLabel } from "../core/speech";
import { S, ST, freshProgress, save } from "../core/state";
import { markDay, streak } from "../core/streak";
import { ICON, closeSheet, openSheet, seg, sw, toast } from "../core/ui";
import { remSection } from "./review";
import { whatsNewRow } from "./whatsnew";
import { expose } from "../core/bridge";
import { act } from "../core/act";

export function progressStats(){
  const avg = ST.quiz.taken ? Math.round(ST.quiz.pctSum/ST.quiz.taken) : 0;
  return `<div class="stats">
    <div class="stat"><b>${learnedCount()}</b><span>Words learned</span></div><div class="stat"><b>${ST.quiz.taken}</b><span>Quizzes taken</span></div>
    <div class="stat"><b>${avg}%</b><span>Average score</span></div><div class="stat" ${act("click", ["streakSheet"])} style="cursor:pointer"><b>🔥 ${streak()}</b><span>Day streak ›</span></div></div>`;
}

export function vSettings(){ const ai = appInfo();
  const lessons = Object.keys(LESSONS).length;
  return `<div class="top"><h1>Settings</h1></div><div class="wrap">${accountSection()}
  <button class="card shareRow" ${act("click", ["shareSheet"])}><span class="shIco">📤</span><span class="grow"><b>Share this app</b><span>Send Deutsch Daily to friends: WhatsApp, Gmail, Messenger or a QR code</span></span><span class="chev">›</span></button>
  <div class="sec" style="margin-top:8px">Sound & feedback</div><div class="card" style="padding:4px 16px">
    <div class="set"><div class="l" style="cursor:pointer" ${act("click", S().sound ? ["packSheet"] : ["toast", "Turn on sound effects first"])}><b>Sound effects</b><span>${S().sound ? `Style: ${esc(curPack().name)} · <u>change</u> ›` : "Off"}</span></div><button class="sw ${S().sound?"on":""}" ${act("click", ["toggleS", "sound"])} aria-label="Sound effects"></button></div>${seg("volume","Volume",[["low","Low"],["medium","Medium"],["high","High"]])}${sw("vibrate","Vibrate on wrong answer","")}</div>
  <div class="sec">Pronunciation</div><div class="card" style="padding:4px 16px">
    <div class="set"><div class="l" style="cursor:pointer" ${act("click", ["voiceSheet"])}><b>Voice</b><span>${esc(voiceLabel())} · <u>change</u> ›</span></div></div>
    ${seg("rate","Speaking speed",[[0.7,"Slow"],[0.9,"Normal"],[1.05,"Fast"]])}</div>
  <div class="sec">Learning</div><div class="card" style="padding:4px 16px">
    ${seg("myLv","My level (new words start here)",[["A1","A1"],["A2","A2"],["B1","B1"]])}${seg("daily","Daily new words",[[5,"5"],[10,"10"],[15,"15"],[20,"20"]])}${seg("qlen","Quiz length (all right with the 30 s timer: 5 → 100 points, 10 → 200, 20 → 300)",[[5,"5"],[10,"10"],[20,"20"]])}
    ${sw("timer","Question timer",`${timeLimit()} seconds per question, with ticking sound`)}${S().timer ? seg("timerSecs","Time per question",TIME_OPTIONS.map(n => [n, n + " s"])) : ""}${timePtsNote()}${sw("colors","Show article colours",'<span class="c-der">der</span> · <span class="c-die">die</span> · <span class="c-das">das</span>')}</div>
  ${remSection()}
  <div class="sec">Home screen</div><p class="sub">Choose what you see on Home. Exam prep is always available in Activities.</p><div class="card" style="padding:4px 16px">
    ${sw("hWotd","⭐ Word of the day","One new word every day")}${S().hWotd ? seg("wotdLv","Word of the day level",[["A1","A1"],["A2","A2"],["B1","B1"]]) : ""}
    ${sw("hTip","💡 Tipp des Tages","A short German tip every day")}${sw("hExam","🎓 Exam preparation","Goethe and telc practice: Lesen, Hören, Schreiben, Sprechen")}${sw("hHotel","🛎️ Hotel job","Words, listening, speaking, reading and writing for a hotel reception. Always available in Practice too.")}</div>
  <div class="sec">Appearance</div><div class="card" style="padding:4px 16px">
    ${seg("theme","Theme",[["system","System"],["light","Light"],["dark","Dark"]])}${seg("text","Text size",[["small","Small"],["medium","Medium"],["large","Large"]])}</div>
  <div class="sec">My progress</div><div class="card">${progressStats()}
    <button class="btn ghost full" ${act("click", ["confirmReset"])}>Reset progress</button></div>
  <div class="sec">Privacy</div><div class="card" style="padding:4px 16px">${sw("stats","Share anonymous usage stats","Only counts like “app opened”. No personal data, no cookies.")}${native?.listen ? `<div class="sub" style="padding:10px 0 12px;border-top:1px solid var(--line)">🎤 <b>Microphone:</b> only used when you tap 🎤 in Sprich mit Lena. Your phone's speech service (usually Google) turns your voice into text; Deutsch Daily doesn't record or keep your voice.</div>` : ""}</div>
  <div class="sec">Feedback</div><div class="card"><p class="sub" style="margin:0 0 12px">Found a mistake or have an idea? I read every message.</p><button class="btn full" ${act("click", ["feedbackSheet"])}>✍️ Write feedback</button></div>
  <div class="sec">About</div><div class="card about" style="padding:4px 16px">
    <div class="set"><div class="l"><b>${APP.name}</b><span>Learn German in simple English</span></div></div>
    <div class="set"><div class="l"><b>App version</b></div><div class="v">${ai ? esc(ai.versionName)+" ("+esc(ai.versionCode)+")" : "Web version"}</div></div>
    <div class="set"><div class="l"><b>Content version</b></div><div class="v">v${APP.contentVersion} · ${APP.contentDate}</div></div>
    ${whatsNewRow()}
    <div class="set"><div class="l"><b>Content</b></div><div class="v">${WORDS.length} words · ${lessons} lessons</div></div>
    <div class="setBlock"><button class="btn ghost full" ${act("click", ["checkUpdates"])}>Check for updates</button></div>
    <div class="set"><div class="l"><b>Contact</b></div><span class="link" ${act("click", ["openUrl", "mailto:" + String(APP.email)])}>${APP.email}</span></div>
    <div class="set"><div class="l"><b>Developer</b><span>${APP.dev}</span></div><span class="link" ${act("click", ["openUrl", String(APP.linkedin)])}>${ICON.linkedin} LinkedIn</span></div>
    <div class="set"><div class="l"><b>Dictionary data</b><span>Wiktionary · CC BY-SA 4.0</span></div><span class="link" ${act("click", ["dictAbout"])}>Details</span></div>
    ${voiceCredit()}
    <div class="set"><div class="l"><b>Font</b><span>Plus Jakarta Sans · © 2020 The Plus Jakarta Sans Project Authors · SIL Open Font License 1.1</span></div><span class="link" ${act("click", ["openUrl", "https://openfontlicense.org"])}>Licence</span></div>
    <div class="set"><div class="l"><b>Source code</b><span>Open source on GitHub</span></div><span class="link" ${act("click", ["openUrl", String(APP.github)])}>${ICON.github} GitHub</span></div>
    <div class="set"><div class="l"><b>Licence</b><span>© 2026 ${APP.dev} · GPL-3.0: free software, without any warranty</span></div><span class="link" ${act("click", ["openUrl", String(APP.github) + "/blob/main/LICENSE"])}>Licence</span></div>
  </div><p class="sub" style="text-align:center;margin:18px 0 6px">Made with ❤️ in Chemnitz</p></div>`; }
function confirmReset(){ openSheet(`<h3>Reset all progress?</h3><p class="sub">Learned words, points, badges, streak, leaderboard name, quiz stats, saved questions and wrong answers will be deleted (also online). Your settings stay. This cannot be undone.</p>
  <label class="rsBm"><input type="checkbox" id="rsBm"> Also delete my bookmarked words (words and story words)</label>
  <button class="btn full" style="margin-top:16px;background:var(--bad);color:#fff" ${act("click", ["doReset"])}>Yes, reset everything</button>
  <button class="btn ghost full" style="margin-top:8px" ${act("click", ["closeSheet"])}>Cancel</button>`); }
function doReset(){ const all = !!($("#rsBm") && $<HTMLInputElement>("#rsBm").checked), bm = ST.bookmarks, sw = ST.storyWords, prof = ST.profile, show = S().lbShow, at = ST.lbShowAt;
  freshProgress(); Object.assign(ST, all ? {} : {bookmarks: bm || {}, storyWords: sw || {}}, prof ? {profile: prof} : {}); S().lbShow = show; if (at != null) ST.lbShowAt = at; markDay(); save(); closeSheet(); toast("Progress reset"); render(); }
function checkUpdates(){ if (native && native.checkUpdates){ try{ native.checkUpdates(); toast("Checking for updates…"); return; }catch(e){} } toast("You have the latest version"); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ confirmReset, doReset, checkUpdates });
