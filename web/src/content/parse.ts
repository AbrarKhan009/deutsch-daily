import type { Word } from "../types";
import "./words_01";
import "./words_02";
import "./words_03";
import "./words_04";
import "./words_05";
import "./words_06";
import "./words_07";
import "./words_08";
import "./words_09";
import "./words_10";
import "./words_11";
import "./words_12";
import "./words_13";
import "./words_14";
import "./words_15";
import "./words_16";
import "./words_17";
import "./words_18";
import "./words_19";
import "./words_20";
import "./words_21";
import "./words_22";
import "./words_23";
import "./words_24";
import "./words_25";
import "./words_26";
import "./words_27";
import "./words_28";
import "./words_29";
import "./words_30";
import "./words_31";
import "./words_32";
import "./words_33";
import "./words_34";
import { CATEGORIES } from "./words";
import { expose } from "../core/bridge";

// Deutsch Daily — parse all vocabulary batches into WORDS
// Parse into WORDS
export const WORDS: Word[] = [];
CATEGORIES.forEach(c => {
  c.words = [];
  c.data!.trim().split("\n").filter(l => l.trim()).forEach((line) => {
    if (line.startsWith("@")){ c.words.push(line.slice(1).trim()); return; }   // a word of another section, listed here too (same id: shared progress)
    const f = line.split("|");
    const w = {id: c.id + ":" + f[2], cat: c.id, type: f[0], art: f[1], de: f[2], pl: f[3], en: f[4],
      ex: f[5], exEn: f[6], lvl: f[7], rel: (f[8] || "").trim()};
    WORDS.push(w); c.words.push(w.id);
  });
  delete c.data;
});
// a listed word that doesn't exist would break the section: drop it (tools/content-checks.ts reports it)
const IDS = new Set(WORDS.map(w => w.id));
export const BAD_REFS: string[] = [];
CATEGORIES.forEach(c => { c.words = c.words!.filter(id => IDS.has(id) || (BAD_REFS.push(`${c.id}: @${id}`), false)); });
// Display order of categories (basics first)
const CAT_ORDER = ["phrases","daily","home","food","shop","numbers","time","celebrate","colours","small","verbs","adj","adv","people","character","body","health","feelings","clothes","weather","nature","kitchen","cooking","housing","city","transport","travel","hotel","countries","it","office","work","jobs","school","examwords","phone","money","hobbies","media","animals","sep","refl","link","letters","amt","emergency","society","b1"];
CATEGORIES.sort((a, b) => (CAT_ORDER.indexOf(a.id) + 1 || 99) - (CAT_ORDER.indexOf(b.id) + 1 || 99));

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ WORDS });
