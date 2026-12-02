"""Independent drawing-mask checks against retained original screenshots."""
import hashlib
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RESEARCH = ROOT.parent / "only-one-door-reverse/research"
RAW = RESEARCH / "poki-live/part-two-seventh-door-raw"
RGB = (17,87,144)
source_names = [
    "poki2-seventh1-full-route2-0-initial.png",
    "poki2-seventh2-final-retreat-0-initial.png",
    "poki2-seventh3-door-return-0-initial.png",
    "poki2-seventh4-stair-route2-0-initial.png",
    "poki2-seventh5-three-button-door-0-initial.png"
]
results = []
for stage, name in enumerate(source_names, 1):
    a = Image.open(RAW / name).convert("RGB")
    local = ROOT / f"tests/2-7-{stage}-initial-projectile-browser-main.png"
    b = Image.open(local).convert("RGB")
    exclusions = {
        1: [(890,318,44,48)],
        2: [(852,282,48,48)],
        3: [(890,318,44,48)],
        4: [(96,66,48,48)],
        5: [(456,66,48,48)]
    }[stage]
    differences = []
    for y in range(66, 540):
        for x in range(960):
            if any(ex <= x < ex + ew and ey <= y < ey + eh for ex,ey,ew,eh in exclusions):
                continue
            if (a.getpixel((x,y)) == RGB) != (b.getpixel((x,y)) == RGB):
                differences.append((x,y))
    results.append({"id":f"2-7-{stage}","source":name,"local":str(local),
        "region":[0,66,960,474],"excluded_door_outline":exclusions,
        "solid_mask_differences":len(differences),
        "bounds":[min(x for x,y in differences),min(y for x,y in differences),
                  max(x for x,y in differences),max(y for x,y in differences)] if differences else None})
for stage in range(1,6):
    source = json.loads((RESEARCH / f"poki-part-two-seventh-{stage}-source.json").read_text())
    for entry in source["files"]:
        assert hashlib.sha256((RESEARCH / entry["file"]).read_bytes()).hexdigest() == entry["sha256"]
output = {"method":"Independent exact blue pixel-mask comparison of frozen source and current browser PNGs.",
          "results":results,"ready_for_1_to_1":False,
          "limits":"Initial terrain and decorations only; door/player outlines, HUD, collision, dynamic steering and phone remain pending."}
(ROOT / "tests/poki-part-two-projectile-comparison.json").write_text(json.dumps(output,indent=2)+"\n")
print(json.dumps(output,indent=2))
assert all(r["solid_mask_differences"] == 0 for r in results)
