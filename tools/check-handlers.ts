// Buttons call app functions through act("click", ["name", …args]) (web/src/core/act.ts); the page's CSP blocks
// inline onclick="…" code. This check fails when:
//  1. an HTML string still contains an inline handler (onclick="…", oninput='…', …): it would never run, or
//  2. act() names a function that is not put on `window` (expose / exposeVar / window.x = …), or
//  3. act() gets a call that is not an array starting with a fixed name.
import ts from "typescript";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = ts.getParsedCommandLineOfConfigFile(join(ROOT, "tsconfig.json"), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined });
if (!cfg) throw new Error("tsconfig.json not readable");

const INLINE = /\son[a-z]+\s*=\s*["']/i;
const BUILTIN = new Set(["stop"]);   // handled inside act.ts

const exposed = new Set<string>();
const used = new Map<string, string>();   // name -> first place it is used
const problems: string[] = [];

/** Text of a string or template, with each ${…} replaced by 0. */
function textOf(n: ts.Node): string | undefined {
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
  if (ts.isTemplateExpression(n)) return n.head.text + n.templateSpans.map(s => "0" + s.literal.text).join("");
  return undefined;
}
/** Every name an act() call argument can call: ["name", …], or cond ? [...] : [...]. */
function callNames(n: ts.Expression, where: string): string[] {
  if (ts.isParenthesizedExpression(n)) return callNames(n.expression, where);
  if (ts.isConditionalExpression(n)) return [...callNames(n.whenTrue, where), ...callNames(n.whenFalse, where)];
  if (ts.isArrayLiteralExpression(n)) {
    const first = n.elements[0];
    if (first && ts.isStringLiteral(first)) return [first.text];
    if (first && ts.isConditionalExpression(first) && ts.isStringLiteral(first.whenTrue) && ts.isStringLiteral(first.whenFalse))
      return [first.whenTrue.text, first.whenFalse.text];
  }
  if (ts.isIdentifier(n)) return [];   // a call passed in from the caller (checked where it is written)
  problems.push(`${where}: act() needs ["functionName", …args]`);
  return [];
}

for (const file of cfg.fileNames) {
  const src = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.ES2022, true);
  const where = (n: ts.Node): string => `${relative(ROOT, file)}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`;
  const visit = (n: ts.Node): void => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
      const [arg] = n.arguments;
      // expose({ a, b }) / exposeVar("a", …)
      if (n.expression.text === "expose" && arg && ts.isObjectLiteralExpression(arg))
        for (const p of arg.properties) if (p.name && ts.isIdentifier(p.name)) exposed.add(p.name.text);
      if (n.expression.text === "exposeVar" && arg && ts.isStringLiteral(arg)) exposed.add(arg.text);
      // act("click", [...], [...])
      if (n.expression.text === "act" && !file.endsWith("act.ts"))
        for (const c of n.arguments.slice(1)) for (const name of callNames(c, where(n))) if (!used.has(name)) used.set(name, where(n));
    }
    // window.a = …
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(n.left)
      && ts.isIdentifier(n.left.expression) && n.left.expression.text === "window") exposed.add(n.left.name.text);
    // a ["name", …] array handed to a helper that passes it on to act() (the quiz list rows)
    if (ts.isArrayLiteralExpression(n) && ts.isCallExpression(n.parent) && ts.isIdentifier(n.parent.expression) && n.parent.expression.text === "row") {
      const first = n.elements[0];
      if (first && ts.isStringLiteral(first) && !used.has(first.text)) used.set(first.text, where(n));
    }
    const text = textOf(n);
    if (text !== undefined && /<[a-z]/i.test(text) && INLINE.test(text)) problems.push(`${where(n)}: inline event handler in HTML (use act() instead)`);
    ts.forEachChild(n, visit);
  };
  visit(sf);
}

for (const [name, at] of used) {
  const top = name.split(".")[0] ?? name;
  if (!BUILTIN.has(name) && !exposed.has(top)) problems.push(`${at}: act() calls ${name}, which is not on window`);
}
for (const p of problems) console.log("✗", p);
console.log(problems.length ? `${problems.length} problem(s)` : `button calls ok (${used.size} names, all on window)`);
process.exitCode = problems.length ? 1 : 0;
