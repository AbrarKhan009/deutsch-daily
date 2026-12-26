#!/usr/bin/env python3
"""Prepares the offline voices for the Android app: checked downloads, smaller voice files, the engine for 64-bit ARM phones. See README.

The result is build/offline/pack-small. android/build.sh puts it into the APK. Sources and licences: android/voices/NOTICE.txt.
"""
import hashlib
import json
import os
import shutil
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper

BASE = Path(__file__).resolve().parents[1] / "build" / "offline"
CACHE = Path(os.environ.get("DD_MODEL_DIR", BASE))
PACK = BASE / "pack-small"
ASSETS = PACK / "assets" / "speech"
VOICES = {   # voice: checksum of the model, checksum of its settings
    "kerstin": ("c56d70475fb99248a20e60dafbcd107475e60d7e01deec18ba65201d288d015d", "cf620f4fa16400f7e49d16b08fda3979d50f12d245870c0657e3b2e7ebf05081"),
    "thorsten": ("fd270eb3d1ebf91d763f8a0f949b1b1bebdfefaea18c3aaf8577dd34536e064f", "e5bb7410dcbbcc0be6f4544f6bc66612b315ab5cb3099ec44bb46d860bc7cca9"),
}
ESPEAK = ("phondata", "phonindex", "phontab", "intonations", "de_dict", "lang/gmw/de", "en_dict", "lang/gmw/en")
# how fine the 8-bit steps are in each part of a model (share of the spread of its numbers); smaller tables get four times finer steps
STEP = {"enc": 0.27, "flow": 0.8, "dec": 0.45, "dp": 0.2}
SMALL, FINER = 80000, 0.25


def obtain(path: Path, url: str, digest: str) -> Path:
    if not path.exists():
        temp = path.with_suffix(path.suffix + ".part")
        with urllib.request.urlopen(url, timeout=300) as src, temp.open("wb") as dst:
            shutil.copyfileobj(src, dst)
        if hashlib.sha256(temp.read_bytes()).hexdigest() != digest:
            raise ValueError(f"Unexpected download for {path.name}")
        temp.replace(path)
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Unexpected local file {path.name}")
    return path


def shrink(model: onnx.ModelProto) -> None:
    """Stores the big tables as 8-bit steps with one step size per channel. The model turns them back into normal numbers when it loads, so it calculates as before."""
    graph, use, keep, first = model.graph, {}, [], []
    for node in graph.node:
        for name in node.input:
            use.setdefault(name, []).append((node.op_type, node.name))
    for table in list(graph.initializer):
        a = numpy_helper.to_array(table)
        op, where = use[table.name][0] if table.name in use else ("", "")
        where += table.name
        part = "dec" if "/dec/" in where or table.name.startswith("dec.") else next((p for p, mark in (("flow", "flow"), ("enc", "enc_p"), ("dp", "dp")) if mark in where), "")
        if a.dtype != np.float32 or a.size < 2048 or not part:
            keep.append(table)
            continue
        axis = {"Conv": 0, "ConvTranspose": 1}.get(op, a.ndim - 1 if op == "MatMul" else 0)
        rest = tuple(i for i in range(a.ndim) if i != axis)
        share = STEP[part] * (FINER if a.size < SMALL else 1)
        step = np.maximum(np.maximum(share * a.std(axis=rest, keepdims=True), np.abs(a).max(axis=rest, keepdims=True) / 127), 1e-12).astype(np.float32)
        keep += [numpy_helper.from_array(np.clip(np.rint(a / step), -127, 127).astype(np.int8), table.name + "_q"), numpy_helper.from_array(step, table.name + "_s")]
        first += [helper.make_node("Cast", [table.name + "_q"], [table.name + "_f"], to=TensorProto.FLOAT), helper.make_node("Mul", [table.name + "_f", table.name + "_s"], [table.name])]
    nodes = first + list(graph.node)
    del graph.initializer[:], graph.node[:]
    graph.initializer.extend(keep)
    graph.node.extend(nodes)


def voice(name: str, checks: tuple[str, str]) -> None:
    file = f"de_DE-{name}-medium.onnx"
    url = f"https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/{name}/medium/{file}"
    cfg = json.loads(obtain(CACHE / (file + ".json"), url + ".json", checks[1]).read_bytes())
    model = onnx.load(obtain(CACHE / file, url, checks[0]))
    shrink(model)
    # sherpa-onnx reads the settings from the model and wants tokens of one character
    helper.set_model_props(model, {"model_type": "vits", "comment": "piper", "language": "German", "voice": cfg["espeak"]["voice"], "version": "1", "has_espeak": "1",
                                   "has_g2pw": "0", "n_speakers": str(cfg["num_speakers"]), "sample_rate": str(cfg["audio"]["sample_rate"])})
    onnx.checker.check_model(model)
    onnx.save(model, ASSETS / f"{name}.onnx")
    (ASSETS / f"{name}.txt").write_bytes("".join(f"{s} {ids[0]}\n" for s, ids in cfg["phoneme_id_map"].items() if len(s) == 1 and s != "\n").encode())
    print(name, (ASSETS / f"{name}.onnx").stat().st_size)


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (PACK / "ready").unlink(missing_ok=True)
    aar = obtain(BASE / "speech-1.13.8.aar", "https://github.com/k2-fsa/sherpa-onnx/releases/download/v1.13.8/sherpa-onnx-static-link-onnxruntime-1.13.8.aar",
                 "b22c3fc1b6a45666d28892bb2f7694beeb77a8362d7ebd77c1a5431ec9435471")
    obtain(BASE / "kotlin.jar", "https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-stdlib/2.1.20/kotlin-stdlib-2.1.20.jar",
           "1bcc74e8ce84e2c25eaafde10f1248349cce3062b6e36978cbeec610db1e930a")
    with zipfile.ZipFile(aar) as z:
        z.extract("classes.jar", BASE)
        engine = PACK / "lib/arm64-v8a/libsherpa-onnx-jni.so"
        engine.parent.mkdir(parents=True, exist_ok=True)
        engine.write_bytes(z.read("jni/arm64-v8a/" + engine.name))
    if "DD_ESPEAK_DATA" in os.environ:
        data = Path(os.environ["DD_ESPEAK_DATA"])
    else:
        import piper_tts
        data = Path(piper_tts.__file__).parent / "espeak-ng-data"
    for item in ESPEAK:
        target = ASSETS / "espeak-ng-data" / item
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(data / item, target)
    for name, checks in VOICES.items():
        voice(name, checks)
    (PACK / "ready").write_text("v2\n", encoding="ascii")


if __name__ == "__main__":
    main()
