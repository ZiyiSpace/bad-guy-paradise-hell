import json
from pathlib import Path
from PIL import Image

base = Path(__file__).resolve().parent
source = base.parents[2] / "only-one-door-reverse/research/poki-live/thirteenth-part-two"
solid = (52, 1, 58)
a = Image.open(source / "poki2-thirteenth1-native-first-r1-0-entry.png").convert("RGB")
b = Image.open(base / "evidence/2-13-1-initial-corridor-browser-continuous.png").convert("RGB")
floor_differences = sum((a.getpixel((x, y)) == solid) != (b.getpixel((x, y)) == solid)
                        for y in range(288, 540) for x in range(960))
c = Image.open(source / "poki2-thirteenth2-peak-probe-r24-0-mountain-entry.png").convert("RGB")
d = Image.open(base / "evidence/2-13-2-phase-3-corridor-browser-main.png").convert("RGB")

def top(image, x):
    y = 539
    while y >= 0 and image.getpixel((x, y)) == solid:
        y -= 1
    return y + 1

columns = [{"x": x, "source": top(c, x), "local": top(d, x)}
           for x in range(336, 625, 36)]
sheet = Image.new("RGB", (960, 270))
sheet.paste(c.resize((480, 270)), (0, 0))
sheet.paste(d.resize((480, 270)), (480, 0))
sheet.save(base / "evidence/mountain-comparison.png")
result = {
    "method": "Compare current browser pixels with original visible pixel recordings.",
    "floor_compared_pixels": 960*252,
    "floor_different_pixels": floor_differences,
    "mountain_columns": columns,
    "source_sampling_limit": "The full source canvas is resampled; mountain edges may differ by one pixel.",
    "not_verified": ["Exact rise motion", "Floating tooth phase and return", "Actor/door/HUD", "Phone"],
    "ready_for_1_to_1": False,
}
(base / "evidence/geometry.json").write_text(json.dumps(result, indent=2)+"\n")
print(json.dumps(result, indent=2))
assert floor_differences == 0
assert all(abs(q["source"] - q["local"]) <= 1 for q in columns)
