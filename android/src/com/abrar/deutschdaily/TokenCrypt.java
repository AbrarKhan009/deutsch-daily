package com.abrar.deutschdaily;

import android.util.Base64;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.SecureRandom;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/** Token encryption for Android 5 (before Android 6 the key store holds only RSA keys): each token gets a fresh
    AES-256-GCM key, and that key is stored wrapped with the phone's key-store RSA key. Plain Java, so it is tested
    on the computer (tests/test_android_safety.py). Format: "v0:<wrapped key>:<iv>:<encrypted>". */
final class TokenCrypt {
    private TokenCrypt() { }

    static String seal(Cipher rsa, PublicKey pub, String text) throws Exception {
        KeyGenerator g = KeyGenerator.getInstance("AES");
        g.init(256);
        SecretKey k = g.generateKey();
        rsa.init(Cipher.ENCRYPT_MODE, pub);
        byte[] wrapped = rsa.doFinal(k.getEncoded()), iv = new byte[12];
        new SecureRandom().nextBytes(iv);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, k, new GCMParameterSpec(128, iv));
        byte[] out = c.doFinal(text.getBytes("UTF-8"));
        return "v0:" + b64(wrapped) + ":" + b64(iv) + ":" + b64(out);
    }

    /** The text, or null if the box is not a v0 box. Throws if it was changed or made with another key. */
    static String unseal(Cipher rsa, PrivateKey priv, String box) throws Exception {
        String[] p = box == null ? new String[0] : box.split(":", -1);
        if (p.length != 4 || !"v0".equals(p[0])) return null;
        rsa.init(Cipher.DECRYPT_MODE, priv);
        byte[] key = rsa.doFinal(Base64.decode(p[1], Base64.NO_WRAP)), iv = Base64.decode(p[2], Base64.NO_WRAP);
        if (key.length != 32 || iv.length != 12) return null;
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, iv));
        return new String(c.doFinal(Base64.decode(p[3], Base64.NO_WRAP)), "UTF-8");
    }

    private static String b64(byte[] b) { return Base64.encodeToString(b, Base64.NO_WRAP); }
}
