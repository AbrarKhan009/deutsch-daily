#!/usr/bin/env python3
"""Shows the sounds (IPA) the offline voices make out of a German text, without listening to it.

Needs the voice pack and sherpa_onnx (see tools/prepare_voices.py), so run it with the Python of the pack:
  build/offline/verify/Scripts/python.exe tools/voice_sounds.py build/offline/pack-small/assets/speech Chemnitz Kemnitz
A tiny stand-in for the voice model gives back the numbers of the sounds instead of audio. Use it before you add a word to web/src/content/spoken_words.ts.
"""
import sys
import tempfile
from pathlib import Path

import onnx
import sherpa_onnx
from onnx import TensorProto, helper


def stand_in(voice: Path, target: Path) -> None:
    """A model with the inputs and settings of the real voice; its "audio" is the list of sound numbers / 1024."""
    real = onnx.load(str(voice), load_external_data=False)
    node, const = helper.make_node, lambda name, kind, dims, value: helper.make_node("Constant", [], [name], value=helper.make_tensor(name, kind, dims, value))
    nodes = [node("Cast", ["input"], ["f"], to=TensorProto.FLOAT), const("ax", TensorProto.INT64, [2], [1, 2]), node("Unsqueeze", ["f", "ax"], ["u"]),
             const("k", TensorProto.FLOAT, [], [1 / 1024]), node("Mul", ["u", "k"], ["sound"]),
             node("Cast", ["input_lengths"], ["n"], to=TensorProto.FLOAT), const("zero", TensorProto.FLOAT, [], [0.0]), node("ReduceSum", ["n"], ["ns"], keepdims=0),
             node("ReduceSum", ["scales"], ["ss"], keepdims=0), node("Add", ["ns", "ss"], ["q"]), node("Mul", ["q", "zero"], ["none"]), node("Add", ["sound", "none"], ["output"])]
    info = helper.make_tensor_value_info
    graph = helper.make_graph(nodes, "sounds", [info("input", TensorProto.INT64, ["b", "p"]), info("input_lengths", TensorProto.INT64, ["b"]), info("scales", TensorProto.FLOAT, [3])],
                              [info("output", TensorProto.FLOAT, ["b", 1, 1, "t"])])
    model = helper.make_model(graph, opset_imports=[helper.make_opsetid("", 15)])
    model.ir_version = 8
    helper.set_model_props(model, {p.key: p.value for p in real.metadata_props})
    onnx.save(model, str(target))


def main(pack: Path, texts: list[str]) -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    names = {}
    for line in (pack / "kerstin.txt").read_text(encoding="utf-8").splitlines():
        sound, _, number = line.rpartition(" ")
        names[int(number)] = sound
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        model = Path(folder) / "sounds.onnx"
        stand_in(pack / "kerstin.onnx", model)
        vits = sherpa_onnx.OfflineTtsVitsModelConfig(model=str(model), tokens=str(pack / "kerstin.txt"), data_dir=str(pack / "espeak-ng-data"))
        tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=vits, num_threads=1), max_num_sentences=1))
        for text in texts:
            numbers = [round(v * 1024) for v in tts.generate(text).samples]
            print(text, "".join(names.get(n, "?") for n in numbers if n > 2), sep="\t")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    main(Path(sys.argv[1]), sys.argv[2:])
