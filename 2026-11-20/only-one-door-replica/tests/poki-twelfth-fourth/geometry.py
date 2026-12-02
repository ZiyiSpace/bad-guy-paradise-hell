import json
from pathlib import Path
from PIL import Image, ImageDraw

base = Path(__file__).resolve().parent
source = base.parents[2] / "only-one-door-reverse/research/poki-live/twelfth-fourth"
source_file = source / "poki2-twelfth4-native-return-dive-r13-0-entry.png"
local_file = base / "evidence/2-12-4-initial-corridor-browser-main.png"
a = Image.open(source_file).convert("RGB")
b = Image.open(local_file).convert("RGB")
assert a.size == b.size == (960, 540)
solid = (78, 13, 105)
excluded = [(30, 150, 75, 66)]
diff = Image.new("RGB", a.size, "#202020")
count = errors = 0
error_points = []
for y in range(60, 540):
    for x in range(960):
        if any(l <= x < l+w and t <= y < t+h for l, t, w, h in excluded):
            continue
        count += 1
        av, bv = a.getpixel((x, y)) == solid, b.getpixel((x, y)) == solid
        if av != bv:
            errors += 1
            error_points.append((x, y))
            diff.putpixel((x, y), (255, 80, 100) if av else (80, 190, 255))
sheet = Image.new("RGB", (1440, 270))
for i, im in enumerate([a, b, diff]):
    sheet.paste(im.resize((480, 270)), (i*480, 0))
sheet.save(base / "evidence/geometry-comparison.png")
result = {"source": str(source_file), "local": str(local_file),
          "method": "Frozen original and current browser solid masks, below HUD; actor excluded.",
          "compared_pixels": count, "different_pixels": errors,
          "bounding_box": ([min(x for x, y in error_points), min(y for x, y in error_points),
                            max(x for x, y in error_points)+1, max(y for x, y in error_points)+1]
                           if error_points else None),
          "excluded": excluded, "ready_for_1_to_1": False}
(base / "evidence/geometry-twelfth-fourth.json").write_text(json.dumps(result, indent=2)+"\n")
print(json.dumps(result))
