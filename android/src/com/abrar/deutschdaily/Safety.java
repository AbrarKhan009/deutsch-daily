package com.abrar.deutschdaily;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Security checks without Android UI code, so they can be tested on a computer (scripts/test_android_safety.py). */
final class Safety {
    private Safety() { }

    /* ---------- signed content updates ----------
       app/index.html is only used when app/index.html.sig is a valid signature from the developer's content key
       (ECDSA P-256 / SHA-256). The private key stays on the developer's computer, outside the repo
       (scripts/sign_content.py). Someone who gets into the GitHub account can't push code to the phones. */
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
