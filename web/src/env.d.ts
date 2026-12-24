// Values the build fills in (tools/build.ts) and file types esbuild loads as text.
declare const __CONTENT_VERSION__: number;
declare const __CONTENT_DATE__: string;
/** the last 6 changelog entries of release.json: {version, notes, go?} */
declare const __CHANGELOG__: { version: number; notes: string[]; go?: (string | null)[] }[];
declare module "*.part" {
  const text: string;
  export default text;
}
