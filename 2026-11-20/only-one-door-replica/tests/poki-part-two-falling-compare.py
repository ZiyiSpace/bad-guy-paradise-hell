"""Independent PNG comparison; keep motion-rate uncertainty visible."""
import hashlib
import json
from pathlib import Path
from PIL import Image

REPLICA = Path(__file__).resolve().parents[1]
RESEARCH = REPLICA.parent / "only-one-door-reverse/research"
RAW = RESEARCH / "poki-live/part-two-sixth-door-raw"
RGB = (36, 113, 126)

def mask(path):
    image = Image.open(path).convert("RGB")
    assert image.size == (960, 540)
    return image

def compare(name, source, local, region, exclusions=()):
    a, b = mask(RAW / source), mask(REPLICA / "tests" / local)
    differences = []
    x, y, w, h = region
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            if any(ex <= xx < ex + ew and ey <= yy < ey + eh for ex, ey, ew, eh in exclusions):
                continue
            if (a.getpixel((xx, yy)) == RGB) != (b.getpixel((xx, yy)) == RGB):
                differences.append((xx, yy))
    return {"name": name, "source": source, "local": local, "region": region,
            "exclusions": exclusions, "solid_mask_differences": len(differences),
            "difference_bounds": [min(p[0] for p in differences), min(p[1] for p in differences),
                                  max(p[0] for p in differences), max(p[1] for p in differences)] if differences else None}

results = [
    compare("first-initial", "poki2-sixth1-left-refuge-1-initial.png",
            "2-6-1-initial-falling-browser-main.png", (0, 60, 960, 480), [(850,318,50,45)]),
    compare("first-cleared-platform", "poki2-sixth1-left-refuge-18-rain-cleared.png",
            "2-6-1-phase-2-falling-browser-main.png", (0, 60, 960, 480), [(850,318,50,45)]),
    compare("second-initial-stairs-and-spikes", "poki2-sixth2-last-refuge-route-1-initial.png",
            "2-6-2-initial-falling-browser-main.png", (0, 60, 960, 480), [(24,102,48,48)])
]
geometry = json.loads((RESEARCH / "poki-part-two-sixth-geometry.json").read_text())
for i, body in enumerate(geometry["footholds"]):
    results.append(compare("retained-foot-" + str(i), "poki2-sixth2-last-refuge-route-27-last-pots-cleared.png",
                           "2-6-2-phase-23-falling-browser-main.png", tuple(body["bounds"])))
source_drop = mask(RAW / "poki2-sixth2-last-refuge-route-3-first-pot-hop.png")
local_drop = mask(REPLICA / "tests/2-6-2-falling-outline-falling-browser-main.png")
occupied = [(x,y) for y in range(100,240) for x in range(750,786) if local_drop.getpixel((x,y)) == RGB]
drop_top = min(y for x,y in occupied)
normalized_difference = sum(
    (source_drop.getpixel((750+x,315+y)) == RGB) !=
    (local_drop.getpixel((750+x,drop_top+y)) == RGB)
    for y in range(36) for x in range(36))
results.append({"name":"falling-outline-translated", "source_bounds":[750,315,36,36],
                "local_bounds":[750,drop_top,36,36], "solid_mask_differences":normalized_difference,
                "limitation":"Translation compares the current falling silhouette, not native drop timing."})
manifest = json.loads((RESEARCH / "poki-part-two-sixth-source-manifest.json").read_text())
for filename, digest in manifest["files"].items():
    assert hashlib.sha256((RAW / filename).read_bytes()).hexdigest() == digest, filename

browser = json.loads((REPLICA / "tests/poki-part-two-falling-browser-main.json").read_text())
motion = []
for result in browser["results"]:
    frames = result["stages"][0]["frames"]
    if result["stages"][0]["id"] != "2-6-2":
        continue
    for name in ["first-foot", "pit-foot", "upper-foot", "last-foot"]:
        standing = next(f for f in reversed(frames)
                        if f["player"]["groundId"] == name and f["player"]["onGround"])
        motion.append({"id": name, "local_standing_y": standing["player"]["y"],
                       "source_standing_range": {"first-foot":[291,303], "pit-foot":[291,303],
                                                  "upper-foot":[219,231], "last-foot":[147,159]}[name]})
    moving = [f for f in frames if f["player"]["groundId"] == "pit-foot" and
              next(b for b in f["bodies"] if b["id"] == "pit-foot")["state"] == "falling"]
    motion.append({"id":"pit-moving-support", "local_carried_frames":len(moving),
                   "source_evidence":"Source edge-pot-route demonstrates jumping from a moving foothold; main route waits for stable support."})

output = {"method":"Source PNG and current browser PNG independently compared by exact teal pixels.",
          "ready_for_1_to_1":False, "results":results, "standing_and_carriage":motion,
          "timing_limit":"Source rAF capture wall time is not native timing. Trigger thresholds, drop speed and fragment motion remain reconstructed."}
(REPLICA / "tests/poki-part-two-falling-comparison.json").write_text(json.dumps(output, indent=2) + "\n")
print(json.dumps(output, indent=2))
assert all(r["solid_mask_differences"] == 0 for r in results)
assert all(m["source_standing_range"][0] <= m["local_standing_y"] <= m["source_standing_range"][1]
           for m in motion if "source_standing_range" in m)
