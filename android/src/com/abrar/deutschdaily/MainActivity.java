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
    WebView web;
    int loadedContentVersion = 0;
    SharedPreferences prefs;
    TextToSpeech tts; boolean ttsReady = false; String ttsPending = null;
    String ttsVoice = ""; float ttsRate = 0.9f;   // chosen in Settings → Pronunciation
    static final Pattern DICT_FILE = Pattern.compile("^(de|en)-[a-z0]\\.json$");

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        prefs = getSharedPreferences("app", MODE_PRIVATE);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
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

    void startGoogleSignIn(String clientId, String redirect) {
        String state = randomString(), nonce = randomString();
        prefs.edit().putString("gstate", state).apply();
        Uri u = Uri.parse("https://accounts.google.com/o/oauth2/v2/auth").buildUpon()
            .appendQueryParameter("client_id", clientId)
            .appendQueryParameter("redirect_uri", redirect)
            .appendQueryParameter("response_type", "id_token")
            .appendQueryParameter("scope", "openid email profile")
            .appendQueryParameter("state", state)
            .appendQueryParameter("nonce", nonce)
            .appendQueryParameter("prompt", "select_account")
            .build();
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
        String expected = prefs.getString("gstate", "");
        prefs.edit().remove("gstate").apply();
        if (token != null && state != null && state.equals(expected)) js("window.onGoogleToken && onGoogleToken(" + JSONObject.quote(token) + ")");
        else js("window.onGoogleError && onGoogleError(" + JSONObject.quote(err != null ? "Google sign-in was cancelled" : "Google sign-in failed, please try again") + ")");
    }

    @Override
    protected void onResume() {
        super.onResume();
        long now = System.currentTimeMillis();
        if (now - lastCheck > 60 * 1000) { lastCheck = now; checkForUpdates(false); }
    }

    boolean handleUrl(String url) {
        if (url.startsWith("file:")) return false;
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

    void loadContent() {
        String html = null;
        try { html = readStream(getAssets().open("index.html")); } catch (Exception e) { }
        int bundled = html == null ? 0 : versionOf(html);
        try {
            File f = otaFile();
            if (f.exists() && prefs.getInt("otaMinApk", 999999) <= versionCode()) {
                String ota = readStream(new java.io.FileInputStream(f));
                if (versionOf(ota) > bundled && valid(ota, versionOf(ota))) html = ota;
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

    static String readStream(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384]; int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        in.close();
        return out.toString("UTF-8");
    }

    int versionCode() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
    }

    String versionName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "?"; }
    }

    /* ---------- OTA updates ---------- */
    static String fetch(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url + (url.contains("?") ? "&" : "?") + "t=" + System.currentTimeMillis()).openConnection();
        c.setUseCaches(false);
        c.setRequestProperty("Cache-Control", "no-cache");
        c.setConnectTimeout(10000); c.setReadTimeout(20000);
        if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
        return readStream(c.getInputStream());
    }

    void checkForUpdates(final boolean manual) {
        new Thread(new Runnable() { public void run() {
            boolean found = false;
            try {
                JSONObject v = new JSONObject(fetch(SITE + "version.json"));
                JSONObject content = v.getJSONObject("content");
                int cv = content.getInt("version"), minApk = content.optInt("minApk", 1);
                int myCode = versionCode();
                if (cv > loadedContentVersion && minApk <= myCode) {
                    File saved = otaFile();
                    boolean have = false;
                    try { have = saved.exists() && versionOf(readStream(new java.io.FileInputStream(saved))) == cv; } catch (Exception e) { }
                    String html = have ? null : fetch(SITE + "app/index.html");
                    if (have) {
                        js("showUpdateBanner('content','New update available',''," + cv + "," + manual + ")");
                        found = true;
                    } else if (valid(html, cv)) {
                        File f = otaFile(); f.getParentFile().mkdirs();
                        File tmp = new File(f.getPath() + ".tmp");
                        FileOutputStream o = new FileOutputStream(tmp); o.write(html.getBytes("UTF-8")); o.close();
                        tmp.renameTo(f);
                        prefs.edit().putInt("otaMinApk", minApk).apply();
                        js("showUpdateBanner('content','New update available',''," + cv + "," + manual + ")");
                        found = true;
                    }
                }
                JSONObject apk = v.getJSONObject("apk");
                if (apk.getInt("code") > myCode) {
                    String url = apk.optString("url", SITE + "download/DeutschDaily.apk");
                    js("showUpdateBanner('apk'," + JSONObject.quote(apk.optString("name")) + "," + JSONObject.quote(url) + "," + apk.getInt("code") + "," + manual + "," + JSONObject.quote(apk.optString("notes")) + ")");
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
        js("window.onTtsError && window.onTtsError(" + JSONObject.quote(msg) + ")");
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

    @Override
    protected void onDestroy() { if (tts != null) tts.shutdown(); super.onDestroy(); }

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
        @JavascriptInterface public void speak(final String text) {
            runOnUiThread(new Runnable() { public void run() { speakGerman(text); } });
        }
        @JavascriptInterface public void speakWith(final String text, final String voice, final float rate) {
            runOnUiThread(new Runnable() { public void run() {
                ttsVoice = voice == null ? "" : voice; ttsRate = (rate >= 0.5f && rate <= 1.5f) ? rate : 0.9f; speakGerman(text); } });
        }
        @JavascriptInterface public String ttsVoices() { return germanVoices(); }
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
        @JavascriptInterface public void googleSignIn(final String clientId, final String redirect) {
            runOnUiThread(new Runnable() { public void run() { startGoogleSignIn(clientId, redirect); } });
        }
    }
}
