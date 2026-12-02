import json
from pathlib import Path
from PIL import Image

base = Path(__file__).resolve().parent
source = base.parents[2] / "only-one-door-reverse/research/poki-live/thirteenth-part-two"
evidence = base / "evidence"
a = Image.open(source / "poki2-thirteenth4-bottom-route-r49-0-fourth-entry.png").convert("RGB")
b = Image.open(evidence / "2-13-4-initial-corridor-browser-main.png").convert("RGB")
solid = (52, 1, 58)
regions = [(0, 108, 960, 144), (0, 180, 960, 216),
           (0, 252, 960, 288), (0, 324, 960, 360), (0, 432, 960, 540)]
checks = []
for x0, y0, x1, y1 in regions:
    differences = sum((a.getpixel((x, y)) == solid) != (b.getpixel((x, y)) == solid)
                      for y in range(y0, y1) for x in range(x0, x1))
    checks.append({"region": [x0, y0, x1, y1], "pixels": (x1-x0)*(y1-y0),
                   "different_pixels": differences})
result = {
    "method": "Compare original visible floor masks with the current browser render.",
    "checks": checks,
    "source_passage": "poki2-thirteenth4-bottom-route-r49.json",
    "source_successor": "poki2-thirteenth4-successor-r50-1-fifth-entry.png",
    "unverified": ["Saw trigger/timer distinction and exact motion", "Ceiling teeth",
                   "Invisible support extent", "Rise/reveal timing", "Physics and collision",
                   "Native full route", "Actor/door/HUD", "Phone"],
    "ready_for_1_to_1": False,
}
(evidence / "fourth-comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
assert all(c["different_pixels"] == 0 for c in checks)
