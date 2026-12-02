"""Independent source/browser PNG masks and horizontal-gap measurements."""
import hashlib
import json
from pathlib import Path
from PIL import Image

replica = Path(__file__).resolve().parents[1]
research = replica.parent / "only-one-door-reverse/research"
raw = research / "poki-live/part-two-sixth-door-raw"
rgb = (36, 113, 126)

def pixels(path, box):
    im = Image.open(path).convert("RGB")
    assert im.size == (960, 540)
    x, y, w, h = box
    return {(xx, yy) for yy in range(y, y+h) for xx in range(x, x+w) if im.getpixel((xx, yy)) == rgb}

def normalize(points):
    assert points
    x, y = min(p[0] for p in points), min(p[1] for p in points)
    bounds = [x, y, max(p[0] for p in points)-x+1, max(p[1] for p in points)-y+1]
    return {(xx-x, yy-y) for xx, yy in points}, bounds

def largest_component(points):
    remaining = set(points)
    components = []
    while remaining:
        component = {remaining.pop()}
        todo = list(component)
        for x,y in todo:
            for neighbor in [(x-1,y),(x+1,y),(x,y-1),(x,y+1)]:
                if neighbor in remaining:
                    remaining.remove(neighbor); component.add(neighbor); todo.append(neighbor)
        components.append(component)
    return max(components,key=len)

initial_a = pixels(raw / "poki2-sixth3-jump-rolling-0-initial.png", (0, 60, 960, 480))
initial_b = pixels(replica / "tests/2-6-3-initial-falling-third-browser-main.png", (0, 60, 960, 480))
excluded = {(x,y) for y in range(282,330) for x in range(888,936)}
results = [{"name":"initial-floor", "solid_mask_differences":len((initial_a-excluded)^(initial_b-excluded))}]
for name, source, source_box, local, local_box in [
    ("first-rain-outline", "poki2-sixth3-jump-rolling-4-first-low.png", (33,100,36,224),
     "2-6-3-first-row-low-falling-third-browser-main.png", (33,100,36,224)),
    ("rolling-outline", "poki2-sixth3-jump-rolling-25-roller-approach.png", (730,285,60,39),
     "2-6-3-roller-clear-falling-third-browser-main.png", (300,280,330,44))
]:
    source_points = pixels(raw/source,source_box)
    local_points = pixels(replica/"tests"/local,local_box)
    if name == "rolling-outline":
        # Detached fragments are separate components; preserve their exclusion count.
        clean_source, clean_local = largest_component(source_points), largest_component(local_points)
    else:
        clean_source, clean_local = source_points, local_points
    a, ba = normalize(clean_source)
    b, bb = normalize(clean_local)
    results.append({"name":name,"source":source,"local":local,
                    "source_bounds":ba,"local_bounds":bb,"solid_mask_differences":len(a^b),
                    "detached_local_fragment_pixels":len(local_points-clean_local),
                    "limit":"Translated outline; not native timing, wobble or collision proof."})

browser = json.loads((replica/"tests/poki-part-two-falling-third-browser-main.json").read_text())
frames = browser["results"][0]["stages"][0]["frames"]
shift = next(f for f in frames if all(
    any(b["id"] == name and abs(b["x"]-x)<0.01 and b["state"]=="falling" for b in f["bodies"])
    for name,x in [("wave-2-5",465),("wave-2-6",537)]))
source = json.loads((raw/"poki2-sixth3-jump-rolling.json").read_text())
observed = next(r for r in source["records"] if r.get("state")=="wait-two" and
    all(any(o["x"]==x and o["h"]>=30 for o in r.get("coloredObjects",[])) for x in [468,540]))
gap = {"source_teal_lefts":[468,540],"local_teal_lefts":[468,540],
       "local_frame_time":shift["time"],"source_frame":observed["frame"],
       "limit":"Horizontal endpoints and gap relocation only; speed and trigger boundary remain reconstructed."}
manifest = json.loads((research/"poki-part-two-sixth-source-manifest.json").read_text())
for name,digest in manifest["files"].items():
    assert hashlib.sha256((raw/name).read_bytes()).hexdigest()==digest,name
output = {"method":"Exact teal PNG masks plus independent visible source row endpoints.",
          "ready_for_1_to_1":False,"results":results,"second_row_gap":gap}
(replica/"tests/poki-part-two-falling-third-comparison.json").write_text(json.dumps(output,indent=2)+"\n")
print(json.dumps(output,indent=2))
assert all(q["solid_mask_differences"]==0 for q in results)
