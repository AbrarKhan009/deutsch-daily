package com.abrar.deutschdaily;

import android.content.Context;
import android.os.Build;
import android.security.KeyPairGeneratorSpec;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import java.math.BigInteger;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.util.Calendar;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.security.auth.x500.X500Principal;

/** Keeps the sign-in refresh token encrypted with a key inside the Android key store: the key can't be read or copied
    off the phone, so a copy of the app's files is useless. Android 6+: AES-GCM with a key-store AES key ("v1").
    Android 5: the key store has only RSA keys there, so a fresh AES key is wrapped with a key-store RSA key ("v0", TokenCrypt).
    If anything fails, seal() gives null and the page keeps the token as before. */
final class TokenBox {
    private TokenBox() { }
    static final String ALIAS = "dd_session_key", RSA_ALIAS = "dd_session_rsa";

    static SecretKey key() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias(ALIAS)) return ((KeyStore.SecretKeyEntry) ks.getEntry(ALIAS, null)).getSecretKey();
        KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
        return g.generateKey();
    }

    @SuppressWarnings("deprecation")   // KeyPairGeneratorSpec is the Android 5 way
    static KeyStore.PrivateKeyEntry rsaKey(Context ctx, boolean create) throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (!ks.containsAlias(RSA_ALIAS)) {
            if (!create) return null;
            Calendar start = Calendar.getInstance(), end = Calendar.getInstance();
            end.add(Calendar.YEAR, 30);
            KeyPairGenerator g = KeyPairGenerator.getInstance("RSA", "AndroidKeyStore");
            g.initialize(new KeyPairGeneratorSpec.Builder(ctx).setAlias(RSA_ALIAS).setSubject(new X500Principal("CN=" + RSA_ALIAS))
                .setSerialNumber(BigInteger.ONE).setStartDate(start.getTime()).setEndDate(end.getTime()).setKeySize(2048).build());
            g.generateKeyPair();
        }
        return (KeyStore.PrivateKeyEntry) ks.getEntry(RSA_ALIAS, null);
    }

    static Cipher rsaCipher() throws Exception {   // before Android 6 the key store's RSA keys work through AndroidOpenSSL
        return Build.VERSION.SDK_INT < 23 ? Cipher.getInstance("RSA/ECB/PKCS1Padding", "AndroidOpenSSL") : Cipher.getInstance("RSA/ECB/PKCS1Padding");
    }

    /** "v1:<iv>:<encrypted>" (Android 6+) or "v0:..." (Android 5), or null on an error: the page then keeps the token as before. */
    static String seal(Context ctx, String text) {
        if (text == null || text.isEmpty() || text.length() > 4096) return null;
        if (Build.VERSION.SDK_INT < 23) {
            try { return TokenCrypt.seal(rsaCipher(), rsaKey(ctx, true).getCertificate().getPublicKey(), text); }
            catch (Exception e) { return null; }
        }
        try {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, key());
            byte[] iv = c.getIV(), out = c.doFinal(text.getBytes("UTF-8"));
            return "v1:" + Base64.encodeToString(iv, Base64.NO_WRAP) + ":" + Base64.encodeToString(out, Base64.NO_WRAP);
        } catch (Exception e) { return null; }
    }

    static String unseal(Context ctx, String box) {
        if (box == null || box.length() > 8192) return null;
        if (box.startsWith("v0:")) {   // made on Android 5 (still readable after the phone updates to Android 6+)
            try { KeyStore.PrivateKeyEntry k = rsaKey(ctx, false); return k == null ? null : TokenCrypt.unseal(rsaCipher(), k.getPrivateKey(), box); }
            catch (Exception e) { return null; }
        }
        if (!box.startsWith("v1:") || Build.VERSION.SDK_INT < 23) return null;
        try {
            String[] p = box.split(":");
            if (p.length != 3) return null;
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(p[1], Base64.NO_WRAP)));
            return new String(c.doFinal(Base64.decode(p[2], Base64.NO_WRAP)), "UTF-8");
        } catch (Exception e) { return null; }
    }
}
