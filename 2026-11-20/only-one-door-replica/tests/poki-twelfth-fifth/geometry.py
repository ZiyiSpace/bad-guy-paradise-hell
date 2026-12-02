import json
from pathlib import Path
from PIL import Image

base = Path(__file__).resolve().parent
source_file = base.parents[2] / "only-one-door-reverse/research/poki-live/twelfth-fifth/poki2-twelfth5-native-maze-switch-r26-0-fifth-entry.png"
local_file = base / "evidence/current-initial-native-canvas.png"
a, b = (Image.open(p).convert("RGB") for p in (source_file, local_file))
assert a.size == b.size == (960, 540)
solid = (78, 13, 105)
count = differences = 0
diff = Image.new("RGB", a.size, "#202020")
for y in range(66, 540):
    for x in range(960):
        if 30 <= x < 90 and 360 <= y < 432:
            continue
        count += 1
        av, bv = a.getpixel((x, y)) == solid, b.getpixel((x, y)) == solid
        if av != bv:
            differences += 1
            diff.putpixel((x, y), (255, 80, 100) if av else (80, 190, 255))
sheet = Image.new("RGB", (1440, 270))
for i, image in enumerate((a, b, diff)):
    sheet.paste(image.resize((480, 270)), (i*480, 0))
sheet.save(base / "evidence/geometry-comparison.png")
result = {"source": str(source_file), "local": str(local_file),
          "method": "Current browser versus frozen original initial solid masks; HUD extends through62, so rows below66 and actor exclusion are used.",
          "compared_pixels": count, "different_pixels": differences,
          "limit": "Initial wall, ledge and middle-platform mask only; dynamics, saws and HUD not compared.",
          "ready_for_1_to_1": False}
(base / "evidence/geometry-twelfth-fifth.json").write_text(json.dumps(result, indent=2)+"\n")
print(result)
assert differences == 0
