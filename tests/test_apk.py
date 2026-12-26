"""The finished APK (android/build/aligned.apk or the file given): version, page, permissions, voices, engine and licences. Runs only where an APK was built."""
import hashlib
import json
import struct
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APK = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "android/build/aligned.apk"
VOICES = {"kerstin": "51b6ea4d78e398bc5f10cbc1dc21fa73ea801035729178a5eababe7f663b7e32", "thorsten": "1da4fb5e319ee764a6bf37ffb1d7c1a3043d5361617f42b32cb8af03c3d5ad77"}   # the voices the owner has heard and approved (tools/prepare_voices.py makes the same files)


def elf(data: bytes) -> tuple[bool, int, set[int]]:
    """64-bit?, machine, alignment of the parts Android loads"""
    wide = data[4] == 2
    start = struct.unpack_from("<Q" if wide else "<I", data, 32 if wide else 28)[0]
    size, count = struct.unpack_from("<HH", data, 54 if wide else 42)
    parts = [start + i * size for i in range(count)]
    return wide, struct.unpack_from("<H", data, 18)[0], {struct.unpack_from("<Q" if wide else "<I", data, p + (48 if wide else 28))[0] for p in parts if struct.unpack_from("<I", data, p)[0] == 1}


def run() -> int:
    fails = []

    def check(name, ok):
        print(("✓ " if ok else "✗ ") + name)
        ok or fails.append(name)

    if not APK.exists():
        print("no APK here (android/build.sh makes one): nothing to test")
        return 0
    with zipfile.ZipFile(APK) as z:
        names = set(z.namelist())
        check("the file is complete", z.testzip() is None)
        check("the app page is the one from the last build", z.read("assets/index.html") == (ROOT / "build/index.html").read_bytes())
        page, release = z.read("assets/index.html").decode("utf-8"), json.loads((ROOT / "release.json").read_text(encoding="utf-8"))
        check("the page has the content version from release.json", f'name="content-version" content="{release["content"]["version"]}"' in page)
        manifest = z.read("AndroidManifest.xml")   # binary, texts in UTF-16 or UTF-8
        has = lambda t: t.encode("utf-16-le") in manifest or t.encode() in manifest
        wanted = ("INTERNET", "VIBRATE", "POST_NOTIFICATIONS", "RECEIVE_BOOT_COMPLETED", "RECORD_AUDIO")
        check("version name and package", has(release["apk"]["name"]) and has("com.abrar.deutschdaily") and not has("voicetest"))
        check("only the known permissions", all(has("android.permission." + p) for p in wanted) and (manifest.count("android.permission.".encode("utf-16-le")) or manifest.count(b"android.permission.")) == len(wanted))
        check("the app's licence is inside, word for word", z.read("assets/licences/GPL-3.0.txt").split() == (ROOT / "LICENSE").read_bytes().split() and b"GNU GENERAL PUBLIC LICENSE" in z.read("assets/licences/GPL-3.0.txt"))
        if not any(n.startswith("assets/speech/") for n in names):
            print("(an app without the offline voices)")
        else:
            for voice, digest in VOICES.items():
                check(f"voice {voice}: the tested file", hashlib.sha256(z.read(f"assets/speech/{voice}.onnx")).hexdigest() == digest)
            engine = elf(z.read("lib/arm64-v8a/libsherpa-onnx-jni.so"))
            check("the engine is for 64-bit ARM and fits 16 KB memory pages", engine == (True, 183, {0x4000}))
            others = {abi: elf(z.read(f"lib/{abi}/libnovoice.so")) for abi in ("armeabi-v7a", "x86", "x86_64")}
            check("other phones can install the app too (empty library, no engine)", others == {"armeabi-v7a": (False, 40, {0x4000}), "x86": (False, 3, {0x4000}), "x86_64": (True, 62, {0x4000})}
                  and sum(n.endswith("libsherpa-onnx-jni.so") for n in names) == 1)
            dex = z.read("classes.dex")
            check("the app looks for the engine before it promises offline voices", b"No voice engine for this processor" in dex and b"PiperSpeech" in dex)
            notice = z.read("assets/licences/NOTICE.txt").decode("utf-8")
            check("the notice says how to get the source code of the app", all(x in notice for x in ("Muhammad Abrar Khan", "GPL-3.0", "github.com/AbrarKhan009/deutsch-daily")))
            check("licences of the voice software are inside", all(x in notice for x in ("eSpeak NG", "GPL-3.0-or-later", "sherpa-onnx", "Thorsten Müller", "CC BY 4.0", "github.com/csukuangfj/espeak-ng/archive/")) and {"assets/licences/Apache-2.0.txt", "assets/licences/MIT.txt"} <= names)
        check(f"not bigger than 30 MB ({APK.stat().st_size / 1e6:.1f} MB)", APK.stat().st_size < 30_000_000)
    print("\nRESULT:", "ALL PASS" if not fails else f"{len(fails)} FAILED: {fails}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(run())
