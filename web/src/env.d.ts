// Values the build fills in (tools/build.ts) and file types esbuild loads as text.
declare const __CONTENT_VERSION__: number;
declare const __CONTENT_DATE__: string;
declare module "*.part" {
  const text: string;
  export default text;
}
