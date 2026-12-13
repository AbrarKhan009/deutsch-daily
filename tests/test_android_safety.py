#!/usr/bin/env python3
"""Tests android/src/.../Safety.java on the computer (JDK needed): signed content updates, Google sign-in check, link rules.
Signs the built app with the real content key (tools/sign_content.py) and with a second, random key."""
import base64
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
JDK = [os.environ.get("JAVA_HOME", ""), r"C:\Program Files\Microsoft\jdk-17.0.21.103-hotspot"]
STUB = """package android.util;
public class Base64 {   // the two decode modes Safety.java uses, like Android's
  public static final int DEFAULT = 0, NO_PADDING = 1, NO_WRAP = 2, URL_SAFE = 8;
  public static byte[] decode(String s, int flags) {
    return (flags & URL_SAFE) != 0 ? java.util.Base64.getUrlDecoder().decode(s) : java.util.Base64.getMimeDecoder().decode(s); }
}"""
TEST = r"""package com.abrar.deutschdaily;
import java.nio.file.*;
public class TestSafety {
  static int fails = 0;
  static void check(String n, boolean c) { System.out.println((c ? "OK   " : "FAIL ") + n); if (!c) fails++; }
  static String jwt(String payload) throws Exception {
    java.util.Base64.Encoder e = java.util.Base64.getUrlEncoder().withoutPadding();
    return e.encodeToString("{\"alg\":\"RS256\"}".getBytes("UTF-8")) + "." + e.encodeToString(payload.getBytes("UTF-8")) + ".sig"; }
  public static void main(String[] a) throws Exception {
    byte[] html = Files.readAllBytes(Paths.get(a[0]));
    String sig = new String(Files.readAllBytes(Paths.get(a[1])), "UTF-8"), other = new String(Files.readAllBytes(Paths.get(a[2])), "UTF-8");
    // signed content updates
    check("update signed with the developer's key: accepted", Safety.signedByDeveloper(html, sig));
    byte[] t = html.clone(); t[t.length / 2] ^= 1;
    check("one bit changed: refused", !Safety.signedByDeveloper(t, sig));
    byte[] evil = new String(html, "UTF-8").replace("</body>", "<script>steal()</script></body>").getBytes("UTF-8");
    check("code added: refused", !Safety.signedByDeveloper(evil, sig));
    check("no signature: refused", !Safety.signedByDeveloper(html, "") && !Safety.signedByDeveloper(html, null) && !Safety.signedByDeveloper(html, "garbage"));
    check("signed with another key (e.g. a GitHub attacker's): refused", !Safety.signedByDeveloper(html, other));
    check("too big: refused", !Safety.signedByDeveloper(new byte[Safety.MAX_CONTENT + 1], sig));
    check("newer version: ok", Safety.versionOk(48, 47));
    check("same or older version: refused", !Safety.versionOk(47, 47) && !Safety.versionOk(40, 47));
    check("version far in the future: refused", !Safety.versionOk(99999, 47));
    // Google sign-in
    String nonce = "n0nce_ABC-123", state = "st4te";
    String good = jwt("{\"iss\":\"https://accounts.google.com\",\"nonce\":\"" + nonce + "\",\"email\":\"a@b.de\",\"name\":\"J\u00fcrgen\"}");
    check("token with this phone's state and nonce: accepted", Safety.googleTokenOk(good, state, state, nonce));
    check("no sign-in started on this phone (empty state): refused", !Safety.googleTokenOk(good, "", "", "") && !Safety.googleTokenOk(good, state, "", nonce));
    check("wrong state: refused", !Safety.googleTokenOk(good, "other", state, nonce));
    check("token from someone else's sign-in (other nonce): refused", !Safety.googleTokenOk(jwt("{\"nonce\":\"theirs\"}"), state, state, nonce));
    check("token without nonce: refused", !Safety.googleTokenOk(jwt("{\"email\":\"x@y.de\"}"), state, state, nonce));
    check("broken token: refused", !Safety.googleTokenOk("abc", state, state, nonce) && !Safety.googleTokenOk(null, state, state, nonce));
    // links
    String base = "file:///android_asset/index.html";
    check("the app's own page stays in the app", Safety.ownPage(base, base) && Safety.ownPage(base + "#x", base));
    check("other pages never load inside the app", !Safety.ownPage("file:///sdcard/Download/x.html", base) && !Safety.ownPage(base + ".evil", base) && !Safety.ownPage("https://evil.example/", base));
    for (String u : new String[]{"https://wa.me/?text=x", "mailto:a@b.de", "sms:?body=x", "fb-messenger://share/?link=x", "https://t.me/share/url?url=x", "HTTPS://www.linkedin.com/in/x"})
      check("opens in another app: " + u, Safety.externalOk(u));
    for (String u : new String[]{"intent://x#Intent;scheme=x;end", "file:///data/data/x", "content://x/y", "javascript:alert(1)", "http://insecure.example", "data:text/html,x", " intent:x", null})
      check("blocked: " + u, !Safety.externalOk(u));
    System.out.println(fails == 0 ? "\nALL PASSED" : "\nFAILED: " + fails); System.exit(fails == 0 ? 0 : 1);
  }
}"""


def tool(name):
    for j in JDK:
        p = pathlib.Path(j) / "bin" / (name + ".exe")
        if j and p.exists(): return str(p)
    return shutil.which(name) or sys.exit(f"{name} not found (set JAVA_HOME)")


def main():
    sys.path.insert(0, str(ROOT / "tools")); import sign_content
    html = ROOT / "build" / "index.html"
    if not html.exists(): sys.exit("build/index.html missing: run npm run build first")
    with tempfile.TemporaryDirectory() as t:
        t = pathlib.Path(t); app = t / "index.html"; shutil.copy(html, app); ssl = sign_content.openssl()
        safety = ROOT / "android/src/com/abrar/deutschdaily/Safety.java"
        if sign_content.KEY.exists():   # the developer's computer: the real key and the public key in the app
            subprocess.run([sys.executable, "-I", str(ROOT / "tools" / "sign_content.py"), str(app)], check=True)
        else:   # CI: no private key here, so test the same code with a temporary key
            print("(no developer key here: testing with a temporary key)")
            k1, s1 = t / "ci.pem", t / "ci.der"
            subprocess.run([ssl, "ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", str(k1)], check=True, capture_output=True)
            subprocess.run([ssl, "dgst", "-sha256", "-sign", str(k1), "-out", str(s1), str(app)], check=True, capture_output=True)
            (t / "index.html.sig").write_text(base64.b64encode(s1.read_bytes()).decode(), encoding="ascii")
            pub = base64.b64encode(subprocess.run([ssl, "ec", "-in", str(k1), "-pubout", "-outform", "DER"], check=True, capture_output=True).stdout).decode()
            src = safety.read_text(encoding="utf-8"); old = re.search(r'CONTENT_KEY =\s*"([^"]+)"', src).group(1)
            (t / "src/com/abrar/deutschdaily").mkdir(parents=True); safety = t / "src/com/abrar/deutschdaily/Safety.java"
            safety.write_text(src.replace(old, pub), encoding="utf-8")
        k2 = t / "other.pem"; s2 = t / "other.der"
        subprocess.run([ssl, "ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", str(k2)], check=True, capture_output=True)
        subprocess.run([ssl, "dgst", "-sha256", "-sign", str(k2), "-out", str(s2), str(app)], check=True, capture_output=True)
        (t / "other.sig").write_text(base64.b64encode(s2.read_bytes()).decode(), encoding="ascii")
        (t / "src/android/util").mkdir(parents=True, exist_ok=True); (t / "src/android/util/Base64.java").write_text(STUB, encoding="utf-8")
        (t / "src/TestSafety.java").write_text(TEST, encoding="utf-8")
        subprocess.run([tool("javac"), "-encoding", "UTF-8", "-nowarn", "-d", str(t / "out"), str(safety), str(t / "src/android/util/Base64.java"), str(t / "src/TestSafety.java")], check=True)
        r = subprocess.run([tool("java"), "-cp", str(t / "out"), "com.abrar.deutschdaily.TestSafety", str(app), str(app) + ".sig", str(t / "other.sig")])
        sys.exit(r.returncode)


if __name__ == "__main__":
    main()
