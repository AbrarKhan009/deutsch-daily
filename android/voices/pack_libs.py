"""Adds the voice engine to an APK: pack_libs.py <pack folder> <apk>. Used by android/build.sh.

The engine is only for 64-bit ARM phones (nearly all phones since 2017); four versions would make the app 40 MB bigger.
Android refuses an app with native code when none of it fits the phone, so the other processor types get a tiny empty library.
There PiperSpeech finds no engine and the app speaks with the phone's own voice, as before.
"""
import struct
import sys
import zipfile
from pathlib import Path

ENGINE = "lib/arm64-v8a/libsherpa-onnx-jni.so"
OTHERS = {"armeabi-v7a": (False, 40, 0x05000000), "x86": (False, 3, 0), "x86_64": (True, 62, 0)}   # 64-bit?, ELF machine, ELF flags
PAGE = 0x4000   # 16 KB memory pages (Android 15 and newer)


def empty_library(wide: bool, machine: int, flags: int) -> bytes:
    """A valid shared library without any code."""
    head, prog, dyn, sym = (64, 56, 16, 24) if wide else (52, 32, 8, 16)
    at = head + 2 * prog
    symbols, table, names = at + 6 * dyn, at + 6 * dyn + sym, at + 6 * dyn + sym + 16
    size = names + 1
    pair = "<qQ" if wide else "<iI"
    entries = b"".join(struct.pack(pair, k, v) for k, v in ((4, table), (5, names), (6, symbols), (10, 1), (11, sym), (0, 0)))   # HASH, STRTAB, SYMTAB, STRSZ, SYMENT, NULL
    ident = b"\x7fELF" + bytes([2 if wide else 1, 1, 1]) + bytes(9)
    out = ident + struct.pack("<HHIQQQIHHHHHH" if wide else "<HHIIIIIHHHHHH", 3, machine, 1, 0, head, 0, flags, head, prog, 2, 0, 0, 0)
    for kind, start, length, align in ((1, 0, size, PAGE), (2, at, 6 * dyn, 8 if wide else 4)):   # LOAD, DYNAMIC (read only)
        out += struct.pack("<IIQQQQQQ", kind, 4, start, start, start, length, length, align) if wide else struct.pack("<IIIIIIII", kind, start, start, start, length, length, 4, align)
    return out + entries + bytes(sym) + struct.pack("<IIII", 1, 1, 0, 0) + b"\0"


def main() -> None:
    pack, apk = Path(sys.argv[1]), sys.argv[2]
    with zipfile.ZipFile(apk, "a", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        z.write(pack / ENGINE, ENGINE)
        for abi, kind in OTHERS.items():
            z.writestr(f"lib/{abi}/libnovoice.so", empty_library(*kind))


if __name__ == "__main__":
    main()
