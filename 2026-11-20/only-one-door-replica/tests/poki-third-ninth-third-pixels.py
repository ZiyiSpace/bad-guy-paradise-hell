"""Compare source and actual local browser raster at three button states."""
from pathlib import Path
import json
import sys
from PIL import Image

root = Path(__file__).resolve().parent
source_root = root.parent.parent / "only-one-door-reverse/research/poki-live/third-ninth"
native_path = root / sys.argv[1]
native = json.loads(native_path.read_text())
region = [0, 100, 960, 440]
cases = []
for name, source_file, phase in [
    ("closed", "source-current-1795816239623.png", 0),
    ("three-buttons", "poki3-ninth3-four-buttons-route-r5-50-phase-end-6.png", 8),
    ("four-buttons", "poki3-ninth3-last-button-continuation-r1-11-target-1.png", 10)
]:
    local_image = next(i for i in native["images"] if i["phase"] == phase)
    a = Image.open(source_root / source_file).convert("RGB")
    b = Image.open(root / local_image["file"]).convert("RGB")
    sa = sb = differences = 0
    bounds = [960, 540, -1, -1]
    for y in range(region[1], region[1] + region[3]):
        for x in range(region[0], region[0] + region[2]):
            ap = a.getpixel((x, y)) == (145, 23, 35)
            bp = b.getpixel((x, y)) == (145, 23, 35)
            sa += ap
            sb += bp
            if ap != bp:
                differences += 1
                bounds = [min(bounds[0], x), min(bounds[1], y),
                          max(bounds[2], x), max(bounds[3], y)]
    cases.append({"name": name, "source": source_file, "local": local_image["file"],
                  "sourceSolid": sa, "localSolid": sb, "differences": differences,
                  "differenceBounds": bounds if differences else None})
report = {"native": native_path.name, "region": region, "cases": cases,
          "scope": "Actual solid pixels below roof, including four buttons, hatch and door.",
          "pending": "Moving roof edges, timing, full actor animation and phone."}
(root / "poki-third-ninth-third-pixel-comparison.json").write_text(
    json.dumps(report, ensure_ascii=False, indent=2))
print(json.dumps(report, ensure_ascii=False, indent=2))
assert all(case["differences"] == 0 for case in cases)
