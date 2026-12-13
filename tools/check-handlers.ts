// Inline handlers (onclick="…" inside HTML strings) run as plain JavaScript on `window`, outside the bundle.
// This check fails when:
//  1. a handler string contains TypeScript-only syntax (e.g. querySelector<HTMLElement>, "as any"), or
//  2. a handler uses a name (function or value) that is not put on `window` (expose / exposeVar / window.x = …).
import ts from "typescript";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = ts.getParsedCommandLineOfConfigFile(join(ROOT, "tsconfig.json"), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined });
if (!cfg) throw new Error("tsconfig.json not readable");

const TS_ONLY = /<HTML\w*Element>|\bas any\b|:\s*any\b|\?\.\(/;
const HANDLER = /\bon(?:click|input|change|keydown|keyup|submit|error|load)="([^"]*)"/g;
const GLOBALS = new Set(["event", "window", "document", "navigator", "location", "localStorage", "console", "Math", "JSON", "Date", "Object", "Array",
  "String", "Number", "Boolean", "parseInt", "parseFloat", "encodeURIComponent", "setTimeout", "clearTimeout", "alert", "confirm", "undefined", "NaN", "Infinity"]);

const exposed = new Set<string>();
const used = new Map<string, string>();   // name -> first place it is used

/** Free names in a piece of handler code (not property names, not its own parameters or variables). */
function freeNames(code: string): string[] {
  const sf = ts.createSourceFile("h.js", code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
  const own = new Set<string>(), names: string[] = [];
  const visit = (n: ts.Node): void => {
    if ((ts.isParameter(n) || ts.isVariableDeclaration(n)) && ts.isIdentifier(n.name)) own.add(n.name.text);
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const isMember = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n);
      if (!isMember && !(ts.isParameter(p) || ts.isVariableDeclaration(p))) names.push(n.text);
    }
    if (ts.isShorthandPropertyAssignment(n)) names.push(n.name.text);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return names.filter(x => !own.has(x));
}

/** Text of a string or template, with each ${…} replaced by 0 (handlers inside templates get their values from ${…}). */
function textOf(n: ts.Node): string | undefined {
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
  if (ts.isTemplateExpression(n)) return n.head.text + n.templateSpans.map(s => "0" + s.literal.text).join("");
  return undefined;
}
const problems: string[] = [];

for (const file of cfg.fileNames) {
  const src = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.ES2022, true);
  const where = (n: ts.Node): string => `${relative(ROOT, file)}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`;
  const visit = (n: ts.Node): void => {
    // expose({ a, b }) / exposeVar("a", …) / window.a = …
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
      const [arg] = n.arguments;
      if (n.expression.text === "expose" && arg && ts.isObjectLiteralExpression(arg))
        for (const p of arg.properties) if (p.name && ts.isIdentifier(p.name)) exposed.add(p.name.text);
      if (n.expression.text === "exposeVar" && arg && ts.isStringLiteral(arg)) exposed.add(arg.text);
    }
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(n.left)
      && ts.isIdentifier(n.left.expression) && n.left.expression.text === "window") exposed.add(n.left.name.text);
    // text of strings and templates: inline handlers live there
    const text = textOf(n);
    if (text !== undefined) {
      for (const m of text.matchAll(HANDLER)) {
        const code = m[1] ?? "";
        if (TS_ONLY.test(code)) problems.push(`${where(n)}: TypeScript syntax in an inline handler: ${code.slice(0, 80)}`);
        for (const name of freeNames(code)) if (!GLOBALS.has(name) && !used.has(name)) used.set(name, where(n));
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
}

for (const [name, at] of used) if (!exposed.has(name)) problems.push(`${at}: inline handler uses ${name}, which is not on window`);
for (const p of problems) console.log("✗", p);
console.log(problems.length ? `${problems.length} problem(s)` : `inline handlers ok (${used.size} names, all on window)`);
process.exitCode = problems.length ? 1 : 0;
