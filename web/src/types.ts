// Shared data shapes. Saved progress (State) is stored in localStorage and synced to Firestore.

type Level = "A1" | "A2" | "B1";

/** One vocabulary entry, parsed from the content files (content/parse.ts). */
export interface Word {
  id: string;
  cat: string;
  type: string;
  art: string;
  de: string;
  pl: string;
  en: string;
  ex: string;
  exEn: string;
  lvl: string;
  rel: string;
}

interface GrammarTopic {
  id: string;
  title: string;
  ex: string;
  group?: string;
}

export interface GrammarGroup {
  id: string;
  name: string;
  icon: string;
  topics: GrammarTopic[];
  [key: string]: unknown;
}

export interface Category {
  id: string;
  name: string;
  de: string;
  icon: string;
  words: string[];
  data?: string;
}

/** One entry of the navigation stack: the screen name plus its parameters. */
export interface Screen {
  s: string;
  tab?: string;
  id?: string;
  q?: string;
  lv?: string;
  step?: number;
  pct?: number;
  y?: number;
  after?: (() => void) | null;
  card?: number;
  [key: string]: unknown;
}

interface Settings {
  sound: boolean;
  volume: string;
  vibrate: boolean;
  daily: number;
  qlen: number;
  colors: boolean;
  theme: string;
  text: string;
  stats: boolean;
  timer: boolean;
  timerSecs: number;
  soundPack: string;
  lbShow: boolean;
  examLv: Level;
  /** Artikel-Regen level: easy, medium or hard */
  rainLv: string;
  /** Volle Lobby level: easy, medium or hard (empty = easy) */
  lobbyLv?: string;
  /** level of Halb acht? and Wo ist die Katze?: easy, medium or hard (empty = easy) */
  uhrLv?: string;
  katzeLv?: string;
  picSkip: boolean;
  voice: string;
  voiceM?: string;
  rate: number;
  wotdLv: Level;
  myLv: Level;
  hWotd: boolean;
  hTip: boolean;
  hHotel: boolean;   // the "Hotel job" row on the home screen
  hearLv?: string;   // level of the listening trainer (empty = the learner's level)
  hExam: boolean;
  remOn: boolean;
  remH: number;
  [key: string]: unknown;
}

export interface State {
  settings: Settings;
  /** word id → time learned (ms) */
  learned: Record<string, number>;
  bookmarks: Record<string, number>;
  saved: unknown[];
  wrong: unknown[];
  quiz: { taken: number; pctSum: number; best?: number };
  /** days with activity, "YYYY-MM-DD" */
  days: string[];
  today: { date: string; n: number; ids: string[] } | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- many small flags of different types
  flags: Record<string, any>;
  xp: { days: Record<string, number>; base?: number };
  read: Record<string, { at: number; score: number; of: number }>;
  exam: Record<string, { score?: number; total?: number; at: number }>;
  exText: Record<string, string>;
  picOk: Record<string, number>;
  storyWords: Record<string, number>;
  /** how often each question was answered wrong (key → times); stays when the question leaves the Wrong list */
  miss: Record<string, number>;
  /** talk-back chats done: best answers understood at the first try (ok) of (of), last day, points of the last time */
  talk: Record<string, { at: number; ok: number; of: number; day: string; gained?: number }>;
  tricks: Record<string, number>;
  spent: Record<string, number>;
  freezes: Record<string, number>;
  lsDone: Record<string, string>;
  paid: Record<string, number>;
  /** word id → "stage|yymmdd|seconds36" */
  srs: Record<string, string>;
  profile?: { name: string; lv: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- counters for badges
  cnt?: Record<string, any>;
  /** badge id → day earned */
  badges?: Record<string, string>;
  /** day → streak bonus paid */
  bonus?: Record<string, number>;
  lbNick?: { on: boolean; nick: string; at: number };
  lbShowAt?: number;
  revDay?: string;
  /** results of the games (features/games/shared.ts) */
  games: { day: string; pts: number; rain: number; rainBy?: Record<string, number>; pairs: Record<string, number>; puz: Record<string, number>; cur?: { d: string; g: string[]; h: number }; best?: Record<string, number> };
  /** this week's challenge counters */
  wk?: { w: string; quiz: number; perfect: number; done: string };
}

/** A reading story (content/reading*.ts). */
export interface Story {
  id: string;
  lvl: string;
  icon: string;
  title: string;
  en: string;
  s: [string, string][];
  q: [string, string[], number?, string?][];
  type?: string;
  hard?: boolean;
  tip?: string;
  dlg?: boolean;
  /** word (or word@sentence) → [base form, note] */
  g?: Record<string, string | string[]>;
  [key: string]: unknown;
}

/** The Android app's JavaScript interface (MainActivity.Bridge). Missing in a desktop browser. */
export interface NativeApp {
  /** app 1.5.0: listen for German speech ({lang, hints}); every step comes back in window.talkHeard */
  listen?(json: string): void;
  /** app 1.5.0: the learner is done speaking (the result follows) */
  stopListen?(): void;
  /** app 1.5.0: stop listening, no result */
  cancelListen?(): void;
  /** app 1.5.0: open the app's Android settings (to allow the microphone) */
  micSettings?(): void;
  appInfo?(): string;
  setDark?(dark: boolean): void;
  checkUpdates?(): void;
  reloadApp?(): void;
  openUrl?(url: string): void;
  speak?(text: string): void;
  speakWith?(text: string, voice: string, rate: number): void;
  hasOfflineVoices?(): boolean;
  speakOffline?(text: string, voice: string, rate: number, token: number): void;
  stopOfflineVoice?(): void;
  stopSpeak?(): void;
  voices?(): string;
  shareText?(subject: string, text: string): void;
  shareData?(subject: string, text: string): void;
  vibrate?(ms: number): void;
  googleSignIn?(clientId?: string, redirect?: string): void;
  googleSignInUrl?(authUri: string): void;   // app 1.4.1+: code flow
  seal?(text: string): string | null;   // app 1.4.1+: encrypt with the phone's key store
  unseal?(box: string): string | null;
  dictLoad?(name: string): string;
  ttsVoices?(): string;
  setReminder?(json: string): void;
  notifAsk?(): void;
  testReminder?(): void;
  notifAllowed?(): boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- older app versions have other methods; callers check before use
  [method: string]: ((...args: any[]) => any) | undefined;
}

declare global {
  interface Window {
    AndroidApp?: NativeApp;
    __noWelcome?: number;
    __noFun?: number;
    __systemDark?: boolean;
    webkitAudioContext?: typeof AudioContext;
    // called by the Android app (MainActivity) by name
    appBack?: () => boolean;
    setSystemDark?: (dark: boolean) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- arguments come from Java
    showUpdateBanner?: (...args: any[]) => void;
    /** the phone heard the learner (a later app version): a JSON list of up to five guesses */
    talkHeard?: (json: string) => void;
    onGoogleToken?: (idToken: string) => Promise<void>;
    onGoogleCode?: (query: string) => Promise<void>;   // app 1.4.1+
    onGoogleError?: (msg?: string) => void;
    onOfflineEnd?: (token: number, ok: boolean) => void;
    onTtsError?: (msg?: string) => void;
    onNotifPerm?: (granted: boolean) => void;
  }
}

/** One quiz question. Question builders add the fields their kind needs. */
interface Question {
  kind?: string;
  q?: string;
  sub?: string;
  opts: string[];
  ans: string;
  [key: string]: unknown;
}

export interface Quiz {
  type: string;
  id?: string;
  title?: string;
  qs: Question[];
  i: number;
  score: number;
  answered: boolean;
  secs: number | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a number, or a list for multi-pick questions
  pick?: any;
  pickFor?: number;
  ok?: string[];
  said?: number;
}

/** A signed-in Firebase account. */
export interface Session {
  uid: string;
  email: string;
  name: string;
  idToken: string;
  refreshToken: string;
  rtBox?: string;   // app 1.4.1+: the refresh token as stored, encrypted by the phone's key store
  exp: number;
  provider?: string;
  verified?: boolean;
}

export interface CloudStatus {
  saving: boolean;
  lastSaved: number;
  lastSync?: number;
  error: string;
  timer: ReturnType<typeof setTimeout> | undefined;
  dirty: boolean;
  pulled: boolean;
}
