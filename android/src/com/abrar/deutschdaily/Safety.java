package com.abrar.deutschdaily;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Security checks without Android UI code, so they can be tested on a computer (tests/test_android_safety.py). */
final class Safety {
    private Safety() { }

    /* ---------- signed content updates ----------
       app/index.html is only used when app/index.html.sig is a valid signature from the developer's content key
       (ECDSA P-256 / SHA-256). The private key stays on the developer's computer, outside the repo
       (tools/sign_content.py). Someone who gets into the GitHub account can't push code to the phones. */
    static final String CONTENT_KEY =
        "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEwPBzSaqqVhlw6lCZJoAudTV3oI91m+GeBlDaaqZjDK9HeXEaT+87rm2FSGEgiPCvZWDMdk/2pbkc72EUPne3vA==";
    static final int MAX_CONTENT = 12 * 1024 * 1024;   // bytes; the app is about 1.5 MB
    static final int MAX_VERSION_JUMP = 1000;          // a content version far in the future would block all later updates

    static boolean signedByDeveloper(byte[] data, String sigBase64) {
        if (data == null || sigBase64 == null || data.length == 0 || data.length > MAX_CONTENT) return false;
        try {
            java.security.PublicKey k = java.security.KeyFactory.getInstance("EC").generatePublic(
                new java.security.spec.X509EncodedKeySpec(android.util.Base64.decode(CONTENT_KEY, android.util.Base64.DEFAULT)));
            java.security.Signature v = java.security.Signature.getInstance("SHA256withECDSA");
            v.initVerify(k);
            v.update(data);
            return v.verify(android.util.Base64.decode(sigBase64.trim(), android.util.Base64.DEFAULT));
        } catch (Exception e) {
            return false;
        }
    }

    static boolean versionOk(int newVersion, int current) {
        return newVersion > current && newVersion <= current + MAX_VERSION_JUMP;
    }

    /* ---------- Google sign-in ----------
       The token is accepted only when this phone started a sign-in (state saved), the state matches, and the token
       carries the nonce this phone sent to Google. A deutschdaily://auth link from another app or website fails. */
    static String jwtClaim(String jwt, String name) {
        try {
            String[] p = jwt.split("\\.");
            if (p.length < 2) return null;
            String body = new String(android.util.Base64.decode(p[1], android.util.Base64.URL_SAFE | android.util.Base64.NO_WRAP | android.util.Base64.NO_PADDING), "UTF-8");
            Matcher m = Pattern.compile("\"" + Pattern.quote(name) + "\"\\s*:\\s*\"([^\"\\\\]*)\"").matcher(body);
            return m.find() ? m.group(1) : null;
        } catch (Exception e) {
            return null;
        }
    }

    static boolean googleTokenOk(String token, String state, String expectedState, String expectedNonce) {
        if (token == null || state == null || expectedState == null || expectedNonce == null) return false;
        if (expectedState.isEmpty() || expectedNonce.isEmpty()) return false;   // no sign-in was started on this phone
        return state.equals(expectedState) && expectedNonce.equals(jwtClaim(token, "nonce"));
    }

    /* Code flow (app 1.4.1+): the page gets Google's sign-in address from Firebase. It is opened only when it is Google's
       own page for this app's client and return page, asking for a one-time code. Returns its state (checked when the
       code comes back), or null. */
    static String googleCodeState(String authUri, String clientId, String redirect) {
        try {
            java.net.URI u = new java.net.URI(authUri);
            if (!"https".equals(u.getScheme()) || !"accounts.google.com".equals(u.getHost()) || u.getPort() != -1 || u.getRawUserInfo() != null
                || u.getRawFragment() != null || u.getPath() == null || !u.getPath().startsWith("/o/oauth2/")) return null;
            java.util.Map<String, String> q = query(u.getRawQuery());
            if (q == null || !clientId.equals(q.get("client_id")) || !redirect.equals(q.get("redirect_uri")) || !"code".equals(q.get("response_type"))) return null;
            String state = q.get("state");
            return state != null && state.length() >= 16 && state.length() <= 4000 ? state : null;
        } catch (Exception e) { return null; }
    }

    /** Decoded query values; null when a name appears twice (so a second client_id or redirect_uri can't slip in). */
    static java.util.Map<String, String> query(String raw) throws Exception {
        java.util.Map<String, String> m = new java.util.HashMap<String, String>();
        if (raw == null || raw.isEmpty()) return m;
        for (String part : raw.split("&")) {
            int i = part.indexOf('=');
            String k = java.net.URLDecoder.decode(i < 0 ? part : part.substring(0, i), "UTF-8");
            String v = java.net.URLDecoder.decode(i < 0 ? "" : part.substring(i + 1), "UTF-8");
            if (m.containsKey(k)) return null;
            m.put(k, v);
        }
        return m;
    }

    static boolean googleCodeOk(String code, String state, String expectedState) {
        return code != null && !code.isEmpty() && state != null && expectedState != null && !expectedState.isEmpty() && state.equals(expectedState);
    }

    /* ---------- links ----------
       Only the app's own page opens inside the app (where the app bridge is). These kinds of links open in another
       app; everything else (intent:, file:, content:, javascript:, http: …) is ignored. */
    static boolean ownPage(String url, String base) {
        return url != null && (url.equals(base) || url.startsWith(base + "#") || url.startsWith(base + "?"));
    }

    static final String[] EXTERNAL = {"https://", "mailto:", "sms:", "smsto:", "tel:", "fb-messenger://", "whatsapp://", "market://"};

    static boolean externalOk(String url) {
        if (url == null) return false;
        String u = url.trim().toLowerCase(Locale.ROOT);
        for (String s : EXTERNAL) if (u.startsWith(s)) return true;
        return false;
    }
}
