import { APP, WEB3FORMS_KEY } from "../core/config";
import { $, esc } from "../core/dom";
import { appInfo, openUrl } from "../core/native";
import { SFX } from "../core/sound";
import { closeSheet, openSheet, toast } from "../core/ui";
import { expose, exposeVar } from "../core/bridge";

/* ---------- feedback (Web3Forms) ---------- */
let FB = {type:"Suggestion"};
function feedbackSheet(){ openSheet(`<h3>Write feedback</h3><p class="sub">Your message goes straight to the developer.</p>
  <div class="chips">${["Suggestion","Problem","Content mistake","Other"].map(t => `<button class="${FB.type===t?"on":""}" onclick="FB.type='${t}';this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))">${t}</button>`).join("")}</div>
  <textarea class="inp" id="fbMsg" placeholder="Your message…"></textarea>
  <input class="inp" id="fbName" placeholder="Your name (optional)">
  <input class="inp" id="fbMail" type="email" placeholder="Your email (optional, for a reply)">
  <div id="fbErr"></div><button class="btn full" id="fbSend" onclick="sendFeedback()">Send</button>`); }
function mailtoFallback(){ const m = $<HTMLInputElement>("#fbMsg") ? $<HTMLInputElement>("#fbMsg").value : "";
  const body = `${m}\n\n— ${$("#fbName")?.value || ""} ${$("#fbMail")?.value || ""}\n${APP.name} · content v${APP.contentVersion}`;
  openUrl(`mailto:${APP.feedbackTo}?subject=${encodeURIComponent(APP.name + " feedback: " + FB.type)}&body=${encodeURIComponent(body)}`); }
async function sendFeedback(){ const msg = $<HTMLInputElement>("#fbMsg").value.trim(), err = $("#fbErr"), btn = $("#fbSend");
  if (msg.length < 3){ err.innerHTML = `<div class="err">Please write a short message first.</div>`; return; }
  const fail = (why: any) => { btn.disabled = false; btn.textContent = "Send"; err.innerHTML = `<div class="err">Could not send: ${esc(why)}<br><button class="btn ghost small" style="margin-top:8px" onclick="mailtoFallback()">Send by email app</button></div>`; };
  if (!WEB3FORMS_KEY) return fail("feedback service is not set up yet.");
  btn.disabled = true; btn.textContent = "Sending…";
  try{ const ai = appInfo();
    const r = await fetch("https://api.web3forms.com/submit", {method:"POST", headers:{"Content-Type":"application/json", Accept:"application/json"},
      body:JSON.stringify({access_key:WEB3FORMS_KEY, subject:`${APP.name} feedback: ${FB.type}`, from_name:$<HTMLInputElement>("#fbName").value.trim() || "Anonymous user",
        email:$<HTMLInputElement>("#fbMail").value.trim() || undefined, type:FB.type, message:msg, app_version: ai ? ai.versionName : "web", content_version:APP.contentVersion})});
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.success) return fail(j.message || ("server error " + r.status));
    closeSheet(); SFX.right(); toast("Thank you! Feedback sent 💛");
  }catch(e){ fail(navigator.onLine === false ? "no internet connection." : "network error."); } }

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ feedbackSheet, mailtoFallback, sendFeedback });
exposeVar("FB", () => FB, (v: any) => { FB = v; });
