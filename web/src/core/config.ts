import LOGO_TEXT from "../../assets/logo.svg.part";
import { expose } from "./bridge";

const CONTENT_VERSION = __CONTENT_VERSION__, CONTENT_DATE = __CONTENT_DATE__;
export const LOGO_SVG = LOGO_TEXT;
export const HOME_CARDS = ["hWotd", "hTip", "hExam"];
export const APP = {name:"Deutsch Daily", contentVersion: CONTENT_VERSION, contentDate: CONTENT_DATE,
  email:"engr.abrar096@gmail.com", feedbackTo:"engrabrar1990@gmail.com",
  dev:"Muhammad Abrar Khan", linkedin:"https://www.linkedin.com/in/abrar-khan-35b456b0",
  github:"https://github.com/AbrarKhan009/deutsch-daily"};
export const WEB3FORMS_KEY = "8377995b-2048-462f-be21-3fd451de001d";
export const GOATCOUNTER = "deutschdaily";
/* ---------- storage ---------- */
export const KEY = "dd_state_v1";
export const DEFAULTS = {settings:{sound:true, volume:"medium", vibrate:true, daily:10, qlen:10, colors:true,
  theme:"system", text:"medium", stats:true, timer:true, timerSecs:30, soundPack:"classic", lbShow:false, examLv:"A1", picSkip:true, voice:"", rate:0.9, wotdLv:"A1", myLv:"A1", hWotd:false, hTip:false, hExam:false, remOn:false, remH:19}, learned:{}, bookmarks:{}, saved:[], wrong:[],
  quiz:{taken:0, pctSum:0}, days:[], today:null, flags:{}, xp:{days:{}}, read:{}, exam:{}, exText:{}, picOk:{}, storyWords:{}, tricks:{}, spent:{}, freezes:{}, lsDone:{}, paid:{}, srs:{}};
   // "Later" only hides the message until the app is opened again
export const APK_URL = "https://abrarkhan009.github.io/deutsch-daily/download/DeutschDaily.apk";

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ APP });
