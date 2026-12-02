"""Check frozen source pixels against the current browser's recorded states."""
import hashlib
import json
from pathlib import Path
from PIL import Image

replica = Path(__file__).resolve().parents[1]
tests = replica / "tests"
research = replica.parent / "only-one-door-reverse/research"
raw = research / "poki-live/part-two-sixth-door-raw"
rgb = (36, 113, 126)

def mask(path, region, exclusions=()):
    im = Image.open(path).convert("RGB")
    assert im.size == (960, 540)
    x, y, w, h = region
    return {(xx, yy) for yy in range(y, y+h) for xx in range(x, x+w)
            if im.getpixel((xx, yy)) == rgb and not any(
                ex <= xx < ex+ew and ey <= yy < ey+eh for ex, ey, ew, eh in exclusions)}

results = []
for row, source in enumerate([
    "poki2-sixth5-four-trigger-3-first-cleared.png",
    "poki2-sixth5-four-trigger-10-second-cleared.png",
    "poki2-sixth5-four-trigger-17-third-cleared.png",
    "poki2-sixth5-four-trigger-25-fourth-cleared.png",
    "poki2-sixth5-final-right-cover-17-fifth-cleared.png",
]):
    local = f"2-6-5-{'final-cleared' if row == 4 else 'corridor-' + str(row) + '-cleared'}-falling-fifth-browser-main.png"
    region, excluded = (0, 60, 960, 480), [(99,354,120,42),(0,0,138,63),(798,0,162,63)]
    a, b = mask(raw / source, region, excluded), mask(tests / local, region, excluded)
    results.append({"name": "cleared-corridor-" + str(row), "source": source, "local": local,
                    "region": region, "exclusions": excluded, "solid_mask_differences": len(a ^ b)})

source_pngs = sorted(raw.glob("poki2-sixth5-*.png"))
for row, x, w in [(0,426,108),(1,462,108),(2,390,108),(3,318,108),(4,516,144)]:
    y = 36 + row*72
    region = (138, y, 660 if row == 0 else 684, 36)
    expected = {(xx, yy) for yy in range(y, y+36) for xx in range(x, x+w)}
    candidates = [p for p in source_pngs if mask(p, region) == expected]
    assert candidates, ("No frozen source PNG contains the measured cover", row, x)
    source = candidates[0]
    local = tests / f"2-6-5-cover-{row}-{x}-falling-fifth-browser-main.png"
    a, b = mask(source, region), mask(local, region)
    results.append({"name": f"cover-{row}-{x}", "source": source.name, "local": local.name,
                    "region": region, "solid_mask_differences": len(a ^ b)})

records = json.loads((raw / "poki2-sixth5-four-trigger.json").read_text())["records"]
record = next(r for r in records if r["frame"] == 683)
band = next(b for b in record["floorBands"] if b["y"] == 180)
assert band["runs"] == [[318,108]]
local = tests / "2-6-5-cover-2-318-falling-fifth-browser-main.png"
expected_row = {(xx,180) for x,w in band["runs"] for xx in range(x,x+w)}
diff = len(expected_row ^ mask(local, (138,180,684,1)))
results.append({"name": "third-shifted-cover-visible-row", "source": "poki2-sixth5-four-trigger.json",
                "frame": record["frame"], "local": local.name, "solid_mask_differences": diff,
                "method": "Frozen visible-pixel row scan, rather than a full PNG at this unsaved frame.",
                "limit": "This check establishes the horizontal span; it does not compare the full cover image."})

frames = json.loads((tests / "poki-part-two-falling-fifth-browser-main.json").read_text())["results"][0]["stages"][0]["frames"]
tracking = []
for row in range(5):
    visible = [f for f in frames if any(b["id"] == f"tracking-{row}" and b["state"] == "falling" for b in f["bodies"])]
    assert visible
    errors = [abs(next(b for b in f["bodies"] if b["id"] == f"tracking-{row}")["x"] + 18 -
                  f["player"]["x"] - f["player"]["w"]/2) for f in visible]
    # Pot follows before player movement in the browser's fixed physics tick.
    assert max(errors) <= 2
    tracking.append({"corridor": row, "max_follow_error": max(errors),
                     "limit": "Browser behavior only; native follow rate and collision are not verified."})
retreated = next(f for f in frames if f["door"]["x"] == 102)
assert retreated["player"]["x"] > 500 and retreated["player"]["y"] == 366
assert next(p for p in retreated["platforms"] if p["id"] == "left-retreat-wall")["w"] == 66
manifest = json.loads((research / "poki-part-two-sixth-source-manifest.json").read_text())
for filename, digest in manifest["files"].items():
    assert hashlib.sha256((raw / filename).read_bytes()).hexdigest() == digest, filename
output = {"method": "Frozen visible PNG terrain masks versus actual current browser renders.",
          "ready_for_1_to_1": False, "results": results, "tracking_browser": tracking,
          "door_retreat_player_x": retreated["player"]["x"],
          "unchanged_source_files": len(manifest["files"]),
          "hud_difference": "585 teal-mask differences in rows60..62 belong to source HUD controls; those explicit HUD regions are excluded from terrain checks and HUD fidelity remains pending.",
          "limit": "Selected terrain matches do not establish native timing, fragments, door/player pixels, HUD or phone fidelity."}
(tests / "poki-part-two-falling-fifth-comparison.json").write_text(json.dumps(output, indent=2)+"\n")
print(json.dumps(output, indent=2))
assert all(r["solid_mask_differences"] == 0 for r in results)
