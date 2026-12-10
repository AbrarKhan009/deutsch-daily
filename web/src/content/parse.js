// Deutsch Daily — parse all vocabulary batches into WORDS
// Parse into WORDS
const WORDS = [];
CATEGORIES.forEach(c => {
  c.words = [];
  c.data.trim().split("\n").filter(l => l.trim()).forEach((line, i) => {
    const f = line.split("|");
    const w = {id: c.id + ":" + f[2], cat: c.id, type: f[0], art: f[1], de: f[2], pl: f[3], en: f[4],
      ex: f[5], exEn: f[6], lvl: f[7], rel: (f[8] || "").trim()};
    WORDS.push(w); c.words.push(w.id);
  });
  delete c.data;
});

// Display order of categories (basics first)
const CAT_ORDER = ["phrases","daily","home","food","shop","numbers","time","celebrate","colours","small","verbs","adj","adv","people","character","body","health","feelings","clothes","weather","nature","kitchen","cooking","housing","city","transport","travel","countries","it","office","work","jobs","school","examwords","phone","money","hobbies","media","animals","sep","refl","link","letters","amt","emergency","society","b1"];
CATEGORIES.sort((a, b) => (CAT_ORDER.indexOf(a.id) + 1 || 99) - (CAT_ORDER.indexOf(b.id) + 1 || 99));
