import json
from pathlib import Path
from PIL import Image

base = Path(__file__).resolve().parent
source = base.parents[2] / "only-one-door-reverse/research/poki-live/thirteenth-part-two"
evidence = base / "evidence"
a = Image.open(source / "poki2-thirteenth3-clear-then-run-r43-0-third-spawn.png").convert("RGB")
b = Image.open(evidence / "2-13-3-initial-corridor-browser-main.png").convert("RGB")
solid = (52, 1, 58)
different = sum((a.getpixel((x, y)) == solid) != (b.getpixel((x, y)) == solid)
                for y in range(360, 396) for x in range(960))
record = json.loads((evidence / "browser-third-first-round-clean.json").read_text())
late_jump = next(r for r in record["results"] if r["variant"] == "late-jump")
tiles = {p["id"]: p for f in late_jump["stages"][0]["frames"]
         for p in f["platforms"] if p["revealOnHead"] and not p["concealed"]}
result = {
    "method": "Compare visible source floor pixels and head-bump evidence with the running browser.",
    "floor_compared_pixels": 960 * 36,
    "floor_different_pixels": different,
    "revealed_local_tiles": list(tiles.values()),
    "source_revealed_tile_example": {"x": 318, "y": 288, "w": 36, "h": 36,
                                    "recording": "poki2-thirteenth3-312-jump-r39"},
    "source_successor": "poki2-thirteenth3-successor-r44-1-fourth-entry.png",
    "remaining": ["Complete concealed ceiling layout and reveal condition",
                  "Early-jump exceptions", "Exact motion, collision and HUD", "Native full route", "Phone"],
    "ready_for_1_to_1": False,
}
(evidence / "third-comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
assert different == 0
assert any([t["x"], t["y"], t["w"], t["h"]] == [318, 288, 36, 36]
           for t in tiles.values())
