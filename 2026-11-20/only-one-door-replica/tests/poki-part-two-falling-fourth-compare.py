"""Compare frozen visible source PNGs and independently recorded browser states."""
import hashlib
import json
from collections import defaultdict
from pathlib import Path
from PIL import Image

replica = Path(__file__).resolve().parents[1]
research = replica.parent / "only-one-door-reverse/research"
raw = research / "poki-live/part-two-sixth-door-raw"
tests = replica / "tests"
rgb = (36, 113, 126)
source_prefix = "poki2-sixth4-fourth-column-clear"
local_suffix = "falling-fourth-browser-main.png"

def mask(path, box):
    im = Image.open(path).convert("RGB")
    assert im.size == (960, 540)
    x, y, w, h = box
    return {(xx, yy) for yy in range(y, y+h) for xx in range(x, x+w)
            if im.getpixel((xx, yy)) == rgb}

results = []
for name, source, local, box in [
    ("floor-and-first-raised-button", "0-initial", "initial", (66,300,840,240)),
    ("first-pressed-button", "7-first-low", "phase-3", (678,375,36,21)),
    ("second-raised-button", "20-third-cleared-before-button", "second-button-raised", (630,375,60,21)),
    ("second-pressed-button", "25-fourth-cleared-fast-route", "second-button-pressed", (642,381,30,15)),
    ("exit-raised-wall", "29-frame-475", "exit-wall-raised", (102,360,36,36)),
]:
    a = mask(raw / f"{source_prefix}-{source}.png", box)
    b = mask(tests / f"2-6-4-{local}-{local_suffix}", box)
    results.append({"name": name, "source": source, "local": local,
                    "region": box, "solid_mask_differences": len(a ^ b)})

def normalize(points):
    assert points
    x, y = min(p[0] for p in points), min(p[1] for p in points)
    return {(xx-x, yy-y) for xx, yy in points}, [x, y,
        max(p[0] for p in points)-x+1, max(p[1] for p in points)-y+1]

a, ba = normalize(mask(raw / f"{source_prefix}-7-first-low.png", (177,200,36,160)))
b, bb = normalize(mask(tests / f"2-6-4-button-first-rain-low-{local_suffix}", (177,200,36,160)))
results.append({"name": "translated-falling-pot", "source_bounds": ba, "local_bounds": bb,
                "solid_mask_differences": len(a ^ b),
                "limit": "Translated silhouette; no native motion or collision claim."})

source_records = json.loads((raw / f"{source_prefix}.json").read_text())["records"]
browser = json.loads((tests / "poki-part-two-falling-fourth-browser-main.json").read_text())
frames = browser["results"][0]["stages"][0]["frames"]
rows = []
for row, count in enumerate([9,11,11,9], 1):
    observed = None
    # Uniform rows are identified by their full x positions in a visible frame.
    local = next(f for f in frames if any(b["id"] == f"button-rain-{row}-0" and
        b["state"] == "falling" and 150 < b["y"] < 250 for b in f["bodies"]))
    local_xs = sorted(round(b["x"] + 3) for b in local["bodies"]
                      if b["id"].startswith(f"button-rain-{row}-"))
    for record in source_records:
        groups = defaultdict(list)
        for obj in record.get("coloredObjects", []):
            if 21 <= obj["w"] <= 30 and 30 <= obj["h"] <= 36 and 100 <= obj["y"] < 300:
                groups[obj["y"]].append(obj["x"])
        for y, xs in groups.items():
            if len(xs) == count and sorted(xs) == local_xs:
                observed = {"frame": record["frame"], "teal_lefts": sorted(xs), "y": y}
                break
        if observed:
            break
    assert observed, (row, local_xs)
    rows.append({"row": row, "source": observed, "local_teal_lefts": local_xs,
                 "local_time": local["time"]})

diagonal = next(f for f in frames if f["events"][5] and not f["events"][4])
pots = [b for b in diagonal["bodies"] if b["id"].startswith("button-rain-5-")]
assert all(abs(pots[i+1]["y"] - pots[i]["y"] - 18) < 1e-6 for i in range(len(pots)-1))
source_diagonal = next(r for r in source_records if r.get("frame") == 420)
visible_diagonal = sorted([o for o in source_diagonal["coloredObjects"] if
    21 <= o["w"] <= 30 and 30 <= o["h"] <= 36 and 39 <= o["y"] <= 225], key=lambda o:o["x"])
assert len(visible_diagonal) == 11
assert all(visible_diagonal[i+1]["x"] - visible_diagonal[i]["x"] == 72 and
           visible_diagonal[i+1]["y"] - visible_diagonal[i]["y"] == 18 for i in range(10))

manifest = json.loads((research / "poki-part-two-sixth-source-manifest.json").read_text())
for filename, digest in manifest["files"].items():
    assert hashlib.sha256((raw / filename).read_bytes()).hexdigest() == digest, filename
output = {"method": "Frozen visible source PNG masks and row columns versus current browser evidence.",
          "ready_for_1_to_1": False, "results": results, "rows": rows,
          "diagonal_adjacent_dy": 18, "diagonal_source_frame": 420,
          "limit": "Native dynamics, exact trigger boundaries, fragments and collisions remain reconstructed."}
(tests / "poki-part-two-falling-fourth-comparison.json").write_text(json.dumps(output, indent=2)+"\n")
print(json.dumps(output, indent=2))
assert all(r["solid_mask_differences"] == 0 for r in results)
