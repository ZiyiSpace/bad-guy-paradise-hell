import json
from pathlib import Path
from PIL import Image

base = Path(__file__).resolve().parent
source = base.parents[2] / "only-one-door-reverse/research/poki-live/thirteenth-part-two"
evidence = base / "evidence"
a = Image.open(source / "poki2-thirteenth5-full-route-r69-0-fifth-spawn.png").convert("RGB")
b = Image.open(evidence / "2-13-5-initial-corridor-browser-main.png").convert("RGB")
solid = (52, 1, 58)
regions = [(0, 108, 102, 144), (0, 432, 102, 540), (858, 432, 960, 540),
           (102, 108, 354, 113), (66, 252, 318, 257),
           (570, 324, 786, 329), (102, 432, 318, 437),
           (684, 432, 858, 437), (750, 108, 786, 113)]
checks = []
for x0, y0, x1, y1 in regions:
    differences = sum((a.getpixel((x, y)) == solid) != (b.getpixel((x, y)) == solid)
                      for y in range(y0, y1) for x in range(x0, x1))
    checks.append({"region": [x0, y0, x1, y1], "pixels": (x1-x0)*(y1-y0),
                   "different_pixels": differences})
result = {
    "method": "Compare source visible floor masks with the current browser render; exclude the spawn actor from the right bottom dashed row.",
    "checks": checks,
    "source_passage": "poki2-thirteenth5-full-route-r69.json",
    "source_map_return": "poki2-thirteenth5-full-route-r69-native-postcondition.png",
    "remaining": ["Portal hitboxes/transit animation", "Wall and retreat triggers/timing",
                  "Gap trigger", "Physics/collision", "Actor/door/HUD",
                  "Native full route", "Phone"],
    "ready_for_1_to_1": False,
}
(evidence / "fifth-comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
assert all(c["different_pixels"] == 0 for c in checks)
