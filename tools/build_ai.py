"""Rebuild the offline browser model bundles from upstream artifacts.

Usage: python tools/build_ai.py PATH_TO_CACHED_FILES
See README.md for the directory layout and dependencies. No network requests.
"""
import base64
import hashlib
import json
from pathlib import Path
import sys

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

# Each synonym gets equal weight within a class. Distinct reject classes keep
# unrelated objects from being forced into a device category.
PROMPTS = {
    "phone": ["smartphone", "cell phone", "mobile phone with a screen", "back of a smartphone with camera lenses", "broken mobile phone"],
    "laptop": ["laptop computer", "open laptop", "closed laptop computer", "MacBook laptop"],
    "charger": ["phone charger", "USB wall charger power adapter", "AC power supply brick with plug", "USB charging cable", "electrical cables and power cords", "laptop charger"],
    "battery": ["AA batteries", "cylindrical alkaline battery cells", "lithium ion battery", "coin cell battery", "removable phone battery", "small battery pack"],
    "audio": ["headphones", "wireless earbuds", "earphones", "headset with microphone", "earbuds in a charging case"],
    "microwave": ["a microwave oven", "a microwave on a kitchen counter", "a countertop electric oven"],
    "tablet": ["touch screen tablet computer", "iPad tablet", "e-book reader"],
    "powerbank": ["a portable USB power bank for charging phones", "an external battery pack powerbank"],
    "screen": ["a computer monitor", "a television set", "flat screen TV", "an old CRT display"],
    "desktop": ["a desktop computer tower", "computer CPU cabinet", "PC system unit"],
    "keyboard": ["computer keyboard", "wireless keyboard with keys"],
    "mouse": ["computer mouse", "wireless optical computer mouse"],
    "printer": ["a printer", "desktop inkjet printer", "a photocopier or scanner", "small photo printer"],
    "fridge": ["a kitchen refrigerator", "fridge freezer", "a mini fridge"],
    "washer": ["a washing machine", "a clothes dryer", "a laundry washer"],
    "ac": ["a wall mounted air conditioner", "window AC unit", "outdoor air conditioning compressor"],
    "speaker": ["a Bluetooth speaker", "a portable loudspeaker", "computer speakers"],
    "router": ["wifi router", "internet modem with antennas"],
    "fan": ["an electric fan", "a ceiling fan", "a table fan"],
    "kitchen": ["an electric kettle", "a kitchen blender or mixer grinder", "a bread toaster", "a small kitchen appliance"],
    "camera": ["a digital camera", "a DSLR camera", "a camera with a lens"],
    "watch": ["a smart watch", "a wristwatch", "a fitness band"],
    "drives": ["a USB flash drive", "a computer hard drive", "an SSD drive"],
    "remote": ["a TV remote control", "an air conditioner remote"],
    "board": ["a printed circuit board", "a computer motherboard", "a computer graphics card"],
    "_people": ["a human face", "a person", "a selfie portrait"],
    "_animals": ["an animal", "a dog", "a cat", "a bird"],
    "_food": ["food", "a piece of fruit", "a plate of food", "vegetables"],
    "_bottle": ["a water bottle", "a plastic drinking bottle", "a glass bottle"],
    "_trash": ["a drinks can", "plastic packaging", "ordinary household rubbish"],
    "_paper": ["books", "paper or cardboard", "printed document", "a newspaper"],
    "_room": ["a living room", "an empty desk", "a wall", "furniture"],
    "_landscape": ["nature scenery", "a street with buildings", "a landscape", "a tree or plant"],
    "_other": ["clothes or shoes", "a toy", "a household object", "a bag"],
    "_vehicle": ["a vehicle", "a bicycle", "a motor car"],
    "_digital": ["a screenshot of a website", "a text message", "a screenshot of an app"],
    "_hazard": ["a light bulb", "a fluorescent light tube", "a large lead acid automotive car battery"],
}
TEMPLATES = ["a photo of {}.", "a close-up photo of {}.", "a product photograph of {} on a white background."]
FILES = {
    "vision.onnx": "583fd1110a514667812fee7d684952aaf82a99b959760c8d7dca7e0ab9839299",
    "text.onnx": "73baab855d406190da9faa498cfedf65f15cf309f4cc7385b7b032e6d08e5c3a",
    "tokenizer.json": "f7f3b7af117d467b58374797691a6438d3e6b9e9cef800dfd5dced7f697a90cd",
}
OUT = Path(__file__).resolve().parents[1] / "app" / "ai"


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


def labels(cache):
    session_options = ort.SessionOptions()
    session_options.intra_op_num_threads = 3
    encoder = ort.InferenceSession(str(cache / "text.onnx"), session_options, providers=["CPUExecutionProvider"])
    tok = Tokenizer.from_file(str(cache / "tokenizer.json"))
    tok.enable_padding(pad_id=49407, pad_token="<|endoftext|>")
    vectors = {}
    for label, words in PROMPTS.items():
        sentences = [pattern.format(word) for word in words for pattern in TEMPLATES]
        ids = np.asarray([enc.ids for enc in tok.encode_batch(sentences)], dtype=np.int64)
        (matrix,) = encoder.run(None, {"input_ids": ids})
        vectors[label] = [round(float(x), 7) for x in unit(unit(matrix).mean(0))]
    (OUT / "labels.js").write_text("const LABELS = " + json.dumps(vectors, separators=(",", ":")) + ";\n")


def bundle(source, name):
    # JS chunks work under file:// in browsers that block fetch on local files.
    # No eval or application server is needed.
    if name == "vision":
        with source.open("rb") as src:
            for i in range(4):
                with (OUT / f"vision-{i}.js").open("w", encoding="ascii") as dst:
                    if i == 0:
                        dst.write(f'acceptChunk("{name}",{source.stat().st_size});\n')
                    for _ in range(119 if i == 0 else 120):
                        chunk = src.read(192 * 1024)
                        if not chunk:
                            break
                        dst.write('acceptChunk("' + base64.b64encode(chunk).decode() + '");\n')
            if src.read(1):
                raise ValueError("Unexpected model size")
        return
    with (OUT / (name + ".js")).open("w", encoding="ascii") as dst, source.open("rb") as src:
        dst.write(f'acceptChunk("{name}",{source.stat().st_size});\n')
        while chunk := src.read(192 * 1024):
            dst.write('acceptChunk("' + base64.b64encode(chunk).decode() + '");\n')


def main(root):
    cache = root / "models"
    for file, expected in FILES.items():
        if hashlib.sha256((cache / file).read_bytes()).hexdigest() != expected:
            raise ValueError("Unexpected model file: " + file)
    OUT.mkdir(exist_ok=True, parents=True)
    labels(cache)
    bundle(cache / "vision.onnx", "vision")
    dist = root / "package" / "dist"
    bundle(dist / "ort-wasm-simd.wasm", "wasm")
    runtime = (dist / "ort.wasm.min.js").read_text(encoding="utf-8")
    (OUT / "runtime.js").write_text("const ORT_SOURCE = " + json.dumps(runtime) + ";\n", encoding="utf-8")
    print("Built offline bundles in", OUT)


if __name__ == "__main__":
    main(Path(sys.argv[1]))

