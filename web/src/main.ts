// Start-up: load every module (content first), then restore state and draw the first screen.
import "./content/index";
import "./cloud/session";
import "./cloud/sync";
import "./cloud/account";
import "./cloud/admin";
import "./cloud/leaderboard";
import "./features/dictionary";
import "./core/speech";
import "./features/conjugation";
import "./features/reading";
import "./features/exam";
import "./features/pictures";
import "./features/tricks";
import "./features/progress";
import "./core/streak";
import "./core/points";
import "./core/config";
import "./features/share";
import "./features/welcome";
import "./features/review";
import "./core/native";
import "./core/state";
import "./features/quiz/quiz";
import "./core/dom";
import "./core/lexicon";
import "./core/ui";
import "./core/sound";
import "./core/theme";
import "./core/analytics";
import "./core/router";
import "./features/home";
import "./features/words";
import "./features/bookmarks";
import "./features/grammar";
import "./features/quiz/questions";
import "./features/quiz/hub";
import "./features/games/rain";
import "./features/games/pairs";
import "./features/games/puzzle";
import "./features/settings";
import "./features/feedback";
import "./features/updates";
import { renderScreen } from "./app";
import { setRenderer } from "./core/router";
import { onSave } from "./core/state";
import { cloudDirty } from "./cloud/sync";
import { sesLoad } from "./cloud/session";
import { cloudInit } from "./cloud/sync";
import { trackStart } from "./core/analytics";
import { wnInit } from "./features/whatsnew";
import { render } from "./core/router";
import { load, migrate } from "./core/state";
import { markDay } from "./core/streak";
import { applyTheme } from "./core/theme";
import { checkFreeze } from "./features/progress";
import { remSync, srsFill } from "./features/review";
import { welcomeCheck } from "./features/welcome";

/* ---------- start ---------- */
setRenderer(renderScreen);
// After a reload (e.g. "Update now") start at the top: the browser would restore the old scroll position, and a card added above (What's new) would sit under the header
try{ history.scrollRestoration = "manual"; }catch(e){}
onSave(cloudDirty);
onSave(remSync);
load();
 migrate();
 sesLoad();
 welcomeCheck();
 applyTheme();
 checkFreeze();
 markDay();
 srsFill();
 remSync();
 wnInit();   // before trackStart(), which stores the new version
 trackStart();
if (matchMedia) try{ matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme); }catch(e){}
render();
cloudInit();
