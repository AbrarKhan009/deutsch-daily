// Names that HTML strings (onclick="…"), the Android app (evaluateJavascript) and the end-to-end tests use by name.
export function expose(values: any) { Object.assign(window, values); }
export function exposeVar(name: any, get: any, set: any) { Object.defineProperty(window, name, { get, set, configurable: true }); }
