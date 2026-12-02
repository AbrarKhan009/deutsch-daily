// Content checks: duplicates, missing fields, valid articles/levels, quiz sanity
const fs = require("fs"), path = require("path");
const R = path.join(__dirname, "..", "web", "src", "content");
const files = ["words.js", ...fs.readdirSync(R).filter(f => /^words_.*\.js$/.test(f)).sort(), "parse.js", "grammar.js", ...fs.readdirSync(R).filter(f => /^lessons_.*\.js$/.test(f)).sort()];
eval(files.map(f => fs.readFileSync(path.join(R, f), "utf8")).join("\n").replace(/^const /gm, "var "));
let err = 0, warn = 0; const bad = m => { err++; console.log("✗", m); };
const seen = {};
WORDS.forEach(w => {
  const k = w.type + " " + w.art + " " + w.de;
  if (seen[k]) bad(`duplicate: ${k} (${seen[k]} / ${w.cat})`); seen[k] = w.cat;
  for (const f of ["type","de","en","ex","exEn","lvl"]) if (!w[f]) bad(`${w.id}: missing ${f}`);
  if (!"nvapdcqw".includes(w.type)) bad(`${w.id}: bad type ${w.type}`);
  if (w.type === "n" && !["der","die","das"].includes(w.art)) bad(`${w.id}: bad article`);
  if (w.type === "n" && !w.pl) bad(`${w.id}: missing plural`);
  if (w.type !== "n" && (w.art || w.pl)) bad(`${w.id}: article/plural on non-noun`);
  if (!["A1","A2","B1"].includes(w.lvl)) bad(`${w.id}: bad level`);
  if (w.rel && !/^[≠=] /.test(w.rel)) bad(`${w.id}: bad related format`);
  if (w.type === "n" && !w.ex.includes(w.de)) warn++;
  if (w.ex && !/[.!?…]$/.test(w.ex.trim())) bad(`${w.id}: example has no end punctuation`);
  if (w.de !== w.de.trim() || w.en !== w.en.trim()) bad(`${w.id}: extra spaces`);
});
const ens = {}; WORDS.forEach(w => { const e = w.en.toLowerCase(); (ens[e] = ens[e] || []).push(w.de); });
Object.entries(ens).filter(([, v]) => v.length > 1).forEach(([e, v]) => console.log(`! same English "${e}": ${v.join(", ")}`));
for (const [id, L] of Object.entries(LESSONS)) {
  for (const f of ["when","table","examples","remember","mistake","quiz"]) if (!L[f]) bad(`lesson ${id}: missing ${f}`);
  if (L.examples.length < 4 || L.examples.length > 6) bad(`lesson ${id}: ${L.examples.length} examples`);
  if (L.quiz.length !== 5) bad(`lesson ${id}: ${L.quiz.length} quiz questions`);
  L.quiz.forEach((q, i) => { if (!q.options.includes(q.a)) bad(`lesson ${id} q${i}: answer not in options`);
    if (new Set(q.options).size !== q.options.length) bad(`lesson ${id} q${i}: duplicate options`); });
}
for (const id of Object.keys(LESSONS)) { const tr = (typeof LESSON_TR !== "undefined") && LESSON_TR[id];
  if (!tr || tr.length !== LESSONS[id].quiz.length) bad(`lesson ${id}: translations missing`);
  else tr.forEach((x, i) => { if (!x[0] || !x[1]) bad(`lesson ${id} q${i}: empty translation`); }); }
const counts = {}; WORDS.forEach(w => counts[w.type] = (counts[w.type] || 0) + 1);
console.log(`words: ${WORDS.length} in ${CATEGORIES.length} categories`, counts, `· lessons: ${Object.keys(LESSONS).length}`);
console.log(`(${warn} noun examples use another form of the noun — OK)`);
console.log(err ? `${err} problem(s)` : "all checks passed"); process.exit(err ? 1 : 0);
