import { vAdmin } from "./cloud/admin";
import { vLeaderboard } from "./cloud/leaderboard";
import { $ } from "./core/dom";
import { back, cur, playing, render, section } from "./core/router";
import { TURNS, stopTurns } from "./core/speech";
import { ico } from "./features/homeArt";
import { closeSheet, sheetOpen } from "./core/ui";
import { vBookmarks } from "./features/bookmarks";
import { vDict } from "./features/dictionary";
import { vExSet, vExSpeak, vExWords, vExWrite, vExam } from "./features/exam";
import { vCaseList } from "./features/games/cases";
import { factoryBack, factoryLeft, vFactory } from "./features/games/factory";
import { lobbyBack, lobbyLoop, vLobby } from "./features/games/lobby";
import { pairsBack, pairsLeft, vPairs } from "./features/games/pairs";
import { puzzleLeft, vPuzzle } from "./features/games/puzzle";
import { rainBack, rainLoop, vRain } from "./features/games/rain";
import { roundBack, roundLeft, vRound } from "./features/games/round";
import { vGameOver } from "./features/games/shared";
import { trainBack, trainLeft, vTrain, vTrainList } from "./features/games/train";
import { vGrammar, vGroup, vLesson } from "./features/grammar";
import { vHome, vSaved, vMe, vPractice, vExtras, vWrong, vGames, vReview } from "./features/home";
import { picAutoSay } from "./features/pictures";
import { FUN_SCREENS, funCheck, vBadges } from "./features/progress";
import { vQuizHub } from "./features/quiz/hub";
import { qz, quitQuiz, startTimer, stopTimer, vQuiz, vResult } from "./features/quiz/quiz";
import { vReading, vStory } from "./features/reading";
import { vSettings } from "./features/settings";
import { vWhatsNew } from "./features/whatsnew";
import { vHear, vHearList } from "./features/hear";
import { vHotel, vHotelPart } from "./features/hotel";
import { vChat, vTalk } from "./features/talk";
import { bDraw, tSwipe, vTGroup, vTrick, vTricks } from "./features/tricks";
import { flushUpdates } from "./features/updates";
import { vLvTest, vWelcome } from "./features/welcome";
import { vCategory, vLearned, vToday, vWords } from "./features/words";
import { act } from "./core/act";

   // tapping the open section again goes to its start
window.appBack = function(){
  if (sheetOpen){ closeSheet(); return true; }
  if (cur().s === "quiz"){ quitQuiz(); return true; }
  if (cur().s === "rain"){ rainBack(); return true; }
  if (cur().s === "pairs"){ pairsBack(); return true; }
  if (cur().s === "lobby"){ lobbyBack(); return true; }
  if (cur().s === "zug"){ trainBack(); return true; }
  if (cur().s === "fabrik"){ factoryBack(); return true; }
  if (cur().s === "uhr" || cur().s === "katze" || cur().s === "fall"){ roundBack(); return true; }
  if (back()) return true;
  if (cur().s === "home" && cur().tab !== "learn"){ cur().tab = "learn"; render(); return true; }
  return false; };
export function renderScreen(scrollTop: any){ const c = cur(); const app = $("#app");
  const R = {welcome:vWelcome, lvtest:vLvTest, badges:vBadges, tricks:vTricks, tgroup:vTGroup, trick:vTrick, admin:vAdmin, leaderboard:vLeaderboard, dict:vDict, reading:vReading, story:vStory, exam:vExam, exset:vExSet, exwrite:vExWrite, exspeak:vExSpeak, exwords:vExWords, home:vHome, practice:vPractice, saved:vSaved, me:vMe, extras:vExtras, wrong:vWrong, games:vGames, review:vReview, words:vWords, bookmarks:vBookmarks, category:vCategory, today:vToday, learned:vLearned, grammar:vGrammar, group:vGroup,
    lesson:vLesson, quizhub:vQuizHub, settings:vSettings, whatsnew:vWhatsNew, talk:vTalk, chat:vChat, hotel:vHotel, hotelpart:vHotelPart, hearlist:vHearList, hear:vHear, quiz:vQuiz, result:vResult, rain:vRain, pairs:vPairs, puzzle:vPuzzle, lobby:vLobby, zuglist:vTrainList, zug:vTrain, fabrik:vFactory, uhr:vRound, katze:vRound, faelle:vCaseList, fall:vRound, gameover:vGameOver}[c.s];
  app.innerHTML = R ? R(c) : "";
  const noNav = playing() || ["result", "gameover", "welcome", "lvtest"].includes(c.s);
  app.classList.toggle("noNav", noNav);
  let nav = $<HTMLElement>(".nav"); if (!nav){ nav = document.createElement("nav"); nav.className = "nav"; document.body.appendChild(nav); }
  nav.classList.toggle("hide", noNav);
  const current = section();
  const sec = current === "quiz" ? "practice" : ["words","grammar"].includes(current) ? "home" : current;
  nav.innerHTML = [["home","Home"],["practice","Practice"],["saved","Saved"],["me","Me"],["settings","Settings"]].map(([k,l]) =>
    `<button class="${sec===k?"on":""}" ${act("click", ["navTo", k])}><span class="pill">${ico(k!)}</span>${l}</button>`).join("");
  document.documentElement.style.setProperty("--navH", noNav ? "0px" : nav.offsetHeight + "px");   // bottom buttons (Start quiz) sit above the menu, never on top of it
  if (scrollTop) window.scrollTo(0, 0);
  // a chat with Lena redraws after each answer while she speaks: only leaving the chat stops her
  if (c.s !== "exset" && c.s !== "story" && c.s !== "chat" && c.s !== "hear") stopTurns(); else if (TURNS.key && !TURNS.key.endsWith("-" + c.id) && !TURNS.key.includes("-" + c.id + "-")) stopTurns();   // left the text: stop the voice (before a quiz question speaks its word)
  if (c.s === "quiz"){ startTimer(); picAutoSay(); if (qz().qs[qz().i].kind === "build") bDraw(); } else { stopTimer(); if (!playing()) flushUpdates(); }
  rainLoop(); pairsLeft(); puzzleLeft(); lobbyLoop(); trainLeft(); factoryLeft(); roundLeft();   // a game runs only while its screen is open
  if (FUN_SCREENS.includes(c.s)) setTimeout(funCheck, 350);   // levels, badges, goals: only on calm screens, never mid-task   // leaving the screen stops a conversation
  if (c.s === "trick") tSwipe();
  if (c.after){ const f = c.after; c.after = null; f(); } }
