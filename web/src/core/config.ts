import LOGO_TEXT from "../../assets/logo.svg.part";
import { expose } from "./bridge";

const CONTENT_VERSION = __CONTENT_VERSION__, CONTENT_DATE = __CONTENT_DATE__;
export const LOGO_SVG = LOGO_TEXT;
export const HOME_CARDS = ["hWotd", "hTip", "hExam"];
export const APP = {name:"Deutsch Daily", contentVersion: CONTENT_VERSION, contentDate: CONTENT_DATE,
  email:"engr.abrar096@gmail.com", feedbackTo:"engrabrar1990@gmail.com",
  dev:"Muhammad Abrar Khan", linkedin:"https://www.linkedin.com/in/abrar-khan-35b456b0",
  github:"https://github.com/AbrarKhan009/deutsch-daily"};
export const GOATCOUNTER = "deutschdaily";
/* ---------- storage ---------- */
export const KEY = "dd_state_v1";
export const DEFAULTS = {settings:{sound:true, volume:"medium", vibrate:true, daily:10, qlen:10, colors:true,
  theme:"system", text:"medium", stats:true, timer:true, timerSecs:30, soundPack:"classic", lbShow:false, examLv:"A1", rainLv:"medium", picSkip:true, voice:"", rate:0.9, wotdLv:"A1", myLv:"A1", hWotd:false, hTip:false, hExam:false, hHotel:true, remOn:false, remH:19}, learned:{}, bookmarks:{}, saved:[], wrong:[],
  quiz:{taken:0, pctSum:0}, days:[], today:null, flags:{}, xp:{days:{}}, read:{}, exam:{}, exText:{}, picOk:{}, storyWords:{}, miss:{}, talk:{}, tricks:{}, spent:{}, freezes:{}, lsDone:{}, paid:{}, srs:{}, games:{day:"", pts:0, rain:0, pairs:{}, puz:{}}};
   // "Later" only hides the message until the app is opened again
export const APK_URL = "https://abrarkhan009.github.io/deutsch-daily/download/DeutschDaily.apk";

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ APP });
