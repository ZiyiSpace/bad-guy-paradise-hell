"""Compare native source and actual local browser frames at matching geometry states."""
from pathlib import Path
import json
import sys
from PIL import Image

root = Path(__file__).resolve().parent
source_root = root.parent.parent / "only-one-door-reverse/research/poki-live/third-ninth"
source = json.loads((source_root / "poki3-ninth2-lower-shelter-route-r2.json").read_text())
native_path = root / sys.argv[1]
native = json.loads(native_path.read_text())
region = [0, 75, 960, 465]
cases = []
for name, source_label, local_phase in [("shelf-intact", "entry", 0), ("shelf-retracted", "target-10", 10)]:
    source_image = next(i for i in source["images"] if i["label"] == source_label)
    local_image = next(i for i in native["images"] if i["phase"] == local_phase)
    a = Image.open(source_root / source_image["file"]).convert("RGB")
    b = Image.open(root / local_image["file"]).convert("RGB")
    sa = sb = differences = 0
    for y in range(region[1], region[1] + region[3]):
        for x in range(region[0], region[0] + region[2]):
            ap = a.getpixel((x, y)) == (145, 23, 35)
            bp = b.getpixel((x, y)) == (145, 23, 35)
            sa += ap
            sb += bp
            differences += ap != bp
    cases.append({"name": name, "source": source_image["file"], "local": local_image["file"],
                  "sourceSolid": sa, "localSolid": sb, "differences": differences})
report = {"native": native_path.name, "region": region, "cases": cases,
          "scope": "Solid pixels below the roof, including the shelf, remnant and door.",
          "pending": "Moving roof masks, timing, complete actor animation and phone."}
(root / "poki-third-ninth-second-pixel-comparison.json").write_text(
    json.dumps(report, ensure_ascii=False, indent=2))
print(json.dumps(report, ensure_ascii=False, indent=2))
assert all(case["differences"] == 0 for case in cases)
