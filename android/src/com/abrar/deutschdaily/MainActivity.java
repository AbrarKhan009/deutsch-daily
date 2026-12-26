package com.abrar.deutschdaily;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class MainActivity extends Activity {
    static final String SITE = "https://abrarkhan009.github.io/deutsch-daily/";
    static final String BASE_URL = "file:///android_asset/index.html";
    static final String APK_URL = SITE + "download/DeutschDaily.apk";   // fixed: never a link from version.json
    // Google sign-in: fixed here, not taken from the page
    static final String GOOGLE_CLIENT_ID = "43833341277-ci3tt0e7nsri8fg661nb5qukjckued4m.apps.googleusercontent.com";
    static final String AUTH_REDIRECT = "https://deutsch-daily-525aa.web.app/auth/";
    WebView web;
    interface OfflineVoice {
        interface Callback { void done(boolean ok); }
        void speak(String text, int voice, float rate, Callback callback);
        void stop();
        void close();
    }
    private OfflineVoice offline;
    private boolean paused;
    private int speechRequest;
    private void stopOffline() {
        speechRequest++;
        if (offline != null) offline.stop();
    }
    private void offlineLine(final String text, final String name, final float rate, final int token) {
        stopOffline();
        final int request = speechRequest;
        final OfflineVoice.Callback cb = new OfflineVoice.Callback() {
            public void done(boolean ok) {
                if (request == speechRequest && !paused)
                    js("window.onOfflineEnd && window.onOfflineEnd(" + token + "," + ok + ")");
            }
        };
        if (paused || sr != null) return;
        if (offline == null || text == null || text.length() > 4000 ||
            !("dd-kerstin".equals(name) || "dd-thorsten".equals(name))) { cb.done(false); return; }
        ttsPending = null;
        if (tts != null) tts.stop();
        long wait = Math.max(0, micEndAt + 600 - android.os.SystemClock.uptimeMillis());
        web.postDelayed(new Runnable() {
            public void run() {
                if (request == speechRequest && !paused && sr == null)
                    offline.speak(text, "dd-kerstin".equals(name) ? 0 : 1,
                        rate >= 0.5f && rate <= 1.5f ? rate : 0.9f, cb);
            }
        }, wait);
    }
    int loadedContentVersion = 0;
    SharedPreferences prefs;
    TextToSpeech tts; boolean ttsReady = false; String ttsPending = null;
    String ttsVoice = ""; float ttsRate = 0.9f;   // chosen in Settings → Pronunciation
    static final Pattern DICT_FILE = Pattern.compile("^(de|en)-[a-z0]\\.json$");

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        try {
            // Voice-free builds and older APKs keep using their installed TTS engine.
            offline = (OfflineVoice)Class.forName("com.abrar.deutschdaily.PiperSpeech")
                .getConstructor(android.content.Context.class).newInstance(this);
        } catch (ReflectiveOperationException | LinkageError unavailable) { offline = null; }
        prefs = getSharedPreferences("app", MODE_PRIVATE);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);   // not needed: file:///android_asset still works, other files stay closed
        s.setMediaPlaybackRequiresUserGesture(false);
        // follow the phone's font size (85–130 %, so the layout still fits)
        s.setTextZoom(Math.round(Math.max(0.85f, Math.min(1.3f, getResources().getConfiguration().fontScale)) * 100));
        web.setBackgroundColor(systemDark() ? Color.parseColor("#161B26") : Color.parseColor("#F3F4F7"));
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView v, String url) { return handleUrl(url); }
            @Override
            public void onPageFinished(WebView v, String url) { pageReady = true; flushJs(); }
        });
        loadContent();
        handleAuthIntent(getIntent());
        Reminder.schedule(this);   // daily reminder: make sure the next alarm is set
        ExportFile.file(this).delete();   // an old "Download my data" file (personal data) doesn't stay on the phone
        // the update check runs in onResume: every time the app is opened or brought back
    }

    long lastCheck = 0;
    boolean pageReady = false;
    final java.util.ArrayList<String> pendingJs = new java.util.ArrayList<String>();

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleAuthIntent(intent);
    }

    /* ---------- Google sign-in: Custom Tab -> docs/auth page -> deutschdaily://auth ---------- */
    static String randomString() {
        java.security.SecureRandom r = new java.security.SecureRandom();
        byte[] b = new byte[24]; r.nextBytes(b);
        return android.util.Base64.encodeToString(b, android.util.Base64.URL_SAFE | android.util.Base64.NO_WRAP | android.util.Base64.NO_PADDING);
    }

    void startGoogleSignIn() {
        String state = randomString(), nonce = randomString();
        prefs.edit().putString("gstate", state).putString("gnonce", nonce).putString("gmode", "token").apply();
        Uri u = Uri.parse("https://accounts.google.com/o/oauth2/v2/auth").buildUpon()
            .appendQueryParameter("client_id", GOOGLE_CLIENT_ID)
            .appendQueryParameter("redirect_uri", AUTH_REDIRECT)
            .appendQueryParameter("response_type", "id_token")
            .appendQueryParameter("scope", "openid email profile")
            .appendQueryParameter("state", state)
            .appendQueryParameter("nonce", nonce)
            .appendQueryParameter("prompt", "select_account")
            .build();
        openGoogle(u);
    }

    /** Code flow (1.4.1+): Google returns only a one-time code, which works only together with the page's Firebase session. */
    void startGoogleCodeSignIn(String authUri) {
        String state = Safety.googleCodeState(authUri, GOOGLE_CLIENT_ID, AUTH_REDIRECT);
        if (state == null) { js("window.onGoogleError && onGoogleError('Google sign-in failed, please try again')"); return; }
        prefs.edit().putString("gstate", state).remove("gnonce").putString("gmode", "code").apply();
        openGoogle(Uri.parse(authUri));
    }

    void openGoogle(Uri u) {
        Intent i = new Intent(Intent.ACTION_VIEW, u);
        Bundle extras = new Bundle();
        extras.putBinder("android.support.customtabs.extra.SESSION", null);   // opens as a Chrome Custom Tab
        i.putExtras(extras);
        i.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR", Color.parseColor("#1C2132"));
        try { startActivity(i); } catch (Exception e) { js("window.onGoogleError && onGoogleError('No browser found for Google sign-in')"); }
    }

    void handleAuthIntent(Intent intent) {
        if (intent == null) return;
        Uri u = intent.getData();
        if (u == null || !"deutschdaily".equals(u.getScheme()) || !"auth".equals(u.getHost())) return;
        setIntent(new Intent());   // handle only once
        String token = u.getQueryParameter("id_token"), state = u.getQueryParameter("state"), err = u.getQueryParameter("error");
        String expected = prefs.getString("gstate", ""), nonce = prefs.getString("gnonce", ""), mode = prefs.getString("gmode", "token");
        prefs.edit().remove("gstate").remove("gnonce").remove("gmode").apply();
        String code = u.getQueryParameter("code");
        if (code != null || "code".equals(mode)) {
            if ("code".equals(mode) && Safety.googleCodeOk(code, state, expected)) js("window.onGoogleCode && onGoogleCode(" + JSONObject.quote(u.getEncodedQuery()) + ")");
            else js("window.onGoogleError && onGoogleError(" + JSONObject.quote(err != null ? "Google sign-in was cancelled" : "Google sign-in failed, please try again") + ")");
            return;
        }
        if (Safety.googleTokenOk(token, state, expected, nonce)) js("window.onGoogleToken && onGoogleToken(" + JSONObject.quote(token) + ")");
        else js("window.onGoogleError && onGoogleError(" + JSONObject.quote(err != null ? "Google sign-in was cancelled" : "Google sign-in failed, please try again") + ")");
    }

    @Override
    protected void onResume() {
        super.onResume(); paused = false;
        long now = System.currentTimeMillis();
        if (now - lastCheck > 60 * 1000) { lastCheck = now; checkForUpdates(false); }
    }

    boolean handleUrl(String url) {
        if (Safety.ownPage(url, BASE_URL)) return false;   // only the app's own page loads inside the app
        openExternal(url);
        return true;
    }

    boolean systemDark() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    /* ---------- content loading (bundled or OTA-updated) ---------- */
    static int versionOf(String html) {
        Matcher m = Pattern.compile("name=\"content-version\" content=\"(\\d+)\"").matcher(html);
        return m.find() ? Integer.parseInt(m.group(1)) : 0;
    }

    File otaFile() { return new File(getFilesDir(), "content/index.html"); }
    File otaSigFile() { return new File(getFilesDir(), "content/index.html.sig"); }

    /** The downloaded update, only if it is signed by the developer (files from older app versions have no signature). */
    String readSignedOta() {
        try {
            File f = otaFile(), sf = otaSigFile();
            if (!f.exists() || !sf.exists() || f.length() > Safety.MAX_CONTENT) return null;
            byte[] data = readBytes(new java.io.FileInputStream(f), Safety.MAX_CONTENT);
            String sig = new String(readBytes(new java.io.FileInputStream(sf), 4096), "UTF-8");
            return Safety.signedByDeveloper(data, sig) ? new String(data, "UTF-8") : null;
        } catch (Exception e) { return null; }
    }

    void loadContent() {
        String html = null;
        try { html = readStream(getAssets().open("index.html")); } catch (Exception e) { }
        int bundled = html == null ? 0 : versionOf(html);
        try {
            if (prefs.getInt("otaMinApk", 999999) <= versionCode()) {
                String ota = readSignedOta();
                if (ota != null && versionOf(ota) > bundled && valid(ota, versionOf(ota))) html = ota;
            }
        } catch (Exception e) { }
        if (html == null) html = "<html><body>Could not load the app.</body></html>";
        loadedContentVersion = versionOf(html);
        pageReady = false;
        String inject = "<script>window.__systemDark=" + systemDark() + ";</script>";
        html = html.replaceFirst("<head>", "<head>" + inject);
        web.loadDataWithBaseURL(BASE_URL, html, "text/html", "utf-8", null);
    }

    static boolean valid(String html, int version) {
        return html.length() > 50000 && html.contains("</html>") && versionOf(html) == version;
    }

    static String readStream(InputStream in) throws Exception { return new String(readBytes(in, Safety.MAX_CONTENT), "UTF-8"); }

    static byte[] readBytes(InputStream in, int max) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            byte[] buf = new byte[16384]; int n;
            while ((n = in.read(buf)) > 0) { out.write(buf, 0, n); if (out.size() > max) throw new Exception("too big"); }
        } finally { in.close(); }
        return out.toByteArray();
    }

    int versionCode() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
    }

    String versionName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "?"; }
    }

    /* ---------- OTA updates ---------- */
    static String fetch(String url) throws Exception { return new String(fetchBytes(url, 200000), "UTF-8"); }

    static byte[] fetchBytes(String url, int max) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url + (url.contains("?") ? "&" : "?") + "t=" + System.currentTimeMillis()).openConnection();
        c.setUseCaches(false);
        c.setRequestProperty("Cache-Control", "no-cache");
        c.setConnectTimeout(10000); c.setReadTimeout(20000);
        if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
        return readBytes(c.getInputStream(), max);
    }

    void checkForUpdates(final boolean manual) {
        new Thread(new Runnable() { public void run() {
            boolean found = false;
            try {
                JSONObject v = new JSONObject(fetch(SITE + "version.json"));
                JSONObject content = v.getJSONObject("content");
                int cv = content.getInt("version"), minApk = content.optInt("minApk", 1);
                int myCode = versionCode();
                String saved = readSignedOta();
                int savedVersion = saved == null ? 0 : versionOf(saved);
                // never go back: an older (but signed) file must not replace a newer one already downloaded or once seen
                boolean have = savedVersion == cv && Safety.versionOk(cv, loadedContentVersion);
                boolean newer = Safety.versionOk(cv, Math.max(loadedContentVersion, savedVersion)) && cv >= prefs.getInt("otaNewest", 0);
                if ((have || newer) && minApk <= myCode) {
                    byte[] data = have ? null : fetchBytes(SITE + "app/index.html", Safety.MAX_CONTENT);
                    String sig = have ? null : new String(fetchBytes(SITE + "app/index.html.sig", 4096), "UTF-8");
                    if (have) {
                        js("showUpdateBanner('content','New update available',''," + cv + "," + manual + ")");
                        found = true;
                    } else if (valid(new String(data, "UTF-8"), cv) && Safety.signedByDeveloper(data, sig)) {
                        File f = otaFile(), sf = otaSigFile(); f.getParentFile().mkdirs();
                        File tmp = new File(f.getPath() + ".tmp"), stmp = new File(sf.getPath() + ".tmp");
                        FileOutputStream o = new FileOutputStream(stmp); o.write(sig.getBytes("UTF-8")); o.close();
                        o = new FileOutputStream(tmp); o.write(data); o.close();
                        stmp.renameTo(sf);
                        tmp.renameTo(f);
                        prefs.edit().putInt("otaMinApk", minApk).putInt("otaNewest", cv).apply();
                        js("showUpdateBanner('content','New update available',''," + cv + "," + manual + ")");
                        found = true;
                    }
                }
                JSONObject apk = v.getJSONObject("apk");
                if (apk.getInt("code") > myCode) {
                    js("showUpdateBanner('apk'," + JSONObject.quote(apk.optString("name")) + "," + JSONObject.quote(APK_URL) + "," + apk.getInt("code") + "," + manual + "," + JSONObject.quote(apk.optString("notes")) + ")");
                    found = true;
                }
                if (manual && !found) js("toast('You have the latest version ✓')");
            } catch (Exception e) {
                if (manual) js("toast('Could not check for updates. Are you online?')");
            }
        }}).start();
    }

    // run JavaScript in the page; wait until the page has finished loading so no message is lost
    void js(final String code) {
        runOnUiThread(new Runnable() { public void run() {
            if (pageReady) web.evaluateJavascript(code, null); else pendingJs.add(code);
        } });
    }

    void flushJs() {
        for (String c : pendingJs) web.evaluateJavascript(c, null);
        pendingJs.clear();
    }

    void openExternal(String url) {
        if (!Safety.externalOk(url)) { js("toast('This link is not allowed')"); return; }
        try {
            Intent i;
            if (url.startsWith("mailto:")) i = new Intent(Intent.ACTION_SENDTO, Uri.parse(url));
            else i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) {
            js("toast('No app found to open this link')");
        }
    }

    /* ---------- system bars ---------- */
    void applyBars(boolean dark) {
        Window w = getWindow();
        int bg = dark ? Color.parseColor("#161B26") : Color.parseColor("#F3F4F7");
        int nav = dark ? Color.parseColor("#1F2533") : Color.parseColor("#FFFFFF");
        w.setStatusBarColor(bg);
        web.setBackgroundColor(bg);
        int flags = 0;
        if (Build.VERSION.SDK_INT >= 23 && !dark) flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) {
            w.setNavigationBarColor(nav);
            if (!dark) flags |= 0x00000010; // SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        } else {
            w.setNavigationBarColor(dark ? nav : Color.BLACK);
        }
        w.getDecorView().setSystemUiVisibility(flags);
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        js("window.setSystemDark && setSystemDark(" + systemDark() + ")");
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("(window.appBack && window.appBack()) ? 'yes' : 'no'", new ValueCallback<String>() {
            public void onReceiveValue(String v) { if (v == null || !v.contains("yes")) finish(); }
        });
    }

    /* ---------- offline dictionary + German speech ---------- */
    String readDict(String name) {
        if (name == null || !DICT_FILE.matcher(name).matches()) return "";
        try (InputStream in = getAssets().open("dict/" + name)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[65536]; int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return out.toString("UTF-8");
        } catch (Exception e) { return ""; }
    }
    void speakGerman(final String text) {
        if (text == null || text.trim().isEmpty()) return;
        // right after listening the phone still holds the speaker for a moment and drops the speech: Lena waits
        long wait = micEndAt + 600 - android.os.SystemClock.uptimeMillis();
        if (wait > 0 && web != null) {
            final int request = speechRequest;
            web.postDelayed(new Runnable() { public void run() {
                if (speechRequest == request && !paused && sr == null) speakGerman(text);
            } }, wait);
            return;
        }
        if (tts == null) { initTts(text); return; }
        if (ttsReady) say(text); else ttsPending = text;
    }
    /** Starts the speech engine; speaks `first` when ready (null = just get ready, e.g. to list voices). */
    void initTts(final String first) {
        if (tts == null) {
            ttsPending = first;
            tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
                public void onInit(int status) {
                    if (status != TextToSpeech.SUCCESS) { ttsError("Text-to-speech is not available on this phone"); return; }
                    int r = tts.setLanguage(Locale.GERMANY);
                    if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                        ttsError("German voice not installed. Add it in your phone's Settings → Text-to-speech."); return; }
                    tts.setSpeechRate(0.9f); ttsReady = true;
                    if (ttsPending != null) { say(ttsPending); ttsPending = null; }
                }
            });
        }
        if (first != null) ttsPending = first;
    }
    /** German voices installed on this phone, as JSON: [{name, local}] sorted by name ("" while the engine starts). */
    String germanVoices() {
        if (!ttsReady || tts == null) { runOnUiThread(new Runnable() { public void run() { initTts(null); } }); return ""; }
        try {
            java.util.TreeMap<String, Boolean> m = new java.util.TreeMap<>();
            for (Voice v : tts.getVoices()) {
                if (v == null || v.getLocale() == null || !"de".equals(v.getLocale().getLanguage())) continue;
                if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                m.put(v.getName(), !v.isNetworkConnectionRequired());
            }
            JSONArray a = new JSONArray();
            for (java.util.Map.Entry<String, Boolean> e : m.entrySet()) { JSONObject o = new JSONObject(); o.put("name", e.getKey()); o.put("local", e.getValue()); a.put(o); }
            return a.toString();
        } catch (Exception e) { return "[]"; }
    }
    void applyVoice() {
        boolean set = false;
        if (ttsVoice != null && !ttsVoice.isEmpty()) {
            try { for (Voice v : tts.getVoices()) if (ttsVoice.equals(v.getName())) { set = tts.setVoice(v) == TextToSpeech.SUCCESS; break; } } catch (Exception e) { }
        }
        if (!set) tts.setLanguage(Locale.GERMANY);
        tts.setSpeechRate(ttsRate);
    }
    @SuppressWarnings("deprecation")
    void say(String text) {
        applyVoice();
        if (Build.VERSION.SDK_INT >= 21) tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "dd");
        else tts.speak(text, TextToSpeech.QUEUE_FLUSH, null);
    }
    void ttsError(String msg) {
        if (offline == null || ttsPending != null) js("window.onTtsError && window.onTtsError(" + JSONObject.quote(msg) + ")");
        if (tts != null) { tts.shutdown(); tts = null; ttsReady = false; }
    }
    /* ---------- daily reminder: notification permission (Android 13+) ---------- */
    static final String NOTIF_PERM = "android.permission.POST_NOTIFICATIONS";
    boolean notificationsAllowed() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(NOTIF_PERM) != android.content.pm.PackageManager.PERMISSION_GRANTED) return false;
        if (Build.VERSION.SDK_INT >= 24) {
            try { return (Boolean) android.app.NotificationManager.class.getMethod("areNotificationsEnabled").invoke(getSystemService(NOTIFICATION_SERVICE)); }
            catch (Exception e) { return true; }
        }
        return true;
    }
    void askNotifications() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(NOTIF_PERM) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{ NOTIF_PERM }, 77);
        } else js("window.onNotifPerm && onNotifPerm(" + notificationsAllowed() + ")");
    }
    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == 77) js("window.onNotifPerm && onNotifPerm(" + notificationsAllowed() + ")");
        if (code == 78) {   // the microphone, asked for when the learner taps 🎤
            String j = listenPending; listenPending = null;
            if (micAllowed()) { if (j != null) startListening(j); }
            else heardEv("error", "code", Build.VERSION.SDK_INT >= 23 && !shouldShowRequestPermissionRationale(MIC_PERM) ? "blocked" : "denied");
        }
    }
    void openNotificationSettings() {
        try {
            Intent i = new Intent("android.settings.APP_NOTIFICATION_SETTINGS").putExtra("android.provider.extra.APP_PACKAGE", getPackageName())
                .putExtra("app_package", getPackageName()).putExtra("app_uid", getApplicationInfo().uid);
            startActivity(i);
        } catch (Exception e) {
            try { startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception e2) { }
        }
    }

    /* ---------- speaking to Lena (app 1.5.0): Android's own speech recognizer, in German ----------
       The page calls listen(json) and gets each step back in window.talkHeard(json):
       {ev:"start"} listening · {ev:"partial", text} · {ev:"end"} the learner stopped speaking ·
       {ev:"result", guesses:[up to 5]} · {ev:"error", code}. The app doesn't record or keep the voice:
       the phone's speech service turns it into text. The microphone is only asked for when the learner taps 🎤. */
    static final String MIC_PERM = "android.permission.RECORD_AUDIO";
    SpeechRecognizer sr; String listenPending = null; long micEndAt = 0;
    boolean micAllowed() { return Build.VERSION.SDK_INT < 23 || checkSelfPermission(MIC_PERM) == android.content.pm.PackageManager.PERMISSION_GRANTED; }
    void heardEv(String ev, String key, Object val) {
        try { JSONObject o = new JSONObject().put("ev", ev); if (key != null) o.put(key, val);
              js("window.talkHeard && talkHeard(" + JSONObject.quote(o.toString()) + ")"); } catch (Exception e) { }
    }
    void startListening(String json) {
        stopOffline();
        if (!micAllowed()) { listenPending = json; requestPermissions(new String[]{ MIC_PERM }, 78); return; }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { heardEv("error", "code", "none"); return; }
        if (tts != null) tts.stop();   // never listen to Lena's own voice
        String lang = "de-DE"; java.util.ArrayList<String> hints = new java.util.ArrayList<String>();
        try {
            JSONObject o = new JSONObject(json == null ? "{}" : json);
            String l = o.optString("lang", lang); if (l.matches("[a-z]{2}-[A-Z]{2}")) lang = l;
            JSONArray h = o.optJSONArray("hints");
            for (int i = 0; h != null && i < h.length() && hints.size() < 20; i++) { String s = h.optString(i, ""); if (s.length() > 0 && s.length() <= 120) hints.add(s); }
        } catch (Exception e) { }
        stopRecognizer();   // a new recognizer each time: some phones fail when one is used twice
        try {
            sr = SpeechRecognizer.createSpeechRecognizer(this);
            sr.setRecognitionListener(new RecognitionListener() {
                public void onReadyForSpeech(Bundle b) { heardEv("start", null, null); }
                public void onBeginningOfSpeech() { }
                public void onRmsChanged(float db) { }
                public void onBufferReceived(byte[] buf) { }
                public void onEndOfSpeech() { heardEv("end", null, null); }
                public void onError(int code) { stopRecognizer(); heardEv("error", "code", micError(code)); }
                public void onResults(Bundle b) {
                    java.util.ArrayList<String> r = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    JSONArray g = new JSONArray();
                    for (int i = 0; r != null && i < r.size() && g.length() < 5; i++) if (r.get(i) != null && r.get(i).length() > 0) g.put(r.get(i));
                    stopRecognizer(); heardEv("result", "guesses", g);
                }
                public void onPartialResults(Bundle b) {
                    java.util.ArrayList<String> r = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (r != null && !r.isEmpty() && r.get(0) != null && r.get(0).length() > 0) heardEv("partial", "text", r.get(0));
                }
                public void onEvent(int type, Bundle b) { }
            });
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
                .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName())
                .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2000L);   // learners pause to think
            if (Build.VERSION.SDK_INT >= 33 && !hints.isEmpty()) i.putStringArrayListExtra("android.speech.extra.BIASING_STRINGS", hints);   // Android 13+: the answers to expect
            sr.startListening(i);
        } catch (Exception e) { stopRecognizer(); heardEv("error", "code", "other"); }
    }
    void stopRecognizer() { if (sr != null) { try { sr.destroy(); } catch (Exception e) { } sr = null; micEndAt = android.os.SystemClock.uptimeMillis(); } }
    static String micError(int code) {
        switch (code) {
            case 1: case 2: return "network";       // ERROR_NETWORK_TIMEOUT, ERROR_NETWORK
            case 3: return "audio";                  // ERROR_AUDIO
            case 5: case 6: case 7: return "nomatch"; // ERROR_CLIENT (often: nothing said), ERROR_SPEECH_TIMEOUT, ERROR_NO_MATCH
            case 8: case 10: return "busy";          // ERROR_RECOGNIZER_BUSY, ERROR_TOO_MANY_REQUESTS
            case 9: return "denied";                 // ERROR_INSUFFICIENT_PERMISSIONS
            case 12: case 13: return "lang";         // ERROR_LANGUAGE_NOT_SUPPORTED, ERROR_LANGUAGE_UNAVAILABLE
            default: return "other";                 // server and other errors
        }
    }
    void openAppSettings() {
        try { startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception e) { }
    }

    @Override
    protected void onPause() {   // the app goes to the background: stop listening
        if (sr != null) { stopRecognizer(); heardEv("error", "code", "stopped"); }
        paused = true; stopOffline();
        super.onPause();
    }

    @Override
    protected void onDestroy() { if (offline != null) offline.close(); stopRecognizer(); if (tts != null) tts.shutdown(); super.onDestroy(); }

    /* ---------- JavaScript bridge: window.AndroidApp ---------- */
    class Bridge {
        @JavascriptInterface public void setDark(final boolean dark) {
            runOnUiThread(new Runnable() { public void run() { applyBars(dark); } });
        }
        @JavascriptInterface public String appInfo() {
            try {
                JSONObject o = new JSONObject();
                o.put("versionName", versionName()); o.put("versionCode", versionCode());
                o.put("contentVersion", loadedContentVersion); o.put("sdk", Build.VERSION.SDK_INT);
                return o.toString();
            } catch (Exception e) { return "{}"; }
        }
        @JavascriptInterface public void checkUpdates() { checkForUpdates(true); }
        @JavascriptInterface public void reloadApp() {
            runOnUiThread(new Runnable() { public void run() { loadContent(); } });
        }
        @JavascriptInterface public void openUrl(String url) { openExternal(url); }
        @JavascriptInterface public String dictLoad(String name) { return readDict(name); }
        @JavascriptInterface public boolean hasOfflineVoices() { return offline != null; }
        @JavascriptInterface public void stopOfflineVoice() {
            runOnUiThread(new Runnable() { public void run() { stopOffline(); } });
        }
        @JavascriptInterface public void speakOffline(final String text, final String voice, final float rate, final int token) {
            runOnUiThread(new Runnable() { public void run() { offlineLine(text, voice, rate, token); } });
        }
        @JavascriptInterface public void speak(final String text) {
            runOnUiThread(new Runnable() { public void run() { stopOffline(); speakGerman(text); } });
        }
        @JavascriptInterface public void speakWith(final String text, final String voice, final float rate) {
            runOnUiThread(new Runnable() { public void run() {
                stopOffline(); ttsVoice = voice == null ? "" : voice; ttsRate = (rate >= 0.5f && rate <= 1.5f) ? rate : 0.9f; speakGerman(text); } });
        }
        @JavascriptInterface public String ttsVoices() { return germanVoices(); }
        @JavascriptInterface public void listen(final String json) {   // app 1.5.0: speaking to Lena
            runOnUiThread(new Runnable() { public void run() { startListening(json); } });
        }
        @JavascriptInterface public void stopListen() {   // the learner is done speaking: the result comes now
            runOnUiThread(new Runnable() { public void run() { if (sr != null) try { sr.stopListening(); } catch (Exception e) { } } });
        }
        @JavascriptInterface public void cancelListen() {
            runOnUiThread(new Runnable() { public void run() { if (sr != null) { try { sr.cancel(); } catch (Exception e) { } stopRecognizer(); } } });
        }
        @JavascriptInterface public void micSettings() {
            runOnUiThread(new Runnable() { public void run() { openAppSettings(); } });
        }
        @JavascriptInterface public void ttsSettings() {
            runOnUiThread(new Runnable() { public void run() {
                try { startActivity(new Intent("com.android.settings.TTS_SETTINGS").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { } } });
        }
        @JavascriptInterface public void setReminder(String json) {
            try { new JSONObject(json); } catch (Exception e) { return; }
            if (json.length() > 20000) return;
            prefs.edit().putString("rem", json).apply();
            Reminder.schedule(MainActivity.this);
        }
        @JavascriptInterface public boolean notifAllowed() { return notificationsAllowed(); }
        @JavascriptInterface public void notifAsk() {
            runOnUiThread(new Runnable() { public void run() { askNotifications(); } });
        }
        @JavascriptInterface public void notifSettings() {
            runOnUiThread(new Runnable() { public void run() { openNotificationSettings(); } });
        }
        @JavascriptInterface public void testReminder() { Reminder.show(MainActivity.this, true); }
        @JavascriptInterface public void googleSignIn(final String clientId, final String redirect) {   // the values from the page are ignored
            runOnUiThread(new Runnable() { public void run() { startGoogleSignIn(); } });
        }
        /** The sign-in refresh token is stored only encrypted with a key from the Android key store (TokenBox). */
        @JavascriptInterface public String seal(String text) { return TokenBox.seal(getApplicationContext(), text); }
        @JavascriptInterface public String unseal(String box) { return TokenBox.unseal(getApplicationContext(), box); }
        @JavascriptInterface public void googleSignInUrl(final String authUri) {   // checked: only Google's page for this app
            runOnUiThread(new Runnable() { public void run() { startGoogleCodeSignIn(authUri); } });
        }
        /** "Download my data": saves the JSON as a file and opens Android's share menu (Drive, email, Files …). */
        @JavascriptInterface public boolean shareData(final String subject, final String text) {
            if (text == null || text.length() > 8000000) return false;
            try {
                File f = ExportFile.file(MainActivity.this); f.getParentFile().mkdirs();
                FileOutputStream o = new FileOutputStream(f); o.write(text.getBytes("UTF-8")); o.close();
            } catch (Exception e) { return false; }
            runOnUiThread(new Runnable() { public void run() {
                try {
                    Uri u = ExportFile.uri();
                    Intent i = new Intent(Intent.ACTION_SEND).setType("application/json")
                        .putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_SUBJECT, subject == null ? "" : subject)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    i.setClipData(android.content.ClipData.newRawUri(subject, u));
                    startActivity(Intent.createChooser(i, subject));
                } catch (Exception e) { js("toast('No app found to save the file')"); }
            } });
            return true;
        }
    }
}
