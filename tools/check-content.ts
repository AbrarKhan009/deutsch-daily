// Bundles the content modules with the checks and runs them in Node.
import { build } from "esbuild";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const out = join(tmpdir(), "deutsch-daily-content-checks.mjs");
await build({
  entryPoints: [fileURLToPath(new URL("content-checks.ts", import.meta.url))],
  bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error",
  banner: { js: "globalThis.window ??= globalThis;" },
  loader: { ".part": "text" },
  define: { __CONTENT_VERSION__: "0", __CONTENT_DATE__: '""' },
});
await import(pathToFileURL(out).href);
